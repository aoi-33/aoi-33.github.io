# aoi_33.github.io

佐々葵の個人ページ。GitHub Pages（静的ホスティング）で公開。

## ファイル構成

```
index.html        トップページ（マークアップのみ。CSS/JSは外部化済み）
admin.html        コンテンツ管理ツール（活動／論文を切替えて編集。ブラウザで開くだけ・サーバ不要）
css/
  tokens.css      デザイントークン（色・文字・余白・形。値を定義するのはここだけ）
  main.css        部品のスタイル（tokens.css の変数だけを参照）
  pixel.css       隠しピクセルモードの見た目（html.is-pixel のときだけ効く）
  styles.css      Bootstrap Freelancer テーマ（index.html で layer(theme) として読込）
js/
  scripts.js      ナビバー挙動・スクロールスパイ（テーマ付属）
  i18n.js         日本語 / 英語の切り替え（data-ja / data-en を入れ替え）
  activity.js     活動・受賞の描画ロジック（index と admin で共有）
  projects.js     参画プロジェクトの描画ロジック（index と admin で共有）
  publications.js 論文リストの描画ロジック（index と admin で共有）
  works.js        制作物（カードグリッド）の描画ロジック（index と admin で共有）
  content.js      トップページ初期化（データ取得 → 活動/受賞/経歴/参画プロジェクト/論文/制作物を描画）
  pixel.js        隠しピクセルモード（トップの顔写真を5回連続クリックで切り替え）
data/
  entries.json      活動・受賞エントリ（★ 活動セクションの情報源）
  projects.json     参画プロジェクト（★ About 内サブブロックの情報源）
  publications.json 論文リスト（★ 論文セクションの情報源）
  works.json        制作物（★ 制作物セクションの情報源）
  history.json      経歴タイムライン
assets/           画像・ファビコン
```

## デザインの変更方法

- 色・文字サイズ・余白を変えるときは `css/tokens.css` の値だけを変更します。
- `css/main.css` に HEX やフォントサイズを直接書かず、必ず `var(--…)` を使います。
- テーマは cascade layer に入っているため、`main.css` で `!important` は不要です
  （`prefers-reduced-motion` の指定だけは例外）。
- アクセント（`--accent`）は「リンク」「受賞」「現在地」だけに使います。
- CSS/JS を変更したら `index.html` と `admin.html` の `?v=` を更新します。

## 活動セクションの編集方法

活動・受賞は **`data/entries.json` が唯一の情報源** です。日付の降順に自動ソートされ、
`type: "award"` のエントリは「受賞歴」セクションにも自動で表示されます。

### おすすめ：管理ツール（admin.html）を使う

コードやJSONを直接触らずに編集できます。

1. **`admin.html` をブラウザで開く**
   - 公開サイト上: `https://aoi-33.github.io/admin.html`
   - ローカル: リポジトリ直下で `python3 -m http.server` を実行し
     `http://localhost:8000/admin.html` を開く
   - （`file://` で直接開くと自動読込ができないため、その場合は「ファイルを選択」で
     `data/entries.json` を読み込む）
2. 現在のエントリが一覧表示される。**「新規エントリ」** で追加、各行の **鉛筆** で編集、
   **ゴミ箱** で削除。右側に本番と同じ見た目の **プレビュー** が出る。
3. 種別（blog / poster / article / award）を選ぶと、必要な入力欄が切り替わる。
4. 完成したら **「entries.json をダウンロード」**（または「JSONをコピー」）。
5. ダウンロードした `entries.json` で **`data/entries.json` を置き換えて commit & push**。
   → GitHub Pages に反映される。

### さらに楽に：GitHubに直接保存（任意）

admin.html の「4. GitHubに直接保存」を使うと、ダウンロード→置換→commit の手順を省いて
**ブラウザから直接コミット**できます（公開URL `https://aoi-33.github.io/admin.html` でも可）。

1. [Fine-grained PAT 発行ページ](https://github.com/settings/personal-access-tokens/new) で
   トークンを作成：
   - Repository access → **Only select repositories** → このリポジトリのみ
   - Permissions → Repository permissions → **Contents: Read and write**
2. admin.html の owner / repo / branch / path を確認（`.github.io` で開くと自動入力）。
3. トークンを貼り、**「GitHubに保存（コミット）」** を押すと `data/entries.json` が更新される。
4. 公開サイトへの反映は GitHub Pages のキャッシュ更新まで数分（最大10分程度）。

> セキュリティ：トークンは **このブラウザの localStorage のみ** に保存され、送信先は
> `api.github.com`（HTTPS）だけ。権限をこのリポジトリの Contents に絞れば、万一漏れても
> 被害はこのリポジトリのファイル編集に限定されます。共用PCでは「記憶する」を外すか
> 「トークン消去」を使ってください。保存後に「最新を取りたい」ときは
> **「GitHubから最新を読込」** を使う（公開サイト側はCDNキャッシュで一時的に古い可能性あり）。

> トークンを使いたくない場合は、上記の「ダウンロード → data/ を置換 → commit」でもOKです。

### JSON を直接編集する場合

`data/entries.json` は配列。各エントリの形式：

```jsonc
// 通常エントリ（blog / poster / article）
{
  "date": "2025-01-15",            // YYYY-MM-DD
  "type": "blog",                  // blog | poster | article | award
  "url": "https://example.org/x",  // 省略可。"#articleId" でモーダルを開く
  "title_ja": "タイトル（日本語）",
  "title_en": "Title (English)",
  "desc_ja": "説明（日本語）",
  "desc_en": "Description (English)"
}

// 受賞エントリ（type: "award"）— 受賞歴セクションにも自動表示
{
  "date": "2025-09-20",
  "type": "award",
  "url": "https://example.org/award",
  "prize_ja": "最優秀賞",  "prize_en": "Grand Prize",
  "event_ja": "○○コンテスト", "event_en": "XX Contest",
  "org_ja": "○○大学",       "org_en": "XX University",
  "desc_ja": "説明（日本語）", "desc_en": "Description (English)"
}
```

編集後は JSON として妥当か確認（末尾カンマ・引用符忘れに注意）。

## 論文（Publications）の編集

論文は **`data/publications.json` が情報源** です。日付の降順に自動ソートされます。
admin.html を開き、上部の **「編集対象」を「論文」に切り替える** と、活動と同じ要領で
追加・編集・削除・プレビュー・ダウンロード・GitHub直接保存ができます。

タイトル・著者・掲載誌は **論文の言語のまま単一表記**（日英の二重入力は不要）。
見出しと種別バッジのみ日英で切り替わります。著者欄の自分の名前（`佐々葵` / `Aoi Sassa`）は
自動で太字になります（変更は `js/publications.js` の `SELF_NAMES`）。

```jsonc
{
  "date": "2026-03-01",          // YYYY-MM-DD（年だけ表示に使う）
  "type": "domestic",            // journal|international|domestic|poster|preprint|thesis
  "authors": "佐々葵, 河口信夫",  // 著者（自分の名前は自動で太字）
  "title": "論文タイトル",
  "venue": "情報処理学会 研究報告 …", // 掲載誌・会議名（省略可）
  "extra": "Vol.1, pp.1–8",      // 巻号・ページ等（省略可）
  "url": "https://doi.org/…"     // DOI / PDF（省略可。あればタイトルがリンクになる）
}
```

> 初期状態は「（サンプル）…」の1件が入っています。admin で本物に差し替えてください。

## 制作物・ツール（Works & Tools）の編集

github.io などの公開制作物・Webツールを **カード**で並べるセクション。情報源は **`data/works.json`**。
admin.html の「編集対象」を **「制作物・ツール」** に切り替えると、活動・論文と同じ要領で編集できます。
説明は単一表記（日英切替なし）。日付は任意で、入れると新しい順、無ければ末尾に並びます。

```jsonc
{
  "name": "My Portfolio Site",                   // 必須
  "desc": "短い説明",                             // 任意
  "image": "assets/img/works/example.webp",      // 任意（単一 16:9 サムネイル画像）
  "images": [                                    // 任意（複数枚指定するとカード上で自動クロスフェード切替＆ギャラリー表示）
    {
      "src": "assets/img/works/photo1.webp",
      "video": "assets/img/works/demo.mp4",      // 任意（指定するとギャラリー内で動画再生）
      "caption_ja": "説明（日）",
      "caption_en": "Caption (EN)"
    }
  ],
  "url":  "https://aoi-33.github.io/",           // 任意（Demoリンク／ライブサイト。タイトルのリンク先にもなる）
  "repo": "https://github.com/…",                // 任意（Codeリンク）
  "ref":  "https://…",                           // 任意（Referenceリンク）
  "tags": "React, Go, Azure",                    // 任意（カンマ区切り → タグchip）
  "date": "2026-05-01"                           // 任意（並び順のみ。YYYY-MM-DD）
}
```

> 16:9 サムネイル付きカード（サムネイル＋タイトル＋説明＋タグ＋Demo/Photos/Code/Reference リンク）。
> `images` に複数枚登録するとカード上で 4 秒ごとにクロスフェード切替し、クリックで共通ギャラリーから前後切替できます。

## 参画プロジェクト（Projects）の編集

About（自己紹介）セクション内に表示する研究プロジェクト参画リスト。情報源は **`data/projects.json`**。
admin.html の「編集対象」を **「参画プロジェクト」** に切り替えると、追加・編集・削除・プレビュー・ダウンロード・GitHub直接保存ができます。

```jsonc
{
  "icon": "assets/img/projects/ior.svg",   // 任意（アイコン画像。assets/img/ 内パスまたは http(s) URL）
  "program": "JST CREST",                  // 任意（予算元・プログラム）
  "date": "2026-04-01",                    // 任意（並び順用。YYYY-MM-DD。無ければファイル順）
  "name_ja": "プロジェクト名（日本語）",      // 必須
  "name_en": "Project Name (English)",     // 任意（省略時は name_ja）
  "url": "https://…",                      // 任意（プロジェクトトップURL。タイトルのリンク先にもなる）
  "member_url": "https://…/member/"        // 任意（メンバーページURL）
}
```

## 経歴（Career）の編集

`data/history.json` を編集。`{ "date": "YYYY-MM", "label_ja", "label_en", "venue_ja", "venue_en" }`。
約6か月以内の項目は1つのドットに自動でまとめられます（卒業＋入学など）。

## ローカルで確認

```bash
python3 -m http.server 8000
# → http://localhost:8000/             サイト本体
# → http://localhost:8000/admin.html   管理ツール
```

## 活動・受賞に写真や賞状を添付する

画像がある項目だけに「写真・賞状を見る」ボタンが表示されます。活動と受賞歴の両方から
同じ画像を開けます。ビューアでは前後のボタン・左右キーで切り替え、Esc または
「閉じる」で一覧に戻れます。画像がない項目の表示は変わりません。

1. 画像ファイルを `assets/img/entries/tmi-2026/` などイベントごとのフォルダに保存します。
2. `admin.html` の活動編集で「画像を追加」を押し、画像パスと日英の説明を入力します。
   説明は画像の下と代替テキストに使われるため、少なくとも片方の言語を入力してください。
   複数枚は入力した順に表示されます。
3. JSONを保存し、画像ファイルと `data/entries.json` を一緒に commit & push します。
   管理画面の「GitHubに直接保存」はJSONのみを保存します。画像は別途リポジトリに追加してください。

JSONを直接編集する場合は、対象エントリに任意の `images` 配列を追加します。

```json
"images": [
  {
    "src": "assets/img/entries/tmi-2026/certificate.jpg",
    "caption_ja": "最優秀プレゼンテーション賞の賞状",
    "caption_en": "Best Presentation Award certificate"
  }
]
```

`src` は `assets/img/` 内のパス、または HTTP(S) の画像URLに対応します。
公開前に画像内の氏名以外の個人情報や、写っている方の掲載可否を確認してください。

## 論文一覧に受賞情報を表示する

受賞のある論文にはトロフィーと受賞数が表示され、押すと賞名を展開できます。
賞状が登録されていれば、各賞の写真アイコンから閲覧できます。

- `data/publications.json` の対象論文に一意の `id`（例：`dicomo-2026-1e-3`）を設定します。
- `data/entries.json` の関連する受賞エントリに、同じ値の `publication_id` を設定します。
- 賞名と賞状は活動データから参照するため、論文側への二重入力は不要です。

管理画面の「論文ID」「関連論文ID」からも設定できます。紐づけない項目は空欄で構いません。
管理画面を `file://` で使う場合、先に活動JSONを読み込んでから論文JSONを読み込むと、
受賞情報を含むプレビューを確認できます。
