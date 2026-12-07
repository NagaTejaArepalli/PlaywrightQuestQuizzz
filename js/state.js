import { DEFAULT_TRACK_ID, TRACKS, getTrack, getTrackTopics } from './tracks/index.js?v=4';

export const GEMINI_API_KEY_STORAGE = 'playwright_quest_gemini_api_key';
export const GEMINI_MODEL_STORAGE = 'playwright_quest_gemini_model';
export const ACTIVE_TRACK_STORAGE = 'playwright_quest_active_track';
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export function createEmptyTrackProgress() {
  return {
    playwright: [],
    manual: [],
    automation: []
  };
}

const savedTrackPref = (typeof localStorage !== 'undefined' && localStorage.getItem(ACTIVE_TRACK_STORAGE)) || DEFAULT_TRACK_ID;
const initialTrack = TRACKS.some(t => t.id === savedTrackPref) ? savedTrackPref : DEFAULT_TRACK_ID;

export const state = {
  activeTrack: initialTrack,
  activeTab: 'home',
  selectedDay: 1,
  questionCount: 10,
  soundEnabled: true,
  vaultFilter: 'all',
  vaultDayFilter: 'all',
  vaultTrackFilter: 'active', // 'active' or 'all'
  profile: {
    xp: 0,
    streak: 0,
    lastQuizDate: null,
    completedDays: [], // kept synced with trackProgress.playwright for backward compatibility
    trackProgress: createEmptyTrackProgress(),
    totalAnswered: 0,
    totalCorrect: 0,
    emailNotifications: true
  },
  savedQuizzes: [],
  activeQuiz: null,
  currentIndex: 0,
  sessionXpEarned: 0,
  isAnswered: false
};

export const runtime = {
  db: null,
  auth: null,
  currentUser: null,
  googleProvider: null,
  pendingUnsubscribe: null,
  pendingDeepLink: null, // { trackId, day }
  appId: typeof __app_id !== 'undefined' ? __app_id : 'playwright-quest-dojo'
};

export const navManager = {
  stack: [],
  isApplyingHistory: false,
  lastGuardToastAt: 0,
  pendingBackFallbackTimer: null
};

export function getTodayDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCompletedDays(trackId = state.activeTrack) {
  const tp = state.profile.trackProgress || createEmptyTrackProgress();
  if (trackId === 'playwright') {
    const combined = new Set([
      ...(Array.isArray(state.profile.completedDays) ? state.profile.completedDays : []),
      ...(Array.isArray(tp.playwright) ? tp.playwright : [])
    ]);
    return Array.from(combined);
  }
  return Array.isArray(tp[trackId]) ? tp[trackId] : [];
}

export function markDayCompleted(trackId, dayNum) {
  if (!state.profile.trackProgress) {
    state.profile.trackProgress = createEmptyTrackProgress();
  }
  if (!Array.isArray(state.profile.trackProgress[trackId])) {
    state.profile.trackProgress[trackId] = [];
  }
  let isFirstTime = false;
  if (!state.profile.trackProgress[trackId].includes(dayNum)) {
    state.profile.trackProgress[trackId].push(dayNum);
    isFirstTime = true;
  }
  if (trackId === 'playwright' && !state.profile.completedDays.includes(dayNum)) {
    state.profile.completedDays.push(dayNum);
    isFirstTime = true;
  }
  return isFirstTime;
}

export function getRecommendedDay(trackId = state.activeTrack) {
  const topics = getTrackTopics(trackId);
  const completed = getCompletedDays(trackId);
  for (let i = 1; i <= topics.length; i++) {
    if (!completed.includes(i)) return i;
  }
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return (dayOfYear % topics.length) + 1;
}

export function getStorageKey(suffix) {
  const uid = runtime.currentUser?.uid || 'guest';
  return `playwright_quest_${uid}_${suffix}`;
}

export function getGeminiApiKey() {
  return (localStorage.getItem(GEMINI_API_KEY_STORAGE) || '').trim();
}

export function setGeminiApiKey(key) {
  if (key && key.trim()) {
    localStorage.setItem(GEMINI_API_KEY_STORAGE, key.trim());
  } else {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
  }
}

export function getGeminiModel() {
  const stored = (localStorage.getItem(GEMINI_MODEL_STORAGE) || '').trim();
  return stored || DEFAULT_GEMINI_MODEL;
}

export function setGeminiModel(model) {
  const m = (model || '').trim();
  if (m && m !== DEFAULT_GEMINI_MODEL) {
    localStorage.setItem(GEMINI_MODEL_STORAGE, m);
  } else {
    localStorage.removeItem(GEMINI_MODEL_STORAGE);
  }
}

export function setActiveTrackPref(trackId) {
  const validTrack = getTrack(trackId).id;
  state.activeTrack = validTrack;
  try {
    localStorage.setItem(ACTIVE_TRACK_STORAGE, validTrack);
  } catch (_) { }
  return validTrack;
}
