export const THEME_KEY = 'haq_saathi_theme';
export const CONTRAST_KEY = 'haq_saathi_contrast';
export const TEXT_SIZE_KEY = 'haq_saathi_text_size';

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyVisualPreferences({ theme, highContrast, textSize }) {
  const root = document.documentElement;
  if (theme === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');

  if (highContrast) root.classList.add('high-contrast');
  else root.classList.remove('high-contrast');

  root.dataset.textSize = textSize || 'normal';
}
