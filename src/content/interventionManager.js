/**
 * Intervention Manager — renders progressive intervention overlays
 * based on doomscroll score levels received from the background script.
 *
 * Levels:
 *   0 = none
 *   1 = subtle nudge (small bottom toast)
 *   2 = gentle warning (top banner, friendly tone)
 *   3 = strong warning (top banner, urgent tone)
 *   4 = click to continue (full overlay)
 *   5 = redirect to breathe page (handled by background)
 */
const InterventionManager = (() => {
  let currentLevel = 0;
  let overlayEl = null;
  let paused = false;
  let nudgeTimeout = null;

  const BASE_STYLES = `
    position: fixed;
    left: 0;
    width: 100%;
    z-index: 2147483647;
    font-family: 'Segoe UI', sans-serif;
    pointer-events: none;
    transition: all 0.4s ease;
    box-sizing: border-box;
  `;

  function getOrCreateOverlay() {
    if (overlayEl) return overlayEl;

    overlayEl = document.createElement("div");
    overlayEl.id = "anticrastinating-overlay";
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function clear() {
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
    if (nudgeTimeout) {
      clearTimeout(nudgeTimeout);
      nudgeTimeout = null;
    }
    paused = false;
  }

  function showSubtleNudge() {
    const el = getOrCreateOverlay();
    el.style.cssText = BASE_STYLES + `
      bottom: 20px;
      top: auto;
      left: 50%;
      transform: translateX(-50%);
      width: auto;
      background: rgba(34, 34, 34, 0.85);
      color: #fff;
      padding: 10px 24px;
      border-radius: 20px;
      font-size: 13px;
      text-align: center;
      opacity: 1;
    `;
    el.textContent = chrome.i18n.getMessage("intervention_subtle_nudge");

    nudgeTimeout = setTimeout(() => {
      if (el.parentNode) el.style.opacity = "0";
    }, 4000);
  }

  function showGentleWarning() {
    const el = getOrCreateOverlay();
    el.style.cssText = BASE_STYLES + `
      top: 0;
      background: rgba(245, 158, 11, 0.9);
      color: #222;
      padding: 10px 20px;
      text-align: center;
      font-size: 14px;
    `;
    el.innerHTML = chrome.i18n.getMessage("intervention_gentle_warning");
  }

  function showStrongWarning() {
    const el = getOrCreateOverlay();
    el.style.cssText = BASE_STYLES + `
      top: 0;
      background: rgba(239, 68, 68, 0.92);
      color: white;
      padding: 14px 20px;
      text-align: center;
      font-size: 14px;
    `;
    el.innerHTML = chrome.i18n.getMessage("intervention_strong_warning");
  }

  function showClickToContinue() {
    if (paused) return;
    paused = true;

    const el = getOrCreateOverlay();
    el.style.cssText = BASE_STYLES + `
      top: 0;
      height: 100%;
      background: rgba(0, 0, 0, 0.85);
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: auto;
      font-size: 18px;
    `;
    el.innerHTML = `
      <p style="margin-bottom: 10px;">${chrome.i18n.getMessage("intervention_overlay_title")}</p>
      <p style="margin-bottom: 24px; font-size: 14px; opacity: 0.8;">
        ${chrome.i18n.getMessage("intervention_overlay_subtitle")}
      </p>
      <button id="anticrastinating-continue" style="
        padding: 10px 30px;
        font-size: 16px;
        background: white;
        color: #222;
        border: none;
        cursor: pointer;
        border-radius: 4px;
        font-family: inherit;
      ">${chrome.i18n.getMessage("intervention_continue_button")}</button>
    `;

    document.getElementById("anticrastinating-continue")
      .addEventListener("click", () => {
        clear();
        DoomscrollDetector.resetScore();
      });
  }

  function setLevel(level) {
    if (level === currentLevel) return;
    currentLevel = level;

    if (paused && level < 4) return;

    switch (level) {
      case 0:
        clear();
        break;
      case 1:
        showSubtleNudge();
        break;
      case 2:
        showGentleWarning();
        break;
      case 3:
        showStrongWarning();
        break;
      case 4:
        showClickToContinue();
        break;
      // Level 5 is handled by background (redirect to breathe page)
    }
  }

  function getLevel() {
    return currentLevel;
  }

  return { setLevel, getLevel, clear };
})();
