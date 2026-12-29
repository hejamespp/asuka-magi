#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/cache
while read -r sha name; do
  zip="build/cache/$name"
  if ! [ -f "$zip" ];then
    base="${ELECTRON_MIRROR:-https://github.com/electron/electron/releases/download/v45.8.2}"
    curl --proto '=https' -fLS --retry 3 "$base/$name" -o "$zip.part"
    mv "$zip.part" "$zip"
  fi
  printf '%s  %s\n' "$sha" "$zip" | sha256sum -c -
  platform="${name#electron-v45.8.2-}"
  dir="build/${platform%.zip}"
  case "$dir" in build/linux-x64|build/win32-x64) ;; *) exit 1 ;; esac
  node -e 'const fs=require("node:fs");if(fs.existsSync(process.argv[1]))fs.rmSync(process.argv[1],{recursive:true})' "$dir"
  unzip -oq "$zip" -d "$dir" -x 'resources/default_app.asar'
  if [[ "$dir" == build/linux-x64 ]];then
    mv "$dir/electron" "$dir/asuka-magi"
  else
    node scripts/win-icon.cjs "$dir/electron.exe" "$dir/ASUKA MAGI.exe"
    mv "$dir/electron.exe" build/vanilla-electron.exe
  fi
  target="$dir/resources/app"
  mkdir -p "$target/assets"
  cp -R core desktop package.json "$target/"
  cp assets/magi.png "$target/assets/"
  cp NOTICE.md "$target/"
  chmod -R a+rX "$target"
done < scripts/runtime.sha256
