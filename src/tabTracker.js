import { TAB_WINDOW_MS, TAB_LIMIT } from "./config.js";

const recentTabTimestamps = [];

export function recordTabOpen() {
  const now = Date.now();
  recentTabTimestamps.push(now);
  pruneOldEntries(now);
}

export function isTabSpamming() {
  pruneOldEntries(Date.now());
  return recentTabTimestamps.length > TAB_LIMIT;
}

function pruneOldEntries(now) {
  while (recentTabTimestamps.length > 0 && now - recentTabTimestamps[0] > TAB_WINDOW_MS) {
    recentTabTimestamps.shift();
  }
}
