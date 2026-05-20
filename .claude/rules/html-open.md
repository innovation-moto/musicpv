# HTML自動オープンルール

## 🔴🔴🔴 HTMLは必ず `open` コマンドで自動的にブラウザで開く

**「開いてください」「ブラウザで確認してください」と言うだけは禁止。**
**必ず `open` コマンドを実行してブラウザを自動起動する。**

### 各STEPでの `open` コマンド

```bash
# STEP 1: スタイルカタログ
open .claude/resources/style-catalog.html

# 🔴 STEP 1: check-orientation → 自動オープン禁止（URLをテキスト報告のみ）
# ❌ open out/CNT-XXXXX-STEP-01-check-orientation-[動画名].html
# ✅ 「check-orientation HTMLを生成しました: out/CNT-XXXXX-STEP-01-check-orientation-[動画名].html」とテキストで報告

# STEP 2: プレビュー
open out/CNT-XXXXX-STEP-02-preview-[動画名].html

# STEP 2.5: fix-check
open out/CNT-XXXXX-STEP-02.5-fix-check-[動画名].html

# STEP 3: 字幕レビュー
open out/CNT-XXXXX-STEP-03-subtitle-review-[動画名].html

# STEP 4: 完成動画（localhost経由）
cd out && npx serve -l 8890 &>/dev/null &
open http://localhost:8890/CNT-XXXXX-STEP-04-[動画名].html
```

### ルール

1. **HTMLを生成したら即座に `open` コマンドで開く**（ユーザーに手動で開かせない）
2. **完成動画HTML（STEP 4）のみ localhost 経由で開く**（ダウンロードボタンが動作するため）
3. **STEP 1〜3 のHTMLは `open` で直接開いてOK**（静的HTML・ダウンロード機能不要）
4. **パスは省略せず絶対パスまたは相対パスを明記する**
5. **🔴 check-orientation HTMLは自動オープン禁止** — URLをテキストで報告するだけ。ユーザーが必要な時に自分で開く

### 🔴🔴🔴 「確認なしで最後まで」モード

**ユーザーが「確認なし」「確認ないで最後まで」「ノーストップで」等と指示した場合:**

1. **中間HTMLは一切 `open` しない**（STEP 1〜3のHTML全て）
2. **STEP 4の完成動画HTMLだけを `open` する**（localhost経由）
3. HTMLファイル自体は全STEP通常通り生成する（後から確認できるように）
4. エージェントはユーザー確認の待ちなしで全STEP自律完走する

```
❌ 確認なしモードで禁止:
  - STEP 1: style-catalog.html を開く
  - STEP 1: check-orientation HTML を開く
  - STEP 2: preview HTML を開く
  - STEP 2.5: fix-check HTML を開く
  - STEP 3: subtitle-review HTML を開く

✅ 確認なしモードで開くもの:
  - STEP 4: 完成動画HTML（localhost経由）のみ
```

### 🔴 `open` 実行後の報告ルール

**HTMLを `open` で開いた後、以下を必ずテキストで報告する:**

1. **開いたURL/パスを省略せず完全記載**（`...` 等で省略しない）
2. **何のサイト/HTMLかの説明**

```
✅ 正しい報告例:
「開きました。
- URL: http://localhost:8890/CNT-01077-STEP-04-openclaw-os.html
- ファイル実体: [プロジェクトルート]/skills-demo/out/CNT-01077-STEP-04-openclaw-os.html
- 内容: CNT-01077 完成動画HTML（タイトル / VID番号 / ファイルサイズ / スタイル）」

❌ 禁止:
「完成HTMLを開きました。」（パスなし・説明なし）
```

### 事故履歴

### 🔴🔴🔴 確認HTMLの画像パスルール

**確認HTML（check-orientation, preview, subtitle-review等）は `../public/generated/` を直接参照する。**
**`out/images/` へのコピーに依存しない。コピー失敗で画像がブロークンになる事故を防止。**

```
✅ 正しい: <img src="../public/generated/vai-01a.png">
   → public/generated/ に画像がある限り必ず表示される

❌ 禁止: <img src="./images/vai-01a.png">
   → out/images/ へのコピーが必要 → コピー失敗でブロークン
```

### 事故履歴

| 日付 | 事象 | 対処 |
|------|------|------|
| 2026-03-07 | 「ブラウザで開いてください」と表示するだけで自動オープンしなかった | 全STEPで `open` コマンド必須化 |
| 2026-03-19 | .claude配布先でcheck-orientation HTMLの画像が全てブロークン。`out/images/`へのコピーが失敗し`./images/`パスが解決不能 | `../public/generated/`直接参照に変更。コピーステップを廃止 |
| 2026-03-27 | CNT-01065制作時にcheck-orientation HTMLが勝手にブラウザで開かれた。ユーザー「これかってにひらかないで」 | check-orientation HTMLの自動オープンを禁止。URLテキスト報告のみに変更 |
| 2026-03-29 | CNT-01077「確認なしで最後まで」指示時にSTEP 2のpreview HTMLが開かれた。ユーザー「開かなくていい、全部終わったときだけでOK」 | 「確認なしモード」ルール追加。中間HTML非オープン、完成HTMLのみ開く。open後のパス完全記載+説明を必須化 |
