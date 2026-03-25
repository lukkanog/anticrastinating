import { getWebsites } from "./storage.js";
import { isToday } from "./dateUtils.js";

export async function updateBadge(tabUrl) {
  if (!tabUrl) {
    chrome.action.setBadgeText({ text: "" });
    return;
  }

  const websites = await getWebsites();
  const match = websites.find(w => tabUrl.includes(w.website));

  if (!match || !isToday(match.lastVisited)) {
    chrome.action.setBadgeText({ text: "" });
    return;
  }

  const minutes = Math.floor(match.timeSpent / 60000);
  const text = minutes > 0 ? `${minutes}m` : "<1m";

  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: getBadgeColor(match) });
}

function getBadgeColor(match) {
  const limitMs = match.timeLimit * 60 * 1000;
  const ratio = match.timeSpent / limitMs;

  if (ratio < 0.5) return "#22c55e";
  if (ratio < 0.8) return "#f59e0b";
  return "#ef4444";
}
