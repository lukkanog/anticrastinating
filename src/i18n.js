/**
 * i18n utility — translates DOM elements using Chrome's i18n API.
 *
 * Supported attributes:
 *   data-i18n="key"             → sets textContent
 *   data-i18n-placeholder="key" → sets placeholder
 *   data-i18n-html="key"        → sets innerHTML
 */
export function translatePage() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const msg = chrome.i18n.getMessage(el.dataset.i18n);
    if (msg) el.textContent = msg;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const msg = chrome.i18n.getMessage(el.dataset.i18nPlaceholder);
    if (msg) el.placeholder = msg;
  });

  document.querySelectorAll("[data-i18n-html]").forEach(el => {
    const msg = chrome.i18n.getMessage(el.dataset.i18nHtml);
    if (msg) el.innerHTML = msg;
  });
}

export function msg(key, substitutions) {
  return chrome.i18n.getMessage(key, substitutions);
}
