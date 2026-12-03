// The theme button. Parchment (light) is the default; the mahogany dark theme is
// data-theme="escuro" on <html>. The
// inline script in the head applies a saved choice before the first paint; this keeps the button
// in step with it, switches the theme on click, saves the choice for the next visit and tells the
// rest of the page (theme:change).

const root = document.documentElement;
const STORAGE_KEY = 'tema';

// The button's state and the browser's own chrome (theme-color) follow the theme.
function sync() {
  const dark = root.dataset.theme === 'escuro';
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => button.setAttribute('aria-pressed', String(dark)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1c110e' : '#f2e8d0');
}

// Switches to a theme ('claro' or 'escuro'), saves it and tells the page.
export function setTheme(theme) {
  if (theme === 'escuro') root.dataset.theme = 'escuro';
  else delete root.dataset.theme;
  sync();
  // Storage can be blocked (private windows, strict settings): the theme still switches, it is
  // just not remembered.
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {}
  document.dispatchEvent(new CustomEvent('theme:change', { detail: { theme } }));
}

export function setupTheme() {
  sync();
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => button.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'escuro' ? 'claro' : 'escuro');
  }));
}
