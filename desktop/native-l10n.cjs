'use strict';

const fs = require('node:fs');
const path = require('node:path');

const STRINGS = {
  en: {
    startupFailed: 'Could not start the local monitor.',
    monitorExited: 'The monitor process has stopped. Please reopen ASUKA MAGI.',
    monitorUnavailable: 'Local monitor unavailable.'
  },
  'zh-CN': {
    startupFailed: '本地会话监视器未能启动。',
    monitorExited: '监视进程已退出，请重新打开 ASUKA MAGI。',
    monitorUnavailable: '本地监视器暂不可用。'
  },
  ja: {
    startupFailed: 'ローカルのセッションモニターを起動できませんでした。',
    monitorExited: '監視プロセスが終了しました。ASUKA MAGI を起動し直してください。',
    monitorUnavailable: 'ローカルのセッションモニターに接続できません。'
  }
};

function supportedLocale(value) {
  const tag = typeof value === 'string' ? value.trim().toLowerCase().replace(/_/g, '-') : '';
  if (/^zh(?:-|$)/.test(tag)) return 'zh-CN';
  if (/^ja(?:-|$)/.test(tag)) return 'ja';
  if (/^en(?:-|$)/.test(tag)) return 'en';
  return null;
}

function nativeLocale(profileDir, electronApp) {
  // Preferences are saved by the local monitor in the same profile directory.
  // If they are missing, corrupt or have not been explicitly chosen, consult
  // the OS instead. Never rely on the renderer to report a startup failure.
  try {
    const saved = JSON.parse(fs.readFileSync(path.join(profileDir, 'prefs.json'), 'utf8'));
    if (saved?.langChosen !== false && typeof saved?.lang === 'string') {
      return supportedLocale(saved.lang) || 'en';
    }
  } catch {}
  try {
    const languages = electronApp.getPreferredSystemLanguages?.() || [];
    for (const language of languages) {
      const match = supportedLocale(language);
      if (match) return match;
    }
  } catch {}
  try { return supportedLocale(electronApp.getLocale()) || 'en'; } catch { return 'en'; }
}

function nativeText(key, profileDir, electronApp) {
  const locale = nativeLocale(profileDir, electronApp);
  return STRINGS[locale][key] || STRINGS.en[key] || key;
}

module.exports = { nativeLocale, nativeText };
