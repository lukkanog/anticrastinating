import { saveIntent, getPreferences } from "./storage.js";
import { BREATHE_DELAY_SECONDS } from "./config.js";

const continueBtn = document.getElementById("continueBtn");
const countdownSpan = document.getElementById("countdown");
const intentSection = document.getElementById("intentSection");
const intentInput = document.getElementById("intentInput");

const params = new URLSearchParams(window.location.search);
const targetUrl = params.get("url");
const domain = params.get("domain");

init();

async function init() {
  const prefs = await getPreferences();

  if (prefs.intentAccessEnabled) {
    intentSection.style.display = "block";
  }

  startCountdown();
}

function startCountdown() {
  let remaining = BREATHE_DELAY_SECONDS;
  countdownSpan.textContent = remaining;

  const timer = setInterval(() => {
    remaining--;
    countdownSpan.textContent = remaining;

    if (remaining <= 0) {
      clearInterval(timer);
      enableContinue();
    }
  }, 1000);
}

function enableContinue() {
  continueBtn.disabled = false;
  continueBtn.textContent = "Continue";

  continueBtn.addEventListener("click", async () => {
    if (intentSection.style.display === "block" && intentInput.value.trim()) {
      await saveIntent(domain, intentInput.value.trim());
    }

    if (targetUrl) {
      chrome.tabs.update({ url: targetUrl });
    } else {
      window.history.back();
    }
  });
}
