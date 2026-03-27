import { getWebsites, updateWebsite, getPreferences, isUrlMonitored, hasActiveIntent, initDefaultWebsites } from "./storage.js";
import { isToday } from "./dateUtils.js";
import { CYCLE_INTERVAL_MS, INTERVENTION_LEVELS, INTENT_SESSION_DURATION_MS } from "./config.js";
import { recordTabOpen, isTabSpamming } from "./tabTracker.js";
import { updateBadge } from "./timeAwareness.js";
import { checkIntentDeviation } from "./intentMonitor.js";

let currentDoomscrollScore = 0;

// --- Init defaults on install ---

chrome.runtime.onInstalled.addListener(() => {
  initDefaultWebsites();
});

// --- Main monitoring loop ---

setInterval(async () => {
  const url = await getActiveTabUrl();
  if (!url) return;

  const websites = await getWebsites();

  if (!isUrlMonitored(url, websites)) {
    await updateBadge(null);
    return;
  }

  await updateBadge(url);

  const matchedRoutes = websites.filter(entry => url.includes(entry.website));
  if (matchedRoutes.length === 0) return;

  for (const route of matchedRoutes) {
    await trackTime(route);
  }

  await handleIntentCheck(url);
}, CYCLE_INTERVAL_MS);

// --- Intent-based access: intercept navigation to monitored sites ---

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "loading" || !tab.url) return;

  // Skip extension pages and non-http URLs
  if (!tab.url.startsWith("http")) return;

  const prefs = await getPreferences();
  if (!prefs.intentAccessEnabled) return;

  const websites = await getWebsites();
  if (!isUrlMonitored(tab.url, websites)) return;

  const domain = extractDomain(tab.url);
  if (!domain) return;

  const hasIntent = await hasActiveIntent(domain, INTENT_SESSION_DURATION_MS);
  if (hasIntent) return;

  // No active intent — redirect to breathe page for intent capture
  redirectToBreathePage(tab.url, domain, "intent");
});

// --- Tab velocity detection ---

chrome.tabs.onCreated.addListener(() => {
  recordTabOpen();

  if (isTabSpamming()) {
    redirectToBreathePage(null, null);
  }
});

// --- Message handling from content scripts ---

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case "DOOMSCROLL_UPDATE":
      handleDoomscrollUpdate(message.score, sender.tab);
      break;

    case "GET_CONTENT_SETTINGS":
      sendContentSettings(sender.tab);
      break;
  }
});

// --- Core functions ---

async function getActiveTabUrl() {
  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tabs[0]?.url ?? null;
}

async function trackTime(route) {
  const timeSpent = isToday(route.lastVisited) ? route.timeSpent : 0;
  const newTimeSpent = timeSpent + CYCLE_INTERVAL_MS;
  const timeLimitMs = route.timeLimit * 60 * 1000;

  console.log(`Tracking time for ${route.website}: ${newTimeSpent / 1000}s spent`);

  await updateWebsite(route.website, {
    timeSpent: newTimeSpent,
    lastVisited: Date.now(),
  });

  if (newTimeSpent >= timeLimitMs) {
    chrome.tabs.update({ url: chrome.runtime.getURL("src/blocked.html") });
  }
}

// --- Doomscroll + Intervention ---

async function handleDoomscrollUpdate(score, tab) {
  if (!tab?.url) return;

  const websites = await getWebsites();
  if (!isUrlMonitored(tab.url, websites)) return;

  currentDoomscrollScore = score;
  const level = getInterventionLevel(score);

  if (level === 5) {
    redirectToBreathePage(tab.url, extractDomain(tab.url));
    return;
  }

  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, {
      type: "SET_INTERVENTION_LEVEL",
      level,
    }).catch(() => {});
  }
}

function getInterventionLevel(score) {
  let result = 0;
  for (const { level, threshold } of INTERVENTION_LEVELS) {
    if (score >= threshold) result = level;
  }
  return result;
}

// --- Intent monitoring ---

async function handleIntentCheck(url) {
  const prefs = await getPreferences();
  if (!prefs.intentAccessEnabled) return;

  const result = await checkIntentDeviation(url, currentDoomscrollScore);
  if (!result) return;

  if (result.action === "redirect_breathe") {
    redirectToBreathePage(url, result.domain);
  } else if (result.action === "warn") {
    const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, {
        type: "SET_INTERVENTION_LEVEL",
        level: 2,
      }).catch(() => {});
    }
  }
}

// --- Content script settings ---

async function sendContentSettings(tab) {
  if (!tab?.id || !tab?.url) return;

  const websites = await getWebsites();
  const monitored = isUrlMonitored(tab.url, websites);

  // Tell content script whether this site is monitored
  chrome.tabs.sendMessage(tab.id, {
    type: "SITE_STATUS",
    monitored,
  }).catch(() => {});

  if (!monitored) return;

  const prefs = await getPreferences();

  if (prefs.dopamineReductionEnabled || prefs.grayscaleEnabled) {
    chrome.tabs.sendMessage(tab.id, {
      type: "ENABLE_DOPAMINE_REDUCTION",
      grayscale: prefs.grayscaleEnabled,
    }).catch(() => {});
  }
}

// --- Helpers ---

function redirectToBreathePage(url, domain, reason) {
  const breatheUrl = chrome.runtime.getURL("src/breathe.html");
  const params = new URLSearchParams();
  if (url) params.set("url", url);
  if (domain) params.set("domain", domain);
  if (reason) params.set("reason", reason);
  chrome.tabs.update({ url: `${breatheUrl}?${params}` });
}

function extractDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}
