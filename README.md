# ASUKA MAGI · 二号机指挥终端

在一个桌面窗口里查看本机的 Codex 对话。每张卡片都有一位明日香，点开卡片就能看这一轮做了什么、有哪些子代理在工作。换装、布局密度和窗口大小保存在本机。

![监考室中的六个模拟会话](docs/monitor.png)

## 安装 1.0.0

登录有权限的 GitHub 账号，打开 [Releases](https://github.com/hejamespp/asuka-magi/releases/latest)。两个安装包都包含 Electron 运行时，安装后无需另装 Node.js。

| 平台 | 下载文件 | 安装方式 |
|---|---|---|
| Windows x64 | `ASUKA-MAGI-Setup-1.0.0-x64.exe` | 双击运行，安装到当前用户的应用目录。桌面和开始菜单会出现 ASUKA MAGI。 |
| Ubuntu / Debian amd64 | `asuka-magi_1.0.0_amd64.deb` | 在下载目录执行 `sudo apt install ./asuka-magi_1.0.0_amd64.deb`，然后从应用菜单启动。 |

这两个包未做发行者签名。下载后可用 PowerShell 的 `Get-FileHash` 或 Linux 的 `sha256sum` 核对发布页的 `SHA256SUMS.txt`。系统可能提示无法验证发布者。Windows 可通过“已安装的应用”卸载，Linux 可用 `sudo apt remove asuka-magi`。应用设置会保留。

## 第一次使用

- 启动 Codex 并发送一条任务。监考室读取本机 Codex 会话，按进行中、待确认、已回复等状态筛选。想先看看效果，可以从右上角设置菜单进入“六路场景演练”，再点“返回实时监考”。截图使用演练数据。
- 左侧切换监考、通话、关系图与会话列表。顶栏可以看日志、切换声音或调整设置。点卡片右上角的衣服图标，单独设置该会话的造型和背景。
- 场景包括 NERV 总部、第三新东京市、放学后的教室、二号机驾驶舱、深夜拉面摊和红海假日。动作依据近期活动和等待时间推断。短时间内没有新日志，界面可能延迟更新。
- 支持 Ctrl 加减号缩放、Ctrl+0 复原、F11 全屏、Ctrl+R 刷新和 Ctrl+W 关闭。视图键和装备选项可用方向键切换。

![装备库，使用模拟会话](docs/gear.png)

## 数据位置

应用按 `CODEX_HOME` 指向的目录读取记录，未指定时使用用户目录下的 `.codex`。监视器只展示本机能读到的会话。桌面窗口使用固定的本地协议，后台使用临时的回环端口和每次启动重新生成的会话密钥。默认关闭会话代发和遥测。请注意，屏幕上的会话标题与日志可能包含敏感内容。

Linux 用户配置在 `~/.config/asuka-magi`，Windows 在 `%APPDATA%/asuka-magi`。安装包和源码中不包含个人的 Codex 会话、登录信息或衣柜记录。

## 源码与构建

- `desktop/` 管理桌面窗口、单实例、沙箱和本机服务。
- `core/` 包含会话读取、活动解析和界面。角色、场景和控制台样式在 `core/public/asuka/`。
- `assets/` 包含图标原画、Linux PNG、Windows ICO 和生成说明。
- `scripts/` 包含固定的运行时校验值、Windows 资源写入、NSIS 安装程序及 Debian 打包脚本。

在 Ubuntu x64 上安装 Node.js 24、npm、Bash、curl、unzip、dpkg-dev、xz-utils、NSIS 3.09 或更高版本，然后运行

```sh
npm ci --ignore-scripts
npm test
npm run dist
```

脚本下载 Electron 45.8.2 的两个 x64 运行时并验证 SHA-256，编译好的安装包位于 `dist/`。可以通过 `ELECTRON_MIRROR` 指向同版本下载目录。使用 `MAGI_DEMO=1 npm start` 在本机 14749 端口启动空数据开发环境。额外的浏览器测试需要开发环境提供 Playwright 和 Google Chrome，可在另一个终端执行 `node qa/bay.cjs`、`node qa/ui.cjs`、`node qa/scenes.cjs` 和 `node qa/state.cjs`。

仓库所有者可在 Actions 手动运行 Verify Windows release，验证 v1.0.0 的校验值、安装、模拟会话下的窗口启动、退出和卸载。

## 致谢

这是一个非官方同人项目。监视核心基于 Arthur / Double Geste 的 Agent Standup 1.56.0。上游版权声明和 MIT 许可见 [NOTICE.md](NOTICE.md) 和 [core/LICENSE](core/LICENSE)。角色和美术素材的权利与软件许可分开。
