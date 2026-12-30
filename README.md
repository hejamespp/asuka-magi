<div align="center">
  <img src="assets/magi.png" alt="ASUKA MAGI app icon" width="100">
  <h1>ASUKA MAGI</h1>
  <p><strong>给 Agent Standup 换上明日香。</strong></p>
  <p>明日香主题改造 · Codex 本地会话监视 · 桌面版</p>
  <p><a href="https://github.com/hejamespp/asuka-magi/releases/latest"><strong>下载 Windows / Linux 版</strong></a> · <a href="#english">English</a></p>
</div>

<p align="center">
  <img src="docs/monitor.png" alt="ASUKA MAGI 监考室：多张明日香卡片展示模拟 Codex 会话及状态" width="100%">
</p>

我很喜欢 [Agent Standup](https://github.com/Atoll92/agent-standup)，用它同时看多个 Codex 会话真的很方便。只是原来的视觉风格不太合我的审美，于是想给这个好用的工具换一套明日香主题的皮肤。

**ASUKA MAGI 是 Agent Standup 的非官方明日香主题改造版。** 保留原有的会话监视核心，重新设计角色、服装、配饰、场景和控制台界面，并打包成专注于 Codex 的桌面应用。不重新造轮子，把改造的重点放在让每个工作中的会话都有一位香香。

## 给 Standup 换了什么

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

| 平台 | v1.0.2 安装包 | 安装方式 |
| --- | --- | --- |
| **Windows x64** | [下载 .exe](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.2/ASUKA-MAGI-Setup-1.0.2-x64.exe) | 双击后点「下一步」，在「选择安装位置」中点「浏览」或输入路径，再点「安装」。 |
| **Ubuntu / Debian amd64** | [下载 .deb](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.2/asuka-magi_1.0.2_amd64.deb) | 在下载目录运行下方的命令，从应用菜单启动。 |

```sh
sudo apt install ./asuka-magi_1.0.2_amd64.deb
```

Windows 版按当前用户安装。可以选择有写入权限的空文件夹或原安装目录，默认使用 `%LOCALAPPDATA%\Programs\ASUKA MAGI`。升级时会记住原位置。改选新目录时，请先关闭应用。安装器会先写入新版本，再卸载旧位置的程序，保留设置和衣柜。

<details>
<summary>查看 Windows 安装目录选择页</summary>

![选择安装位置，使用 Wine 截图](docs/windows-folder.png)

</details>

安装包未签名，系统可能提示无法验证发布者。可用 Windows PowerShell 的 `Get-FileHash` 或 Linux 的 `sha256sum` 核对发布页的 [SHA256SUMS.txt](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.2/SHA256SUMS.txt)。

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

开发时，运行 `MAGI_DEMO=1 npm start`，在本机 14749 端口启动空数据开发环境。浏览器测试另需 Playwright 和 Google Chrome，可运行 `node qa/bay.cjs`、`node qa/ui.cjs`、`node qa/scenes.cjs`、`node qa/state.cjs`、`node qa/lights.cjs` 和 `node qa/commander.cjs`。仓库所有者也可在 Actions 手动运行 **Verify Windows release**，验证 v1.0.2 安装包的校验值、默认安装、自选目录迁移、覆盖安装、模拟会话启动和卸载。

- [`desktop/`](desktop/)：Electron 桌面窗口与本地服务。
- [`core/`](core/)：会话读取、活动解析和界面；角色与场景在 [`core/public/asuka/`](core/public/asuka/)。
- [`assets/`](assets/) 和 [`scripts/`](scripts/)：应用图标、构建及打包。

</details>

## 致谢与素材说明

这是一个非官方同人项目，不代表《新世纪福音战士》权利方、OpenAI 或上游项目。会话监视核心改编自 Arthur / Double Geste 的 [Agent Standup 1.56.0](https://github.com/Atoll92/agent-standup)，其 MIT 许可见 [`core/LICENSE`](core/LICENSE)。角色和美术素材不随该软件许可授权，详情见 [`NOTICE.md`](NOTICE.md)。

试用之后，欢迎到 [Issues](https://github.com/hejamespp/asuka-magi/issues) 反馈。喜欢的话，给香香点个 Star 吧。

## English

**A fan-made Asuka makeover for Agent Standup.** I love how useful [Agent Standup](https://github.com/Atoll92/agent-standup) is for monitoring multiple sessions, but the default look was not quite my style. ASUKA MAGI keeps its session-monitoring core and reimagines the visual experience for a Codex-focused desktop edition.

One Asuka per Codex session: each reacts to session activity, and you can customize her outfits, accessories and backdrops. Your call tile uses a chibi Commander Ikari portrait by default. The Windows installer remembers your preferred installation folder.

[Download from GitHub Releases](https://github.com/hejamespp/asuka-magi/releases/latest): Windows x64 (`.exe`) or Debian/Ubuntu amd64 (`.deb`). Node.js is not required to run the packaged app. The installers are unsigned; compare their SHA-256 hashes with `SHA256SUMS.txt` on the release page. Open **Settings → 六路场景演练** to try it with simulated sessions. The current interface is in Chinese. Upstream attribution and artwork terms are in [`NOTICE.md`](NOTICE.md).
