import {
  state,
  runtime,
  navManager,
  getTodayDateStr,
  getCompletedDays,
  markDayCompleted,
  getRecommendedDay,
  getGeminiModel,
  DEFAULT_GEMINI_MODEL,
  setActiveTrackPref
} from './state.js?v=4';
import { TRACKS, getTrack, getTrackTopics, getTrackFallbackQuestions } from './tracks/index.js?v=4';
import {
  getMascotSVG,
  playSound,
  fireConfetti,
  spawnOptionXpPopup,
  spawnComicBurst,
  escapeHtml,
  highlightCode,
  showToast,
  copyTextToClipboard,
  triggerSpeechAnimation
} from './audio-fx.js?v=4';
import {
  pushNavState,
  updateBackButtonVisibility,
  goBackInApp
} from './navigation.js?v=4';
import {
  generateQuestionsWithGemini,
  openSettingsModal,
  updateSettingsUI
} from './gemini.js?v=4';
import {
  saveProfileToCloud,
  saveQuizToCloud,
  loadLocalUserData
} from './firebase-sync.js?v=4';

export function updateBrandSubtitle() {
  const track = getTrack(state.activeTrack);
  const sub = document.getElementById('brand-subtitle');
  if (sub) sub.textContent = track.headerSubtitle;
}

export function renderTrackPillsInto(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = TRACKS.map(t => {
    const isActive = t.id === state.activeTrack;
    const cls = isActive
      ? 'bg-[#FFD93D] text-[#1E1B4B]'
      : 'bg-white text-[#1E1B4B] hover:bg-[#FFF9DB]';
    const doneCount = getCompletedDays(t.id).length;
    return `
      <button type="button" data-select-track="${t.id}"
        class="comic-btn shrink-0 px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 min-h-[40px] ${cls}">
        <span>${t.emoji}</span>
        <span>${escapeHtml(t.name)}</span>
        <span class="px-1.5 py-0.5 text-[10px] rounded-full border border-[#1E1B4B] ${isActive ? 'bg-white' : 'bg-[#F3F0FF]'}">${doneCount}/14</span>
      </button>
    `;
  }).join('');
}

export function renderLandingTrackPreview() {
  renderTrackPillsInto('landing-track-pills');
  const track = getTrack(state.activeTrack);

  const badgeEl = document.getElementById('landing-syllabus-badge');
  if (badgeEl) badgeEl.textContent = `${track.emoji} ${track.shortTag}`;

  const headingEl = document.getElementById('landing-syllabus-title');
  if (headingEl) headingEl.textContent = `14 Major Topics: ${track.name}`;

  const gridEl = document.getElementById('landing-curriculum-grid');
  if (gridEl) {
    gridEl.innerHTML = track.topics.map(c => `
      <div class="comic-card-sm p-3 bg-[#FFFDF5] flex items-center gap-3">
        <span class="text-2xl shrink-0">${c.emoji}</span>
        <div class="min-w-0">
          <div class="text-[10px] font-extrabold uppercase text-[#845EC2]">${escapeHtml(c.shortTitle)}</div>
          <div class="text-xs sm:text-sm font-bold text-[#1E1B4B] truncate">${escapeHtml(c.title)}</div>
        </div>
      </div>
    `).join('');
  }
}

export function renderLoggedOutView() {
  const mascotEl = document.getElementById('landing-mascot');
  if (mascotEl) mascotEl.innerHTML = getMascotSVG('happy');
  updateBrandSubtitle();
  renderLandingTrackPreview();
}

export function renderHomeTrackCards() {
  const container = document.getElementById('home-track-switcher');
  if (!container) return;

  container.innerHTML = TRACKS.map(t => {
    const isActive = t.id === state.activeTrack;
    const done = getCompletedDays(t.id).length;
    const total = t.topics.length;
    const pct = Math.round((done / total) * 100);
    return `
      <button type="button" data-select-track="${t.id}"
        class="comic-card p-3.5 sm:p-4 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-transform hover:-translate-y-0.5 ${isActive ? 'track-card-active' : 'bg-white hover:bg-[#FFFDF5]'}">
        <div class="flex items-start justify-between gap-2 w-full">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-10 h-10 rounded-xl border-2 border-[#1E1B4B] flex items-center justify-center text-xl shrink-0 shadow-[2px_2px_0_#1E1B4B]" style="background:${t.accentBg}">
              ${t.emoji}
            </span>
            <div class="min-w-0">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-[#845EC2]">${escapeHtml(t.shortTag)} Track</div>
              <div class="font-comic text-sm sm:text-base font-bold text-[#1E1B4B] truncate">${escapeHtml(t.name)}</div>
            </div>
          </div>
          ${isActive
            ? '<span class="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-[#FFD93D] border-2 border-[#1E1B4B] shrink-0">Active</span>'
            : '<span class="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-[#F8F9FA] border border-[#1E1B4B]/40 shrink-0">Switch</span>'
          }
        </div>
        <div class="w-full space-y-1">
          <div class="flex items-center justify-between text-[11px] font-extrabold text-[#1E1B4B]/75">
            <span>Progress</span>
            <span>${done} / ${total} Topics</span>
          </div>
          <div class="w-full h-2.5 bg-[#F4EFE1] border-2 border-[#1E1B4B] rounded-full overflow-hidden">
            <div class="h-full bg-[#6BCB77] rounded-full transition-all" style="width:${Math.max(done > 0 ? 8 : 0, pct)}%"></div>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

export function renderHomePage() {
  if (!runtime.currentUser) return;
  const track = getTrack(state.activeTrack);
  updateBrandSubtitle();

  const homeMascot = document.getElementById('home-mascot');
  if (homeMascot) homeMascot.innerHTML = getMascotSVG(state.profile.streak > 0 ? 'happy' : 'idle');

  const firstName = runtime.currentUser.displayName ? runtime.currentUser.displayName.split(' ')[0] : 'Champion';
  const greetingBadge = document.getElementById('home-user-greeting-badge');
  if (greetingBadge) greetingBadge.textContent = `${firstName} • ${track.shortTag}`;

  const titleEl = document.getElementById('home-greeting-title');
  if (titleEl) {
    titleEl.textContent = state.profile.streak > 0
      ? `Welcome back, ${firstName}! You're on a ${state.profile.streak}-day streak! 🔥`
      : `Welcome back, ${firstName}! Ready for today's ${track.shortName} mission? 🥋`;
  }

  const subEl = document.getElementById('home-greeting-sub');
  if (subEl) {
    subEl.textContent = `Sensei Script has prepared your ${track.fullTitle} challenges. Pick a track below and keep your streak alive!`;
  }

  renderHomeTrackCards();

  const topics = track.topics;
  const recDayNum = getRecommendedDay(track.id);
  const dayObj = topics.find(c => c.day === recDayNum) || topics[0];
  const completedList = getCompletedDays(track.id);
  const isCompleted = completedList.includes(dayObj.day);

  const dayBadge = document.getElementById('home-mission-day-badge');
  if (dayBadge) dayBadge.textContent = `${track.emoji} ${dayObj.emoji} ${dayObj.shortTitle}`;

  const statusBadge = document.getElementById('home-mission-status-badge');
  if (statusBadge) {
    statusBadge.textContent = isCompleted ? '✅ Mastered' : '🔥 Ready to Conquer';
    statusBadge.className = 'px-3 py-1 text-xs font-extrabold rounded-full border-2 border-[#1E1B4B] ' +
      (isCompleted ? 'bg-[#D3F9D8] text-[#1E1B4B]' : 'bg-[#FFF9DB] text-[#1E1B4B]');
  }

  const missionTitle = document.getElementById('home-mission-title');
  if (missionTitle) missionTitle.textContent = dayObj.title;

  const missionDesc = document.getElementById('home-mission-desc');
  if (missionDesc) missionDesc.textContent = dayObj.desc;

  const subtopicsEl = document.getElementById('home-mission-subtopics');
  if (subtopicsEl) {
    subtopicsEl.innerHTML = dayObj.subtopics.map(s =>
      `<span class="px-2.5 py-0.5 rounded-full bg-[#F3F0FF] text-[#1E1B4B] border border-[#1E1B4B] text-[11px] sm:text-xs font-bold"># ${escapeHtml(s)}</span>`
    ).join('');
  }

  const masteredEl = document.getElementById('home-stat-mastered');
  if (masteredEl) masteredEl.textContent = `${completedList.length} / ${topics.length}`;

  const streakEl = document.getElementById('home-stat-streak');
  if (streakEl) streakEl.textContent = `${state.profile.streak} ${state.profile.streak === 1 ? 'Day' : 'Days'}`;

  const xpEl = document.getElementById('home-stat-xp');
  if (xpEl) xpEl.textContent = `${state.profile.xp} XP`;

  const accEl = document.getElementById('home-stat-accuracy');
  if (accEl) {
    const total = state.profile.totalAnswered || 0;
    const correct = state.profile.totalCorrect || 0;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    accEl.textContent = `${pct}%`;
  }

  const tipEl = document.getElementById('home-spotlight-tip');
  if (tipEl) {
    const sampleQ = track.fallbackQuestions[(dayObj.day - 1) % track.fallbackQuestions.length];
    const fallbackTips = track.spotlightTips || [];
    tipEl.textContent = `"${sampleQ?.proTip || fallbackTips[(dayObj.day - 1) % Math.max(1, fallbackTips.length)] || ''}"`;
  }
}

export function updateHeaderStats() {
  document.getElementById('header-xp').textContent = state.profile.xp;
  document.getElementById('header-streak').textContent = state.profile.streak;
  const completedCount = getCompletedDays(state.activeTrack).length;
  const totalCount = getTrackTopics(state.activeTrack).length;
  document.getElementById('map-progress-pill').textContent = `${completedCount}/${totalCount}`;
  document.getElementById('vault-count-pill').textContent = state.savedQuizzes.filter(q => q && q.completed).length;
}

export function switchTrack(trackId, skipHistory = false) {
  const validId = setActiveTrackPref(trackId);
  const track = getTrack(validId);

  if (!skipHistory) playSound('pop');

  state.selectedDay = getRecommendedDay(validId);
  state.vaultDayFilter = 'all';

  updateBrandSubtitle();
  updateHeaderStats();
  renderTrackPillsInto('dojo-track-pills');
  renderTrackPillsInto('map-track-pills');
  renderLandingTrackPreview();
  populateVaultDayFilter();
  renderDayPills();
  selectMissionDay(state.selectedDay, true);
  renderTopicMap();
  renderHomePage();
  renderVault();

  if (!skipHistory && runtime.currentUser) {
    pushNavState({
      track: validId,
      tab: state.activeTab,
      subView: 'launcher',
      day: state.selectedDay,
      qIndex: 0,
      modal: null
    });
  }
}

export function switchTab(tabName, skipHistory = false) {
  playSound('pop');
  state.activeTab = tabName;

  ['home', 'daily', 'map', 'vault'].forEach(t => {
    const view = document.getElementById(`view-${t}`);
    const btn = document.getElementById(`tab-${t}`);
    if (t === tabName) {
      if (view) {
        view.classList.remove('hidden');
        view.classList.remove('animate-pop');
        void view.offsetWidth;
        view.classList.add('animate-pop');
      }
      if (btn) {
        btn.classList.remove('bg-white');
        btn.classList.add('bg-[#38E4FF]', 'tab-active');
      }
    } else {
      if (view) view.classList.add('hidden');
      if (btn) {
        btn.classList.remove('bg-[#38E4FF]', 'tab-active');
        btn.classList.add('bg-white');
      }
    }
  });

  if (tabName === 'home') renderHomePage();
  if (tabName === 'daily') {
    renderTrackPillsInto('dojo-track-pills');
    renderDayPills();
  }
  if (tabName === 'map') renderTopicMap();
  if (tabName === 'vault') {
    populateVaultDayFilter();
    renderVault();
  }

  if (!skipHistory) {
    const dailySubView = state.activeQuiz
      ? (state.activeQuiz.completed ? 'summary' : 'quiz')
      : 'launcher';
    pushNavState({
      track: state.activeTrack,
      tab: tabName,
      subView: tabName === 'daily' ? dailySubView : 'launcher',
      day: state.selectedDay,
      qIndex: state.currentIndex,
      modal: null
    });
  }
}

export function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  document.getElementById('sound-toggle-btn').textContent = state.soundEnabled ? '🔊' : '🔇';
  if (state.soundEnabled) playSound('pop');
}

export function getResolvedVaultTrackFilter() {
  return state.vaultTrackFilter === 'active'
    ? state.activeTrack
    : (state.vaultTrackFilter || 'all');
}

function getVaultFilterLabel(val, trackFilter) {
  if (!val || val === 'all') {
    if (trackFilter === 'all') {
      const totalAll = TRACKS.reduce((sum, t) => sum + t.topics.length, 0);
      return `🌟 All ${totalAll} Topics (All Tracks)`;
    }
    const track = getTrack(trackFilter);
    return `🌟 All ${track.topics.length} Topics (${track.name})`;
  }
  if (String(val).includes(':')) {
    const [tId, dNum] = String(val).split(':');
    const t = getTrack(tId);
    const c = t.topics.find(x => String(x.day) === String(dNum));
    return c ? `${t.emoji} ${c.day}. ${c.shortTitle}` : 'Topic Filter';
  }
  const topics = getTrackTopics(trackFilter === 'all' ? state.activeTrack : trackFilter);
  const c = topics.find(x => String(x.day) === String(val));
  return c ? `${c.day}. ${c.emoji} ${c.shortTitle}` : 'Topic Filter';
}

export function populateVaultDayFilter() {
  const trackFilter = getResolvedVaultTrackFilter();
  const vaultSel = document.getElementById('vault-day-filter');

  if (vaultSel) {
    if (trackFilter === 'all') {
      const totalAll = TRACKS.reduce((sum, t) => sum + t.topics.length, 0);
      vaultSel.innerHTML = `<option value="all">🌟 All ${totalAll} Topics</option>` + TRACKS.map(t =>
        `<optgroup label="${escapeHtml(t.emoji + ' ' + t.name)}">` +
        t.topics.map(c => `<option value="${t.id}:${c.day}">${c.day}. ${c.emoji} ${escapeHtml(c.shortTitle)}</option>`).join('') +
        `</optgroup>`
      ).join('');
    } else {
      const track = getTrack(trackFilter);
      vaultSel.innerHTML = `<option value="all">🌟 All ${track.topics.length} Topics (${escapeHtml(track.name)})</option>` +
        track.topics.map(c => `<option value="${c.day}">${c.day}. ${c.emoji} ${escapeHtml(c.shortTitle)}</option>`).join('');
    }
    const hasVal = Array.from(vaultSel.options).some(opt => opt.value === String(state.vaultDayFilter || 'all'));
    if (!hasVal) state.vaultDayFilter = 'all';
    vaultSel.value = state.vaultDayFilter || 'all';
  }

  const labelEl = document.getElementById('vault-day-filter-btn-label');
  if (labelEl) {
    labelEl.textContent = getVaultFilterLabel(state.vaultDayFilter || 'all', trackFilter);
  }
  updateVaultDayFilterMenuUI();
}

export function updateVaultDayFilterMenuUI() {
  const menu = document.getElementById('vault-day-filter-menu-scroll') || document.getElementById('vault-day-filter-menu');
  if (!menu) return;

  const trackFilter = getResolvedVaultTrackFilter();
  const currentVal = String(state.vaultDayFilter || 'all');

  if (trackFilter === 'all') {
    const totalAll = TRACKS.reduce((sum, t) => sum + t.topics.length, 0);
    const allBtn = `
      <button type="button" data-vault-day-val="all"
        class="w-full text-left px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#1E1B4B] hover:bg-[#FFF9DB] flex items-center justify-between transition-colors ${currentVal === 'all' ? 'bg-[#FFD93D]' : 'bg-white'}">
        <span class="truncate">🌟 All ${totalAll} Topics (All Tracks)</span>
        ${currentVal === 'all' ? '<span class="text-xs shrink-0">✓</span>' : ''}
      </button>
    `;
    const groupsHtml = TRACKS.map(t => `
      <div class="px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#845EC2] bg-[#F8F6FF] border-y border-[#1E1B4B]/15">
        ${t.emoji} ${escapeHtml(t.name)}
      </div>
      ${t.topics.map(c => {
        const val = `${t.id}:${c.day}`;
        return `
          <button type="button" data-vault-day-val="${val}"
            class="w-full text-left px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1E1B4B] hover:bg-[#FFF9DB] flex items-center justify-between gap-2 transition-colors ${currentVal === val ? 'bg-[#FFD93D]' : 'bg-white'}">
            <span class="truncate">${c.day}. ${c.emoji} ${escapeHtml(c.shortTitle)}</span>
            ${currentVal === val ? '<span class="text-xs shrink-0">✓</span>' : ''}
          </button>
        `;
      }).join('')}
    `).join('');
    menu.innerHTML = allBtn + groupsHtml;
  } else {
    const track = getTrack(trackFilter);
    const allItems = [
      { val: 'all', label: `🌟 All ${track.topics.length} Topics (${track.name})` },
      ...track.topics.map(c => ({ val: String(c.day), label: `${c.day}. ${c.emoji} ${c.shortTitle}` }))
    ];

    menu.innerHTML = allItems.map(item => `
      <button type="button" data-vault-day-val="${item.val}"
        class="w-full text-left px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#1E1B4B] hover:bg-[#FFF9DB] flex items-center justify-between gap-2 transition-colors ${currentVal === item.val ? 'bg-[#FFD93D]' : 'bg-white'}">
        <span class="truncate">${escapeHtml(item.label)}</span>
        ${currentVal === item.val ? '<span class="text-xs shrink-0">✓</span>' : ''}
      </button>
    `).join('');
  }
}

export function setVaultDayFilter(val) {
  state.vaultDayFilter = String(val);
  const trackFilter = getResolvedVaultTrackFilter();
  const vaultSel = document.getElementById('vault-day-filter');
  const labelEl = document.getElementById('vault-day-filter-btn-label');
  const menu = document.getElementById('vault-day-filter-menu');
  const trigger = document.getElementById('vault-day-filter-btn');
  const arrow = document.getElementById('vault-day-filter-arrow');

  if (vaultSel) vaultSel.value = String(val);
  if (labelEl) labelEl.textContent = getVaultFilterLabel(val, trackFilter);

  if (menu) {
    menu.classList.add('hidden');
    if (arrow) arrow.textContent = '▼';
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  updateVaultDayFilterMenuUI();
  renderVault();
}

export function renderDayPills() {
  const strip = document.getElementById('day-pills-container');
  if (!strip) return;

  const topics = getTrackTopics(state.activeTrack);
  const completedList = getCompletedDays(state.activeTrack);

  strip.innerHTML = topics.map(c => {
    const isSelected = c.day === state.selectedDay;
    const isDone = completedList.includes(c.day);
    const bg = isSelected
      ? 'bg-[#FFD93D] text-[#1E1B4B]'
      : isDone
        ? 'bg-[#D3F9D8] text-[#1E1B4B]'
        : 'bg-white text-[#1E1B4B]';

    return `
      <button id="day-pill-${c.day}" type="button" data-day="${c.day}"
        class="comic-btn shrink-0 px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 min-h-[44px] ${bg}">
        <span>${c.emoji}</span>
        <span>${escapeHtml(c.shortTitle)}</span>
        ${isDone ? '<span class="text-xs">✅</span>' : ''}
      </button>
    `;
  }).join('');
}

export function selectMissionDay(dayNum, skipHistory = false) {
  if (state.selectedDay !== dayNum && !skipHistory) playSound('pop');
  const track = getTrack(state.activeTrack);
  const topics = track.topics;
  state.selectedDay = dayNum;
  const dayObj = topics.find(c => c.day === dayNum) || topics[0];

  renderTrackPillsInto('dojo-track-pills');
  renderDayPills();
  const activePill = document.getElementById(`day-pill-${dayObj.day}`);
  if (activePill && typeof activePill.scrollIntoView === 'function') {
    activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  document.getElementById('mobile-day-indicator').textContent = `Topic: ${dayObj.shortTitle}`;
  document.getElementById('mission-day-pill').textContent = `${track.emoji} ${dayObj.emoji} ${dayObj.shortTitle}`;
  document.getElementById('mission-title').textContent = dayObj.title;
  document.getElementById('mission-desc').textContent = dayObj.desc;

  const isCompleted = getCompletedDays(track.id).includes(dayObj.day);
  const statusPill = document.getElementById('mission-status-pill');
  if (isCompleted) {
    statusPill.textContent = '✅ Mastered (Replay for New Qs)';
    statusPill.className = 'px-3 py-1 bg-[#D3F9D8] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]';
  } else {
    statusPill.textContent = '🔥 Ready to Conquer';
    statusPill.className = 'px-3 py-1 bg-[#FFF9DB] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]';
  }

  document.getElementById('mission-subtopics').innerHTML = dayObj.subtopics.map(st =>
    `<span class="px-2.5 py-1 bg-[#F3F0FF] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]"># ${escapeHtml(st)}</span>`
  ).join('');

  document.getElementById('launcher-speech').textContent =
    `"${dayObj.title}! Expect realistic ${track.codeLangLabel} scenarios, tricky interview traps, and crisp Pro Tips."`;
  triggerSpeechAnimation('launcher-speech-box');

  const helperNote = document.getElementById('launcher-helper-note');
  if (helperNote) {
    helperNote.textContent = `💡 Includes Conceptual Deep-Dives, ${track.codeLangLabel} Scenarios & Interview Questions — auto-saved to your Q&A Vault!`;
  }

  if (!skipHistory && state.activeTab === 'daily' && !state.activeQuiz) {
    pushNavState({ track: track.id, tab: 'daily', subView: 'launcher', day: dayObj.day, qIndex: 0, modal: null });
  }
}

export function setQuestionCount(cnt) {
  playSound('pop');
  state.questionCount = cnt;
  const btn10 = document.getElementById('count-btn-10');
  const btn12 = document.getElementById('count-btn-12');
  if (cnt === 10) {
    btn10.classList.add('bg-[#FFD93D]'); btn10.classList.remove('bg-white');
    btn12.classList.add('bg-white'); btn12.classList.remove('bg-[#FFD93D]');
  } else {
    btn12.classList.add('bg-[#FFD93D]'); btn12.classList.remove('bg-white');
    btn10.classList.add('bg-white'); btn10.classList.remove('bg-[#FFD93D]');
  }
}

function buildFallbackQuestions(trackId, count, dayObj) {
  const pool = getTrackFallbackQuestions(trackId);
  return pool.slice(0, count).map((q, i) => ({
    ...q,
    id: `${trackId}-topic${dayObj ? dayObj.day : 1}-instant-${Date.now()}-${i}`,
    topicTag: dayObj ? dayObj.shortTitle : (q.topicTag || 'Core'),
    userAnswer: null,
    isBookmarked: false
  }));
}

export async function startQuiz(useAI = true) {
  playSound('pop');
  const track = getTrack(state.activeTrack);
  const topics = track.topics;
  const dayObj = topics.find(c => c.day === state.selectedDay) || topics[0];
  const count = state.questionCount;

  document.getElementById('daily-launcher').classList.add('hidden');
  document.getElementById('daily-quiz-summary').classList.add('hidden');
  document.getElementById('daily-quiz-active').classList.add('hidden');

  let questions = [];
  const actualDay = dayObj.day;
  const actualTitle = dayObj.title;

  if (useAI) {
    document.getElementById('daily-loading').classList.remove('hidden');
    document.getElementById('loading-mascot').innerHTML = getMascotSVG('thinking');
    const loadingPhrases = [
      `Crafting ${count} ${track.name} questions for ${dayObj.shortTitle}...`,
      `Injecting sneaky real-world QA & interview traps...`,
      `Polishing detailed explanations & Pro Tips...`
    ];
    let pIdx = 0;
    document.getElementById('loading-status-text').textContent = loadingPhrases[0];
    const phraseTimer = setInterval(() => {
      pIdx = (pIdx + 1) % loadingPhrases.length;
      document.getElementById('loading-status-text').textContent = loadingPhrases[pIdx];
    }, 2200);

    try {
      questions = await generateQuestionsWithGemini(track.id, dayObj, count);
      clearInterval(phraseTimer);
      document.getElementById('daily-loading').classList.add('hidden');
    } catch (err) {
      clearInterval(phraseTimer);
      document.getElementById('daily-loading').classList.add('hidden');
      console.error('Gemini quiz generation failed:', err);

      document.getElementById('daily-launcher').classList.remove('hidden');

      const modal = document.getElementById('modal-ai-fail');
      const msg = document.getElementById('ai-fail-message');
      const activeModel = getGeminiModel() || DEFAULT_GEMINI_MODEL;
      if (msg) {
        msg.innerHTML = `Not able to generate AI questions with <strong>${escapeHtml(activeModel)}</strong>.<br><br><strong>Not able to generate questions. Try this Instant Quiz!</strong>`;
      }
      if (modal) modal.classList.remove('hidden');

      showToast('Not able to generate questions. Try this Instant Quiz!', 'warning');
      return;
    }
  } else {
    showToast(`Loaded ${track.name} Instant Quiz (${count} Core Questions) for ${dayObj.shortTitle}.`, 'info');
    questions = buildFallbackQuestions(track.id, count, dayObj);
  }

  const quizSession = {
    id: `quiz_${track.id}_topic${actualDay}_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    trackId: track.id,
    dayNumber: actualDay,
    topicTitle: actualTitle,
    date: getTodayDateStr(),
    createdAt: Date.now(),
    questionCount: questions.length,
    score: 0,
    completed: false,
    questions
  };

  state.activeQuiz = quizSession;
  state.currentIndex = 0;
  state.sessionXpEarned = 0;
  state.isAnswered = false;

  document.getElementById('daily-quiz-active').classList.remove('hidden');
  renderCurrentQuestion();
  pushNavState({ track: track.id, tab: 'daily', subView: 'quiz', day: quizSession.dayNumber, qIndex: 0, modal: null });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function renderCurrentQuestion() {
  const quiz = state.activeQuiz;
  if (!quiz || !quiz.questions[state.currentIndex]) return;
  const q = quiz.questions[state.currentIndex];
  const track = getTrack(quiz.trackId || state.activeTrack);
  state.isAnswered = q.userAnswer !== null;

  const dayObj = track.topics.find(c => c.day === quiz.dayNumber);
  document.getElementById('quiz-day-tag').textContent = dayObj
    ? `${track.emoji} ${dayObj.shortTitle.toUpperCase()}`
    : `${track.emoji} TOPIC ${quiz.dayNumber}`;
  document.getElementById('quiz-counter').textContent = `Question ${state.currentIndex + 1} of ${quiz.questions.length}`;
  document.getElementById('quiz-live-score').textContent = `Score: ${quiz.score}`;
  const pct = Math.round(((state.currentIndex + (state.isAnswered ? 1 : 0)) / quiz.questions.length) * 100);
  document.getElementById('quiz-progress-fill').style.width = `${Math.max(8, pct)}%`;

  const prevBtn = document.getElementById('btn-prev-question');
  const prevBtnBottom = document.getElementById('btn-prev-question-bottom');
  prevBtn.disabled = state.currentIndex === 0;
  prevBtnBottom.disabled = state.currentIndex === 0;

  const mascotMood = !state.isAnswered ? 'idle' : (q.userAnswer === q.correctIndex ? 'happy' : 'oops');
  document.getElementById('quiz-mascot').innerHTML = getMascotSVG(mascotMood);
  const prompts = [
    `"Read carefully! Think like a Senior ${track.shortName} Engineer."`,
    `"Spot the subtle edge case or trap hiding in the options!"`,
    `"Lock in your best answer—then check the detailed breakdown below."`,
    `"How would you defend this choice in a Principal SDET review?"`
  ];
  document.getElementById('quiz-mascot-speech').textContent = state.isAnswered
    ? (q.userAnswer === q.correctIndex
      ? `"Nailed it! Review the detailed breakdown & Pro Tip below."`
      : `"Great learning moment! Check the detailed breakdown below."`)
    : prompts[state.currentIndex % prompts.length];
  triggerSpeechAnimation('quiz-speech-box');

  const diffBadge = document.getElementById('q-difficulty-badge');
  diffBadge.textContent = q.difficulty;
  diffBadge.className = 'px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-extrabold rounded-full border-2 border-[#1E1B4B] ' + (
    q.difficulty === 'Senior Interview' ? 'bg-[#E63946] text-white' :
      q.difficulty === 'Tricky' ? 'bg-[#FFD93D] text-[#1E1B4B]' :
        'bg-[#6BCB77] text-[#1E1B4B]'
  );

  document.getElementById('q-type-badge').textContent = q.type;
  document.getElementById('q-topic-badge').textContent = `# ${q.topicTag}`;

  updateBookmarkBtnUI(q.isBookmarked);
  document.getElementById('q-text').textContent = q.question;

  const codeFilenameEl = document.getElementById('q-code-filename');
  if (codeFilenameEl) codeFilenameEl.textContent = track.codeFilename;

  const codeWrap = document.getElementById('q-code-container');
  if (q.codeSnippet && q.codeSnippet.trim().length > 0) {
    codeWrap.classList.remove('hidden');
    document.getElementById('q-code-content').innerHTML = highlightCode(q.codeSnippet);
  } else {
    codeWrap.classList.add('hidden');
  }

  const letters = ['A', 'B', 'C', 'D'];
  const optionsEl = document.getElementById('q-options');
  optionsEl.innerHTML = q.options.map((opt, idx) => `
    <button id="opt-btn-${idx}" type="button" data-option-idx="${idx}"
      style="animation-delay: ${idx * 65}ms"
      class="option-btn animate-option-in w-full p-3.5 sm:p-4 flex items-start gap-3">
      <span class="shrink-0 w-8 h-8 rounded-xl bg-[#FFF9DB] border-2 border-[#1E1B4B] font-comic font-bold text-sm flex items-center justify-center text-[#1E1B4B]">
        ${letters[idx]}
      </span>
      <span class="text-sm sm:text-base font-bold text-[#1E1B4B] leading-snug pt-0.5 flex-1 min-w-0 break-words">
        ${escapeHtml(opt)}
      </span>
      <span id="opt-status-${idx}" class="shrink-0 text-lg font-bold"></span>
    </button>
  `).join('');

  if (q.userAnswer !== null) {
    const isCorrect = q.userAnswer === q.correctIndex;
    q.options.forEach((_, idx) => {
      const btn = document.getElementById(`opt-btn-${idx}`);
      const icon = document.getElementById(`opt-status-${idx}`);
      btn.disabled = true;
      if (idx === q.correctIndex) {
        btn.classList.add('opt-correct');
        icon.textContent = '✅';
      } else if (idx === q.userAnswer && !isCorrect) {
        btn.classList.add('opt-wrong');
        icon.textContent = '❌';
      } else {
        btn.classList.add('opt-dim');
      }
    });
    document.getElementById('q-nav-hint').textContent = 'Answered! Scroll down for breakdown';
    renderAnswerBreakdownCard(q, isCorrect, quiz.questions.length, track);
  } else {
    document.getElementById('q-nav-hint').textContent = 'Pick an option to reveal the full breakdown';
    document.getElementById('answer-breakdown-card').classList.add('hidden');
  }

  const qCard = document.getElementById('question-card');
  qCard.classList.remove('animate-pop');
  void qCard.offsetWidth;
  qCard.classList.add('animate-pop');
}

function renderAnswerBreakdownCard(q, isCorrect, totalQuestions, track) {
  const banner = document.getElementById('breakdown-banner');
  const heading = document.getElementById('breakdown-heading');
  if (isCorrect) {
    banner.className = 'px-4 sm:px-5 py-3 sm:py-3.5 border-b-[3px] border-[#1E1B4B] flex flex-wrap items-center justify-between gap-2 bg-[#6BCB77]';
    document.getElementById('breakdown-icon').textContent = '🎉';
    heading.textContent = 'Spot On! Detailed Answer Breakdown';
    heading.className = 'text-base sm:text-xl font-bold text-[#1E1B4B]';
    document.getElementById('breakdown-xp-pill').textContent = '+10 XP';
  } else {
    banner.className = 'px-4 sm:px-5 py-3 sm:py-3.5 border-b-[3px] border-[#1E1B4B] flex flex-wrap items-center justify-between gap-2 bg-[#E63946]';
    document.getElementById('breakdown-icon').textContent = '💡';
    heading.textContent = 'Great Learning Moment! Detailed Answer';
    heading.className = 'text-base sm:text-xl font-bold text-white';
    document.getElementById('breakdown-xp-pill').textContent = '+2 XP';
  }

  document.getElementById('breakdown-explanation').textContent = q.explanation;

  const codeLabelEl = document.getElementById('breakdown-code-label');
  if (codeLabelEl && track) codeLabelEl.textContent = track.codeSectionLabel;

  const bpWrap = document.getElementById('breakdown-code-wrap');
  if (q.bestPracticeCode && q.bestPracticeCode.trim().length > 0) {
    bpWrap.classList.remove('hidden');
    document.getElementById('breakdown-code').innerHTML = highlightCode(q.bestPracticeCode);
  } else {
    bpWrap.classList.add('hidden');
  }

  document.getElementById('breakdown-tip').textContent = q.proTip || q.interviewerTip || '';

  const nextBtn = document.getElementById('btn-next-question');
  if (state.currentIndex === totalQuestions - 1) {
    nextBtn.innerHTML = `<span>Finish Quest &amp; Claim Trophy</span> <span>🏆</span>`;
    nextBtn.classList.remove('bg-[#38E4FF]');
    nextBtn.classList.add('bg-[#FFD93D]');
  } else {
    nextBtn.innerHTML = `<span>Next Question</span> <span>➡️</span>`;
    nextBtn.classList.remove('bg-[#FFD93D]');
    nextBtn.classList.add('bg-[#38E4FF]');
  }

  const breakdownCard = document.getElementById('answer-breakdown-card');
  breakdownCard.classList.remove('hidden', 'animate-slide-reveal');
  void breakdownCard.offsetWidth;
  breakdownCard.classList.add('animate-slide-reveal');
}

export function selectAnswer(selectedIdx) {
  if (state.isAnswered || !state.activeQuiz) return;
  state.isAnswered = true;

  const quiz = state.activeQuiz;
  const track = getTrack(quiz.trackId || state.activeTrack);
  const q = quiz.questions[state.currentIndex];
  q.userAnswer = selectedIdx;

  const isCorrect = selectedIdx === q.correctIndex;
  const xpGain = isCorrect ? 10 : 2;
  state.sessionXpEarned += xpGain;
  state.profile.xp += xpGain;
  state.profile.totalAnswered += 1;

  const clickedBtn = document.getElementById(`opt-btn-${selectedIdx}`);

  if (isCorrect) {
    quiz.score += 1;
    state.profile.totalCorrect += 1;
    playSound('correct');
    spawnOptionXpPopup(clickedBtn, 10);
  } else {
    playSound('wrong');
  }

  spawnComicBurst(isCorrect, clickedBtn);
  updateHeaderStats();
  document.getElementById('quiz-live-score').textContent = `Score: ${quiz.score}`;
  document.getElementById('q-nav-hint').textContent = 'Answered! Check the breakdown below';

  const pct = Math.round(((state.currentIndex + 1) / quiz.questions.length) * 100);
  document.getElementById('quiz-progress-fill').style.width = `${Math.max(8, pct)}%`;

  q.options.forEach((_, idx) => {
    const btn = document.getElementById(`opt-btn-${idx}`);
    const icon = document.getElementById(`opt-status-${idx}`);
    btn.disabled = true;

    if (idx === q.correctIndex) {
      btn.classList.add('opt-correct');
      icon.textContent = '✅';
    } else if (idx === selectedIdx && !isCorrect) {
      btn.classList.add('opt-wrong');
      icon.textContent = '❌';
    } else {
      btn.classList.add('opt-dim');
    }
  });

  if (isCorrect) {
    document.getElementById('quiz-mascot').innerHTML = getMascotSVG('happy');
    const cheers = [
      `"BOOM! Nailed it! Check the Pro Tip below to lock in the best practice."`,
      `"Spot on! Clean Principal SDET instinct right there!"`,
      `"Awesome job! That's exactly what senior QA teams expect."`
    ];
    document.getElementById('quiz-mascot-speech').textContent = cheers[state.currentIndex % cheers.length];
  } else {
    document.getElementById('quiz-mascot').innerHTML = getMascotSVG('oops');
    document.getElementById('quiz-mascot-speech').textContent =
      `"Ooh, tricky one! Better to catch that trap here than in an interview. Read the full breakdown below!"`;
  }
  triggerSpeechAnimation('quiz-speech-box');

  renderAnswerBreakdownCard(q, isCorrect, quiz.questions.length, track);

  const breakdownCard = document.getElementById('answer-breakdown-card');
  setTimeout(() => {
    breakdownCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 90);

  saveProfileToCloud();
}

export function toggleCurrentBookmark() {
  if (!state.activeQuiz) return;
  playSound('pop');
  const q = state.activeQuiz.questions[state.currentIndex];
  q.isBookmarked = !q.isBookmarked;
  updateBookmarkBtnUI(q.isBookmarked);
  if (state.activeQuiz.completed) {
    saveQuizToCloud(state.activeQuiz);
  }
  showToast(q.isBookmarked ? '⭐ Saved to Bookmarks!' : 'Removed from Bookmarks', 'info');
}

function updateBookmarkBtnUI(isBookmarked) {
  const btn = document.getElementById('q-bookmark-btn');
  const icon = document.getElementById('q-bookmark-icon');
  const label = document.getElementById('q-bookmark-label');
  if (isBookmarked) {
    btn.classList.remove('bg-white');
    btn.classList.add('bg-[#FFD93D]');
    icon.textContent = '⭐';
    label.textContent = 'Saved';
  } else {
    btn.classList.remove('bg-[#FFD93D]');
    btn.classList.add('bg-white');
    icon.textContent = '☆';
    label.textContent = 'Save';
  }
}

export function prevQuestion() {
  if (!state.activeQuiz || state.currentIndex <= 0) return;
  playSound('pop');
  state.currentIndex--;
  renderCurrentQuestion();
  pushNavState({ track: state.activeQuiz.trackId || state.activeTrack, tab: 'daily', subView: 'quiz', day: state.activeQuiz.dayNumber, qIndex: state.currentIndex, modal: null });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function nextQuestion() {
  if (!state.activeQuiz) return;
  playSound('pop');
  const quiz = state.activeQuiz;
  if (state.currentIndex < quiz.questions.length - 1) {
    state.currentIndex++;
    renderCurrentQuestion();
    pushNavState({ track: quiz.trackId || state.activeTrack, tab: 'daily', subView: 'quiz', day: quiz.dayNumber, qIndex: state.currentIndex, modal: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    completeQuizSession();
  }
}

function completeQuizSession() {
  const quiz = state.activeQuiz;
  const trackId = quiz.trackId || state.activeTrack;
  quiz.completed = true;

  const today = getTodayDateStr();
  if (state.profile.lastQuizDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (state.profile.lastQuizDate === yStr) {
      state.profile.streak += 1;
    } else {
      state.profile.streak = 1;
    }
    state.profile.lastQuizDate = today;
  }

  const isFirstCompletion = markDayCompleted(trackId, quiz.dayNumber);
  if (isFirstCompletion) {
    state.profile.xp += 30;
    state.sessionXpEarned += 30;
  }

  saveQuizToCloud(quiz);
  saveProfileToCloud();
  updateHeaderStats();

  document.getElementById('daily-quiz-active').classList.add('hidden');
  document.getElementById('daily-quiz-summary').classList.remove('hidden');
  document.getElementById('summary-mascot').innerHTML = getMascotSVG('celebrate');

  const acc = Math.round((quiz.score / quiz.questions.length) * 100);
  document.getElementById('summary-title').textContent = `${quiz.topicTitle || 'Topic'} Conquered!`;
  document.getElementById('summary-score').textContent = `${quiz.score}/${quiz.questions.length}`;
  document.getElementById('summary-xp').textContent = `+${state.sessionXpEarned}`;
  document.getElementById('summary-accuracy').textContent = `${acc}%`;

  const letters = ['A', 'B', 'C', 'D'];
  document.getElementById('summary-review-list').innerHTML = quiz.questions.map((q, i) => {
    const ok = q.userAnswer === q.correctIndex;
    const tipText = q.proTip || q.interviewerTip || '';
    return `
      <div class="p-3.5 rounded-2xl border-2 border-[#1E1B4B] ${ok ? 'bg-[#EBFBEE]' : 'bg-[#FFF5F5]'}">
        <div class="flex items-start justify-between gap-2">
          <p class="text-sm font-bold text-[#1E1B4B] break-words">
            <span class="mr-1">${ok ? '✅' : '❌'}</span> Q${i + 1}. ${escapeHtml(q.question)}
          </p>
          <span class="shrink-0 text-xs font-extrabold px-2 py-0.5 rounded-full bg-white border border-[#1E1B4B]">
            Ans: ${letters[q.correctIndex]}
          </span>
        </div>
        <p class="text-xs font-semibold text-[#1E1B4B]/80 mt-1.5 break-words">💡 <strong>Pro Tip:</strong> ${escapeHtml(tipText)}</p>
      </div>
    `;
  }).join('');

  playSound('fanfare');
  fireConfetti();
  pushNavState({ track: trackId, tab: 'daily', subView: 'summary', day: quiz.dayNumber, qIndex: state.currentIndex, modal: null });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function confirmExitQuiz() {
  playSound('pop');
  document.getElementById('exit-modal').classList.remove('hidden');
  pushNavState({ track: state.activeQuiz?.trackId || state.activeTrack, tab: 'daily', subView: 'quiz', day: state.activeQuiz?.dayNumber || state.selectedDay, qIndex: state.currentIndex, modal: 'exit' });
}

export function closeExitModal() {
  playSound('pop');
  document.getElementById('exit-modal').classList.add('hidden');
  const top = navManager.stack[navManager.stack.length - 1];
  if (top && top.modal === 'exit') {
    goBackInApp();
  }
}

export function executeExitQuiz() {
  playSound('pop');
  document.getElementById('exit-modal').classList.add('hidden');
  resetToLauncher();
}

export function resetToLauncher(skipHistory = false) {
  state.activeQuiz = null;
  document.getElementById('daily-quiz-active').classList.add('hidden');
  document.getElementById('daily-quiz-summary').classList.add('hidden');
  document.getElementById('daily-loading').classList.add('hidden');
  document.getElementById('daily-launcher').classList.remove('hidden');
  selectMissionDay(state.selectedDay, true);
  if (!skipHistory) {
    pushNavState({ track: state.activeTrack, tab: 'daily', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null });
  }
}

export function goToNextDayQuest() {
  playSound('pop');
  const total = getTrackTopics(state.activeTrack).length;
  const nextDay = state.selectedDay < total ? state.selectedDay + 1 : 1;
  resetToLauncher(true);
  selectMissionDay(nextDay);
}

export function renderTopicMap() {
  const mascotEl = document.getElementById('map-mascot');
  if (mascotEl) mascotEl.innerHTML = getMascotSVG('idle');

  renderTrackPillsInto('map-track-pills');

  const track = getTrack(state.activeTrack);
  const topics = track.topics;
  const completedList = getCompletedDays(track.id);

  const mapHeading = document.getElementById('map-heading-title');
  if (mapHeading) mapHeading.textContent = `${track.fullTitle} Roadmap`;

  const mapDesc = document.getElementById('map-heading-desc');
  if (mapDesc) mapDesc.textContent = `${topics.length} structured topics for ${track.name}—master every concept step by step.`;

  const grid = document.getElementById('topic-map-grid');
  if (!grid) return;
  const recommendedDay = getRecommendedDay(track.id);
  document.getElementById('map-mastered-count').textContent = `${completedList.length} / ${topics.length}`;

  grid.innerHTML = topics.map(c => {
    const isDone = completedList.includes(c.day);
    const isTodayPick = c.day === recommendedDay;
    const dayQuizzes = state.savedQuizzes.filter(q => (q.trackId || 'playwright') === track.id && q.dayNumber === c.day);
    const bestScore = dayQuizzes.length > 0
      ? Math.max(...dayQuizzes.map(q => Math.round((q.score / Math.max(1, q.questionCount)) * 100)))
      : null;

    const cardBg = isDone ? 'bg-[#F0FFF4]' : isTodayPick ? 'bg-[#FFFDF0]' : 'bg-white';
    const badgeHtml = isDone
      ? `<span class="px-2.5 py-0.5 bg-[#6BCB77] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]">✅ Mastered${bestScore !== null ? ` • ${bestScore}%` : ''}</span>`
      : isTodayPick
        ? `<span class="px-2.5 py-0.5 bg-[#FFD93D] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]">🔥 Up Next</span>`
        : `<span class="px-2.5 py-0.5 bg-[#F3F0FF] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]">🎯 Ready</span>`;

    return `
      <div class="comic-card p-4 sm:p-5 flex flex-col justify-between gap-3.5 ${cardBg}">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-2">
              <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFD93D] border-2 border-[#1E1B4B] flex items-center justify-center text-lg sm:text-xl shadow-[2px_2px_0_#1E1B4B]">
                ${c.emoji}
              </span>
              <span class="font-comic text-xs sm:text-sm font-bold uppercase text-[#845EC2] tracking-wide">${escapeHtml(c.shortTitle)}</span>
            </div>
            ${badgeHtml}
          </div>
          <h3 class="text-base sm:text-lg font-bold text-[#1E1B4B] leading-snug">${escapeHtml(c.title)}</h3>
          <p class="text-xs sm:text-sm font-semibold text-[#1E1B4B]/75 mt-1.5 leading-relaxed">${escapeHtml(c.desc)}</p>
          <div class="flex flex-wrap gap-1.5 mt-3">
            ${c.subtopics.map(st => `<span class="px-2 py-0.5 text-[11px] font-bold bg-white border border-[#1E1B4B] rounded-lg">${escapeHtml(st)}</span>`).join('')}
          </div>
        </div>
        <button type="button" data-launch-day="${c.day}"
          class="comic-btn w-full py-2.5 text-sm font-bold min-h-[44px] ${isTodayPick ? 'bg-[#845EC2] text-white' : 'bg-[#38E4FF] text-[#1E1B4B]'}">
          ${isDone ? `🔄 Replay: ${escapeHtml(c.shortTitle)}` : `🚀 Start: ${escapeHtml(c.shortTitle)}`}
        </button>
      </div>
    `;
  }).join('');
}

export function launchDayFromMap(dayNum) {
  playSound('pop');
  switchTab('daily', true);
  resetToLauncher(true);
  selectMissionDay(dayNum);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function setVaultTrackFilter(trackFilter) {
  playSound('pop');
  state.vaultTrackFilter = trackFilter;
  state.vaultDayFilter = 'all';
  populateVaultDayFilter();
  renderVault();
}

export function setVaultFilter(filter) {
  playSound('pop');
  state.vaultFilter = filter;
  ['all', 'incorrect', 'bookmarked', 'correct'].forEach(f => {
    const btn = document.getElementById(`vfilter-${f}`);
    if (!btn) return;
    if (f === filter) {
      btn.classList.add('bg-[#FFD93D]');
      btn.classList.remove('bg-white');
    } else {
      btn.classList.remove('bg-[#FFD93D]');
      btn.classList.add('bg-white');
    }
  });
  renderVault();
}

function renderVaultTrackFilterPills() {
  const container = document.getElementById('vault-track-pills');
  if (!container) return;

  const activeTrack = getTrack(state.activeTrack);
  const current = state.vaultTrackFilter || 'active';

  const items = [
    { id: 'active', label: `${activeTrack.emoji} ${activeTrack.name} (Active)` },
    { id: 'all', label: '🌐 All Tracks' },
    ...TRACKS.map(t => ({ id: t.id, label: `${t.emoji} ${t.name}` }))
  ];

  // Deduplicate active vs specific only visually by keeping "All Tracks" + each track pill
  const compactItems = [
    { id: 'all', label: '🌐 All Tracks' },
    ...TRACKS.map(t => ({ id: t.id, label: `${t.emoji} ${t.name}` }))
  ];
  const resolved = current === 'active' ? activeTrack.id : current;

  container.innerHTML = compactItems.map(item => {
    const isSel = resolved === item.id;
    return `
      <button type="button" data-vtrack="${item.id}"
        class="comic-btn px-3 py-1.5 text-xs font-bold min-h-[36px] ${isSel ? 'bg-[#38E4FF] text-[#1E1B4B]' : 'bg-white text-[#1E1B4B]'}">
        ${escapeHtml(item.label)}
      </button>
    `;
  }).join('');
}

export function renderVault() {
  const container = document.getElementById('vault-list');
  if (!container) return;

  renderVaultTrackFilterPills();

  const trackFilterVal = getResolvedVaultTrackFilter();
  const searchInp = document.getElementById('vault-search');
  if (searchInp) {
    searchInp.placeholder = trackFilterVal === 'all'
      ? 'Search across Playwright, Manual QA & Java Automation...'
      : getTrack(trackFilterVal).searchPlaceholder;
  }

  const query = (searchInp?.value || '').trim().toLowerCase();
  const dayFilter = String(state.vaultDayFilter || 'all');

  const completedQuizzes = state.savedQuizzes.filter(quiz => quiz && quiz.completed);

  const matchingQuizzes = completedQuizzes.filter(quiz => {
    const qTrack = quiz.trackId || 'playwright';
    if (trackFilterVal !== 'all' && qTrack !== trackFilterVal) return false;
    if (dayFilter !== 'all') {
      if (dayFilter.includes(':')) {
        const [fTrack, fDay] = dayFilter.split(':');
        if (qTrack !== fTrack || String(quiz.dayNumber) !== String(fDay)) return false;
      } else if (String(quiz.dayNumber) !== String(dayFilter)) {
        return false;
      }
    }
    return true;
  });

  let totalQ = 0;
  let totalBookmarks = 0;
  matchingQuizzes.forEach(quiz => {
    totalQ += quiz.questions.length;
    quiz.questions.forEach(q => { if (q.isBookmarked) totalBookmarks++; });
  });

  document.getElementById('vault-stat-quizzes').textContent = matchingQuizzes.length;
  document.getElementById('vault-stat-questions').textContent = totalQ;
  document.getElementById('vault-stat-bookmarks').textContent = totalBookmarks;

  if (completedQuizzes.length === 0) {
    container.innerHTML = `
      <div class="comic-card p-8 sm:p-10 text-center space-y-3">
        <div class="text-5xl">📚</div>
        <h3 class="text-xl sm:text-2xl font-bold text-[#1E1B4B]">Your Q&amp;A Vault is Empty!</h3>
        <p class="text-sm font-bold text-[#1E1B4B]/70 max-w-md mx-auto">
          Complete a full Quiz in Playwright, Manual Testing, or Java Automation to save all questions, answers &amp; Pro Tips here.
        </p>
        <button type="button" data-goto-daily="true" class="comic-btn px-6 py-3 bg-[#38E4FF] text-[#1E1B4B] font-bold mt-2 min-h-[46px]">
          🎯 Go to Dojo
        </button>
      </div>
    `;
    return;
  }

  const letters = ['A', 'B', 'C', 'D'];
  let renderedSections = 0;

  const html = matchingQuizzes.map(quiz => {
    const qTrack = getTrack(quiz.trackId || 'playwright');

    const matchingQuestions = quiz.questions
      .map((q, qIdx) => ({ q, qIdx }))
      .filter(({ q }) => {
        if (state.vaultFilter === 'incorrect' && (q.userAnswer === null || q.userAnswer === q.correctIndex)) return false;
        if (state.vaultFilter === 'correct' && q.userAnswer !== q.correctIndex) return false;
        if (state.vaultFilter === 'bookmarked' && !q.isBookmarked) return false;

        if (query) {
          const tip = q.proTip || q.interviewerTip || '';
          const hay = `${q.question} ${q.topicTag} ${q.explanation} ${q.codeSnippet} ${tip} ${quiz.topicTitle} ${qTrack.name}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

    if (matchingQuestions.length === 0) return '';
    renderedSections++;

    const qItemsHtml = matchingQuestions.map(({ q, qIdx }) => {
      const cardId = `vq-${quiz.id}-${qIdx}`;
      const isAnswered = q.userAnswer !== null;
      const isCorrect = isAnswered && q.userAnswer === q.correctIndex;
      const statusIcon = !isAnswered ? '⏳' : isCorrect ? '✅' : '❌';
      const tipText = q.proTip || q.interviewerTip || '';

      return `
        <div class="border-[2.5px] border-[#1E1B4B] rounded-2xl bg-white overflow-hidden">
          <div data-toggle-vault-card="${cardId}" class="p-2.5 sm:p-4 flex items-start justify-between gap-2 cursor-pointer hover:bg-[#FFFDF0] transition-colors">
            <div class="flex items-start gap-2 flex-1 min-w-0">
              <span class="text-base sm:text-lg leading-none mt-0.5 shrink-0">${statusIcon}</span>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1 sm:gap-1.5 mb-1">
                  <span class="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold bg-[#F3F0FF] border border-[#1E1B4B] rounded-full">${escapeHtml(q.difficulty)}</span>
                  <span class="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold bg-[#E6FCF5] border border-[#1E1B4B] rounded-full"># ${escapeHtml(q.topicTag)}</span>
                </div>
                <p class="text-xs sm:text-base font-bold text-[#1E1B4B] break-words">${escapeHtml(q.question)}</p>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0 ml-1">
              <button type="button" data-vault-bookmark-quiz="${quiz.id}" data-vault-bookmark-idx="${qIdx}"
                title="Toggle Bookmark"
                class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border-2 border-[#1E1B4B] flex items-center justify-center text-xs sm:text-sm cursor-pointer ${q.isBookmarked ? 'bg-[#FFD93D]' : 'bg-white'}">
                ${q.isBookmarked ? '⭐' : '☆'}
              </button>
              <span id="${cardId}-arrow" class="text-[10px] sm:text-xs font-extrabold text-[#1E1B4B]/60 px-0.5 sm:px-1">▼</span>
            </div>
          </div>

          <div id="${cardId}" class="hidden border-t-2 border-dashed border-[#1E1B4B]/20 p-3.5 sm:p-4 bg-[#FFFDF5] space-y-3.5">
            ${q.codeSnippet ? `
              <div class="code-panel">
                <pre><code>${highlightCode(q.codeSnippet)}</code></pre>
              </div>
            ` : ''}

            <div class="grid grid-cols-1 gap-2">
              ${q.options.map((opt, oIdx) => {
        const isRight = oIdx === q.correctIndex;
        const isUserPick = oIdx === q.userAnswer;
        const cls = isRight
          ? 'bg-[#D3F9D8] border-[#1E1B4B]'
          : isUserPick
            ? 'bg-[#FFE3E3] border-[#1E1B4B]'
            : 'bg-white border-[#1E1B4B]/25';
        return `
                  <div class="px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-start justify-between gap-2 ${cls}">
                    <span class="break-words"><strong>${letters[oIdx]}.</strong> ${escapeHtml(opt)}</span>
                    <span class="shrink-0">${isRight ? '✅' : isUserPick ? '❌' : ''}</span>
                  </div>
                `;
      }).join('')}
            </div>

            <div class="p-3.5 rounded-xl bg-white border-2 border-[#1E1B4B]">
              <div class="text-xs font-extrabold uppercase text-[#845EC2] mb-1">🧠 Detailed Explanation</div>
              <p class="text-xs sm:text-sm font-semibold text-[#1E1B4B] leading-relaxed whitespace-pre-line break-words">${escapeHtml(q.explanation)}</p>
            </div>

            ${q.bestPracticeCode ? `
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-xs font-extrabold uppercase text-[#1E1B4B]/70">💻 ${escapeHtml(qTrack.codeSectionLabel)}</span>
                  <button type="button" data-copy-vault-quiz="${quiz.id}" data-copy-vault-idx="${qIdx}" class="comic-btn px-2.5 py-1 text-[11px] bg-[#FFD93D] text-[#1E1B4B] min-h-[34px]">📋 Copy</button>
                </div>
                <div class="code-panel">
                  <pre><code>${highlightCode(q.bestPracticeCode)}</code></pre>
                </div>
              </div>
            ` : ''}

            <div class="p-3.5 rounded-xl bg-[#FFF9DB] border-2 border-[#1E1B4B]">
              <div class="text-xs font-extrabold uppercase text-[#1E1B4B] mb-1">💡 Pro Tip</div>
              <p class="text-xs sm:text-sm font-bold text-[#1E1B4B]/90 break-words">${escapeHtml(tipText)}</p>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const dayCurriculum = qTrack.topics.find(c => c.day === quiz.dayNumber);
    const topicBadgeText = dayCurriculum ? dayCurriculum.shortTitle : (quiz.topicTitle || `Topic ${quiz.dayNumber}`);
    const totalMatches = matchingQuestions.length;

    return `
      <div class="comic-card p-3 sm:p-5 space-y-3">
        <div data-toggle-quiz-header="${quiz.id}" class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b-2 border-[#1E1B4B]/15 cursor-pointer hover:bg-[#FFFDF0] transition-colors rounded-xl p-1 -m-1">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 text-[11px] sm:text-xs font-extrabold rounded-full border border-[#1E1B4B]" style="background:${qTrack.badgeBg}; color:${qTrack.badgeText}">
                ${qTrack.emoji} ${escapeHtml(qTrack.name)}
              </span>
              <span class="px-2 py-0.5 bg-[#FFF9DB] text-[#1E1B4B] text-[11px] sm:text-xs font-extrabold rounded-full border border-[#1E1B4B]">
                ${escapeHtml(topicBadgeText)}
              </span>
              <span class="text-[11px] sm:text-xs font-extrabold text-[#1E1B4B]/65">📅 ${escapeHtml(quiz.date)}</span>
            </div>
            <h3 class="text-sm sm:text-lg font-bold text-[#1E1B4B] mt-1 break-words">${escapeHtml(quiz.topicTitle)}</h3>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0">
            <span class="px-2.5 py-1 bg-[#D3F9D8] text-[#1E1B4B] text-xs font-extrabold rounded-full border-2 border-[#1E1B4B]">
              Score: ${quiz.score} / ${quiz.questionCount}
            </span>
            <button type="button" data-toggle-quiz-id="${quiz.id}"
              class="comic-btn px-2.5 sm:px-3 py-1 sm:py-1.5 bg-[#FFD93D] text-[#1E1B4B] text-xs font-extrabold flex items-center gap-1 min-h-[34px] sm:min-h-[36px]"
              title="Expand or collapse this quiz">
              <span id="quiz-toggle-label-${quiz.id}">Questions (${totalMatches})</span>
              <span id="quiz-toggle-arrow-${quiz.id}" class="text-[10px] sm:text-xs">▼</span>
            </button>
          </div>
        </div>
        <div id="quiz-body-${quiz.id}" class="hidden space-y-2.5 pt-2 border-t-2 border-dashed border-[#1E1B4B]/20">
          ${qItemsHtml}
        </div>
      </div>
    `;
  }).join('');

  if (renderedSections === 0) {
    container.innerHTML = `
      <div class="comic-card p-8 text-center">
        <div class="text-4xl mb-2">🔍</div>
        <h3 class="text-xl font-bold text-[#1E1B4B]">No Matching Questions Found</h3>
        <p class="text-sm font-semibold text-[#1E1B4B]/70 mt-1">Try switching the track filter, clearing your search keyword, or changing filter pills.</p>
      </div>
    `;
  } else {
    container.innerHTML = html;
  }
}

export function toggleQuizAccordion(quizId) {
  playSound('pop');
  const body = document.getElementById(`quiz-body-${quizId}`);
  const arrow = document.getElementById(`quiz-toggle-arrow-${quizId}`);
  const label = document.getElementById(`quiz-toggle-label-${quizId}`);
  if (!body) return;
  const isHidden = body.classList.toggle('hidden');
  if (arrow) arrow.textContent = isHidden ? '▼' : '▲';
  if (label) {
    if (isHidden) {
      label.textContent = label.textContent.replace('Hide', 'Questions').replace('View ', '');
    } else {
      label.textContent = label.textContent.replace('Questions', 'Hide').replace('View ', 'Hide ');
    }
  }
}

export function toggleVaultCard(cardId) {
  const el = document.getElementById(cardId);
  const arrow = document.getElementById(`${cardId}-arrow`);
  if (!el) return;
  const hidden = el.classList.toggle('hidden');
  if (arrow) arrow.textContent = hidden ? '▼' : '▲';
}

export function toggleVaultBookmark(quizId, qIdx) {
  const quiz = state.savedQuizzes.find(q => q.id === quizId);
  if (!quiz || !quiz.questions[qIdx]) return;
  playSound('pop');
  quiz.questions[qIdx].isBookmarked = !quiz.questions[qIdx].isBookmarked;
  saveQuizToCloud(quiz);
  renderVault();
}

export function copyVaultCode(quizId, qIdx) {
  const quiz = state.savedQuizzes.find(q => q.id === quizId);
  const code = quiz?.questions?.[qIdx]?.bestPracticeCode;
  if (code) copyTextToClipboard(code);
}

export function applyNavStateToUI(target) {
  navManager.isApplyingHistory = true;
  try {
    if (target.track && target.track !== state.activeTrack) {
      setActiveTrackPref(target.track);
      updateBrandSubtitle();
      updateHeaderStats();
      populateVaultDayFilter();
    }

    const exitModal = document.getElementById('exit-modal');
    if (target.modal === 'exit' && state.activeQuiz) {
      exitModal.classList.remove('hidden');
    } else {
      exitModal.classList.add('hidden');
    }

    const targetTab = target.tab || 'home';
    state.activeTab = targetTab;

    ['home', 'daily', 'map', 'vault'].forEach(t => {
      const view = document.getElementById(`view-${t}`);
      const btn = document.getElementById(`tab-${t}`);
      if (t === targetTab) {
        if (view) {
          view.classList.remove('hidden');
          view.classList.remove('animate-pop');
          void view.offsetWidth;
          view.classList.add('animate-pop');
        }
        if (btn) {
          btn.classList.remove('bg-white');
          btn.classList.add('bg-[#38E4FF]', 'tab-active');
        }
      } else {
        if (view) view.classList.add('hidden');
        if (btn) {
          btn.classList.remove('bg-[#38E4FF]', 'tab-active');
          btn.classList.add('bg-white');
        }
      }
    });

    if (targetTab === 'home') {
      renderHomePage();
    } else if (targetTab === 'map') {
      renderTopicMap();
    } else if (targetTab === 'vault') {
      renderVault();
    } else {
      document.getElementById('daily-loading').classList.add('hidden');
      renderTrackPillsInto('dojo-track-pills');

      if (target.subView === 'quiz' && state.activeQuiz && state.activeQuiz.questions.length > 0) {
        document.getElementById('daily-launcher').classList.add('hidden');
        document.getElementById('daily-quiz-summary').classList.add('hidden');
        document.getElementById('daily-quiz-active').classList.remove('hidden');
        state.currentIndex = Math.max(0, Math.min(target.qIndex || 0, state.activeQuiz.questions.length - 1));
        renderCurrentQuestion();
      } else if (target.subView === 'summary' && state.activeQuiz && state.activeQuiz.completed) {
        document.getElementById('daily-launcher').classList.add('hidden');
        document.getElementById('daily-quiz-active').classList.add('hidden');
        document.getElementById('daily-quiz-summary').classList.remove('hidden');
      } else {
        document.getElementById('daily-quiz-active').classList.add('hidden');
        document.getElementById('daily-quiz-summary').classList.add('hidden');
        document.getElementById('daily-launcher').classList.remove('hidden');
        selectMissionDay(target.day || state.selectedDay, true);
      }
    }
  } finally {
    navManager.isApplyingHistory = false;
    updateBackButtonVisibility();
  }
}

export function handleUserSignedIn(user) {
  const loggedOutView = document.getElementById('view-logged-out');
  const mainNav = document.getElementById('main-nav');
  const headerLoginBtn = document.getElementById('header-login-btn');
  const authUserElements = document.getElementById('auth-user-elements');

  loggedOutView.classList.add('hidden');
  mainNav.classList.remove('hidden');
  headerLoginBtn.classList.add('hidden');
  authUserElements.classList.remove('hidden');

  const avatar = document.getElementById('user-avatar');
  if (user.photoURL) {
    avatar.src = user.photoURL;
  } else {
    avatar.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`;
  }
  const firstName = user.displayName ? user.displayName.split(' ')[0] : 'SDET Hero';
  document.getElementById('user-name').textContent = firstName;

  loadLocalUserData();
  updateHeaderStats();
  populateVaultDayFilter();
  renderDayPills();
  renderTopicMap();
  renderVault();
  renderHomePage();

  if (runtime.pendingDeepLink) {
    const { trackId, day } = runtime.pendingDeepLink;
    runtime.pendingDeepLink = null;
    if (trackId) setActiveTrackPref(trackId);
    const chosenDay = day || getRecommendedDay(state.activeTrack);
    selectMissionDay(chosenDay, true);
    switchTab('daily', true);
  } else if (!state.activeTab || state.activeTab === 'home') {
    switchTab('home', true);
  } else {
    switchTab(state.activeTab, true);
  }
}

export function handleUserSignedOut() {
  const loggedOutView = document.getElementById('view-logged-out');
  const homeView = document.getElementById('view-home');
  const mainNav = document.getElementById('main-nav');
  const headerLoginBtn = document.getElementById('header-login-btn');
  const authUserElements = document.getElementById('auth-user-elements');

  loggedOutView.classList.remove('hidden');
  homeView.classList.add('hidden');
  document.getElementById('view-daily').classList.add('hidden');
  document.getElementById('view-map').classList.add('hidden');
  document.getElementById('view-vault').classList.add('hidden');
  mainNav.classList.add('hidden');
  headerLoginBtn.classList.remove('hidden');
  authUserElements.classList.add('hidden');

  renderLoggedOutView();
}
