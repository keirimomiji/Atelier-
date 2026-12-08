const themeButton = document.querySelector('.theme');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function updateThemeLabel() {
  const activeTheme = document.documentElement.dataset.theme;
  const isDark = activeTheme ? activeTheme === 'dark' : systemTheme.matches;
  themeButton.setAttribute('aria-label', isDark ? 'Use light theme' : 'Use dark theme');
  themeButton.title = themeButton.getAttribute('aria-label');
}

try {
  const savedTheme = localStorage.getItem('atelier-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    document.documentElement.dataset.theme = savedTheme;
  }
} catch {
  // A blocked storage API still permits switching themes for the current page.
}

updateThemeLabel();
themeButton.hidden = false;
systemTheme.addEventListener('change', updateThemeLabel);
themeButton.addEventListener('click', () => {
  const nextTheme = themeButton.getAttribute('aria-label') === 'Use light theme' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  updateThemeLabel();
  try {
    localStorage.setItem('atelier-theme', nextTheme);
  } catch {
    // The active selection remains available on this page.
  }
});
