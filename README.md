# カマゲー！（家族ゲームのホーム）

https://ekamakura.github.io/ に置く入口ページ。各ゲームはそれぞれのリポジトリから `/ゲーム名/` で公開する（例：短歌 = EKAMAKURA/tanka → `/tanka/`）。

- 編集するのは `src/home.html`（ゲーム一覧は台帳 `../ゲーム仕様書/games.json` の「公開済み」から build.cjs が埋め込む。ゲームを足すときは台帳を直す）。`index.html` は `node build.cjs` で作る生成物（公開に必要なのでコミットする）。
- `src/icons.js` は短歌ゲーム（`../ゲーム/src/icons.js`, commit ca64f58）の写し。あいさつ欄に、短歌ゲームで選んだ名前とアイコン（localStorage `tu.name` / `tu.icon`、同じサイトなので共有）を出す。
- 合格判定：`.\verify.ps1`。公開：コミットしてから `.\deploy.ps1`。
