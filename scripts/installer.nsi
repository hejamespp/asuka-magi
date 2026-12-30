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

InstallDirRegKey HKCU "${REG_KEY}" "InstallLocation"
Var PreviousDir

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1033 "ProductName" "ASUKA MAGI"
VIAddVersionKey /LANG=1033 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "FileDescription" "ASUKA MAGI Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VERSION}.0"
VIAddVersionKey /LANG=1033 "LegalCopyright" "ASUKA MAGI contributors"
VIAddVersionKey /LANG=1033 "CompanyName" "hejamespp"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!define MUI_ICON "${ICON_FILE}"
!define MUI_UNICON "${ICON_FILE}"
!define MUI_ABORTWARNING
!define MUI_LANGDLL_ALLLANGUAGES
!define MUI_LANGDLL_WINDOWTITLE "ASUKA MAGI"
!define MUI_LANGDLL_INFO "Language / 语言 / 言語"
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE CheckDirectory
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "SimpChinese"
!insertmacro MUI_LANGUAGE "Japanese"

LangString AppBusy ${LANG_ENGLISH} "Close ASUKA MAGI and try again."
LangString AppBusy ${LANG_SIMPCHINESE} "请先关闭 ASUKA MAGI，然后重试。"
LangString AppBusy ${LANG_JAPANESE} "ASUKA MAGI を終了してから、もう一度お試しください。"
LangString DirInUse ${LANG_ENGLISH} "Choose an empty folder or the current ASUKA MAGI folder."
LangString DirInUse ${LANG_SIMPCHINESE} "请选择空文件夹或原有的 ASUKA MAGI 安装目录。"
LangString DirInUse ${LANG_JAPANESE} "空のフォルダー、または現在の ASUKA MAGI のインストール先を選択してください。"
LangString MoveFailed ${LANG_ENGLISH} "Could not uninstall the previous copy. Close ASUKA MAGI and try again."
LangString MoveFailed ${LANG_SIMPCHINESE} "无法卸载旧版本。请先关闭 ASUKA MAGI 再重试。"
LangString MoveFailed ${LANG_JAPANESE} "以前のバージョンをアンインストールできませんでした。ASUKA MAGI を終了してから、もう一度お試しください。"

; NSIS defaults to the Windows display language. An interactive setup or
; uninstall can also choose a language; /S never opens a picker.
Function .onInit
  ${IfNot} ${Silent}
    !insertmacro MUI_LANGDLL_DISPLAY
  ${EndIf}
FunctionEnd

Function un.onInit
  ${IfNot} ${Silent}
    !insertmacro MUI_LANGDLL_DISPLAY
  ${EndIf}
FunctionEnd

; Reject unrelated nonempty directories before overwriting any files.
Function CheckDirectory
  ${IfNot} ${FileExists} "$INSTDIR\*.*"
    Return
  ${EndIf}
  ; GetFullPathName can clear a path whose parents do not exist yet.
  GetFullPathName $0 "$INSTDIR"
  ${If} $0 != ""
    StrCpy $INSTDIR $0
  ${EndIf}
  ${If} ${FileExists} "$INSTDIR\${APP_EXE}"
  ${AndIf} ${FileExists} "$INSTDIR\resources\app\core\public\asuka\studio.js"
    Return
  ${EndIf}
  System::Call 'shlwapi::PathIsDirectoryEmptyW(w "$INSTDIR") i.r0'
  ${If} $0 == 0
    MessageBox MB_OK|MB_ICONEXCLAMATION "$(DirInUse)" /SD IDOK
    ${If} ${Silent}
      SetErrorLevel 1
    ${EndIf}
    Abort
  ${EndIf}
FunctionEnd

; The chosen directory is also used for /D installs and by the uninstaller.
!macro CheckBusy DIR
  ${If} ${FileExists} "${DIR}\${APP_EXE}"
    ${Do}
      ClearErrors
      FileOpen $0 "${DIR}\${APP_EXE}" a
      ${IfNot} ${Errors}
        FileClose $0
        ${ExitDo}
      ${EndIf}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(AppBusy)" /SD IDCANCEL IDRETRY +3
      SetErrorLevel 1
      Abort
    ${Loop}
  ${EndIf}
!macroend

Section "ASUKA MAGI"
  SetShellVarContext current
  SetRegView 64
  Call CheckDirectory
  !insertmacro CheckBusy "$INSTDIR"
  ReadRegStr $PreviousDir HKCU "${REG_KEY}" "InstallLocation"
  ${If} $PreviousDir != ""
    GetFullPathName $PreviousDir "$PreviousDir"
  ${EndIf}
  ${If} $PreviousDir == $INSTDIR
  ${OrIfNot} ${FileExists} "$PreviousDir\${APP_EXE}"
  ${OrIfNot} ${FileExists} "$PreviousDir\resources\app\core\public\asuka\studio.js"
    StrCpy $PreviousDir ""
  ${EndIf}
  ${If} $PreviousDir != ""
    !insertmacro CheckBusy "$PreviousDir"
  ${EndIf}

  SetOverwrite on
  !include "${LISTS}\install.nsh"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  ; Relocate only after the new payload is in place. _?= waits for the old
  ; uninstaller to finish before registering the new shortcuts and path.
  ${If} $PreviousDir != ""
    ClearErrors
    ExecWait '"$PreviousDir\Uninstall.exe" /S _?=$PreviousDir' $0
    ${If} ${Errors}
    ${OrIf} $0 != 0
    ${OrIf} ${FileExists} "$PreviousDir\${APP_EXE}"
      MessageBox MB_OK|MB_ICONSTOP "$(MoveFailed)" /SD IDOK
      SetErrorLevel 1
      Abort
    ${EndIf}
    Delete "$PreviousDir\Uninstall.exe"
    RMDir "$PreviousDir"
  ${EndIf}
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
  SetShellVarContext current
  SetRegView 64
  !insertmacro CheckBusy "$INSTDIR"
  SetOutPath "$LOCALAPPDATA"
  !include "${LISTS}\uninstall.nsh"
  ReadRegStr $0 HKCU "${REG_KEY}" "InstallLocation"
  ${If} $0 == $INSTDIR
    Delete "$SMPROGRAMS\ASUKA MAGI.lnk"
    Delete "$DESKTOP\ASUKA MAGI.lnk"
    DeleteRegKey HKCU "${REG_KEY}"
  ${EndIf}
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
