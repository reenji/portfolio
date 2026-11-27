// The theme button. Dark is the default; the light theme is data-theme="claro" on <html>. The
// inline script in the head applies a saved choice before the first paint; this keeps the button
// in step with it, switches the theme on click, saves the choice for the next visit and tells the
// rest of the page (theme:change).

const root = document.documentElement;
const STORAGE_KEY = 'tema';

export function setupTheme() {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  const chrome = document.querySelector('meta[name="theme-color"]');
  // The button's state and the browser's own chrome (theme-color) follow the theme.
  const sync = () => {
    const light = root.dataset.theme === 'claro';
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(light)));
    chrome?.setAttribute('content', light ? '#fafaf8' : '#000000');
  };
  sync();
  buttons.forEach((button) => button.addEventListener('click', () => {
    const theme = root.dataset.theme === 'claro' ? 'escuro' : 'claro';
    if (theme === 'claro') root.dataset.theme = 'claro';
    else delete root.dataset.theme;
    sync();
    // Storage can be blocked (private windows, strict settings): the theme still switches, it is
    // just not remembered.
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {}
    document.dispatchEvent(new CustomEvent('theme:change', { detail: { theme } }));
  }));
}
