<div align="center">
  <img src="assets/magi.png" alt="ASUKA MAGI app icon" width="100">
  <h1>ASUKA MAGI</h1>
  <p><strong>让香香帮你看会话。</strong></p>
  <p>基于 Agent Standup 的本地 Codex 桌面监视器</p>
  <p><a href="https://github.com/hejamespp/asuka-magi/releases/latest"><strong>下载 Windows / Linux 版</strong></a> · <a href="#english">English</a></p>
</div>

<p align="center">
  <img src="docs/monitor.png" alt="ASUKA MAGI 监考室：多张明日香卡片展示模拟 Codex 会话及状态" width="100%">
</p>

同时开了好几个 Codex 会话，总要来回切窗口看看谁跑完了、谁在等确认？在 ASUKA MAGI 的「监考室」里，**每个会话都有一位明日香**。一眼看状态，点进卡片再看这轮做了什么、有哪些子代理在工作。它负责看会话，不替你操控 Codex。

## 能做什么

- **多会话一屏看**：筛选运行中、待确认、已回复等状态。除了监考室，还可以切到通话、关系图和会话列表。
- **每位明日香单独换装**：点卡片上的衣服图标，搭配造型、配饰和背景。表情和动作随近期活动及等待时间变化。
- **没有运行 Codex 也能先试**：在设置里进入「六路场景演练」，用模拟数据切换六个场景。页面截图都是演练数据。

<details>
<summary>看看装备库</summary>

![明日香装备库与场景选择，使用模拟会话](docs/gear.png)

</details>

## 下载与安装

从 [GitHub Releases](https://github.com/hejamespp/asuka-magi/releases/latest) 下载。两个安装包均自带运行时，日常使用无需额外安装 Node.js。

| 平台 | v1.0.0 安装包 | 安装方式 |
| --- | --- | --- |
| **Windows x64** | [下载 .exe](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.0/ASUKA-MAGI-Setup-1.0.0-x64.exe) | 双击安装到当前用户，从桌面或开始菜单启动。 |
| **Ubuntu / Debian amd64** | [下载 .deb](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.0/asuka-magi_1.0.0_amd64.deb) | 在下载目录运行下方的命令，从应用菜单启动。 |

```sh
sudo apt install ./asuka-magi_1.0.0_amd64.deb
```

安装包未签名，系统可能提示无法验证发布者。可用 Windows PowerShell 的 `Get-FileHash` 或 Linux 的 `sha256sum` 核对发布页的 [SHA256SUMS.txt](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.0/SHA256SUMS.txt)。

### 第一次打开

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

构建脚本下载 Electron 45.8.2 的两个 x64 运行时并核对 SHA-256，安装包输出到 `dist/`。可用 `ELECTRON_MIRROR` 指向同版本的镜像目录。

开发时，运行 `MAGI_DEMO=1 npm start`，在本机 14749 端口启动空数据开发环境。浏览器测试另需 Playwright 和 Google Chrome，可运行 `node qa/bay.cjs`、`node qa/ui.cjs`、`node qa/scenes.cjs`、`node qa/state.cjs`。仓库所有者也可在 Actions 手动运行 **Verify Windows release**，验证 v1.0.0 安装包的校验值、安装、模拟模式启动和卸载。

- [`desktop/`](desktop/)：Electron 桌面窗口与本地服务。
- [`core/`](core/)：会话读取、活动解析和界面；角色与场景在 [`core/public/asuka/`](core/public/asuka/)。
- [`assets/`](assets/) 和 [`scripts/`](scripts/)：应用图标、构建及打包。

</details>

## 致谢与素材说明

这是一个非官方同人项目，不代表《新世纪福音战士》权利方、OpenAI 或上游项目。会话监视核心改编自 Arthur / Double Geste 的 [Agent Standup 1.56.0](https://github.com/Atoll92/agent-standup)，其 MIT 许可见 [`core/LICENSE`](core/LICENSE)。角色和美术素材不随该软件许可授权，详情见 [`NOTICE.md`](NOTICE.md)。

试用之后，欢迎到 [Issues](https://github.com/hejamespp/asuka-magi/issues) 反馈。喜欢的话，给香香点个 Star 吧。

## English

**One Asuka per Codex session.** ASUKA MAGI is a fan-made desktop monitor built on [Agent Standup](https://github.com/Atoll92/agent-standup). See which local Codex sessions are running, waiting for approval, or have replied. Open a card for recent activity, and give each Asuka a different outfit, accessory set, and background.

[Download from GitHub Releases](https://github.com/hejamespp/asuka-magi/releases/latest): Windows x64 (`.exe`) or Debian/Ubuntu amd64 (`.deb`). Node.js is not required to run the packaged app. The installers are unsigned; compare their SHA-256 hashes with `SHA256SUMS.txt` on the release page. Open **Settings → 六路场景演练** to try it with simulated sessions. The current interface is in Chinese. Upstream attribution and artwork terms are in [`NOTICE.md`](NOTICE.md).
