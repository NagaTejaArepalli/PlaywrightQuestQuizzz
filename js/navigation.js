import { state, navManager } from './state.js?v=4';
import { playSound, showToast } from './audio-fx.js?v=4';

let applyNavStateHandler = () => {};

export function registerNavRenderer(fn) {
  applyNavStateHandler = fn;
}

export function safeHistoryPush(data, url = window.location.pathname) {
  try {
    window.history.pushState(data, '', url || window.location.pathname);
  } catch (e) { }
}

export function safeHistoryReplace(data, url = window.location.pathname) {
  try {
    window.history.replaceState(data, '', url || window.location.pathname);
  } catch (e) { }
}

export function getRouteKey(entry) {
  return `${entry.track || state.activeTrack}|${entry.tab}|${entry.subView || 'launcher'}|${entry.day || 1}|${entry.qIndex || 0}|${entry.modal || ''}`;
}

export function updateBackButtonVisibility() {
  const backBtn = document.getElementById('header-back-btn');
  if (!backBtn) return;
  const top = navManager.stack[navManager.stack.length - 1];
  const isAtRootHome = navManager.stack.length <= 1 &&
    (!top || (top.tab === 'home' && !top.modal) || (top.tab === 'daily' && top.subView === 'launcher' && !top.modal));

  if (isAtRootHome) {
    backBtn.classList.add('hidden');
  } else {
    backBtn.classList.remove('hidden');
  }
}

export function pushNavState(partial, replace = false) {
  if (navManager.isApplyingHistory) return;

  const currentTop = navManager.stack[navManager.stack.length - 1] || {
    track: state.activeTrack,
    tab: state.activeTab,
    subView: 'launcher',
    day: state.selectedDay,
    qIndex: state.currentIndex,
    modal: null
  };

  const entry = {
    isGuard: false,
    track: partial.track !== undefined ? partial.track : currentTop.track,
    tab: partial.tab !== undefined ? partial.tab : currentTop.tab,
    subView: partial.subView !== undefined ? partial.subView : currentTop.subView,
    day: partial.day !== undefined ? partial.day : currentTop.day,
    qIndex: partial.qIndex !== undefined ? partial.qIndex : currentTop.qIndex,
    modal: partial.modal !== undefined ? partial.modal : null
  };

  if (!replace && navManager.stack.length > 0 && getRouteKey(currentTop) === getRouteKey(entry)) {
    updateBackButtonVisibility();
    return;
  }

  if (replace && navManager.stack.length > 0) {
    navManager.stack[navManager.stack.length - 1] = entry;
  } else {
    navManager.stack.push(entry);
  }

  entry.stackDepth = navManager.stack.length;

  if (replace) {
    safeHistoryReplace(entry, window.location.pathname);
  } else {
    safeHistoryPush(entry, window.location.pathname);
  }

  updateBackButtonVisibility();
}

export function initNavigation(initialDay = 1) {
  if (window.location.hash || window.location.search) {
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (_) { }
  }

  const rootEntry = {
    isGuard: false,
    track: state.activeTrack,
    tab: 'home',
    subView: 'launcher',
    day: initialDay,
    qIndex: 0,
    modal: null,
    stackDepth: 1
  };

  navManager.stack = [rootEntry];

  safeHistoryReplace({ isGuard: true, track: state.activeTrack, tab: 'home', subView: 'launcher', day: initialDay, qIndex: 0, modal: null }, window.location.pathname);
  safeHistoryPush(rootEntry, window.location.pathname);

  updateBackButtonVisibility();
}

export function applyNavState(target) {
  applyNavStateHandler(target);
}

export function handlePopState(event) {
  if (navManager.pendingBackFallbackTimer) {
    clearTimeout(navManager.pendingBackFallbackTimer);
    navManager.pendingBackFallbackTimer = null;
  }

  const incoming = event.state;

  if (!incoming || incoming.isGuard) {
    const now = Date.now();
    const isCurrentlyHome = state.activeTab === 'home';

    if (!isCurrentlyHome) {
      const homeEntry = { isGuard: false, track: state.activeTrack, tab: 'home', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null, stackDepth: 1 };
      navManager.stack = [homeEntry];
      applyNavState(homeEntry);
      safeHistoryPush(homeEntry, window.location.pathname);
      return;
    }

    if (now - navManager.lastGuardToastAt > 2400) {
      navManager.lastGuardToastAt = now;
      const anchorEntry = { isGuard: false, track: state.activeTrack, tab: 'home', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null, stackDepth: 1 };
      navManager.stack = [anchorEntry];
      safeHistoryPush(anchorEntry, window.location.pathname);
      showToast('🎭 Tap Back again to exit Dojo', 'info');
      updateBackButtonVisibility();
    }
    return;
  }

  if (typeof incoming.stackDepth === 'number' && incoming.stackDepth >= 1) {
    navManager.stack = navManager.stack.slice(0, incoming.stackDepth);
    navManager.stack[navManager.stack.length - 1] = incoming;
  } else if (navManager.stack.length > 1) {
    navManager.stack.pop();
  }

  applyNavState(incoming);
}

export function goBackInApp() {
  playSound('pop');
  if (navManager.stack.length > 1) {
    const expectedPrev = navManager.stack[navManager.stack.length - 2];
    try {
      window.history.back();
      navManager.pendingBackFallbackTimer = setTimeout(() => {
        navManager.pendingBackFallbackTimer = null;
        if (navManager.stack.length > 1) {
          navManager.stack.pop();
          applyNavState(expectedPrev);
        }
      }, 160);
    } catch (e) {
      navManager.stack.pop();
      applyNavState(expectedPrev);
    }
  } else {
    const homeEntry = { isGuard: false, track: state.activeTrack, tab: 'home', subView: 'launcher', day: state.selectedDay, qIndex: 0, modal: null, stackDepth: 1 };
    navManager.stack = [homeEntry];
    applyNavState(homeEntry);
  }
}
