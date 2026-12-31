<div align="center">
  <img src="assets/magi.png" alt="ASUKA MAGI app icon" width="100">
  <h1>ASUKA MAGI</h1>
  <p><strong>给 Agent Standup 换上明日香。</strong></p>
  <p>明日香主题改造 · Codex 本地会话监视 · 桌面版</p>
  <p><strong>三语界面：简体中文 · English · 日本語</strong><br>右上角「设置 → 语言」即可切换。Windows / Linux 安装包均已支持。</p>
  <p><a href="https://github.com/hejamespp/asuka-magi/releases/latest"><strong>下载 Windows / Linux 版</strong></a> · <a href="#english">English</a> · <a href="docs/ja.md">日本語</a></p>
</div>

<p align="center">
  <img src="docs/monitor.png" alt="ASUKA MAGI 监考室：多张明日香卡片展示模拟 Codex 会话及状态" width="100%">
</p>

我很喜欢 [Agent Standup](https://github.com/Atoll92/agent-standup)，用它同时看多个 Codex 会话真的很方便。只是原来的视觉风格不太合我的审美，于是想给这个好用的工具换一套明日香主题的皮肤。

**ASUKA MAGI 是 Agent Standup 的非官方明日香主题改造版。** 保留原有的会话监视核心，重新设计角色、服装、配饰、场景和控制台界面，并打包成专注于 Codex 的桌面应用。不重新造轮子，把改造的重点放在让每个工作中的会话都有一位香香。

## 给 Standup 换了什么

- **中英日三语界面**：监考室、通话、装备库和演练可即时切换。场景名称按各语言的 EVA 用语编写，真实会话记录不翻译。
- **明日香主题的监考室**：每张卡片是一位明日香，代表一个 Codex 会话。角色会根据近期活动和等待时间改变表情与动作。
- **碇司令坐镇通话窗口**。通话中的「你」和共享画面的小窗默认用 Q 版碇源堂头像。已经指定的自定义头像会保留。
- **空闲自动关灯**。会话结束后，明日香的房间逐渐变暗。新任务开始时恢复照明，待确认和等待子代理的画面保持亮灯。
- **每位香香都能单独换装**：点卡片上的衣服图标，自由搭配服装、配饰和六种背景场景。
- **随时试试不同造型**：在设置中打开「六路场景演练」，不用运行 Codex，也能体验不同场景。页面截图都是演练数据。

保留 Agent Standup 的实用能力：多会话状态筛选、近期活动与子代理查看、通话、关系图以及会话列表。桌面版负责查看本机记录，不替你操控 Codex。

<details>
<summary>看看通话和装备库</summary>

![碇司令和明日香通话演示](docs/call.png)

![明日香装备库与场景选择，使用模拟会话](docs/gear.png)

</details>

## 下载与安装

从 [GitHub Releases](https://github.com/hejamespp/asuka-magi/releases/latest) 下载。两个安装包均自带运行时，日常使用无需额外安装 Node.js。

> 请使用 v1.0.3 发布页中的安装包和校验文件。该版本自动生成的源码压缩包仍含指向 v1.0.2 的旧下载链接。

| 平台 | v1.0.3 安装包 | 安装方式 |
| --- | --- | --- |
| **Windows x64** | [下载 .exe](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/ASUKA-MAGI-Setup-1.0.3-x64.exe) | 双击后点「下一步」，在「选择安装位置」中点「浏览」或输入路径，再点「安装」。 |
| **Ubuntu / Debian amd64** | [下载 .deb](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/asuka-magi_1.0.3_amd64.deb) | 在下载目录运行下方的命令，从应用菜单启动。 |

```sh
sudo apt install ./asuka-magi_1.0.3_amd64.deb
```

Windows 版按当前用户安装。可以选择有写入权限的空文件夹或原安装目录，默认使用 `%LOCALAPPDATA%\Programs\ASUKA MAGI`。升级时会记住原位置。改选新目录时，请先关闭应用。安装器会先写入新版本，再卸载旧位置的程序，保留设置和衣柜。

<details>
<summary>查看 Windows 安装目录选择页</summary>

![选择安装位置，使用 Wine 截图](docs/windows-folder.png)

</details>

安装包未签名，系统可能提示无法验证发布者。可用 Windows PowerShell 的 `Get-FileHash` 或 Linux 的 `sha256sum` 核对发布页的 [SHA256SUMS.txt](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/SHA256SUMS.txt)。

### 第一次打开

**界面语言**：右上角 **设置 → 语言** 可选 **简体中文 / English / 日本語**，也可以跟随系统。更改即时生效，重启后保留。明日香的装备、模拟场景和内置演示有三套文案；真实会话标题、消息、命令和日志保持原文。v1.0.3 安装包已包含这些改动。

1. **先体验**：右上角设置 → **六路场景演练**。试试切换视图和给不同卡片换装。
2. **看真实会话**：退出演练，回到「实时监考」。启动本机的 Codex 并发一条任务；应用从本地记录读取状态，显示可能略有延迟。
3. **看这一轮发生了什么**：点开对应卡片查看活动；如果要换装，点卡片右上角的衣服图标。

快捷键：`Ctrl` + `+` / `-` 缩放、`Ctrl+0` 复原、`F11` 全屏、`Ctrl+R` 刷新、`Ctrl+W` 关闭。视图和装备选项也可用方向键切换。

### 本地数据

应用读取 `CODEX_HOME` 下的本机 Codex 记录；未设置时使用用户目录下的 `.codex`。桌面版关闭会话代发和遥测。远程或其他机器上的会话如果没有相应的本地记录，不会出现在这里。会话标题和日志可能含敏感信息，发截图前请检查；正式安装包不包含个人会话或登录信息。

窗口、衣柜与设置保存在本机。卸载可用 Windows 的「已安装的应用」或 Linux 的 `sudo apt remove asuka-magi`，卸载会保留用户设置。配置目录：Linux `~/.config/asuka-magi`，Windows `%APPDATA%/asuka-magi`。

## 从源码构建

<details>
<summary>构建依赖、命令与目录说明</summary>

在 Ubuntu x64 上安装 Node.js 24、npm、Bash、curl、unzip、dpkg-dev、xz-utils、NSIS 3.09 或更高版本：

```sh
npm ci --ignore-scripts
npm test
npm run dist
```

构建脚本下载 Electron 45.8.2 的两个 x64 运行时并核对 SHA-256，安装包输出到 `dist/`。可用 `ELECTRON_MIRROR` 指向同版本的镜像目录。v1.0.3 的安装包在独立云主机本地构建；Windows 发行包使用 NSIS zlib 压缩，默认构建脚本使用 LZMA，安装逻辑相同。

开发时，运行 `MAGI_DEMO=1 npm start`，在本机 14749 端口启动空数据开发环境。浏览器测试另需 Playwright 和 Google Chrome，可运行 `node qa/bay.cjs`、`node qa/ui.cjs`、`node qa/scenes.cjs`、`node qa/state.cjs`、`node qa/lights.cjs` 和 `node qa/commander.cjs`。

- [`desktop/`](desktop/)：Electron 桌面窗口与本地服务。
- [`core/`](core/)：会话读取、活动解析和界面；角色与场景在 [`core/public/asuka/`](core/public/asuka/)。
- [`assets/`](assets/) 和 [`scripts/`](scripts/)：应用图标、构建及打包。

</details>

## 致谢与素材说明

ASUKA MAGI 是个人制作的非官方、非商业 EVA 同人项目，与《新世纪福音战士》权利方、OpenAI 和 Agent Standup 无隶属或背书关系。

- **软件代码**：会话监视核心改编自 Arthur / Double Geste 的 [Agent Standup 1.56.0](https://github.com/Atoll92/agent-standup)，保留其 MIT 版权声明及许可 [`core/LICENSE`](core/LICENSE)。本项目拥有权利的软件代码修改同样采用 MIT，见 [`LICENSE`](LICENSE)。
- **角色、美术与标志**：同人角色及美术素材不属于 MIT 授权范围，仅供个人非商业同人体验，不授予商业使用、再许可或超出权利方许可范围的分发权。EVA 角色、名称、标志及相关知识产权归各自权利人所有；本项目未取得或声称取得官方授权。
- 尊重 [Khara 官方同人创作指南](https://www.khara.co.jp/guideline/)。如有权利方面的问题，欢迎通过 Issues 联系维护者处理。完整说明见 [`NOTICE.md`](NOTICE.md)。

试用之后，欢迎到 [Issues](https://github.com/hejamespp/asuka-magi/issues) 反馈。喜欢的话，给香香点个 Star 吧。


## English

<div align="center">
  <img src="assets/magi.png" alt="ASUKA MAGI app icon" width="100">
  <h1>ASUKA MAGI</h1>
  <p><strong>Give Agent Standup an Asuka makeover.</strong></p>
  <p>Asuka theme · Local Codex session monitoring · Desktop app</p>
  <p><strong>Three interface languages: English · 日本語 · 简体中文</strong><br>Switch in Settings → Language on Windows and Linux.</p>
  <p><a href="https://github.com/hejamespp/asuka-magi/releases/latest"><strong>Download for Windows / Linux</strong></a> · <a href="README.md">中文</a> · <a href="docs/ja.md">日本語</a></p>
</div>

<p align="center">
  <img src="docs/monitor.png" alt="ASUKA MAGI monitoring room: multiple Asuka cards displaying simulated Codex sessions and their statuses" width="100%">
</p>

I really like [Agent Standup](https://github.com/Atoll92/agent-standup). It's genuinely handy for keeping track of multiple Codex sessions at once. The original look just wasn't quite my style, so I wanted to give this useful tool an Asuka-themed makeover.

**ASUKA MAGI is an unofficial, fan-made Asuka theme for Agent Standup.** It keeps the original session-monitoring core, reimagines the characters, outfits, accessories, scenes and dashboard, and packages everything into a Codex-focused desktop app. No need to reinvent the wheel. The idea is simply to give every working session an Asuka of its own.

### What's changed from Standup?

- **English, Japanese and Simplified Chinese UI**: Switch languages in the monitor, call, gear bay and simulation. The theme uses familiar Evangelion names in each language; your own session content stays as written.
- **An Asuka-themed monitoring room**: Each card depicts an Asuka representing one Codex session. Her expressions and movements change based on recent activity and waiting time.
- **Commander Ikari in the call window**: Your tile and the shared-screen preview use a chibi Gendo Ikari portrait by default. Custom avatars you've already selected are preserved.
- **Lights off when idle**: Once a session ends, Asuka's room gradually goes dark. The lights come back on when a new task starts. Sessions awaiting confirmation or waiting for subagents stay lit.
- **Dress each Asuka individually**: Click the clothing icon on any card to mix and match outfits, accessories and six different backdrops.
- **Try different looks anytime**: Enable the six-scene demo in Settings to explore the different scenes without running Codex. The screenshots on this page use simulated sessions.

The practical features of Agent Standup are still here: filtering multiple sessions by status, viewing recent activity and subagents, call views, a relationship graph and a session list. The desktop app reads local records; it does not control Codex on your behalf.

<details>
<summary>See the call window and wardrobe</summary>

![Demo call with Commander Ikari and Asuka](docs/call.png)

![Asuka's wardrobe and scene selection using simulated sessions](docs/gear.png)

</details>

### Download and install

Download from [GitHub Releases](https://github.com/hejamespp/asuka-magi/releases/latest). Both installers include the required runtime, so you don't need to install Node.js separately to use the app.

> Use the installer and checksum files on the v1.0.3 release page. Its auto-generated source archives still contain old links to v1.0.2.

| Platform | v1.0.3 installer | How to install |
| --- | --- | --- |
| **Windows x64** | [Download .exe](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/ASUKA-MAGI-Setup-1.0.3-x64.exe) | Double-click the installer, select Next, then browse for or enter your preferred installation folder and select Install. |
| **Ubuntu / Debian amd64** | [Download .deb](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/asuka-magi_1.0.3_amd64.deb) | Run the command below from your download folder, then launch the app from your application menu. |

```sh
sudo apt install ./asuka-magi_1.0.3_amd64.deb
```

On Windows, the app is installed for the current user. Choose an empty folder you can write to or an existing installation folder. The default is `%LOCALAPPDATA%\Programs\ASUKA MAGI`. Upgrades remember the previous installation location. Close the app before choosing a new location: the installer installs the new version first, then removes the program at its old location, keeping your settings and wardrobe.

<details>
<summary>See the Windows installation folder selection screen</summary>

![Choose the installation folder, screenshot captured under Wine](docs/windows-folder.png)

</details>

The installers are unsigned, so your operating system may warn that the publisher cannot be verified. Use Windows PowerShell's `Get-FileHash` or Linux's `sha256sum` to compare the installer hash against [SHA256SUMS.txt](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/SHA256SUMS.txt) on the release page.

#### First launch

**Interface language:** Open **Settings → Language** and select **English**, **日本語** or **简体中文**, or keep the system default. Changes apply immediately and survive a restart. The theme, gear, six-channel simulation and built-in demo have their own localized text; your own session names, messages and terminal output stay as written. The v1.0.3 installers include this update.

1. **Try the demo first**: Open Settings in the upper-right corner and choose **Six-channel simulation**. Switch between views and customize individual cards.
2. **Monitor real sessions**: Exit the demo and return to the live **Monitor**. Start Codex on your computer and send it a task. ASUKA MAGI reads status from local records, so updates may take a moment to appear.
3. **See what happened this round**: Open the corresponding card to inspect its activity. To change its outfit, click the clothing icon in the upper-right corner of the card.

Keyboard shortcuts: `Ctrl` + `+` / `-` to zoom, `Ctrl+0` to reset zoom, `F11` for fullscreen, `Ctrl+R` to refresh and `Ctrl+W` to close. Use the arrow keys to navigate view and wardrobe options.

#### Local data

The app reads local Codex records under `CODEX_HOME`, defaulting to `.codex` in your home directory if that variable is not set. Sending messages on your behalf and telemetry are disabled in the desktop edition. Remote sessions or sessions on other machines do not appear unless their corresponding records are available locally. Session titles and logs may contain sensitive information, so check screenshots before sharing them. Release installers contain no personal session records or login information.

Window preferences, wardrobe choices and settings are stored locally. Uninstall through Installed apps on Windows or run `sudo apt remove asuka-magi` on Linux. Uninstalling preserves your user settings. Configuration directories: `~/.config/asuka-magi` on Linux and `%APPDATA%/asuka-magi` on Windows.

### Build from source

<details>
<summary>Build dependencies, commands and directory layout</summary>

On Ubuntu x64, install Node.js 24, npm, Bash, curl, unzip, dpkg-dev, xz-utils and NSIS 3.09 or later:

```sh
npm ci --ignore-scripts
npm test
npm run dist
```

The build script downloads both x64 Electron 45.8.2 runtimes and verifies their SHA-256 hashes. Installers are written to `dist/`. Set `ELECTRON_MIRROR` to use a mirror directory for the same Electron version. The v1.0.3 installers were built on a standalone cloud machine. The Windows release uses NSIS zlib compression rather than the default LZMA, with identical installer logic.

For development, run `MAGI_DEMO=1 npm start` to launch a local demo environment without real session records on port 14749. Browser tests also require Playwright and Google Chrome. Run `node qa/bay.cjs`, `node qa/ui.cjs`, `node qa/scenes.cjs`, `node qa/state.cjs`, `node qa/lights.cjs` and `node qa/commander.cjs`. For the interactive three-language regression, run `node qa/i18n-ui.cjs` with Playwright installed; set `CHROME` to your Chromium binary if needed. This test starts its own isolated worker.

- [`desktop/`](desktop/): Electron desktop window and local service.
- [`core/`](core/): Session reading, activity parsing and UI. Characters and scenes live in [`core/public/asuka/`](core/public/asuka/).
- [`assets/`](assets/) and [`scripts/`](scripts/): App icons, build and packaging scripts.

</details>

### Credits and artwork

ASUKA MAGI is an unofficial, personal, non-commercial Evangelion fan project. It is not affiliated with or endorsed by the Evangelion rights holders, OpenAI, or Agent Standup.

- **Software code:** The monitoring core is adapted from [Agent Standup 1.56.0](https://github.com/Atoll92/agent-standup) by Arthur / Double Geste; its original copyright and MIT license are retained in [`core/LICENSE`](core/LICENSE). Our own software modifications are also MIT-licensed; see [`LICENSE`](LICENSE).
- **Characters, artwork and marks:** Fan artwork is excluded from the MIT license and intended only for personal, non-commercial fan enjoyment. No commercial, sublicensing or redistribution rights beyond the applicable rights holders' permission are granted. Evangelion characters, names, marks and related intellectual property belong to their respective rights holders; no official authorization is claimed.
- Please respect [Khara's fan creation guidelines](https://www.khara.co.jp/guideline-en/). Rights-related concerns can be raised through Issues; see [`NOTICE.md`](NOTICE.md) for details.

Try it out and share feedback in [Issues](https://github.com/hejamespp/asuka-magi/issues). If you like it, give Asuka a Star! ⭐
