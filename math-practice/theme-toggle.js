/* ============================================
   THEME TOGGLE - Shared across all Math Practice modules
   ============================================ */

(function() {
  'use strict';

  const THEME_KEY = 'mathPracticeTheme';
  const THEME_ATTR = 'data-theme';

  function getStoredTheme() {
    return localStorage.getItem(THEME_KEY);
  }

  function setStoredTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
  }

  function getPreferredTheme() {
    const stored = getStoredTheme();
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute(THEME_ATTR, theme);
    setStoredTheme(theme);
    updateToggleButtons(theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute(THEME_ATTR) || getPreferredTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  }

  function updateToggleButtons(theme) {
    const buttons = document.querySelectorAll('.theme-toggle-btn');
    const isDark = theme === 'dark';
    buttons.forEach(btn => {
      btn.innerHTML = isDark ? '☀️ Light' : '🌙 Dark';
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    });
  }

  function initThemeToggle() {
    // Apply initial theme
    const theme = getPreferredTheme();
    applyTheme(theme);

    // Create toggle button if container exists
    const container = document.getElementById('theme-toggle-container');
    if (container && !container.querySelector('.theme-toggle-btn')) {
      const btn = document.createElement('button');
      btn.className = 'theme-toggle-btn btn-main';
      btn.style.padding = '8px 16px';
      btn.style.fontSize = '14px';
      btn.style.minWidth = 'auto';
      btn.onclick = toggleTheme;
      container.appendChild(btn);
      updateToggleButtons(theme);
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!getStoredTheme()) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  // Auto-init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeToggle);
  } else {
    initThemeToggle();
  }

  // Expose for manual init if needed
  window.MathPracticeTheme = {
    init: initThemeToggle,
    toggle: toggleTheme,
    getTheme: () => document.documentElement.getAttribute(THEME_ATTR) || getPreferredTheme(),
    setTheme: applyTheme
  };
})();