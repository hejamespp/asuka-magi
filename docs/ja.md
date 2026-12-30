# ASUKA MAGI

**Agent Standup にアスカを。** ローカルで動く Codex セッションを、アスカのいる監視室から見守るデスクトップアプリです。アスカの表情や部屋の明かりから、どのセッションが作業中で、どれが返事待ちなのかが分かります。

**表示言語：日本語・English・简体中文**　右上の **設定 → 言語** で切り替えられます。初回はシステムの優先言語に従い、手動で選んだ言語は再起動後も保持します。v1.0.3 の Windows / Linux 配布版でこの3言語に対応しました。

[中文](../README.md) · [English](../README.md#english)

![作戦監視室の画面例。すべて架空のセッションです。](monitor.png)

## できること

- **作戦監視室**：1枚のカードが1つのセッションに対応します。状態で絞り込んだり、カードから最近の作業やサブエージェントを確認したりできます。通信画面、相関図、セッション一覧にも切り替えられます。
- **日本語で使える装備庫**：服、アクセサリー、小物、6種類の背景をセッションごとに選べます。「ネルフ本部」「第3新東京市」「エヴァ2号機・エントリープラグ」などの場面名は、日本語版でおなじみの表記を使いました。装備庫のひと言や演習の設定は、このアプリ独自のものです。
- **通信画面には碇司令**：自分側のタイルと画面共有時の小窓には、デフォルトでデフォルメした碇ゲンドウが登場します。すでに設定した自分用のアバターはそのままです。
- **作業が終わると消灯**：次の作業が始まれば、部屋がまた明るくなります。確認待ちやサブエージェントの完了待ちでは消灯しません。
- **表示言語はいつでも変更可能**：画面や内蔵デモの文言は切り替わりますが、実際のセッション名、指示、コマンド、実行ログは翻訳しません。デスクトップ版が代わりに Codex を操作することもありません。

<details><summary>通信画面と装備庫の画面例</summary>

![アスカと碇司令のデモ通話](call.png)

![装備と背景の選択画面](gear.png)

</details>

## 最初に試してみる

1. **設定 → 6チャンネル演習** を選んでください。Codex が起動していなくても、6つの場面とそれぞれの状態を試せます。
2. カード右上の服のアイコンを押すと装備庫が開きます。背景や衣装を選び、**保存する** を押してください。
3. 演習を終了し、同じパソコンで Codex を開いてタスクを始めると、実際のセッションが監視画面に表示されます。記録を読み込むため、表示に少し時間がかかることがあります。

`Ctrl` + `+` / `-` で拡大・縮小、`Ctrl+0` で元の倍率、`F11` で全画面、`Ctrl+R` で再読み込み、`Ctrl+W` でウィンドウを閉じます。ビューや装備は矢印キーでも選べます。

## 配布版のインストール

[GitHub Releases](https://github.com/hejamespp/asuka-magi/releases/latest) のインストーラーにはランタイムが同梱されています。配布版を使うだけなら Node.js のインストールは不要です。**日本語表示は v1.0.3 の配布版から利用できます。**

| OS | v1.0.3 の配布ファイル | インストール |
| --- | --- | --- |
| Windows x64 | [.exe](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/ASUKA-MAGI-Setup-1.0.3-x64.exe) | インストーラーを開き、保存先を選んでインストールします。 |
| Ubuntu / Debian amd64 | [.deb](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/asuka-magi_1.0.3_amd64.deb) | ダウンロード先で下記のコマンドを実行し、アプリ一覧から起動します。 |

```sh
sudo apt install ./asuka-magi_1.0.3_amd64.deb
```

Windows では現在のユーザー向けにインストールします。既定の保存先は `%LOCALAPPDATA%\Programs\ASUKA MAGI` です。書き込み可能な空フォルダー、または既存のインストール先を選べます。場所を変更するときはアプリを終了してください。新しい場所へのインストール後に旧バージョンが削除され、設定や着せ替えは残ります。[保存先を選ぶ画面（Wine で撮影）](windows-folder.png)

インストーラーに署名はありません。配布ファイルは Windows の `Get-FileHash` または Linux の `sha256sum` で確認し、[リリースに掲載された SHA-256](https://github.com/hejamespp/asuka-magi/releases/download/v1.0.3/SHA256SUMS.txt) と照合できます。

## ローカルデータ

Codex の記録は `CODEX_HOME` から読み込みます。未設定ならホームディレクトリの `.codex` を使います。別のマシンの記録は、手元にも保存されていない限り表示されません。デスクトップ版ではテレメトリーとメッセージの代理送信を無効にしています。実際のセッションを撮影するときは、タイトルやログに個人情報が含まれていないか確認してください。

設定と着せ替えは Windows の `%APPDATA%/asuka-magi`、Linux の `~/.config/asuka-magi` に保存します。Windows の「インストールされているアプリ」、または Linux の `sudo apt remove asuka-magi` で削除しても、設定は残ります。

## ソースからビルド

Ubuntu x64 で Node.js 24、npm、Bash、curl、unzip、dpkg-dev、xz-utils、NSIS 3.09 以降を用意し、リポジトリのルートで実行します。

```sh
npm ci --ignore-scripts
npm test
npm run dist
```

ビルド時に Electron 45.8.2 の Linux / Windows x64 ランタイムを取得し、SHA-256 を照合します。出力先は `dist/` です。同じバージョンのミラーを使う場合は `ELECTRON_MIRROR` を設定してください。v1.0.3 の配布ファイルは専用クラウドマシンでビルドしました。Windows 版は既定の LZMA ではなく NSIS の zlib 圧縮を使用していますが、インストール処理は同じです。

開発時は `MAGI_DEMO=1 npm start` で、実際の記録を使わずにローカルのポート 14749 で試せます。3言語のブラウザー回帰テストは、Playwright を用意して `node qa/i18n-ui.cjs` を実行します。必要に応じて `CHROME` で Chromium の実行ファイルを指定してください。このテストは独立したテスト用プロファイルとローカルサーバーを使用します。

- [desktop/](../desktop/)：Electron ウィンドウとローカルサービス
- [core/](../core/)：セッション読み込み、作業状態の解析、画面表示。[core/public/asuka/](../core/public/asuka/) にキャラクターと場面の実装があります。
- [assets/](../assets/)・[scripts/](../scripts/)：アイコン、ビルドとパッケージ作成

## クレジット

本アプリは非公式のファンプロジェクトです。『新世紀エヴァンゲリオン』の権利者、OpenAI、上流プロジェクトの公式アプリではありません。セッション監視の基盤は Arthur / Double Geste による [Agent Standup 1.56.0](https://github.com/Atoll92/agent-standup) を基にしています。ソフトウェアの MIT ライセンスは [core/LICENSE](../core/LICENSE) をご覧ください。このライセンスによってキャラクターやアートの利用権が付与されるわけではありません。詳細は [NOTICE.md](../NOTICE.md) に記載しています。

ご意見や不具合報告は [Issues](https://github.com/hejamespp/asuka-magi/issues) へどうぞ。
