// Monitoring
export const CYCLE_INTERVAL_MS = 5000;

// Doomscroll detection
export const SCROLL_SPEED_WEIGHT = 1.0;
export const DWELL_TIME_WEIGHT = 0.5;
export const DOOMSCROLL_DECAY = 0.95;
export const DOOMSCROLL_SAMPLE_INTERVAL_MS = 500;

// Intervention thresholds (doomscrollScore)
export const INTERVENTION_LEVELS = [
  { level: 0, threshold: 0, action: "none" },
  { level: 1, threshold: 40, action: "subtle_nudge" },
  { level: 2, threshold: 80, action: "gentle_warning" },
  { level: 3, threshold: 130, action: "strong_warning" },
  { level: 4, threshold: 180, action: "click_to_continue" },
  { level: 5, threshold: 250, action: "redirect_breathe" },
];

// Fast tab detection
export const TAB_WINDOW_MS = 10000;
export const TAB_LIMIT = 5;

// Breathe page
export const BREATHE_DELAY_SECONDS = 5;

// Time awareness
export const BADGE_UPDATE_INTERVAL_MS = 5000;

// Intent monitoring
export const INTENT_CHECK_INTERVAL_MS = 30000;
export const INTENT_DEVIATION_THRESHOLD = 3;
export const INTENT_SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour

// Dopamine reduction
export const GRAYSCALE_INTENSITY = 100;
export const SCROLL_DELAY_MS = 50;

// Favicon
export const FAVICON_URL = "https://www.google.com/s2/favicons?domain=";
