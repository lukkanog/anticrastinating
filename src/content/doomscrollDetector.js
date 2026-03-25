/**
 * Doomscroll Detector — tracks scroll velocity and dwell time
 * to compute a doomscrollScore sent to the background script.
 */
const DoomscrollDetector = (() => {
  const SPEED_WEIGHT = 1.0;
  const DWELL_WEIGHT = 0.5;
  const DECAY = 0.95;
  const SAMPLE_INTERVAL = 500;

  let score = 0;
  let lastScrollY = window.scrollY;
  let lastScrollTime = Date.now();
  let lastInteractionTime = Date.now();

  function onScroll() {
    const now = Date.now();
    const deltaY = Math.abs(window.scrollY - lastScrollY);
    const deltaTime = now - lastScrollTime;

    if (deltaTime === 0) return;

    const speed = deltaY / deltaTime;
    const dwellTime = (now - lastInteractionTime) / 1000;
    const dwellFactor = dwellTime > 0 ? 1 / dwellTime : 1;

    score += speed * SPEED_WEIGHT + dwellFactor * DWELL_WEIGHT;

    lastScrollY = window.scrollY;
    lastScrollTime = now;
    console.log(`Scroll detected: speed=${speed.toFixed(2)}, dwellFactor=${dwellFactor.toFixed(2)}, score=${score.toFixed(2)}`);
  }

  function onInteraction() {
    lastInteractionTime = Date.now();
  }

  function startTracking() {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onInteraction);
    window.addEventListener("keydown", onInteraction);

    const intervalId = setInterval(() => {
      score *= DECAY;

      try {
        chrome.runtime.sendMessage(
          { type: "DOOMSCROLL_UPDATE", score: Math.round(score * 100) / 100 },
          () => {
            if (chrome.runtime.lastError) {
              clearInterval(intervalId);
            }
          }
        );
      } catch {
        clearInterval(intervalId);
      }
    }, SAMPLE_INTERVAL);
  }

  function getScore() {
    return score;
  }

  function resetScore() {
    score = 0;
  }

  return { startTracking, getScore, resetScore };
})();
