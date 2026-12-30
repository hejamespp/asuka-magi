// Localized narrative for the built-in fictional session. These are authored
// demo lines, not translations of a user's real transcript. Preserve English,
// French, tool arguments, source code and terminal results in demo.js.
'use strict';
const text = {
  "The login page is slow and the cart tests keep failing at random. Can you sort it out?": {
    "zh-CN": "登录页面加载很慢，购物车测试也总是随机失败。能帮我解决吗？",
    "ja": "ログイン画面の表示が遅くて、カートのテストもときどき失敗します。直してもらえますか？"
  },
  "On it. Here's my plan: one agent profiles the login, one hunts the flaky cart tests, one reviews the API errors.": {
    "zh-CN": "交给我。我安排一位代理分析登录性能，一位排查不稳定的购物车测试，另一位检查 API 错误处理。",
    "ja": "了解。ログインの性能調査、カートの不安定なテストの原因究明、API のエラー処理の確認をそれぞれ担当に任せます。"
  },
  "Find out why /login takes about 3 seconds. Read-only: don't edit anything. Report what you find, with file and line.": {
    "zh-CN": "找出为什么 /login 要等约 3 秒。只读，不要改动文件。请报告结论，并注明文件和行号。",
    "ja": "なぜ /login の表示に約 3 秒かかるのか調べてください。読み取り専用で、ファイルは変更せず、該当ファイルと行番号を添えて報告してください。"
  },
  "The cart tests fail about one run in three. Find the cause, fix it, then run the suite twice to be sure.": {
    "zh-CN": "购物车测试大约每运行三次就失败一次。找出原因并修复，然后连续运行两次确认。",
    "ja": "カートのテストが 3 回に 1 回ほど失敗します。原因を特定して修正し、テストを続けて 2 回実行して確認してください。"
  },
  "Review how src/api handles failures. List the unhandled errors and fix the safe ones. Ask Lena to check the retry logic.": {
    "zh-CN": "检查 src/api 的错误处理，列出未处理的错误，修复其中可以安全处理的部分。请 Lena 检查重试逻辑。",
    "ja": "src/api のエラー処理を確認し、未処理のエラーを洗い出して安全に修正できるものを直してください。再試行のロジックは Lena に確認を依頼してください。"
  },
  "Two cart tests fail: the discount and the total.": {
    "zh-CN": "两项购物车测试失败了：折扣和合计金额。",
    "ja": "カートのテストが 2 件失敗しました。割引と合計金額のテストです。"
  },
  "Found it: fetchProfile runs twice and blocks the first render. That's about 2.4 seconds.": {
    "zh-CN": "找到了：fetchProfile 被调用两次，阻塞了首次渲染，耗时约 2.4 秒。",
    "ja": "原因が分かりました。fetchProfile が 2 回呼び出され、初回描画を止めています。約 2.4 秒かかっています。"
  },
  "Login is slow because fetchProfile runs twice (Login.jsx:11 and ProfileProvider.jsx:18) and blocks rendering. Fix: fetch once, in the provider. Expected: 3.1 s down to under 1 s.": {
    "zh-CN": "登录缓慢是因为 fetchProfile 被调用两次（Login.jsx:11 和 ProfileProvider.jsx:18），阻塞了渲染。修复方案：仅在 Provider 内调用一次。预计从 3.1 秒降到 1 秒以内。",
    "ja": "ログインが遅いのは fetchProfile が 2 回呼ばれ（Login.jsx:11 と ProfileProvider.jsx:18）、描画がブロックされるためです。Provider 側の 1 回にまとめれば、3.1 秒から 1 秒未満に短縮できる見込みです。"
  },
  "Check the retry logic in src/api/client.js: any infinite retry, or no backoff?": {
    "zh-CN": "检查 src/api/client.js 的重试逻辑：是否存在无限重试，或没有退避机制？",
    "ja": "src/api/client.js の再試行処理を確認してください。無限に再試行したり、バックオフがなかったりしませんか？"
  },
  "Cause: two cart tests read the total before the async update finished. Added waitFor to both. Two consecutive runs pass (12/12).": {
    "zh-CN": "原因是两项购物车测试在异步更新完成前就读取了合计金额。两处均加入 waitFor，连续两次运行都通过（12/12）。",
    "ja": "原因はカートのテスト 2 件が非同期更新の完了前に合計金額を確認していたことです。両方に waitFor を追加し、連続 2 回とも全 12 件が通りました。"
  },
  "Thanks, Remy.": {
    "zh-CN": "谢了，Remy。",
    "ja": "ありがとう、Remy。"
  },
  "No infinite loop, but there's no backoff: five instant retries hammer the server. And 4xx errors shouldn't retry at all.": {
    "zh-CN": "没有死循环，但没有退避机制：五次立即重试会给服务器带来压力。4xx 错误也不应该重试。",
    "ja": "無限ループはありませんが、バックオフがなく、5 回連続で再試行するとサーバーに負荷がかかります。4xx エラーも再試行すべきではありません。"
  },
  "Retries have no backoff and also retry on 4xx. Suggest exponential backoff and stopping on client errors.": {
    "zh-CN": "重试没有退避机制，而且会重试 4xx 错误。建议采用指数退避，并在客户端错误时停止重试。",
    "ja": "再試行にバックオフがなく、4xx エラーも再試行しています。指数バックオフを導入し、クライアントエラーでは再試行を中止するのがよいでしょう。"
  },
  "Good catch, Lena. Iris, go ahead with the backoff.": {
    "zh-CN": "Lena，发现得好。Iris，把退避机制加进去吧。",
    "ja": "いい指摘ね、Lena。Iris、バックオフの対応を進めて。"
  },
  "Two unhandled error paths fixed (profile load, checkout) and retries now back off and stop on 4xx. API tests: 18/18.": {
    "zh-CN": "修复了两处未处理的错误路径（加载用户资料、结账），重试现在采用退避机制并在 4xx 时停止。API 测试：18/18 通过。",
    "ja": "未処理だったエラー経路 2 か所（プロフィール読み込み、決済）を修正しました。再試行にはバックオフを導入し、4xx で中止するようにしました。API テストは全 18 件合格です。"
  },
  "Thanks, all. I'll apply the login fix and check the page in the preview.": {
    "zh-CN": "大家辛苦了。我来应用登录优化，再在预览里确认页面。",
    "ja": "みんなありがとう。ログインの修正を適用して、プレビューで動作を確認するわ。"
  },
  "One profile call instead of two: that is the fix.": {
    "zh-CN": "用户资料只请求一次，不再请求两次，这就是修复。",
    "ja": "プロフィールの取得を 2 回から 1 回に。これで修正完了。"
  },
  "Done. Login goes from 3.1 s to 0.9 s, the cart tests pass twice in a row, and two API error paths are handled. Everything is committed on a branch.": {
    "zh-CN": "完成。登录由 3.1 秒缩短到 0.9 秒，购物车测试连续两次通过，两处 API 错误路径也已处理。所有改动都已提交到分支。",
    "ja": "作業完了。ログインは 3.1 秒から 0.9 秒に短縮され、カートのテストも連続 2 回合格。API のエラー経路 2 か所も修正しました。変更はすべてブランチにコミット済みです。"
  }
};
const role = {
  "Lead": {
    "zh-CN": "主代理",
    "ja": "リードエージェント"
  },
  "Login profiling": {
    "zh-CN": "登录性能分析",
    "ja": "ログインの性能調査"
  },
  "Flaky cart tests": {
    "zh-CN": "购物车测试排查",
    "ja": "カートの不安定なテスト対策"
  },
  "API error review": {
    "zh-CN": "API 错误审查",
    "ja": "API エラー処理の確認"
  },
  "Retry logic check": {
    "zh-CN": "重试逻辑检查",
    "ja": "再試行ロジックの確認"
  }
};

module.exports = { text, role };
