import { getWebsites, addWebsite, removeWebsite, getPreferences, savePreferences } from "./storage.js";
import { isToday } from "./dateUtils.js";
import { FAVICON_URL } from "./config.js";
import { translatePage, msg } from "./i18n.js";

document.addEventListener("DOMContentLoaded", async () => {
  translatePage();
  initForm();
  initPreferences();
  await renderWebsiteList();
});

// --- Form: add websites ---

function initForm() {
  const form = document.getElementById("websiteForm");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const websiteInput = document.getElementById("website");
    const timeLimitInput = document.getElementById("timeLimit");
    const website = websiteInput.value.trim();
    const timeLimit = parseInt(timeLimitInput.value, 10);

    if (!website || timeLimit <= 0) return;

    await addWebsite(website, timeLimit);
    form.reset();
    await renderWebsiteList();
  });
}

// --- Website list ---

async function renderWebsiteList() {
  const list = document.getElementById("websiteListItems");
  list.innerHTML = "";

  const websites = await getWebsites();

  for (const entry of websites) {
    list.appendChild(createRouteItem(entry));
  }
}

function createRouteItem({ website, timeLimit, timeSpent, lastVisited }) {
  const li = document.createElement("li");
  li.className = "route-item";

  const minutesUsed = isToday(lastVisited) ? Math.floor((timeSpent || 0) / 60000) : 0;

  li.innerHTML = `
    <div class="icon-and-name">
      <img src="${FAVICON_URL}${encodeURIComponent(website)}" class="website-icon">
      <span class="website-name">${website}</span>
    </div>
    <span class="website-time-spent">${msg("popup_minutes", [String(minutesUsed)])}</span>
    <span class="website-time-limit">${msg("popup_minutes", [String(timeLimit)])}</span>
    <button class="remove-button">
      <span class="material-symbols-outlined">delete</span>
    </button>
  `;

  li.querySelector(".remove-button").addEventListener("click", async () => {
    await removeWebsite(website);
    li.remove();
  });

  return li;
}

// --- Preferences ---

async function initPreferences() {
  const prefs = await getPreferences();

  const toggles = {
    prefGrayscale: "grayscaleEnabled",
    prefIntentAccess: "intentAccessEnabled",
    prefDopamineReduction: "dopamineReductionEnabled",
  };

  for (const [elementId, prefKey] of Object.entries(toggles)) {
    const checkbox = document.getElementById(elementId);
    checkbox.checked = prefs[prefKey];

    checkbox.addEventListener("change", () => {
      savePreferences({ [prefKey]: checkbox.checked });
    });
  }
}
