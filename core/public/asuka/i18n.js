/* Locale boundary for the MAGI theme. App copy only: never feed user or session
 * text to t(). Upstream Agent Standup catalogs remain the source for its UI. */
(() => {
  'use strict';
  const catalog = new Map();
  const systemLocale = (languages = [navigator.language, ...(navigator.languages || [])], fallback = 'en') => {
    for (const value of [...(languages || []), fallback]) {
      const base = String(value || '').toLowerCase().split(/[-_]/)[0];
      if (base === 'zh') return 'zh-CN';
      if (base === 'en' || base === 'ja') return base;
    }
    return 'en';
  };
  let current = systemLocale();
  const register = entries => {
    for (const [key, values] of Object.entries(entries)) {
      if (catalog.has(key) || !Array.isArray(values) || values.length !== 3 ||
          values.some(v => typeof v !== 'string' || !v.trim())) throw Error('Invalid MAGI locale entry: ' + key);
      catalog.set(key, Object.freeze([...values]));
    }
  };
  const t = (key, values = {}) => {
    const row = catalog.get(key);
    if (!row) return key;
    const text = row[current === 'zh-CN' ? 0 : current === 'ja' ? 2 : 1];
    return text.replace(/\{([\w]+)\}/g, (token, name) =>
      Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : token);
  };
  const refresh = () => window.dispatchEvent(new CustomEvent('magi-localechange', {detail: {locale: current}}));
  const setLocale = (code, notify = true) => {
    if (code === current) return;
    current = code;
    if (notify) refresh();
  };
  window.MagiI18n = Object.freeze({register, t, setLocale, refresh, systemLocale, locale: () => current});
  register({
    'shell.followSystem': ['跟随系统', 'Use system language', 'システム設定に合わせる'],
    'shell.lead': ['明日香', 'Asuka', 'アスカ'],
    'shell.timeline': ['回放进度', 'Playback position', '再生位置'],
    'shell.language': ['界面语言', 'Interface language', '表示言語'],
    'shell.sessions': ['会话', 'Sessions', 'セッション'],
    'shell.speed': ['播放速度', 'Playback speed', '再生速度'],
    'shell.languageHint': ['仅切换界面语言，不会翻译你的会话。', 'Changes the interface only. Your sessions stay in their original language.', '画面の表示言語を変更します。セッションの内容は翻訳しません。']
  });
})();
