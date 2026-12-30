'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../core/public/asuka'),window={dispatchEvent(){}};
const ctx={window,CustomEvent:class{},navigator:{language:'ja-JP',languages:['en-US']}};
for(const f of ['i18n','i18n-avatar','i18n-controls'])vm.runInNewContext(fs.readFileSync(path.join(root,f+'.js'),'utf8'),ctx);
const i=window.MagiI18n;
assert.equal(i.locale(),'ja');assert.equal(i.systemLocale(['fr','zh-Hans']),'zh-CN');assert.equal(i.systemLocale(['it-IT']),'en');
for(const [code,scene,verb] of [['ja','エヴァ2号機・エントリープラグ','ファイル編集中'],['en','Unit-02 Entry Plug','Editing files'],['zh-CN','二号机驾驶舱','修改文件']]){
  i.setLocale(code);assert.equal(i.t('avatar.scene.plug'),scene);
  assert.equal(i.t('avatar.event.write'),verb);assert.ok(i.t('avatar.dressPilot',{name:'QA-42'}).includes('QA-42'));
}
i.setLocale('de');assert.equal(i.t('avatar.scene.plug'),'Unit-02 Entry Plug');
assert.throws(()=>i.register({'avatar.scene.plug':['a','b','c']}),/Invalid/);
console.log('Theme catalogs, locale resolution, parameter substitution and fallback: OK.');
