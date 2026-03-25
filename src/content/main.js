/**
 * Content Script Entry Point — coordinates all content-side features.
 * Only activates tracking on monitored sites (background tells us via SITE_STATUS).
 */
(() => {
  let monitoring = false;

  chrome.runtime.onMessage.addListener((message) => {
    switch (message.type) {
      case "SITE_STATUS":
        if (message.monitored && !monitoring) {
          monitoring = true;
          DoomscrollDetector.startTracking();
        }
        break;

      case "SET_INTERVENTION_LEVEL":
        if (monitoring) InterventionManager.setLevel(message.level);
        break;

      case "ENABLE_DOPAMINE_REDUCTION":
        if (monitoring) DopamineReducer.enable({ grayscale: message.grayscale ?? true });
        break;

      case "DISABLE_DOPAMINE_REDUCTION":
        DopamineReducer.disable();
        break;
    }
  });

  // Ask background if this site is monitored
  try {
    chrome.runtime.sendMessage({ type: "GET_CONTENT_SETTINGS" });
  } catch {
    // Extension context invalidated
  }
})();
