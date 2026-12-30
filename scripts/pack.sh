#!/usr/bin/env bash
# Run on Linux after staging the verified Electron distributions and app files.
set -euo pipefail
umask 022
cd "$(dirname "$0")/.."
version="$(node -p 'require("./package.json").version')"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo 'Expected a numeric x.y.z version' >&2; exit 1; }
export LC_ALL=C.UTF-8 TZ=UTC
export SOURCE_DATE_EPOCH="${SOURCE_DATE_EPOCH:-1704067200}"
mkdir -p build dist
temp="$(mktemp -d "$PWD/build/pack.XXXXXXXX")"
trap 'node -e "require(\"node:fs\").rmSync(process.argv[1], {recursive:true})" "$temp"' EXIT
need_file() {
  [[ -s "$1" ]] || { printf 'Missing or empty file %s\n' "$1" >&2; exit 1; }
}
pack_linux() {
  local source=build/linux-x64 root="$temp/deb" output="asuka-magi_${version}_amd64.deb"
  local app="$root/opt/asuka-magi"
  need_file "$source/asuka-magi"
  need_file "$source/chrome-sandbox"
  need_file assets/magi.png
  install -d "$root/DEBIAN" "$app" "$root/usr/share/applications"
  cp -a --reflink=auto "$source/." "$app/"
  # Stage an independent copy. Setuid belongs only on the packaged Chromium helper.
  find "$app" -type d -exec chmod 0755 {} +
  find "$app" -type f -exec chmod 0644 {} +
  chmod 0755 "$app/asuka-magi"
  if [[ -f "$app/chrome_crashpad_handler" ]]; then chmod 0755 "$app/chrome_crashpad_handler"; fi
  chmod 4755 "$app/chrome-sandbox"
  install -Dm644 assets/magi.png "$root/usr/share/icons/hicolor/512x512/apps/asuka-magi.png"
  cat >"$root/usr/share/applications/asuka-magi.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=ASUKA MAGI
GenericName=Codex session monitor
GenericName[zh_CN]=Codex 会话监视器
GenericName[ja]=Codex セッションモニター
Comment=Monitor local Codex tasks and open their live views
Comment[zh_CN]=查看本机 Codex 会话、任务和实时进度
Comment[ja]=ローカルの Codex セッション、タスク、進捗状況をリアルタイムで確認
Exec=/opt/asuka-magi/asuka-magi
Icon=asuka-magi
Terminal=false
StartupNotify=true
StartupWMClass=asuka-magi
Categories=Development;
Keywords=Codex;Asuka;MAGI;Monitor;明日香;监考;会话;
Keywords[zh_CN]=Codex;Asuka;MAGI;明日香;监考;会话;
Keywords[ja]=Codex;Asuka;MAGI;アスカ;セッション;モニター;監視;
DESKTOP
  if command -v desktop-file-validate >/dev/null; then
    desktop-file-validate "$root/usr/share/applications/asuka-magi.desktop"
  fi
  cat >"$root/DEBIAN/control" <<CONTROL
Package: asuka-magi
Version: $version
Architecture: amd64
Section: devel
Priority: optional
Maintainer: hejamespp <41896067+hejamespp@users.noreply.github.com>
Installed-Size: $(du -sk "$root" | cut -f1)
Depends: libc6 (>= 2.25), libgcc-s1, libstdc++6, libudev1, libasound2t64 | libasound2, libatk-bridge2.0-0t64 | libatk-bridge2.0-0, libatk1.0-0t64 | libatk1.0-0, libatspi2.0-0t64 | libatspi2.0-0, libcairo2, libcups2t64 | libcups2, libdbus-1-3, libdrm2, libexpat1, libgbm1, libglib2.0-0t64 | libglib2.0-0, libgtk-3-0t64 | libgtk-3-0, libnspr4, libnss3, libpango-1.0-0, libx11-6, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2, xdg-utils
Description: ASUKA MAGI local Codex task monitor
 Watch Codex sessions, tasks and subagents in a desktop console with
 illustrated operators and animated workspaces.
CONTROL
  (cd "$root"; find opt usr -type f -print0 | sort -z | xargs -0 md5sum > DEBIAN/md5sums)
  find "$root" -exec touch -h --date="@$SOURCE_DATE_EPOCH" {} +
  dpkg-deb --root-owner-group --build -Zxz -z3 "$root" "$temp/$output"
  mv "$temp/$output" "dist/$output"
  echo "Built dist/$output"
}
pack_win() {
  local source="$PWD/build/win32-x64" output="ASUKA-MAGI-Setup-${version}-x64.exe"
  need_file "$source/ASUKA MAGI.exe"
  need_file assets/magi.ico
  # Stable file order and explicit uninstall paths. Never remove an entire user directory.
  node scripts/windows-files.cjs "$source" "$temp"
  makensis -V2 -INPUTCHARSET UTF8 "-DVERSION=$version" "-DSOURCE=$source" \
    "-DICON_FILE=$PWD/assets/magi.ico" "-DLISTS=$temp" "-DOUTPUT=$temp/$output" \
    "-DSIZE_KB=$(du -sk "$source" | cut -f1)" scripts/installer.nsi
  mv "$temp/$output" "dist/$output"
  echo "Built dist/$output"
}
case "${1:-all}" in
  all) pack_linux; pack_win ;;
  linux) pack_linux ;;
  win|win32|windows) pack_win ;;
  *) echo 'Usage: bash scripts/pack.sh [all|linux|win]' >&2; exit 2 ;;
esac
