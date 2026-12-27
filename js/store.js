// 状态与本地持久化模块：管理日夜主题、收藏夹与最近生成历史（纯浏览器本地存储）
window.PromptStore = (function () {
  const SAVED_KEY = 'prompt_studio_v3_saved';
  const HISTORY_KEY = 'prompt_studio_v4_history';
  const THEME_KEY = 'prompt_studio_theme';
  const MAX_HISTORY = 30;

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return fallback;
  }

  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function loadSaved() {
    const arr = loadJson(SAVED_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveFavorites(list) {
    saveJson(SAVED_KEY, list);
  }

  function loadHistory() {
    const arr = loadJson(HISTORY_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function pushHistory(entry) {
    const list = loadHistory().filter(
      item => !(item.domain === entry.domain && item.level === entry.level && item.idea === entry.idea)
    );
    list.unshift(entry);
    const trimmed = list.slice(0, MAX_HISTORY);
    saveJson(HISTORY_KEY, trimmed);
    return trimmed;
  }

  function clearHistory() {
    saveJson(HISTORY_KEY, []);
    return [];
  }

  function clearAllLocalData() {
    try {
      localStorage.removeItem(SAVED_KEY);
      localStorage.removeItem(HISTORY_KEY);
      localStorage.removeItem('prompt_studio_custom_lexicon_v1');
    } catch (_) {}
  }

  function initTheme() {
    let theme = '';
    try { theme = localStorage.getItem(THEME_KEY) || ''; } catch (_) {}
    if (!theme) {
      const hour = new Date().getHours();
      theme = (hour >= 19 || hour < 6) ? 'dark' : 'light';
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }

  function setTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (_) {}
  }

  function isDarkTheme() {
    return document.documentElement.classList.contains('dark');
  }

  return {
    loadSaved,
    saveFavorites,
    loadHistory,
    pushHistory,
    clearHistory,
    clearAllLocalData,
    initTheme,
    setTheme,
    isDarkTheme
  };
})();
