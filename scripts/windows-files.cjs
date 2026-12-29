// Generate paired install/uninstall operations so that only shipped files are removed.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const [source, lists] = process.argv.slice(2);
const install = [], remove = [];
function visit(parent) {
  const dir = path.join(source, parent);
  const children = fs.readdirSync(dir).sort();
  const subdirs = [];
  const target = parent ? '\\' + parent.replaceAll('/', '\\') : '';
  if (target) remove.push('RMDir "$INSTDIR' + target + '"');
  install.push('SetOutPath "$INSTDIR' + target + '"');
  for (const name of children) {
    const rel = path.posix.join(parent, name);
    const st = fs.lstatSync(path.join(source, rel));
    if (/[\x00-\x1f$"<>:\\|?*]/.test(name) || !(st.isFile() || st.isDirectory())) {
      throw new Error('Unsupported Windows payload path: ' + rel);
    }
    if (st.isDirectory()) { subdirs.push(rel); continue; }
    if (rel.toLowerCase() === 'uninstall.exe') throw new Error('Reserved uninstaller filename');
    const file = target + '\\' + name;
    install.push('File "${SOURCE}' + file + '"');
    remove.push('Delete "$INSTDIR' + file + '"');
  }
  for (const rel of subdirs) visit(rel);
}
visit('');
for (const [file, lines] of [['install.nsh', install], ['uninstall.nsh', remove.reverse()]]) {
  fs.writeFileSync(path.join(lists, file), '\ufeff' + lines.join('\r\n') + '\r\n');
}
