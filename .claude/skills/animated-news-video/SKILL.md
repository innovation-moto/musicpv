---
name: animated-news-video
description: Kling v3 Proで画像をアニメーション動画化し、ニュースオーバーレイを重ねたRemotion動画を制作する。「アニメーションで」「動く動画」「Kling」「ニュースまとめ」「ニュースアニメ」と言われた時に使用。
argument-hint: [台本.md or トピック]
---

# アニメーション・ニュース動画制作

## 概要

静止画を Kling v3 Pro でアニメーション動画に変換し、ニュース番組風のテキストオーバーレイ（ヘッダー・見出し・字幕・免責）を重ねて Remotion でレンダリングする。

## 既存スキルとの違い

| 項目 | simple-manga-video | **animated-news-video** | news-vtuber |
|------|-------------------|----------------------|-------------|
| 映像 | 静止画スライドショー | **Kling v3 Proアニメ** | VEEDリップシンク |
| オーバーレイ | 字幕のみ | **4層（Header+Headline+字幕+Disclaimer）** | なし |
| 情報カード | なし | **HTML/CSSテーブル** | なし |
| 合成 | Remotion | **Remotion** | fal.ai単体 |
| コスト/シーン | ~$0.15 | **~$0.71** | ~$1.5 |

## 技術スタック

| API | モデル | 用途 | コスト |
|-----|--------|------|--------|
| fal.ai | Gemini 3 Pro Image | 3D CG静止画生成 | $0.15/枚 |
| fal.ai | **Kling v3 Pro i2v** | 静止画→5secアニメ動画 | **$0.56/5sec** |
| Fish Audio | s1 | TTS音声生成 | ~$0.02/文 |
| Remotion | - | 合成・レンダリング | 無料 |

## 画面構成

### デフォルト（シンプル構成）

```
┌──────────────────────────────────┐
│                                  │
│     [Kling v3 Proアニメ動画]      │ ← OffthreadVideo（全画面）
│      or [NewsInfoCard HTML]      │    or HTML情報カード
│                                  │
│   CenterSubtitle: 字幕テロップ    │ ← 字幕のみ
│                                  │
└──────────────────────────────────┘
```

### ニュース風（「ニュース風に」と指定時のみ）

```
┌──────────────────────────────────┐
│ NewsHeader: 【ニュース速報】日付   │ ← オプション
├──────────────────────────────────┤
│ NewsHeadline: 【京都】宿泊税1万円  │ ← オプション
│     [Kling v3 Proアニメ動画]      │
│   CenterSubtitle: 字幕テロップ    │
├──────────────────────────────────┤
│ DisclaimerBar: ※免責テキスト      │ ← オプション
└──────────────────────────────────┘
```

**🔴 デフォルトはテキストオーバーレイなし。ユーザーが「ニュース風」と言った時だけ追加。**

## コンポーネント

| コンポーネント | ファイル | 用途 |
|---------------|---------|------|
| `NewsHeader` | `src/components/NewsHeader.tsx` | 上部ニュースバー |
| `NewsHeadline` | `src/components/NewsHeadline.tsx` | トピック見出し |
| `NewsInfoCard` | `src/components/NewsInfoCard.tsx` | 情報テーブル（HTML描画） |
| `DisclaimerBar` | `src/components/DisclaimerBar.tsx` | 下部免責テキスト |
| `CenterSubtitle` | `src/components/CenterSubtitle.tsx` | セリフ字幕 |

## 制作フロー

```
STEP 1: 台本・素材準備
  1. 台本からTTSテキスト・字幕テロップ・画像プロンプトを分離
  2. npm run tts（Fish Audio TTS生成）
  3. npm run image（Gemini 3 Pro 3D CG画像生成）
  4. Kling v3 Proで画像→5secアニメ動画に変換（並列実行）
     → public/video/[prefix]-XX.mp4 に保存

STEP 2: プレビュー確認（通常フローと同じ）

STEP 3: 字幕レビュー（通常フローと同じ）

STEP 4: レンダリング + 完成HTML
  → OffthreadVideo + テキストオーバーレイ + TTS
```

## Remotionコンポジション構成

```typescript
// アニメーションシーン
<Sequence from={START["01"]} durationInFrames={SCENE_FRAMES["01"]}>
  <OffthreadVideo
    src={staticFile(`video/${PREFIX}-01.mp4`)}
    style={{ width: "100%", height: "100%", objectFit: "cover" }}
    muted
  />
  <NewsHeader date="2026.04.08" label="夕刊" />
  <NewsHeadline text="【京都】宿泊税 1万円" />
  <CenterSubtitle text="字幕テロップ" />
  <Audio src={staticFile(`audio/${PREFIX}-01.mp3`)} volume={2.2} />
  <DisclaimerBar />
</Sequence>

// 情報カードシーン（HTML描画・動画なし）
<Sequence from={START["02"]} durationInFrames={SCENE_FRAMES["02"]}>
  <NewsInfoCard title="宿泊税とは？" rows={[...]} />
  <NewsHeader date="2026.04.08" label="夕刊" />
  <Audio src={staticFile(`audio/${PREFIX}-02.mp3`)} volume={2.2} />
  <DisclaimerBar />
</Sequence>
```

## Kling v3 Pro API

```typescript
const result = await fal.subscribe("fal-ai/kling-video/v3/pro/image-to-video", {
  input: {
    start_image_url: imageUrl,  // fal.storage.uploadで取得
    prompt: "動作の説明（英語）",
    duration: 5,
    aspect_ratio: "9:16",
  },
});
```

### プロンプトのコツ

- **英語で書く**（品質が高い）
- **微細な動作**を指定（まばたき、手振り、背景の揺れ）
- **大きな動きは避ける**（歩く、走る等は破綻しやすい）

## 画像アップロード

```typescript
async function uploadImage(filePath: string): Promise<string> {
  const file = new File(
    [fs.readFileSync(filePath)],
    path.basename(filePath),
    { type: "image/png" }
  );
  return await fal.storage.upload(file);
}
```

## コスト概算

| 規模 | シーン数 | 画像 | 動画化 | TTS | 合計 |
|------|---------|------|--------|-----|------|
| 1トピック | 2〜3 | $0.30〜0.45 | $1.12〜1.68 | ~$0.05 | **$1.5〜2.2** |
| 6トピック | 12〜15 | $1.80〜2.25 | $6.72〜8.40 | ~$0.30 | **$9〜11** |
