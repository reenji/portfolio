// The theme button. Dark is the default; the light theme is data-theme="claro" on <html>. The
// inline script in the head applies a saved choice before the first paint; this keeps the button
// in step with it, switches the theme on click, saves the choice for the next visit and tells the
// rest of the page (theme:change).

const root = document.documentElement;
const STORAGE_KEY = 'tema';

// The button's state and the browser's own chrome (theme-color) follow the theme.
function sync() {
  const light = root.dataset.theme === 'claro';
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => button.setAttribute('aria-pressed', String(light)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#fafaf8' : '#000000');
}

// Switches to a theme ('claro' or 'escuro'), saves it and tells the page. The button calls it, and
// so does the terminal's :tema command.
export function setTheme(theme) {
  if (theme === 'claro') root.dataset.theme = 'claro';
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
    setTheme(root.dataset.theme === 'claro' ? 'escuro' : 'claro');
  }));
}
