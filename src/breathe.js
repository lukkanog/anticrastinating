import { saveIntent, getPreferences } from "./storage.js";
import { BREATHE_DELAY_SECONDS } from "./config.js";
import { translatePage, msg } from "./i18n.js";

const continueBtn = document.getElementById("continueBtn");
const intentSection = document.getElementById("intentSection");
const typingSentence = document.getElementById("typingSentence");
const typingInput = document.getElementById("typingInput");

const params = new URLSearchParams(window.location.search);
const targetUrl = params.get("url");
const domain = params.get("domain");
const reason = params.get("reason");
const intentRequired = reason === "intent";

const SENTENCE_COUNT = 15;

let currentSentence = "";
let typingComplete = false;

init();

function loadSentences() {
  const sentences = [];
  for (let i = 1; i <= SENTENCE_COUNT; i++) {
    const s = msg(`breathe_sentence_${i}`);
    if (s) sentences.push(s);
  }
  return sentences;
}

async function init() {
  translatePage();

  const prefs = await getPreferences();

  if (prefs.intentAccessEnabled || intentRequired) {
    intentSection.style.display = "block";
    const sentences = loadSentences();
    currentSentence = sentences[Math.floor(Math.random() * sentences.length)];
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
  continueBtn.textContent = msg("breathe_wait_button", [String(remaining)]);

  const timer = setInterval(() => {
    remaining--;
    continueBtn.textContent = msg("breathe_wait_button", [String(remaining)]);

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
  continueBtn.textContent = canContinue ? msg("breathe_continue") : msg("breathe_type_to_continue");
}

function enableContinue() {
  if (intentRequired) {
    continueBtn.textContent = typingComplete ? msg("breathe_continue") : msg("breathe_type_to_continue");
    continueBtn.disabled = !typingComplete;
  } else {
    continueBtn.disabled = false;
    continueBtn.textContent = msg("breathe_continue");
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
