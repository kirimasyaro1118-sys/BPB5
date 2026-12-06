# 炊きパン’s リンクまとめ（BPB5）

炊きパンが制作した『バックパックバトルズ（Backpack Battles）』関連Webサイトと、各種SNSアカウント・お問い合わせ窓口をまとめたポータルサイトです。

- **公開URL**: https://kirimasyaro1118-sys.github.io/BPB5/

## 主な特徴

- **作ったサイト一覧**：これまでに公開したBPB関連サイト（BPB1〜BPB4）をカード形式でわかりやすく紹介
- **各種アカウント一覧**：X（Twitter）や各種SNS・配信アカウントをブランドアイコン付きで一覧表示
- **かんたん手動編集**：すべての文言・URL・表示項目を `js/data.js` の1ファイルに集約
- **ライト / ダークモード切替**：BPBビルドまとめ（BPB3）と共通のテーマ設定に対応
- **レスポンシブ対応**：PC・スマートフォンのどちらからでも快適に閲覧可能

## コンテンツの手動編集方法

サイトやアカウントの追加・書き換えは **`js/data.js`** のみを編集してください。

1. **サイトを追加・編集する**
   - `PORTAL_DATA.sites` 配列内のオブジェクトを編集・追加します。
   - `color` は `"amber"` / `"blue"` / `"purple"` / `"emerald"` / `"rose"` / `"slate"` から選べます。
2. **アカウントを追加・編集する**
   - `PORTAL_DATA.accounts` 配列内の仮枠（`youtube-placeholder` 等）の `url` や `handle` を書き換えると、自動で有効なリンクカードに切り替わります。
   - 不要な項目は削除するか、`hidden: true` を追加すると画面に表示されなくなります。
   - `icon` には `"x"`, `"youtube"`, `"twitch"`, `"discord"`, `"note"`, `"github"`, `"marshmallow"`, `"steam"`, `"web"` を指定できます。
3. **プロフィール・お問い合わせを編集する**
   - `PORTAL_DATA.profile` および `PORTAL_DATA.contact` の文字列を書き換えます。

## ファイル構成

```text
BPB5/
├── index.html      # ページ本体
├── css/
│   └── style.css   # デザイン・ダークモード・レスポンシブスタイル
├── js/
│   ├── data.js     # ★ サイト・アカウント・プロフィール編集用データ
│   └── app.js      # 描画・テーマ切替・URLコピー処理
├── .gitignore
└── README.md
```

## 技術スタック

- HTML5 / CSS3 / Vanilla JavaScript（ビルド不要・GitHub Pages でそのまま動作）
