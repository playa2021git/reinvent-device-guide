# 再発明デバイスガイド

野田中学校3年・技術科「再発明」の授業で使う、ビルド不要のWeb教材です。

## 開き方

`index.html` をブラウザで開くだけで動きます。GitHub Pagesにも、そのまま配置できます。

## ファイル構成

- `index.html` — ページ構造
- `css/style.css` — 見た目とレスポンシブ対応
- `js/devices.js` — デバイス情報（追加・修正はここ）
- `js/app.js` — 検索、フィルタ、詳細、組み合わせ、ポート割り当て
- `assets/` — 写真・接続図の差し替え先

詳細は `DEVELOPER_HANDOFF_JA.md` を参照してください。

## Block2Script V3
カードのV3欄は js/app.js の trials にあります。実機は共通HEX 1.0.3とUSB接続を使用します。[AIの使い方](https://playa2021git.github.io/reinvent-device-guide/#ai)では、[Teachable Machine](https://teachablemachine.withgoogle.com/)の画像・音声モデルをTM2Scratchで利用します。手首と肩の座標を使う例はPoseNet2Scratchで扱います。構成例では距離センサの信号2本を先に予約し、重量はI2C、振動はP14を例示します。端子の表示は実物と照合してください。

「組み合わせる」からプロンプトメーカーに送るのは選択中の部品IDのみです。条件やポート例を実測値として送ることはありません。新しい部品を追加したら、ガイドで検索・詳細表示・ポートの重複を確認し、メーカー側のカタログIDも照合してください。
