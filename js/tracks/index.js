import { PLAYWRIGHT_TRACK } from './playwright.js';
import { MANUAL_TRACK } from './manual.js';
import { AUTOMATION_TRACK } from './automation.js';

export const DEFAULT_TRACK_ID = 'playwright';

export const TRACKS = [
  PLAYWRIGHT_TRACK,
  MANUAL_TRACK,
  AUTOMATION_TRACK
];

export const TRACK_MAP = new Map(TRACKS.map(t => [t.id, t]));

export function getTrack(trackId) {
  return TRACK_MAP.get(trackId) || PLAYWRIGHT_TRACK;
}

export function getTrackTopics(trackId) {
  return getTrack(trackId).topics;
}

export function getTrackFallbackQuestions(trackId) {
  return getTrack(trackId).fallbackQuestions;
}
