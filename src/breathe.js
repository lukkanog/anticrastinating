import { saveIntent, getPreferences } from "./storage.js";
import { BREATHE_DELAY_SECONDS } from "./config.js";

const continueBtn = document.getElementById("continueBtn");
const countdownSpan = document.getElementById("countdown");
const intentSection = document.getElementById("intentSection");
const typingSentence = document.getElementById("typingSentence");
const typingInput = document.getElementById("typingInput");

const params = new URLSearchParams(window.location.search);
const targetUrl = params.get("url");
const domain = params.get("domain");
const reason = params.get("reason");
const intentRequired = reason === "intent";

const SENTENCES = [
  "I am opening this because I really need to right now.",
  "I have a clear reason to be here and I will stick to it.",
  "I am visiting this site with a specific purpose in mind.",
  "I need this right now and it is worth my time.",
  "This is something I genuinely need to do today.",
  "I am here because this matters to me right now.",
  "I have thought about it and I truly need to open this.",
  "This is not a distraction because I have a real reason to be here.",
  "I am making a conscious choice to spend my time on this.",
  "I would not be here if I did not actually need this.",
  "I am confident this is the best use of my time right now.",
  "I know exactly what I need to do here and I will do just that.",
  "This is intentional and I am ready to use my time wisely.",
  "I am choosing this on purpose because it is important to me.",
  "I have a plan for what I will do here and when I will leave.",
];

let currentSentence = "";
let typingComplete = false;

init();

async function init() {
  const prefs = await getPreferences();

  if (prefs.intentAccessEnabled || intentRequired) {
    intentSection.style.display = "block";
    currentSentence = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
    renderSentence("");
    typingInput.addEventListener("input", onTypingInput);
  }

  startCountdown();
}

function renderSentence(typed) {
  let html = "";
  for (let i = 0; i < currentSentence.length; i++) {
    const char = currentSentence[i] === " " ? "&nbsp;" : escapeHtml(currentSentence[i]);
    if (i < typed.length) {
      const isCorrect = typed[i] === currentSentence[i];
      html += `<span class="${isCorrect ? "correct" : "incorrect"}">${char}</span>`;
    } else if (i === typed.length) {
      html += `<span class="cursor">${char}</span>`;
    } else {
      html += `<span>${char}</span>`;
    }
  }
  typingSentence.innerHTML = html;
}

function escapeHtml(ch) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return map[ch] || ch;
}

function onTypingInput() {
  const typed = typingInput.value;
  renderSentence(typed);

  const isExact = typed === currentSentence;
  typingComplete = isExact;

  if (isExact) {
    typingInput.disabled = true;
    updateContinueState();
  }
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

function updateContinueState() {
  if (!intentRequired) return;
  const canContinue = typingComplete;
  continueBtn.disabled = !canContinue;
  continueBtn.textContent = canContinue ? "Continue" : "Type the sentence to continue";
}

function enableContinue() {
  if (intentRequired) {
    continueBtn.textContent = typingComplete ? "Continue" : "Type the sentence to continue";
    continueBtn.disabled = !typingComplete;
  } else {
    continueBtn.disabled = false;
    continueBtn.textContent = "Continue";
  }

  continueBtn.addEventListener("click", async () => {
    if (intentRequired && !typingComplete) return;

    if (domain && typingComplete) {
      await saveIntent(domain, currentSentence);
    }

    if (targetUrl) {
      chrome.tabs.update({ url: targetUrl });
    } else {
      window.history.back();
    }
  });
}
