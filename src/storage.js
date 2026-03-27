// --- Website routes ---

const WEBSITES_KEY = "websites";

const DEFAULT_WEBSITES = [
  { website: "instagram.com", timeLimit: 30 },
  { website: "facebook.com", timeLimit: 30 },
  { website: "youtube.com", timeLimit: 45 },
  { website: "tiktok.com", timeLimit: 20 },
  { website: "twitter.com", timeLimit: 30 },
  { website: "x.com", timeLimit: 30 },
  { website: "reddit.com", timeLimit: 30 },
  { website: "linkedin.com", timeLimit: 30 },
];

export async function initDefaultWebsites() {
  const data = await chrome.storage.local.get(WEBSITES_KEY);
  if (data[WEBSITES_KEY]) return;

  const websites = DEFAULT_WEBSITES.map(w => ({
    ...w,
    timeSpent: 0,
    lastVisited: null,
  }));
  await saveWebsites(websites);
}

export async function getWebsites() {
  const data = await chrome.storage.local.get(WEBSITES_KEY);
  return data[WEBSITES_KEY] || [];
}

export function isUrlMonitored(url, websites) {
  return websites.some(entry => url.includes(entry.website));
}

export async function saveWebsites(websites) {
  await chrome.storage.local.set({ [WEBSITES_KEY]: websites });
}

export async function addWebsite(website, timeLimit) {
  const websites = await getWebsites();
  websites.push({ website, timeLimit, timeSpent: 0, lastVisited: null });
  await saveWebsites(websites);
}

export async function removeWebsite(websiteName) {
  const websites = await getWebsites();
  const filtered = websites.filter(w => w.website !== websiteName);
  await saveWebsites(filtered);
}

export async function updateWebsite(websiteName, updates) {
  const websites = await getWebsites();
  const index = websites.findIndex(w => w.website === websiteName);

  if (index === -1) return;

  websites[index] = { ...websites[index], ...updates };
  await saveWebsites(websites);
}

// --- Preferences ---

const PREFERENCES_KEY = "preferences";

const DEFAULT_PREFERENCES = {
  grayscaleEnabled: true,
  intentAccessEnabled: true,
  dopamineReductionEnabled: true,
};

export async function getPreferences() {
  const data = await chrome.storage.local.get(PREFERENCES_KEY);
  return { ...DEFAULT_PREFERENCES, ...data[PREFERENCES_KEY] };
}

export async function savePreferences(preferences) {
  const current = await getPreferences();
  await chrome.storage.local.set({
    [PREFERENCES_KEY]: { ...current, ...preferences },
  });
}

// --- Intent sessions ---

const INTENT_KEY = "intents";

export async function getIntent(domain) {
  const data = await chrome.storage.local.get(INTENT_KEY);
  const intents = data[INTENT_KEY] || {};
  return intents[domain] || null;
}

export async function hasActiveIntent(domain, sessionDurationMs) {
  const intent = await getIntent(domain);
  if (!intent || !intent.text) return false;
  const elapsed = Date.now() - intent.timestamp;
  return elapsed < sessionDurationMs;
}

export async function saveIntent(domain, intent) {
  const data = await chrome.storage.local.get(INTENT_KEY);
  const intents = data[INTENT_KEY] || {};
  intents[domain] = { text: intent, timestamp: Date.now(), deviations: 0 };
  await chrome.storage.local.set({ [INTENT_KEY]: intents });
}

export async function incrementIntentDeviation(domain) {
  const data = await chrome.storage.local.get(INTENT_KEY);
  const intents = data[INTENT_KEY] || {};
  if (intents[domain]) {
    intents[domain].deviations += 1;
    await chrome.storage.local.set({ [INTENT_KEY]: intents });
  }
  return intents[domain]?.deviations ?? 0;
}

export async function clearIntents() {
  await chrome.storage.local.set({ [INTENT_KEY]: {} });
}
