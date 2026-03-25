/**
 * Dopamine Reducer — applies visual de-stimulation:
 *   - Grayscale filter
 *   - Reduced CSS animations
 *   - Subtle scroll delay
 */
const DopamineReducer = (() => {
  const STYLE_ID = "anticrastinating-dopamine-style";

  let active = false;

  function injectStyles(grayscale) {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      ${grayscale ? `html { filter: grayscale(100%) !important; }` : ""}
    `;
    document.head.appendChild(style);
  }

  function removeStyles() {
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
  }

  function enable({ grayscale = true } = {}) {
    if (active) return;
    active = true;
    injectStyles(grayscale);
  }

  function disable() {
    active = false;
    removeStyles();
  }

  function isActive() {
    return active;
  }

  return { enable, disable, isActive };
})();
