import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { state, runtime, createEmptyTrackProgress, getStorageKey, getTodayDateStr } from './state.js?v=4';
import { TRACKS, getTrack } from './tracks/index.js?v=4';
import { playSound, showToast } from './audio-fx.js?v=4';
import { updateSettingsUI } from './gemini.js?v=4';

const DEFAULT_FIREBASE_CONFIG = {
  projectId: "playwrightquestquizz",
  appId: "1:217377341573:web:863b15da7a1ab27e2729ec",
  storageBucket: "playwrightquestquizz.firebasestorage.app",
  apiKey: "AIzaSyBOkq1NAGpo0NpvHSO7eh3MAgMw0EJDMow",
  authDomain: "playwrightquestquizz.firebaseapp.com",
  messagingSenderId: "217377341573",
  measurementId: "G-FFL1BNRWGP"
};

let uiCallbacks = {
  onAuthSignedIn: () => {},
  onAuthSignedOut: () => {},
  onCloudSyncUpdate: () => {}
};

export function registerSyncCallbacks(callbacks) {
  uiCallbacks = { ...uiCallbacks, ...callbacks };
}

export function mergeQuizLists(localList, cloudList) {
  const map = new Map();
  (localList || []).forEach(q => {
    if (q && q.id && q.completed) map.set(q.id, q);
  });
  (cloudList || []).forEach(cq => {
    if (!cq || !cq.id || !cq.completed) return;
    const existing = map.get(cq.id);
    if (!existing) {
      map.set(cq.id, cq);
    } else {
      const mergedQuestions = cq.questions.map((q, idx) => {
        const localQ = existing.questions[idx];
        return {
          ...q,
          isBookmarked: !!(q.isBookmarked || localQ?.isBookmarked)
        };
      });
      map.set(cq.id, { ...cq, questions: mergedQuestions });
    }
  });
  return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function mergeTrackProgress(localTp, cloudTp, legacyCompletedDays) {
  const out = createEmptyTrackProgress();
  TRACKS.forEach(t => {
    const a = Array.isArray(localTp?.[t.id]) ? localTp[t.id] : [];
    const b = Array.isArray(cloudTp?.[t.id]) ? cloudTp[t.id] : [];
    const extra = t.id === 'playwright' && Array.isArray(legacyCompletedDays) ? legacyCompletedDays : [];
    out[t.id] = Array.from(new Set([...a, ...b, ...extra])).map(Number).filter(n => !Number.isNaN(n));
  });
  return out;
}

export function loadLocalUserData() {
  if (!runtime.currentUser) return;
  try {
    const rawProfile = localStorage.getItem(getStorageKey('profile'));
    const storedEmailPref = localStorage.getItem('playwright_quest_email_notifications');
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile);
      const legacyDays = Array.isArray(parsed.completedDays) ? parsed.completedDays : [];
      const trackProgress = mergeTrackProgress(parsed.trackProgress, null, legacyDays);
      state.profile = {
        xp: parsed.xp || 0,
        streak: parsed.streak || 0,
        lastQuizDate: parsed.lastQuizDate || null,
        completedDays: trackProgress.playwright,
        trackProgress,
        totalAnswered: parsed.totalAnswered || 0,
        totalCorrect: parsed.totalCorrect || 0,
        emailNotifications: parsed.emailNotifications !== undefined
          ? parsed.emailNotifications
          : (storedEmailPref !== 'false')
      };
    }
    let loadedList = [];
    const rawQuizzes = localStorage.getItem(getStorageKey('quizzes'));
    if (rawQuizzes) {
      const parsed = JSON.parse(rawQuizzes);
      loadedList = Array.isArray(parsed)
        ? parsed.filter(q => q && q.completed).map(q => ({ ...q, trackId: q.trackId || 'playwright' }))
        : [];
    }
    const guestQuizzesRaw = localStorage.getItem('playwright_quest_guest_quizzes');
    if (guestQuizzesRaw) {
      try {
        const guestParsed = JSON.parse(guestQuizzesRaw);
        if (Array.isArray(guestParsed) && guestParsed.length > 0) {
          loadedList = mergeQuizLists(
            loadedList,
            guestParsed.map(q => ({ ...q, trackId: q.trackId || 'playwright' }))
          );
          localStorage.removeItem('playwright_quest_guest_quizzes');
        }
      } catch (e) { }
    }
    state.savedQuizzes = loadedList;
  } catch (e) {
    console.error('Failed to load local user data:', e);
  }
}

export function saveLocalUserData() {
  try {
    localStorage.setItem('playwright_quest_email_notifications', state.profile.emailNotifications === false ? 'false' : 'true');
    if (!runtime.currentUser) return;
    localStorage.setItem(getStorageKey('profile'), JSON.stringify(state.profile));
    localStorage.setItem(getStorageKey('quizzes'), JSON.stringify(state.savedQuizzes));
  } catch (e) {
    console.error('Failed to save local user data:', e);
  }
}

export async function loginWithGoogle() {
  playSound('pop');
  if (!runtime.auth || !runtime.googleProvider) {
    showToast('Authentication is initializing, please click again.', 'warning');
    return;
  }
  try {
    const result = await signInWithPopup(runtime.auth, runtime.googleProvider);
    const name = result.user.displayName ? result.user.displayName.split(' ')[0] : 'Hero';
    showToast(`Welcome to the Dojo, ${name}! 🥋`, 'success');
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    if (error.code === 'auth/popup-closed-by-user') {
      showToast('Sign-in cancelled.', 'info');
      return;
    }
    if (error.code === 'auth/unauthorized-domain') {
      showToast('Domain not authorized in Firebase Console > Auth > Settings > Authorized Domains', 'warning');
    } else {
      showToast(`Sign in error: ${error.message || error.code}`, 'warning');
    }
  }
}

export async function logoutUser() {
  playSound('pop');
  if (!runtime.auth) return;
  try {
    await signOut(runtime.auth);
    showToast('Logged out of Test Mastery Dojo.', 'info');
  } catch (error) {
    console.error('Logout error:', error);
  }
}

export async function uploadQuizDoc(uid, quizObj) {
  const db = runtime.db;
  if (!db || !uid || !quizObj || !quizObj.completed) return;
  const payload = {
    id: quizObj.id,
    trackId: quizObj.trackId || 'playwright',
    dayNumber: quizObj.dayNumber || 1,
    topicTitle: quizObj.topicTitle || '',
    date: quizObj.date || getTodayDateStr(),
    createdAt: quizObj.createdAt || Date.now(),
    questionCount: quizObj.questionCount || quizObj.questions?.length || 0,
    score: quizObj.score || 0,
    completed: true,
    questionsJson: JSON.stringify(quizObj.questions || [])
  };
  try {
    const canonicalRef = doc(db, 'users', uid, 'quizzes', quizObj.id);
    await setDoc(canonicalRef, payload, { merge: true });
  } catch (e) {
    console.warn('Standard path write notice:', e);
  }
  try {
    const fallbackRef = doc(db, 'artifacts', runtime.appId, 'users', uid, 'quizzes', quizObj.id);
    await setDoc(fallbackRef, payload, { merge: true });
  } catch (e) { }
}

export async function saveProfileToCloud() {
  saveLocalUserData();
  const db = runtime.db;
  const user = runtime.currentUser;
  if (!user || !db) return;

  const isSubscribed = state.profile.emailNotifications !== false;
  const tp = mergeTrackProgress(state.profile.trackProgress, null, state.profile.completedDays);
  state.profile.trackProgress = tp;
  state.profile.completedDays = tp.playwright;

  const payload = {
    ...state.profile,
    email: user.email || '',
    displayName: user.displayName || '',
    emailNotifications: isSubscribed,
    updatedAt: Date.now()
  };

  try {
    await setDoc(doc(db, 'users', user.uid, 'profile', 'stats'), payload, { merge: true });
  } catch (err) { }
  try {
    await setDoc(doc(db, 'artifacts', runtime.appId, 'users', user.uid, 'profile', 'stats'), payload, { merge: true });
  } catch (err) { }

  if (user.email) {
    const emailKey = user.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    if (!isSubscribed) {
      try {
        await setDoc(doc(db, 'unsubscribes', emailKey), {
          email: user.email.toLowerCase(),
          uid: user.uid,
          unsubscribed: true,
          unsubscribedAt: Date.now()
        }, { merge: true });
      } catch (_) { }
    } else {
      localStorage.removeItem('playwright_quest_unsubscribed_email');
      try {
        await deleteDoc(doc(db, 'unsubscribes', emailKey));
      } catch (_) {
        try {
          await setDoc(doc(db, 'unsubscribes', emailKey), {
            email: user.email.toLowerCase(),
            uid: user.uid,
            unsubscribed: false,
            resubscribedAt: Date.now()
          }, { merge: true });
        } catch (_) { }
      }
    }
  }
}

export async function saveQuizToCloud(quizObj) {
  if (!quizObj || !quizObj.completed) return;
  const normalized = { ...quizObj, trackId: quizObj.trackId || state.activeTrack || 'playwright' };
  const idx = state.savedQuizzes.findIndex(q => q.id === normalized.id);
  if (idx >= 0) {
    state.savedQuizzes[idx] = normalized;
  } else {
    state.savedQuizzes.unshift(normalized);
  }
  saveLocalUserData();
  if (runtime.currentUser && runtime.db) {
    await uploadQuizDoc(runtime.currentUser.uid, normalized);
  }
}

export async function applyUnsubscribe(email, uid) {
  const targetEmail = (email || localStorage.getItem('playwright_quest_unsubscribed_email') || runtime.currentUser?.email || '').trim().toLowerCase();
  const targetUid = uid || runtime.currentUser?.uid || '';

  state.profile.emailNotifications = false;
  localStorage.setItem('playwright_quest_email_notifications', 'false');
  if (targetEmail) {
    localStorage.setItem('playwright_quest_unsubscribed_email', targetEmail);
  }
  saveLocalUserData();
  updateSettingsUI();

  const modal = document.getElementById('unsubscribe-modal');
  const desc = document.getElementById('unsubscribe-modal-desc');
  if (desc && targetEmail) {
    desc.innerHTML = `<strong>${targetEmail}</strong> has been unsubscribed from daily 9:30 AM IST Dojo reminders.`;
  }
  if (modal) modal.classList.remove('hidden');

  const db = runtime.db;
  if (db && (targetEmail || targetUid)) {
    const emailKey = targetEmail ? targetEmail.replace(/[^a-zA-Z0-9]/g, '_') : targetUid;
    try {
      await setDoc(doc(db, 'unsubscribes', emailKey), {
        email: targetEmail,
        uid: targetUid,
        unsubscribed: true,
        unsubscribedAt: Date.now()
      }, { merge: true });

      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (_) { }
    } catch (err) {
      console.error('Firestore unsubscribe write error:', err);
    }
  }

  if (runtime.currentUser && db) {
    saveProfileToCloud();
  }
}

export function checkUnsubscribeQuery() {
  try {
    const params = new URLSearchParams(window.location.search);
    const trackParam = (params.get('track') || '').trim().toLowerCase();
    const dayParam = parseInt(params.get('day') || params.get('topic') || '', 10);

    const resolvedTrack = TRACKS.some(t => t.id === trackParam) ? getTrack(trackParam).id : state.activeTrack;
    if (trackParam && TRACKS.some(t => t.id === trackParam)) {
      state.activeTrack = resolvedTrack;
    }

    const topicCount = getTrack(resolvedTrack).topics.length;
    if (!isNaN(dayParam) && dayParam >= 1 && dayParam <= topicCount) {
      runtime.pendingDeepLink = { trackId: resolvedTrack, day: dayParam };
    } else if (trackParam && TRACKS.some(t => t.id === trackParam)) {
      runtime.pendingDeepLink = { trackId: resolvedTrack, day: null };
    }

    if (params.get('action') === 'unsubscribe') {
      const rawEmail = (params.get('email') || '').trim();
      const email = rawEmail.toLowerCase();
      const uid = (params.get('uid') || '').trim();
      runtime.pendingUnsubscribe = { email, uid };
      applyUnsubscribe(email, uid);
    } else if (localStorage.getItem('playwright_quest_email_notifications') === 'false') {
      state.profile.emailNotifications = false;
      updateSettingsUI();
    }
  } catch (err) {
    console.warn('Query check error:', err);
  }
}

async function syncWithFirestore(user) {
  const db = runtime.db;
  if (!db || !user) return;
  try {
    saveProfileToCloud();
    if (Array.isArray(state.savedQuizzes) && state.savedQuizzes.length > 0) {
      state.savedQuizzes.forEach(q => {
        if (q && q.completed) {
          uploadQuizDoc(user.uid, q);
        }
      });
    }

    const profileHandler = (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const mergedTp = mergeTrackProgress(
          state.profile.trackProgress,
          data.trackProgress,
          [...(state.profile.completedDays || []), ...(Array.isArray(data.completedDays) ? data.completedDays : [])]
        );
        state.profile = {
          xp: Math.max(state.profile.xp || 0, data.xp || 0),
          streak: Math.max(state.profile.streak || 0, data.streak || 0),
          lastQuizDate: data.lastQuizDate || state.profile.lastQuizDate,
          completedDays: mergedTp.playwright,
          trackProgress: mergedTp,
          totalAnswered: Math.max(state.profile.totalAnswered || 0, data.totalAnswered || 0),
          totalCorrect: Math.max(state.profile.totalCorrect || 0, data.totalCorrect || 0),
          emailNotifications: data.emailNotifications !== undefined ? data.emailNotifications : (state.profile.emailNotifications !== false)
        };
        saveLocalUserData();
        updateSettingsUI();
        uiCallbacks.onCloudSyncUpdate();
      } else {
        saveProfileToCloud();
      }
    };

    try {
      const stdProfileRef = doc(db, 'users', user.uid, 'profile', 'stats');
      onSnapshot(stdProfileRef, profileHandler, () => { });
    } catch (e) { }
    try {
      const altProfileRef = doc(db, 'artifacts', runtime.appId, 'users', user.uid, 'profile', 'stats');
      onSnapshot(altProfileRef, profileHandler, () => { });
    } catch (e) { }

    const processQuizSnapshot = (snapshot) => {
      const loaded = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        let parsedQuestions = [];
        try {
          parsedQuestions = typeof d.questionsJson === 'string'
            ? JSON.parse(d.questionsJson)
            : (Array.isArray(d.questions) ? d.questions : []);
        } catch (e) {
          parsedQuestions = [];
        }
        loaded.push({
          id: docSnap.id,
          trackId: d.trackId || 'playwright',
          dayNumber: d.dayNumber || 1,
          topicTitle: d.topicTitle || '',
          date: d.date || getTodayDateStr(),
          createdAt: d.createdAt || 0,
          questionCount: d.questionCount || parsedQuestions.length,
          score: d.score || 0,
          completed: !!d.completed,
          questions: parsedQuestions
        });
      });

      if (loaded.length > 0) {
        state.savedQuizzes = mergeQuizLists(state.savedQuizzes, loaded);
        saveLocalUserData();
        uiCallbacks.onCloudSyncUpdate();
      }

      const knownCloudIds = new Set(loaded.map(q => q.id));
      state.savedQuizzes.forEach(q => {
        if (q.completed && !knownCloudIds.has(q.id)) {
          uploadQuizDoc(user.uid, q);
        }
      });
    };

    try {
      const stdQuizzesRef = collection(db, 'users', user.uid, 'quizzes');
      onSnapshot(stdQuizzesRef, processQuizSnapshot, () => { });
    } catch (e) { }
    try {
      const altQuizzesRef = collection(db, 'artifacts', runtime.appId, 'users', user.uid, 'quizzes');
      onSnapshot(altQuizzesRef, processQuizSnapshot, () => { });
    } catch (e) { }
  } catch (err) {
    console.warn('Firestore sync notice:', err);
  }
}

export function initFirebase() {
  const config = (typeof __firebase_config !== 'undefined' && __firebase_config)
    ? JSON.parse(__firebase_config)
    : DEFAULT_FIREBASE_CONFIG;

  try {
    const app = initializeApp(config);
    runtime.auth = getAuth(app);
    runtime.googleProvider = new GoogleAuthProvider();
    runtime.googleProvider.setCustomParameters({ prompt: 'select_account' });

    onAuthStateChanged(runtime.auth, (user) => {
      runtime.currentUser = user;
      if (user) {
        loadLocalUserData();
        uiCallbacks.onAuthSignedIn(user);
        syncWithFirestore(user);
      } else {
        state.savedQuizzes = [];
        state.profile = {
          xp: 0,
          streak: 0,
          lastQuizDate: null,
          completedDays: [],
          trackProgress: createEmptyTrackProgress(),
          totalAnswered: 0,
          totalCorrect: 0,
          emailNotifications: localStorage.getItem('playwright_quest_email_notifications') !== 'false'
        };
        state.activeQuiz = null;
        uiCallbacks.onAuthSignedOut();
      }
    });

    try {
      runtime.db = getFirestore(app);
      if (runtime.pendingUnsubscribe) {
        applyUnsubscribe(runtime.pendingUnsubscribe.email, runtime.pendingUnsubscribe.uid);
      } else if (localStorage.getItem('playwright_quest_email_notifications') === 'false') {
        const savedEmail = localStorage.getItem('playwright_quest_unsubscribed_email');
        if (savedEmail) {
          applyUnsubscribe(savedEmail, '');
        }
      }
    } catch (e) {
      console.warn('Firestore initialization deferred:', e);
    }
  } catch (err) {
    console.error('Firebase Auth Init Error:', err);
  }
}
