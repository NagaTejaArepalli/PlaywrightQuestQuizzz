/**
 * QA & SDET Quest - Daily 9:30 AM IST Multi-Track Reminder Dispatcher
 * -------------------------------------------------------------------
 * Triggered automatically everyday at 9:30 AM IST (04:00 UTC) via GitHub Actions cron
 * or on-demand via workflow_dispatch.
 *
 * Rotates across all 3 tracks (Playwright + TS, Manual Testing, Java Automation)
 * and links directly to the featured track & topic.
 */

import admin from 'firebase-admin';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TRACKS } from '../js/tracks/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Configuration ---
const APP_URL = (process.env.APP_URL || 'https://playwrightquestquizz.web.app').replace(/\/$/, '');
const GMAIL_USER = process.env.GMAIL_USER || 'webpagestechie@gmail.com';
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || process.env.MAIL_PASS || '';
const IS_DRY_RUN = process.argv.includes('--dry-run') || !GMAIL_APP_PASSWORD;

/**
 * Initialize Firebase Admin SDK
 */
function initFirebaseAdmin() {
  if (admin.apps.length > 0) return admin.app();

  let serviceAccount = null;

  // 1. Secret / Env Variable
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY.trim();
      const decoded = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
      serviceAccount = JSON.parse(decoded);
    } catch (e) {
      console.warn('⚠️ Could not parse FIREBASE_SERVICE_ACCOUNT_KEY JSON:', e.message);
    }
  }

  // 2. Local File
  const localKeyPath = path.join(__dirname, '..', 'service-account.json');
  if (!serviceAccount && fs.existsSync(localKeyPath)) {
    try {
      serviceAccount = JSON.parse(fs.readFileSync(localKeyPath, 'utf8'));
    } catch (e) {
      console.warn('⚠️ Could not read local service-account.json:', e.message);
    }
  }

  if (serviceAccount) {
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id || 'playwrightquestquizz'
    });
  }

  if (IS_DRY_RUN) {
    console.log('ℹ️ Local/dry-run mode: Service account not detected, bypassing cloud metadata lookup.');
    return null;
  }

  // 3. Fallback default credentials or project ID
  return admin.initializeApp({
    projectId: 'playwrightquestquizz'
  });
}

/**
 * Fetch all registered users and filter out those who unsubscribed
 */
async function getSubscribedUsers(auth, db) {
  if (!auth || !db) {
    if (IS_DRY_RUN) {
      console.log('ℹ️ Dry-run preview: Simulating candidate user nagateja2704@gmail.com for email output validation.');
      return [
        {
          uid: 'tJEgjPhqoqWMZrcwdEhcpptFBkc2',
          email: 'nagateja2704@gmail.com',
          displayName: 'Naga Teja',
          profileLoaded: false,
          trackProgress: { playwright: [], manual: [], automation: [] }
        }
      ];
    }
    return [];
  }

  const users = [];
  const unsubscribedEmails = new Set();
  const unsubscribedUids = new Set();

  // 1. Fetch unsubscribed registry from Firestore REST API & Admin SDK
  try {
    const restUrl = 'https://firestore.googleapis.com/v1/projects/playwrightquestquizz/databases/(default)/documents/unsubscribes';
    const response = await fetch(restUrl);
    if (response.ok) {
      const result = await response.json();
      if (Array.isArray(result.documents)) {
        result.documents.forEach(docItem => {
          const nameParts = (docItem.name || '').split('/');
          const docId = (nameParts[nameParts.length - 1] || '').toLowerCase().trim();
          const fields = docItem.fields || {};
          const isUnsubscribed = fields.unsubscribed ? fields.unsubscribed.booleanValue : true;

          if (isUnsubscribed !== false) {
            if (fields.email && fields.email.stringValue) {
              const em = fields.email.stringValue.toLowerCase().trim();
              unsubscribedEmails.add(em);
              unsubscribedEmails.add(em.replace(/[^a-zA-Z0-9]/g, '_'));
            }
            if (fields.uid && fields.uid.stringValue) {
              unsubscribedUids.add(fields.uid.stringValue.trim());
            }
            if (docId) {
              unsubscribedEmails.add(docId);
            }
          }
        });
      }
      console.log(`📋 [Firestore REST] Retrieved ${unsubscribedEmails.size} recorded unsubscribed identifiers.`);
    }
  } catch (err) {
    console.warn('⚠️ Firestore REST query notice:', err.message);
  }

  if (db) {
    try {
      const unsubsSnap = await db.collection('unsubscribes').get();
      unsubsSnap.forEach(docSnap => {
        const d = docSnap.data();
        const docId = docSnap.id.toLowerCase().trim();
        if (d.unsubscribed !== false) {
          if (d.email) {
            const em = d.email.toLowerCase().trim();
            unsubscribedEmails.add(em);
            unsubscribedEmails.add(em.replace(/[^a-zA-Z0-9]/g, '_'));
          }
          if (d.uid) unsubscribedUids.add(d.uid.trim());
          unsubscribedEmails.add(docId);
        }
      });
      console.log(`📋 [Admin SDK] Total unsubscribed identifiers now: ${unsubscribedEmails.size}`);
    } catch (err) {
      console.warn('⚠️ Note: Admin SDK query for unsubscribes skipped (using REST API result):', err.message);
    }
  }

  // 2. List all users from Firebase Auth
  try {
    let nextPageToken = undefined;
    do {
      const listUsersResult = await auth.listUsers(1000, nextPageToken);
      listUsersResult.users.forEach(userRecord => {
        if (!userRecord.email) return;

        const email = userRecord.email.toLowerCase().trim();
        const emailSanitized = email.replace(/[^a-zA-Z0-9]/g, '_');
        const uid = userRecord.uid.trim();

        if (unsubscribedEmails.has(email) || unsubscribedEmails.has(emailSanitized) || unsubscribedUids.has(uid)) {
          console.log(`🚫 Skipping unsubscribed user from Auth: ${email}`);
          return;
        }

        users.push({
          uid,
          email: userRecord.email,
          displayName: userRecord.displayName || userRecord.email.split('@')[0]
        });
      });
      nextPageToken = listUsersResult.pageToken;
    } while (nextPageToken);

    console.log(`👥 Retrieved ${users.length} active registered candidate users from Firebase Auth.`);
  } catch (err) {
    console.warn('⚠️ Could not list users via Auth API (falling back to Firestore profiles):', err.message);

    try {
      const usersSnap = await db.collection('users').get();
      usersSnap.forEach(docSnap => {
        const d = docSnap.data();
        const profile = d.profile || d;
        const email = (profile.email || d.email || '').toLowerCase().trim();
        const emailSanitized = email.replace(/[^a-zA-Z0-9]/g, '_');
        if (email && !unsubscribedEmails.has(email) && !unsubscribedEmails.has(emailSanitized) && profile.emailNotifications !== false) {
          users.push({
            uid: docSnap.id,
            email,
            displayName: profile.displayName || email.split('@')[0]
          });
        }
      });
    } catch (e2) {
      console.error('❌ Failed to retrieve users from Firestore fallback:', e2.message);
    }
  }

  // 3. Double-check individual profile documents in Firestore
  const activeUsers = [];
  for (const u of users) {
    const emailNorm = (u.email || '').toLowerCase().trim();
    const emailSanitized = emailNorm.replace(/[^a-zA-Z0-9]/g, '_');

    if (unsubscribedEmails.has(emailNorm) || unsubscribedEmails.has(emailSanitized) || unsubscribedUids.has(u.uid)) {
      console.log(`🚫 Skipping unsubscribed user: ${u.email} (found in unsubscribes registry)`);
      continue;
    }

    let isDirectlyUnsubscribed = false;
    try {
      const singleDocUrl = `https://firestore.googleapis.com/v1/projects/playwrightquestquizz/databases/(default)/documents/unsubscribes/${encodeURIComponent(emailSanitized)}`;
      const res = await fetch(singleDocUrl);
      if (res.ok) {
        const docData = await res.json();
        const fields = docData.fields || {};
        if (fields.unsubscribed ? fields.unsubscribed.booleanValue !== false : true) {
          isDirectlyUnsubscribed = true;
        }
      }
    } catch (_) { }

    if (!isDirectlyUnsubscribed && db) {
      try {
        const docRef1 = await db.collection('unsubscribes').doc(emailSanitized).get();
        if (docRef1.exists && docRef1.data().unsubscribed !== false) {
          isDirectlyUnsubscribed = true;
        }
      } catch (_) { }
    }

    if (!isDirectlyUnsubscribed && u.uid) {
      try {
        const docRef2 = await db.collection('unsubscribes').doc(u.uid).get();
        if (docRef2.exists && docRef2.data().unsubscribed !== false) {
          isDirectlyUnsubscribed = true;
        }
      } catch (_) { }
    }

    if (isDirectlyUnsubscribed) {
      console.log(`🚫 Skipping user: ${u.email} (found direct unsubscribes document)`);
      continue;
    }

    let isOptedOutInProfile = false;
    let profileLoaded = false;
    const trackProgress = {
      playwright: new Set(),
      manual: new Set(),
      automation: new Set()
    };

    const mergeProfileData = (data) => {
      if (!data) return;
      profileLoaded = true;
      if (data.emailNotifications === false) {
        isOptedOutInProfile = true;
      }
      if (Array.isArray(data.completedDays)) {
        data.completedDays.forEach(d => {
          const num = Number(d);
          if (Number.isInteger(num) && num >= 1 && num <= 14) {
            trackProgress.playwright.add(num);
          }
        });
      }
      if (data.trackProgress && typeof data.trackProgress === 'object') {
        TRACKS.forEach(t => {
          if (Array.isArray(data.trackProgress[t.id])) {
            data.trackProgress[t.id].forEach(d => {
              const num = Number(d);
              if (Number.isInteger(num) && num >= 1 && num <= t.topics.length) {
                trackProgress[t.id].add(num);
              }
            });
          }
        });
      }
    };

    try {
      const profileSnap = await db.collection('users').doc(u.uid).collection('profile').doc('stats').get();
      if (profileSnap.exists) mergeProfileData(profileSnap.data());
    } catch (_) { }

    if (!isOptedOutInProfile) {
      try {
        const altProfileSnap = await db.collection('artifacts').doc('playwright-quest-dojo').collection('users').doc(u.uid).collection('profile').doc('stats').get();
        if (altProfileSnap.exists) mergeProfileData(altProfileSnap.data());
      } catch (_) { }
    }

    if (!isOptedOutInProfile) {
      try {
        const legacyProfileSnap = await db.collection('artifacts').doc('playwright-quest').collection('users').doc(u.uid).collection('profile').doc('stats').get();
        if (legacyProfileSnap.exists) mergeProfileData(legacyProfileSnap.data());
      } catch (_) { }
    }

    if (!isOptedOutInProfile) {
      try {
        const rootUserDoc = await db.collection('users').doc(u.uid).get();
        if (rootUserDoc.exists) mergeProfileData(rootUserDoc.data());
      } catch (_) { }
    }

    if (isOptedOutInProfile) {
      console.log(`🚫 Skipping user: ${u.email} (disabled emails in profile)`);
      continue;
    }

    u.profileLoaded = profileLoaded;
    u.trackProgress = {
      playwright: Array.from(trackProgress.playwright),
      manual: Array.from(trackProgress.manual),
      automation: Array.from(trackProgress.automation)
    };
    activeUsers.push(u);
  }

  if (activeUsers.length === 0 && IS_DRY_RUN) {
    if (unsubscribedEmails.has('nagateja2704@gmail.com') || unsubscribedEmails.has('nagateja2704_gmail_com')) {
      console.log('ℹ️ Dry-run test: nagateja2704@gmail.com is recorded as UNSUBSCRIBED. Zero candidates remaining.');
      return [];
    }
    console.log('ℹ️ Dry-run preview: Simulating candidate user nagateja2704@gmail.com for email output validation.');
    return [
      {
        uid: 'tJEgjPhqoqWMZrcwdEhcpptFBkc2',
        email: 'nagateja2704@gmail.com',
        displayName: 'Naga Teja',
        profileLoaded: false,
        trackProgress: { playwright: [], manual: [], automation: [] }
      }
    ];
  }

  return activeUsers;
}

/**
 * Generate a responsive comic HTML email for any Track + Topic
 */
function generateEmailContent(user, track, topic) {
  const unsubscribeUrl = `${APP_URL}?action=unsubscribe&email=${encodeURIComponent(user.email)}&uid=${user.uid}`;
  const questUrl = `${APP_URL}?utm_source=daily_reminder&utm_medium=email&utm_campaign=${track.id}_topic_${topic.day}&track=${track.id}&day=${topic.day}`;

  const teaserText = `Focus areas: ${topic.subtopics.join(' • ')}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${topic.emoji} QA &amp; SDET Quest: ${escapeHtml(topic.title)}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #FEF6E4;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1E1B4B;
      line-height: 1.5;
    }
    .wrapper {
      width: 100%;
      table-layout: fixed;
      background-color: #FEF6E4;
      padding: 30px 10px;
    }
    .container {
      max-width: 580px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 3px solid #1E1B4B;
      border-radius: 20px;
      box-shadow: 6px 6px 0px #1E1B4B;
      overflow: hidden;
    }
    .header {
      background-color: #FFD93D;
      padding: 24px 20px;
      text-align: center;
      border-bottom: 3px solid #1E1B4B;
    }
    .badge {
      display: inline-block;
      background: #1E1B4B;
      color: #FFD93D;
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      padding: 4px 14px;
      border-radius: 9999px;
      margin-bottom: 10px;
    }
    .header-title {
      font-size: 26px;
      font-weight: 900;
      margin: 0;
      color: #1E1B4B;
      text-shadow: 1px 1px 0px rgba(0,0,0,0.1);
    }
    .content {
      padding: 32px 28px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 800;
      color: #1E1B4B;
      margin-top: 0;
      margin-bottom: 12px;
    }
    .mission-card {
      background: ${track.accentBg || '#F3F0FF'};
      border: 2px solid #1E1B4B;
      border-radius: 14px;
      padding: 18px;
      margin: 20px 0;
      box-shadow: 3px 3px 0px #1E1B4B;
    }
    .track-pill {
      display: inline-block;
      background: ${track.badgeBg || '#845EC2'};
      color: ${track.badgeText || '#FFFFFF'};
      font-size: 11px;
      font-weight: 900;
      padding: 3px 10px;
      border-radius: 9999px;
      border: 1.5px solid #1E1B4B;
      margin-bottom: 8px;
    }
    .mission-header {
      font-size: 16px;
      font-weight: 900;
      color: #1E1B4B;
      margin-bottom: 8px;
    }
    .hook-text {
      font-size: 14px;
      font-weight: 700;
      color: #1E1B4B;
      margin: 0 0 10px 0;
      line-height: 1.5;
    }
    .teaser-text {
      font-size: 13px;
      font-weight: 600;
      color: #4B4870;
      margin: 0;
    }
    .stats-row {
      display: table;
      width: 100%;
      margin: 20px 0;
      background: #E6FCF5;
      border: 2px dashed #1E1B4B;
      border-radius: 12px;
      padding: 12px 16px;
      box-sizing: border-box;
    }
    .stat-item {
      display: table-cell;
      text-align: center;
      vertical-align: middle;
      font-size: 12px;
      font-weight: 800;
      color: #00897B;
    }
    .cta-container {
      text-align: center;
      margin: 30px 0 20px 0;
    }
    .cta-button {
      display: inline-block;
      background-color: #FF6B6B;
      color: #FFFFFF !important;
      text-decoration: none;
      font-size: 16px;
      font-weight: 900;
      padding: 16px 36px;
      border: 3px solid #1E1B4B;
      border-radius: 14px;
      box-shadow: 4px 4px 0px #1E1B4B;
      letter-spacing: 0.5px;
    }
    .app-link {
      display: block;
      margin-top: 10px;
      font-size: 12px;
      font-weight: 700;
      color: #845EC2;
      text-decoration: underline;
    }
    .footer {
      background-color: #FAFAFA;
      border-top: 2px solid #E5E7EB;
      padding: 20px 24px;
      text-align: center;
      font-size: 11px;
      color: #6B7280;
      line-height: 1.6;
    }
    .footer a {
      color: #845EC2;
      text-decoration: underline;
      font-weight: bold;
    }
    .unsub-btn {
      display: inline-block;
      margin-top: 12px;
      padding: 6px 14px;
      background: #FFF;
      border: 1px solid #D1D5DB;
      border-radius: 6px;
      color: #4B5563 !important;
      text-decoration: none !important;
      font-size: 11px;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <span class="badge">🥋 DAILY MISSION BRIEFING • 9:30 AM IST</span>
        <h1 class="header-title">QA &amp; SDET Quest ⚡</h1>
      </div>

      <div class="content">
        <h2 class="greeting">Greetings, Cadet ${escapeHtml(user.displayName)}! 🥋</h2>
        <p style="font-size: 14px; color: #374151; margin-top: 0;">
          Sensei Script is waiting in the Dojo. Your daily challenge across <strong>Playwright</strong>, <strong>Manual QA</strong>, and <strong>Java Automation</strong> has refreshed!
        </p>

        <div class="mission-card">
          <div class="track-pill">${track.emoji} ${escapeHtml(track.name.toUpperCase())} TRACK</div>
          <div class="mission-header">
            ${topic.emoji} TOPIC ${topic.day}: ${escapeHtml(topic.title.toUpperCase())}
          </div>
          <p class="hook-text">${escapeHtml(topic.desc)}</p>
          <p class="teaser-text">💡 ${escapeHtml(teaserText)}</p>
        </div>

        <div class="stats-row">
          <div class="stat-item">🔥 Keep Your Streak</div>
          <div class="stat-item">⏱️ 3 Minutes</div>
          <div class="stat-item">⭐ +100 XP</div>
        </div>

        <div class="cta-container">
          <a href="${questUrl}" class="cta-button">
            🥋 ENTER DOJO &amp; SOLVE TOPIC ${topic.day} →
          </a>
          <a href="${questUrl}" class="app-link">
            Or open: ${APP_URL}
          </a>
        </div>
      </div>

      <div class="footer">
        <p style="margin: 0 0 6px 0;">
          Sent with ❤️ by Firebase Project Owner (<code>${GMAIL_USER}</code>).<br>
          You are receiving this because you signed up on <a href="${APP_URL}">QA &amp; SDET Quest</a>.
        </p>
        <p style="margin: 0;">
          Don't want daily quest reminders?
          <br>
          <a href="${unsubscribeUrl}" class="unsub-btn">
            🔕 Unsubscribe from daily emails
          </a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();

  const text = `
🥋 QA & SDET QUEST - DAILY 9:30 AM IST BRIEFING
==================================================

Greetings, Cadet ${user.displayName}!

Today's Featured Track: ${track.emoji} ${track.name}
${topic.emoji} TOPIC ${topic.day}: ${topic.title}

${topic.desc}

${teaserText}

Solve Today's Quest Now:
${questUrl}

(Keep your streak alive and claim +100 XP!)

--------------------------------------------------
To unsubscribe from daily quest reminders, visit:
${unsubscribeUrl}
  `.trim();

  return { html, text, unsubscribeUrl };
}

function escapeHtml(str) {
  if (!str) return 'Coder';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getIstDayOfYear() {
  const istNow = new Date(Date.now() + (5.5 * 60 * 60 * 1000));
  const startOfYear = new Date(Date.UTC(istNow.getUTCFullYear(), 0, 0));
  return Math.floor((istNow.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
}

function getDailyRotatingSelection(dayOfYear) {
  const track = TRACKS[dayOfYear % TRACKS.length];
  const topicIndex = Math.floor(dayOfYear / TRACKS.length) % track.topics.length;
  return { track, topic: track.topics[topicIndex] };
}

function getRecommendedSelectionForUser(user, dayOfYear) {
  const defaultSel = getDailyRotatingSelection(dayOfYear);
  if (!user || !user.profileLoaded || !user.trackProgress) {
    return defaultSel;
  }

  // Prefer today's rotating track, picking that user's next uncompleted topic in it
  const completedInTrack = Array.isArray(user.trackProgress[defaultSel.track.id])
    ? user.trackProgress[defaultSel.track.id]
    : [];
  for (let i = 1; i <= defaultSel.track.topics.length; i++) {
    if (!completedInTrack.includes(i)) {
      return { track: defaultSel.track, topic: defaultSel.track.topics[i - 1] };
    }
  }

  // If today's track is 100% mastered, check other tracks for an uncompleted topic
  for (const t of TRACKS) {
    const done = Array.isArray(user.trackProgress[t.id]) ? user.trackProgress[t.id] : [];
    for (let i = 1; i <= t.topics.length; i++) {
      if (!done.includes(i)) {
        return { track: t, topic: t.topics[i - 1] };
      }
    }
  }

  // All 42 topics mastered: rotate daily across all tracks
  return defaultSel;
}

/**
 * Main Dispatcher
 */
async function main() {
  console.log('🚀 Starting QA & SDET Quest Daily Reminder Dispatcher...');
  console.log(`⏰ Scheduled Target: 9:30 AM IST (04:00 UTC)`);
  console.log(`✉️ Sender Account: ${GMAIL_USER}`);
  console.log(`🌐 Web App Target: ${APP_URL}`);
  console.log(`📚 Loaded Tracks: ${TRACKS.map(t => `${t.emoji} ${t.name} (${t.topics.length} topics)`).join(' | ')}`);

  if (IS_DRY_RUN) {
    console.log('🔍 RUNNING IN DRY-RUN / TEST MODE (No actual emails will be dispatched).');
  }

  // 1. Initialize Firebase
  const app = initFirebaseAdmin();
  const auth = app ? admin.auth(app) : null;
  const db = app ? admin.firestore(app) : null;

  // 2. Compute IST day-of-year rotation across all 3 tracks
  const dayOfYear = getIstDayOfYear();
  const defaultSel = getDailyRotatingSelection(dayOfYear);
  console.log(`🎯 Today's Default Rotation: ${defaultSel.track.emoji} ${defaultSel.track.name} -> Topic ${defaultSel.topic.day}: ${defaultSel.topic.title}`);

  // 3. Fetch Registered Subscribed Users
  const activeUsers = await getSubscribedUsers(auth, db);
  console.log(`📬 Qualified recipient count: ${activeUsers.length}`);

  if (activeUsers.length === 0) {
    console.log('ℹ️ No subscribed recipients found. Exiting cleanly.');
    return;
  }

  // 4. Create Nodemailer Transporter
  let transporter = null;
  if (!IS_DRY_RUN) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD.replace(/\s+/g, '')
      }
    });

    try {
      await transporter.verify();
      console.log('✅ Gmail SMTP connection verified successfully.');
    } catch (err) {
      console.error('❌ Failed to authenticate with Gmail SMTP:', err.message);
      console.error('👉 Make sure GMAIL_APP_PASSWORD is set in GitHub Secrets using a Google Account App Password.');
      process.exit(1);
    }
  }

  // 5. Dispatch to each active user
  let successCount = 0;
  let failCount = 0;

  for (const user of activeUsers) {
    const { track, topic } = getRecommendedSelectionForUser(user, dayOfYear);
    const { html, text, unsubscribeUrl } = generateEmailContent(user, track, topic);

    const mailOptions = {
      from: `"QA & SDET Quest Dojo" <${GMAIL_USER}>`,
      to: user.email,
      replyTo: GMAIL_USER,
      subject: `${topic.emoji} [${track.name}] Topic ${topic.day}: ${topic.title} Challenge! ⚡`,
      text,
      html,
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
      }
    };

    if (IS_DRY_RUN) {
      console.log(`[DRY-RUN] Would send to: ${user.email} (${user.displayName}) | Track: ${track.name} | Topic ${topic.day}: ${topic.title}`);
      console.log(`[DRY-RUN] Subject: ${mailOptions.subject}`);
      console.log(`[DRY-RUN] Unsubscribe link: ${unsubscribeUrl}`);
      successCount++;
    } else {
      try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Sent email to ${user.email} (${track.name} - Topic ${topic.day}: ${topic.title}): messageId=${info.messageId}`);
        successCount++;
      } catch (err) {
        console.error(`❌ Failed to send email to ${user.email}:`, err.message);
        failCount++;
      }
    }
  }

  console.log('==================================================');
  console.log(`🎉 Daily reminder execution finished.`);
  console.log(`📊 Sent: ${successCount} | Failed: ${failCount} | Total Candidates: ${activeUsers.length}`);
  console.log('==================================================');
}

main().catch(err => {
  console.error('💥 Fatal error in reminder dispatcher:', err);
  process.exit(1);
});
