; NSIS 3.09+, built with makensis on Linux. All writes are scoped to this user.
Target amd64-unicode
Unicode true
RequestExecutionLevel user
ManifestDPIAware true
ManifestSupportedOS all
CRCCheck on
SetCompressor /SOLID lzma
SetCompressorDictSize 32
SetDateSave off
Name "ASUKA MAGI"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\ASUKA MAGI"
!define APP_EXE "ASUKA MAGI.exe"
!define REG_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\io.github.hejamespp.asukamagi"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1033 "ProductName" "ASUKA MAGI"
VIAddVersionKey /LANG=1033 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "FileDescription" "ASUKA MAGI Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VERSION}.0"
VIAddVersionKey /LANG=1033 "LegalCopyright" "ASUKA MAGI contributors"
VIAddVersionKey /LANG=1033 "CompanyName" "hejamespp"

!include "MUI2.nsh"
!define MUI_ICON "${ICON_FILE}"
!define MUI_UNICON "${ICON_FILE}"
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "SimpChinese"

LangString AppBusy ${LANG_ENGLISH} "Close ASUKA MAGI and try again."
LangString AppBusy ${LANG_SIMPCHINESE} "请先关闭 ASUKA MAGI，然后重试。"
; Refuse to overwrite running binaries, including for unattended installs.
!macro CheckBusy
  SetShellVarContext current
  SetRegView 64
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\ASUKA MAGI"
  IfFileExists "$INSTDIR\${APP_EXE}" 0 ready
  check:
    ClearErrors
    FileOpen $0 "$INSTDIR\${APP_EXE}" a
    IfErrors busy
    FileClose $0
    Goto ready
  busy:
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(AppBusy)" /SD IDCANCEL IDRETRY check
    SetErrorLevel 1
    Abort
  ready:
!macroend

Section "ASUKA MAGI"
  !insertmacro CheckBusy
  SetOverwrite on
  !include "${LISTS}\install.nsh"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\ASUKA MAGI.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
  CreateShortcut "$DESKTOP\ASUKA MAGI.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
  WriteRegStr HKCU "${REG_KEY}" "DisplayName" "ASUKA MAGI"
  WriteRegStr HKCU "${REG_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${REG_KEY}" "Publisher" "hejamespp"
  WriteRegStr HKCU "${REG_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REG_KEY}" "DisplayIcon" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "${REG_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${REG_KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${REG_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REG_KEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${REG_KEY}" "EstimatedSize" ${SIZE_KB}
SectionEnd

Section "Uninstall"
  !insertmacro CheckBusy
  SetOutPath "$LOCALAPPDATA"
  !include "${LISTS}\uninstall.nsh"
  Delete "$SMPROGRAMS\ASUKA MAGI.lnk"
  Delete "$DESKTOP\ASUKA MAGI.lnk"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${REG_KEY}"
SectionEnd
