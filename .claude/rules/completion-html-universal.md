---
paths:
  - "out/*.html"
  - "out/*.mp4"
---

# 🔴🔴🔴 完成動画は必ずHTMLで見せる（全スキル共通）

## 絶対ルール

**どのスキルで作った動画であっても、完成動画は必ず completion.html テンプレートでHTMLを生成し、localhost経由でユーザーに見せる。MP4ファイルを直接開くのは禁止。**

| スキル | 対象 | HTML必須 |
|--------|------|---------|
| simple-manga-video | マンガ動画 | ✅ |
| animated-news-video | Klingアニメ動画 | ✅ |
| news-vtuber | VTuberリップシンク動画 | ✅ |
| lipsync-pipeline | リップシンク単体動画 | ✅ |
| video-translator | 翻訳吹き替え動画 | ✅ |
| **その他の新スキル** | **あらゆる動画出力** | **✅** |

## テンプレート

**使用テンプレート**: `.claude/templates/completion.html`（白背景・ミニマルデザイン）

**DATAオブジェクトを書き換えるだけ。CSS/JSは固定。**

## 実装手順

### 1. HTMLファイルを生成

```bash
# テンプレートをコピーしてDATAを書き換え
cp .claude/templates/completion.html out/[ファイル名].html
# → DATAオブジェクトを動画情報で書き換え
```

### 2. localhost経由で開く

```bash
cd out && npx serve -l 8890 &>/dev/null &
open http://localhost:8890/[ファイル名].html
```

### 3. パス報告（省略禁止）

```
開きました。
- URL: http://localhost:8890/[ファイル名].html
- ファイル実体: [プロジェクトルート]/skills-demo/out/[ファイル名].html
- 内容: [動画タイトル]（[スキル名] / [尺] / [ファイルサイズ]）
```

## リップシンク動画の場合のDATA例

```javascript
const DATA = {
  title: "ポッドキャストテスト",
  subtitle: "リップシンク動画（OmniHuman v1.5）",
  scriptName: "",
  prefix: "podcast",
  mp4: "podcast-lipsync-test.mp4",
  orientation: "landscape",  // 横動画
  fileSize: "4.5MB",
  duration: "7秒",
  sceneCount: "1",
  style: "OmniHuman v1.5 + Fish Audio TTS",
  resolution: "1920x1088",
  description: "pod2-20.png（ボヘミアン）のリップシンク動画",
  seoTitles: [],
  thumbnails: []
};
```

## 🔴 HTML必須要素（全スキル共通）

1. **タイトル + コピーボタン**
2. **ダウンロードボタン**（ファイルサイズ表示）
3. **動画プレイヤー**（autoplay禁止、縦動画はmax-width: 360px）
4. **動画情報**（尺・解像度・スタイル・サイズ）
5. **制作技術バッジ**

### オプション（スキルにより）
- SEOタイトル5パターン（simple-manga-video）
- セクション別サムネイル（simple-manga-video）
- キャラ情報（news-vtuber）

## 事故履歴

| 日付 | 事象 | 対処 |
|------|------|------|
| 2026-04-08 | lipsync-pipeline で生成したMP4を直接`open`で再生。ユーザー「HTMLで見せるのがルールでしょ」 | 本ルール作成。全スキルでcompletion HTML必須化 |
