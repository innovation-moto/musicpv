---
paths:
  - "scripts/generate-video*.ts"
  - "scripts/test-i2v*.ts"
  - "public/video/**"
---

# Image-to-Video（画像→動画変換）ガイドライン

## 採用モデル

**Kling v3 Pro** — `fal-ai/kling-video/v3/pro/image-to-video`

### 選定理由（2026年4月7日 比較テスト実施）

| モデル | 品質 | 速度 | コスト/5sec | 評価 |
|--------|------|------|------------|------|
| **Kling v3 Pro** | **最高** | 142〜166s | $0.56 | **採用** |
| Wan 2.7 | 高 | 504〜726s（最遅） | $0.50 | 遅すぎて実用性低 |
| LTX-2 19B | 中 | 72s（最速） | $0.20 | 量産向き（品質妥協時） |

### API仕様

```typescript
import { fal } from "@fal-ai/client";

const result = await fal.subscribe("fal-ai/kling-video/v3/pro/image-to-video", {
  input: {
    start_image_url: imageUrl,  // fal.storage.uploadで取得したURL
    prompt: "動作の説明（英語推奨）",
    duration: 5,                // 秒数（5が標準）
    aspect_ratio: "9:16",       // 縦動画
  },
});
const videoUrl = result.data.video.url;
```

### パラメータ

| パラメータ | 型 | 説明 | デフォルト |
|-----------|-----|------|----------|
| `start_image_url` | string | 入力画像URL（必須） | - |
| `prompt` | string | 動作の説明（必須） | - |
| `duration` | integer | 動画尺（秒） | 5 |
| `aspect_ratio` | string | アスペクト比 | "16:9" |
| `generate_audio` | boolean | 音声生成 | false |
| `end_image_url` | string | 最終フレーム画像 | - |
| `cfg_scale` | float | ガイダンス強度 | - |
| `negative_prompt` | string | 除外要素 | - |

### コスト

| 設定 | 単価 |
|------|------|
| 音声なし | $0.112/秒 |
| 音声あり | $0.168/秒 |
| ボイスコントロール | $0.196/秒 |

**5秒動画（音声なし）**: $0.56

---

## 🔴 使い分けルール

### Image-to-Video を使う場合（アニメーション動画）

- ニュースVTuber形式（キャラが動く）
- リップシンク不要だが「動き」が必要な場面
- 3D CGキャラの微細な動作（まばたき、手振り、背景の揺れ）

### 静止画のまま使う場合（従来のマンガ動画）

- 通常のスライドショー形式
- 情報カード・テーブル（HTML描画）
- コスト削減が優先の場合

---

## Remotionでの使い方

### 🔴🔴🔴 OffthreadVideo を使う（Video ではなく）

```typescript
import { OffthreadVideo, staticFile } from "remotion";

// ✅ 正しい: OffthreadVideo + muted（音声はTTSで別管理）
<OffthreadVideo
  src={staticFile(`video/${PREFIX}-01.mp4`)}
  style={{ width: "100%", height: "100%", objectFit: "cover" }}
  muted
/>

// ❌ NG: Video コンポーネント（メモリリークのリスク）
// ❌ NG: muted を忘れる（Kling側の音声がTTSと競合）
```

### ファイル配置

```
public/
├── video/          ← Kling生成動画（.mp4）
│   ├── nvt-01.mp4
│   └── nvt-03.mp4
├── audio/          ← Fish Audio TTS（.mp3）
├── generated/      ← Gemini 3 Pro静止画（.png）
└── bgm/            ← BGM
```

### シーン構成パターン

```typescript
// アニメーションシーン（Kling動画 + テキストオーバーレイ）
<Sequence from={START["01"]} durationInFrames={SCENE_FRAMES["01"]}>
  <OffthreadVideo src={staticFile(`video/${PREFIX}-01.mp4`)} muted
    style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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

---

## 画像アップロード

fal.aiのimage-to-videoはURL入力が必要。ローカル画像は`fal.storage.upload`で事前アップロード。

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

---

## プロンプトのコツ

- **英語で書く**（日本語より品質が高い）
- **微細な動作を指定**（大きな動きはアーティファクトが出やすい）
- **背景の動きも指定**（「lanterns sway」「cherry blossoms fall」等）

```
✅ 良いプロンプト:
"The man slowly extends his hand with a sly smile, lanterns gently sway
 in the evening breeze, subtle head movement and blinking"

❌ 悪いプロンプト:
"man walks across the room and opens the door"
（大きな動きは破綻しやすい）
```

---

## 🔴 テキストオーバーレイはオプション

**デフォルト: テキストオーバーレイなし（動画+TTS音声+字幕のみ）**

- ニュースオーバーレイ（NewsHeader, NewsHeadline, DisclaimerBar）は**ユーザーが「ニュース風に」と明示指定した場合のみ**追加
- 指定なしの場合: `OffthreadVideo + CenterSubtitle + Audio` のシンプル構成
- 理由: オーバーレイが多いと「ニュース番組」感が強くなりすぎて汎用性が下がる

```typescript
// ✅ デフォルト（オーバーレイなし）
<OffthreadVideo src={staticFile(`video/${PREFIX}-01.mp4`)} muted
  style={{ width: "100%", height: "100%", objectFit: "cover" }} />
<CenterSubtitle text="字幕テロップ" />
<Audio src={staticFile(`audio/${PREFIX}-01.mp3`)} volume={2.2} />

// オプション（ニュース風指定時のみ追加）
<NewsHeader date="2026.04.08" label="夕刊" />
<NewsHeadline text="【京都】宿泊税 1万円" />
<DisclaimerBar />
```

---

## 事故履歴

| 日付 | 事象 | 対処 |
|------|------|------|
| 2026-04-07 | 初回テスト。Kling/Wan/LTX-2を5本並列比較。Kling v3 Proが品質最良と判定 | Kling v3 Proを正式採用 |
| 2026-04-08 | テスト動画でNewsHeader+NewsHeadlineが画面を覆い「文字不要」とFB | テキストオーバーレイをオプション化。デフォルトは字幕のみ |
