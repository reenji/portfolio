// The theme button. Dark is the default; the light theme is data-theme="claro" on <html>. The
// inline script in the head applies a saved choice before the first paint; this keeps the button
// in step with it, switches the theme on click, saves the choice for the next visit and tells the
// rest of the page (theme:change).

const root = document.documentElement;
const STORAGE_KEY = 'tema';

export function setupTheme() {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  const sync = () => buttons.forEach((button) => button.setAttribute('aria-pressed', String(root.dataset.theme === 'claro')));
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
