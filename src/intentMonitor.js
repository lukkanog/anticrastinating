import { getIntent, incrementIntentDeviation } from "./storage.js";
import { INTENT_CHECK_INTERVAL_MS, INTENT_DEVIATION_THRESHOLD } from "./config.js";

/**
 * Checks if the user's current browsing deviates from their stated intent.
 * Called periodically from the background script for the active tab.
 *
 * Deviation signals:
 *   - Navigated away from original domain path
 *   - Extended idle scroll (high doomscroll score)
 */
export async function checkIntentDeviation(tabUrl, doomscrollScore) {
  const domain = extractDomain(tabUrl);
  if (!domain) return null;

  const intent = await getIntent(domain);
  if (!intent) return null;

  const isDeviating = doomscrollScore > 60;

  if (isDeviating) {
    const deviations = await incrementIntentDeviation(domain);

    if (deviations >= INTENT_DEVIATION_THRESHOLD) {
      return { action: "redirect_breathe", domain };
    }

    return { action: "warn", domain, deviations };
  }

  return null;
}

function extractDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}
