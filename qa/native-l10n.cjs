'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { nativeLocale, nativeText } = require('../desktop/native-l10n.cjs');
const demoTimeline = require('../core/demo.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'magi-native-l10n-'));
const app = (languages, locale = 'en-US') => ({
  getPreferredSystemLanguages: () => languages,
  getLocale: () => locale
});
const save = prefs => fs.writeFileSync(path.join(root, 'prefs.json'), JSON.stringify(prefs));

try {
  assert.equal(nativeLocale(root, app(['ja-JP', 'en-US'])), 'ja');
  assert.equal(nativeLocale(root, app(['zh-CN'])), 'zh-CN');
  assert.equal(nativeLocale(root, app(['de-DE', 'en-GB'])), 'en');
  assert.equal(nativeLocale(root, app(['fr-FR'], 'en-US')), 'en');
  assert.equal(nativeLocale(root, app([], 'ja-JP')), 'ja');

  save({ lang: 'en', langChosen: true });
  assert.equal(nativeLocale(root, app(['ja-JP'])), 'en');
  save({ lang: 'ja', langChosen: true });
  assert.match(nativeText('startupFailed', root, app(['zh-CN'])), /起動できません/);
  assert.match(nativeText('monitorExited', root, app(['en'])), /起動し直して/);
  save({ lang: 'zh-CN', langChosen: true });
  assert.match(nativeText('monitorUnavailable', root, app(['ja'])), /监视器/);
  save({ lang: 'ja', langChosen: false });
  assert.match(nativeText('startupFailed', root, app(['en'])), /Could not start/);
  fs.writeFileSync(path.join(root, 'prefs.json'), '{corrupt');
  assert.equal(nativeLocale(root, app(['zh-CN'])), 'zh-CN');
  assert.equal(nativeLocale(root, {}), 'en');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

const demo = demoTimeline();
const translated = demo.events.filter(e => ['user', 'say', 'order', 'report'].includes(e.kind));
assert.equal(translated.length, 18);
for (const event of translated) {
  assert.ok(event.text && event.fr, 'Original English and French must be retained');
  assert.ok(event.textL10n?.['zh-CN'] && event.textL10n?.ja, 'Missing demo narrative translation: ' + event.text);
}
for (const agent of demo.agents) {
  assert.ok(agent.roleL10n?.['zh-CN'] && agent.roleL10n?.ja, 'Missing demo role locale: ' + agent.role);
}
assert.ok(demo.events.some(e => e.tools?.some(t => t.d?.text === 'npm test -- cart')));
assert.ok(demo.events.some(e => e.items?.some(t => t.out?.includes('FAIL  src/cart/cart.test.js'))));
console.log('Native locale fallback, saved choice, startup messages and 18 fictional demo lines in 3 languages: OK.');
