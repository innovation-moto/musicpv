# 動画スキル振り分けルール

## 4つの動画形式

| # | スキル | 形式 | 向き | 特徴 |
|---|--------|------|------|------|
| 1 | `simple-manga-video` | スライドショー（静止画+字幕+TTS+BGM） | 縦9:16 / 横16:9 | **デフォルト**。30種スタイルカタログ |
| 2 | `animated-news-video` | アニメーション動画（Kling v3 Pro i2v + ニュースオーバーレイ） | 縦9:16 | Pixar風3D CG。キャラが動く |
| 3 | `news-vtuber` | リップシンク動画（実写風キャラがカメラに向かって喋る） | 縦9:16 | 擬人化キャラ5種。VEED Fabric リップシンク |
| 4 | `music-pv` | 本格PV（歌詞→DALL-E 3画像→Kling動画→Remotion統合） | 横16:9 / 縦9:16 | OpenAI画像×Kling動画で映画品質のMV |

---

## 🔴 振り分けルール（トリガーワード）

### 1. simple-manga-video（デフォルト）

**トリガー**: 「動画作って」「台本で動画」「マンガで」「漫画動画」

- **何も指定がなければこれ**
- 30種スタイルカタログから選択
- Remotionレンダリング（SimpleFadeIn + 字幕 + TTS + BGM）
- 1シーン=1静止画

### 2. animated-news-video（ニュースアニメ動画）

**トリガー**: 「アニメーションで」「動く動画」「Kling」「ニュースまとめ」「ニュースアニメ」

- Pixar/Disney風 3D CG画像 → Kling v3 Proでアニメ化
- ニュースオーバーレイ（NewsHeader + NewsHeadline + 字幕 + DisclaimerBar）
- 情報カード（HTML描画テーブル）
- OffthreadVideo + テキストオーバーレイ
- **コスト高**（画像$0.15 + 動画化$0.56/5sec = 1シーン約$0.71）

### 3. news-vtuber（リップシンクVTuber）

**トリガー**: 「VTuber」「リップシンク」「擬人化」「口パク」「ポッドキャスト風」

- 擬人化キャラ5種（渋谷ギャル / クールOL / ストリート男子 / ゴスロリ少女 / サイバーパンク）
- VEED Fabric 1.0でリップシンク
- 単体MP4出力（Remotion不要）
- 横動画16:9（ポッドキャスト風）対応

### 4. music-pv（音楽PV / ミュージックビデオ）

**トリガー**: 「PV作って」「MV作って」「ミュージックビデオ」「PV」「MVを作りたい」

- 歌詞を受け取りシーン分割（1フレーズ = 1シーン = 5秒）
- **OpenAI DALL-E 3**でシーンごとの静止画生成（fal.aiではない）
- Kling v3 Proで各静止画を映画風動画に変換
- Remotionで全シーンを統合（BGM合成対応）
- 歌詞オーバーレイ（PVLyricsコンポーネント）オプション
- **必須**: `OPENAI_API_KEY` + `FAL_KEY`

---

## 判断フロー

```
ユーザーが動画制作を依頼

  ├─ 「PV」「MV」「ミュージックビデオ」を含む + 歌詞がある
  │   → music-pv
  │
  ├─ 「アニメーション」「動く」「Kling」「ニュースまとめ」を含む
  │   → animated-news-video
  │
  ├─ 「VTuber」「リップシンク」「擬人化」「口パク」「ポッドキャスト」を含む
  │   → news-vtuber
  │
  └─ 上記いずれも含まない
      → simple-manga-video（デフォルト）
```

---

## 技術スタック比較

| 項目 | simple-manga-video | animated-news-video | news-vtuber | **music-pv** |
|------|-------------------|-------------------|-------------|------------|
| 画像生成 | Gemini 3 Pro | Gemini 3 Pro | Gemini 3 Pro | **OpenAI gpt-image-2** |
| 動画化 | なし（静止画） | **Kling v3 Pro** | **VEED Fabric 1.0** | **KlingAI 公式 API** |
| TTS | Fish Audio | Fish Audio | Fish Audio | なし（BGM） |
| 合成 | Remotion | Remotion | fal.ai（単体MP4） | **Remotion** |
| 字幕 | CenterSubtitle等 | NewsHeader+Headline+字幕+Disclaimer | なし（音声のみ） | **PVLyrics（歌詞）** |
| コスト/シーン | ~$0.15 | ~$0.71 | ~$1.50 | **$0.165 + KlingAI動画費** |
| 品質 | 標準 | 最高（動く） | 高（リップシンク） | **映画品質** |
| 速度 | 速い | 遅い（Kling待ち） | 中（VEED待ち） | 遅い（Kling待ち） |

---

## 事故履歴

| 日付 | 事象 | 対処 |
|------|------|------|
| 2026-04-07 | 3スキルの整理がなく、どのフローで制作すべきか不明確だった | 本ルールファイルを作成。トリガーワード+判断フローを明文化 |
