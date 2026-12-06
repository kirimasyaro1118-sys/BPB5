// =========================================================================
// 炊きパン’s リンクまとめ（作ったサイト・各種アカウント）データファイル
// -------------------------------------------------------------------------
// ★ 手動編集ガイド ★
// このファイルの内容を書き換えるだけで、画面表示が自動的に更新されます。
// - サイトを追加したい場合：sites 配列の中に同じ形式でブロックを追加してください。
// - アカウントを編集したい場合：accounts 配列の url や handle を書き換えてください。
// - 一時的に非表示にしたい場合：項目に hidden: true を設定すると画面に出なくなります。
// - url を "" または "#" のままにすると、自動的に「準備中（仮）」表示になります。
// =========================================================================

const PORTAL_DATA = {
  // --- サイト基本情報・プロフィール ---
  profile: {
    siteTitle: "炊きパン’s リンクまとめ",
    logoEmoji: "🍞",
    name: "炊きパン",
    badge: "Backpack Battles プレイヤー / サイト制作",
    bio: "バックパックバトルズ（Backpack Battles）の攻略サイトやツール・ガチャなどのWebサイトを作っています。\n作成した各サイトと各種アカウント・お問い合わせ窓口をまとめています。",
    footerText: "© 炊きパン - 作ったサイト・各種アカウント"
  },

  // --- 作ったサイト一覧 ---
  // color には "amber" / "blue" / "purple" / "emerald" / "rose" / "slate" が指定できます
  sites: [
    {
      id: "bpb3",
      code: "BPB3",
      title: "炊きパン’s BPBビルドまとめ",
      category: "Wiki・攻略",
      icon: "🍞",
      color: "amber",
      url: "https://kirimasyaro1118-sys.github.io/BPB3/",
      description: "バックパックバトルズのクラス別ビルド・おすすめ構成・Tipsをまとめた個人Wikiサイトです。",
      featured: true
    },
    {
      id: "bpb4",
      code: "BPB4",
      title: "エッグスシミュ (Eggscalibur Simulator)",
      category: "シミュレーター",
      icon: "🍳",
      color: "blue",
      url: "https://kirimasyaro1118-sys.github.io/BPB4/",
      description: "エッグスカリバーと食べ物・マナ等の配置検証ができるバトル配置シミュレーターです。",
      featured: false
    },
    {
      id: "bpb2",
      code: "BPB2",
      title: "BPBキメラガチャ",
      category: "ガチャ・エンタメ",
      icon: "⚔️",
      color: "purple",
      url: "https://kirimasyaro1118-sys.github.io/BPB2/",
      description: "BPBのアイテムをランダムに組み合わせて究極のキメラアイテムを作成するスロット演出付きガチャサイトです。",
      featured: false
    },
    {
      id: "bpb1",
      code: "BPB1",
      title: "BPB10円ガチャ",
      category: "ガチャ・記念作",
      icon: "🎰",
      color: "emerald",
      url: "https://kirimasyaro1118-sys.github.io/BPB1/",
      description: "初めて作ったBPB関連サイト。気軽に回せるBPB10円ガチャです。",
      featured: false
    }
    // ▼ 新しいサイトを追加する際のテンプレート（コメントを外して使ってください）
    /*
    ,{
      id: "new-site",
      code: "NEW",
      title: "新しいサイト名",
      category: "カテゴリ",
      icon: "✨",
      color: "rose",
      url: "https://example.com/",
      description: "サイトの説明文をここに入力します。",
      featured: false
    }
    */
  ],

  // --- 各種アカウント一覧 ---
  // icon に指定できる値：
  // "x" | "youtube" | "twitch" | "discord" | "note" | "github" | "marshmallow" | "steam" | "web"
  accounts: [
    {
      id: "x-twitter",
      name: "X (Twitter)",
      handle: "@takitatenopan",
      icon: "x",
      url: "https://x.com/takitatenopan",
      description: "メインアカウント。サイトの更新情報やBPBの話題を投稿しています。お問い合わせもこちらへ。",
      tag: "メイン・問い合わせ"
    },
    // ▼ ここから下は仮枠です。URL・ID・説明を書き換えてご利用ください。
    //   不要な枠は削除するか、 hidden: true を追加すると非表示になります。
    {
      id: "youtube-placeholder",
      name: "YouTube（仮）",
      handle: "@未設定",
      icon: "youtube",
      url: "",
      description: "動画・配信チャンネル用の仮枠です。js/data.js の url と handle を編集すると有効になります。",
      tag: "仮枠"
    },
    {
      id: "twitch-placeholder",
      name: "Twitch（仮）",
      handle: "未設定",
      icon: "twitch",
      url: "",
      description: "ライブ配信アカウント用の仮枠です。js/data.js の url と handle を編集すると有効になります。",
      tag: "仮枠"
    },
    {
      id: "note-placeholder",
      name: "note（仮）",
      handle: "未設定",
      icon: "note",
      url: "",
      description: "記事・攻略メモ用の仮枠です。js/data.js の url と handle を編集すると有効になります。",
      tag: "仮枠"
    }
    // ▼ その他アカウント追加用テンプレート（Discord / GitHub / Steam / マシュマロ 等）
    /*
    ,{
      id: "discord",
      name: "Discord",
      handle: "サーバー名やID",
      icon: "discord",
      url: "https://discord.gg/xxxx",
      description: "コミュニティ・連絡用Discord。",
      tag: "コミュニティ"
    },
    {
      id: "github",
      name: "GitHub",
      handle: "kirimasyaro1118-sys",
      icon: "github",
      url: "https://github.com/kirimasyaro1118-sys",
      description: "制作したサイトのソースコードを公開しています。",
      tag: "開発"
    }
    */
  ],

  // --- お問い合わせ案内 ---
  contact: {
    title: "お問い合わせ",
    description: "サイトの内容に関するご意見・不具合報告・情報提供などは、X（Twitter）にて受け付けています。\n適当なツイートにリプしていただければ回答します。",
    buttonLabel: "X（@takitatenopan）を開く",
    buttonUrl: "https://x.com/takitatenopan",
    note: "※ DMではなく、適当なツイートへのリプライでご連絡いただけると助かります。"
  }
};
