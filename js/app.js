import {
  state,
  runtime,
  navManager,
  DEFAULT_GEMINI_MODEL,
  setGeminiApiKey,
  setGeminiModel,
  getRecommendedDay
} from './state.js?v=4';
import {
  getMascotSVG,
  playSound,
  showToast,
  copyTextToClipboard
} from './audio-fx.js?v=4';
import {
  registerNavRenderer,
  initNavigation,
  handlePopState,
  goBackInApp
} from './navigation.js?v=4';
import {
  openSettingsModal,
  closeSettingsModal,
  testGeminiConnection,
  updateSettingsUI
} from './gemini.js?v=4';
import {
  registerSyncCallbacks,
  initFirebase,
  loginWithGoogle,
  logoutUser,
  saveLocalUserData,
  saveProfileToCloud,
  applyUnsubscribe,
  checkUnsubscribeQuery
} from './firebase-sync.js?v=4';
import {
  renderLoggedOutView,
  renderHomePage,
  renderTopicMap,
  renderVault,
  renderDayPills,
  populateVaultDayFilter,
  updateHeaderStats,
  switchTrack,
  switchTab,
  toggleSound,
  selectMissionDay,
  setQuestionCount,
  startQuiz,
  selectAnswer,
  toggleCurrentBookmark,
  prevQuestion,
  nextQuestion,
  confirmExitQuiz,
  closeExitModal,
  executeExitQuiz,
  resetToLauncher,
  goToNextDayQuest,
  launchDayFromMap,
  setVaultFilter,
  setVaultTrackFilter,
  setVaultDayFilter,
  toggleQuizAccordion,
  toggleVaultCard,
  toggleVaultBookmark,
  copyVaultCode,
  applyNavStateToUI,
  handleUserSignedIn,
  handleUserSignedOut
} from './ui-render.js?v=4';

function bindAllEvents() {
  // Auth Controls
  document.getElementById('header-login-btn')?.addEventListener('click', loginWithGoogle);
  document.getElementById('header-logout-btn')?.addEventListener('click', logoutUser);
  document.getElementById('landing-google-login-btn')?.addEventListener('click', loginWithGoogle);
  document.getElementById('landing-google-login-btn-bottom')?.addEventListener('click', loginWithGoogle);

  // Header Controls
  document.getElementById('header-back-btn')?.addEventListener('click', goBackInApp);
  document.getElementById('brand-logo-btn')?.addEventListener('click', () => {
    if (runtime.currentUser) switchTab('home');
  });
  document.getElementById('settings-toggle-btn')?.addEventListener('click', openSettingsModal);
  document.getElementById('sound-toggle-btn')?.addEventListener('click', toggleSound);

  // Global Track Switcher Delegation (Landing, Home, Dojo, Roadmap)
  ['landing-track-pills', 'home-track-switcher', 'dojo-track-pills', 'map-track-pills'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-track]');
      if (!btn) return;
      const trackId = btn.dataset.selectTrack;
      if (trackId) switchTrack(trackId);
    });
  });

  // Settings Modal Events
  document.getElementById('btn-close-settings')?.addEventListener('click', closeSettingsModal);
  document.getElementById('settings-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'settings-modal') closeSettingsModal();
  });
  document.getElementById('settings-email-toggle')?.addEventListener('change', async (e) => {
    const isSubscribed = !!e.target.checked;
    state.profile.emailNotifications = isSubscribed;
    localStorage.setItem('playwright_quest_email_notifications', isSubscribed ? 'true' : 'false');
    saveLocalUserData();

    if (runtime.currentUser) {
      await saveProfileToCloud();
    } else if (isSubscribed) {
      showToast('Sign in with Google to activate daily quest email briefings! 🥋', 'info');
    } else if (runtime.db && !isSubscribed) {
      const email = (localStorage.getItem('playwright_quest_unsubscribed_email') || '').trim().toLowerCase();
      if (email) {
        applyUnsubscribe(email, '');
      }
    }
    playSound('pop');
    showToast(isSubscribed ? 'Daily 9:30 AM reminders enabled 📬' : 'Daily reminders paused 🔕', 'info');
  });
  document.getElementById('btn-close-unsubscribe')?.addEventListener('click', () => {
    document.getElementById('unsubscribe-modal')?.classList.add('hidden');
    playSound('pop');
  });
  document.getElementById('btn-toggle-key-visibility')?.addEventListener('click', () => {
    const inp = document.getElementById('settings-api-key-input');
    if (inp) {
      inp.type = inp.type === 'password' ? 'text' : 'password';
    }
  });
  document.getElementById('btn-save-settings')?.addEventListener('click', () => {
    const key = (document.getElementById('settings-api-key-input')?.value || '').trim();
    const customModel = (document.getElementById('settings-model-input')?.value || '').trim();
    setGeminiApiKey(key);
    setGeminiModel(customModel);
    updateSettingsUI();
    playSound('fanfare');
    const activeModel = customModel || DEFAULT_GEMINI_MODEL;
    showToast(key ? `Gemini API key saved! Active model: ${activeModel} 🚀` : 'Settings updated.', 'success');
    closeSettingsModal();
  });
  document.getElementById('btn-test-api-key')?.addEventListener('click', testGeminiConnection);
  document.getElementById('btn-clear-api-key')?.addEventListener('click', () => {
    setGeminiApiKey('');
    setGeminiModel('');
    const inp = document.getElementById('settings-api-key-input');
    const modelInp = document.getElementById('settings-model-input');
    if (inp) inp.value = '';
    if (modelInp) modelInp.value = '';
    updateSettingsUI();
    playSound('pop');
    showToast('Gemini settings cleared.', 'info');
  });

  // Main Navigation Tabs
  document.getElementById('tab-home')?.addEventListener('click', () => switchTab('home'));
  document.getElementById('tab-daily')?.addEventListener('click', () => switchTab('daily'));
  document.getElementById('tab-map')?.addEventListener('click', () => switchTab('map'));
  document.getElementById('tab-vault')?.addEventListener('click', () => switchTab('vault'));

  // Home Dashboard Action Buttons
  document.getElementById('btn-home-start-mission')?.addEventListener('click', () => {
    const recDay = getRecommendedDay(state.activeTrack);
    selectMissionDay(recDay);
    switchTab('daily');
  });
  document.getElementById('home-card-goto-map')?.addEventListener('click', () => switchTab('map'));
  document.getElementById('home-card-goto-vault')?.addEventListener('click', () => switchTab('vault'));

  // Topic Pills Strip (Event Delegation)
  document.getElementById('day-pills-container')?.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-day]');
    if (!pill) return;
    const dayNum = parseInt(pill.dataset.day, 10);
    if (!Number.isNaN(dayNum)) selectMissionDay(dayNum);
  });

  // Quiz Count Selector Buttons
  document.getElementById('count-btn-10')?.addEventListener('click', () => setQuestionCount(10));
  document.getElementById('count-btn-12')?.addEventListener('click', () => setQuestionCount(12));

  // Launcher Action Buttons
  document.getElementById('btn-generate-ai')?.addEventListener('click', () => startQuiz(true));
  document.getElementById('btn-quick-start')?.addEventListener('click', () => startQuiz(false));

  // AI Failure Modal Prompt Buttons
  document.getElementById('btn-fallback-instant-quiz')?.addEventListener('click', () => {
    document.getElementById('modal-ai-fail')?.classList.add('hidden');
    playSound('pop');
    startQuiz(false);
  });
  document.getElementById('btn-fallback-settings')?.addEventListener('click', () => {
    document.getElementById('modal-ai-fail')?.classList.add('hidden');
    openSettingsModal();
  });
  document.getElementById('btn-fallback-cancel')?.addEventListener('click', () => {
    document.getElementById('modal-ai-fail')?.classList.add('hidden');
    playSound('pop');
  });
  document.getElementById('modal-ai-fail')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-ai-fail') {
      document.getElementById('modal-ai-fail')?.classList.add('hidden');
    }
  });

  // Active Quiz Controls
  document.getElementById('btn-exit-quiz')?.addEventListener('click', confirmExitQuiz);
  document.getElementById('q-bookmark-btn')?.addEventListener('click', toggleCurrentBookmark);
  document.getElementById('btn-copy-q-code')?.addEventListener('click', () => {
    const q = state.activeQuiz?.questions?.[state.currentIndex];
    if (q && q.codeSnippet) copyTextToClipboard(q.codeSnippet);
  });
  document.getElementById('btn-copy-bp-code')?.addEventListener('click', () => {
    const q = state.activeQuiz?.questions?.[state.currentIndex];
    if (q && q.bestPracticeCode) copyTextToClipboard(q.bestPracticeCode);
  });

  // Answer Option Buttons (Event Delegation)
  document.getElementById('q-options')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-option-idx]');
    if (!btn || btn.disabled) return;
    const idx = parseInt(btn.dataset.optionIdx, 10);
    if (!Number.isNaN(idx)) selectAnswer(idx);
  });

  // Question Prev / Next Navigation
  document.getElementById('btn-prev-question')?.addEventListener('click', prevQuestion);
  document.getElementById('btn-prev-question-bottom')?.addEventListener('click', prevQuestion);
  document.getElementById('btn-next-question')?.addEventListener('click', nextQuestion);

  // Summary Action Buttons
  document.getElementById('btn-summary-next-day')?.addEventListener('click', goToNextDayQuest);
  document.getElementById('btn-summary-vault')?.addEventListener('click', () => switchTab('vault'));
  document.getElementById('btn-summary-retry')?.addEventListener('click', () => resetToLauncher());

  // Roadmap Launch Buttons
  document.getElementById('topic-map-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-launch-day]');
    if (!btn) return;
    const dayNum = parseInt(btn.dataset.launchDay, 10);
    if (!Number.isNaN(dayNum)) launchDayFromMap(dayNum);
  });

  // Vault Search, Track Pills, Day Filter, and Filter Pills
  document.getElementById('vault-search')?.addEventListener('input', renderVault);
  document.getElementById('vault-day-filter')?.addEventListener('change', renderVault);
  document.getElementById('vault-track-pills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vtrack]');
    if (!btn) return;
    setVaultTrackFilter(btn.dataset.vtrack);
  });

  document.getElementById('vault-day-filter-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    playSound('pop');
    const menu = document.getElementById('vault-day-filter-menu');
    const scrollBox = document.getElementById('vault-day-filter-menu-scroll');
    const arrow = document.getElementById('vault-day-filter-arrow');
    const trigger = document.getElementById('vault-day-filter-btn');
    if (!menu) return;
    const isHidden = menu.classList.toggle('hidden');
    if (!isHidden && scrollBox) scrollBox.scrollTop = 0;
    if (arrow) arrow.textContent = isHidden ? '▼' : '▲';
    if (trigger) trigger.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
  });

  document.getElementById('vault-day-filter-menu')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vault-day-val]');
    if (!btn) return;
    e.stopPropagation();
    playSound('pop');
    setVaultDayFilter(btn.dataset.vaultDayVal);
  });

  document.addEventListener('click', (e) => {
    const menu = document.getElementById('vault-day-filter-menu');
    const trigger = document.getElementById('vault-day-filter-btn');
    const arrow = document.getElementById('vault-day-filter-arrow');
    if (menu && !menu.classList.contains('hidden')) {
      if (!menu.contains(e.target) && !trigger?.contains(e.target)) {
        menu.classList.add('hidden');
        if (arrow) arrow.textContent = '▼';
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    }
  });

  document.getElementById('vault-filter-pills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vfilter]');
    if (!btn) return;
    setVaultFilter(btn.dataset.vfilter);
  });

  // Vault Cards List Delegation
  document.getElementById('vault-list')?.addEventListener('click', (e) => {
    const gotoDailyBtn = e.target.closest('[data-goto-daily]');
    if (gotoDailyBtn) {
      switchTab('daily');
      return;
    }

    const quizToggleBtn = e.target.closest('[data-toggle-quiz-id]');
    if (quizToggleBtn) {
      e.stopPropagation();
      toggleQuizAccordion(quizToggleBtn.dataset.toggleQuizId);
      return;
    }

    const quizHeader = e.target.closest('[data-toggle-quiz-header]');
    if (quizHeader) {
      toggleQuizAccordion(quizHeader.dataset.toggleQuizHeader);
      return;
    }

    const bmBtn = e.target.closest('[data-vault-bookmark-quiz]');
    if (bmBtn) {
      e.stopPropagation();
      toggleVaultBookmark(bmBtn.dataset.vaultBookmarkQuiz, parseInt(bmBtn.dataset.vaultBookmarkIdx, 10));
      return;
    }

    const copyBtn = e.target.closest('[data-copy-vault-quiz]');
    if (copyBtn) {
      e.stopPropagation();
      copyVaultCode(copyBtn.dataset.copyVaultQuiz, parseInt(copyBtn.dataset.copyVaultIdx, 10));
      return;
    }

    const toggleRow = e.target.closest('[data-toggle-vault-card]');
    if (toggleRow) {
      toggleVaultCard(toggleRow.dataset.toggleVaultCard);
    }
  });

  // Exit Modal Buttons
  document.getElementById('btn-modal-keep-playing')?.addEventListener('click', closeExitModal);
  document.getElementById('btn-modal-exit-confirm')?.addEventListener('click', executeExitQuiz);

  // Browser History Events
  window.addEventListener('popstate', handlePopState);
  window.addEventListener('hashchange', () => {
    if (navManager.isApplyingHistory) return;
    const hash = window.location.hash || '';
    if (hash === '#home' && state.activeTab !== 'home') {
      applyNavStateToUI({ track: state.activeTrack, tab: 'home', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null });
    } else if (hash === '#roadmap' && state.activeTab !== 'map') {
      applyNavStateToUI({ track: state.activeTrack, tab: 'map', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null });
    } else if (hash === '#vault' && state.activeTab !== 'vault') {
      applyNavStateToUI({ track: state.activeTrack, tab: 'vault', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null });
    }
    if (hash) {
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (_) { }
    }
  });
}

function bootstrapApp() {
  registerNavRenderer(applyNavStateToUI);
  registerSyncCallbacks({
    onAuthSignedIn: handleUserSignedIn,
    onAuthSignedOut: handleUserSignedOut,
    onCloudSyncUpdate: () => {
      updateHeaderStats();
      renderDayPills();
      renderTopicMap();
      renderVault();
      renderHomePage();
    }
  });

  // Capture query actions (email unsubscribe or ?track=...&day=... deep-link) before initNavigation cleans URL
  checkUnsubscribeQuery();

  const initialDay = runtime.pendingDeepLink?.day || 1;
  const todayFormatted = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const dateBadge = document.getElementById('today-date-badge');
  if (dateBadge) dateBadge.textContent = `📅 ${todayFormatted}`;

  const launcherMascot = document.getElementById('launcher-mascot');
  if (launcherMascot) launcherMascot.innerHTML = getMascotSVG('idle');

  populateVaultDayFilter();
  renderDayPills();
  selectMissionDay(initialDay, true);
  initNavigation(initialDay);
  renderTopicMap();
  renderVault();
  renderLoggedOutView();
  updateHeaderStats();
  updateSettingsUI();

  bindAllEvents();
  initFirebase();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapApp);
} else {
  bootstrapApp();
}
