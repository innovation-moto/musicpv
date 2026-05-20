---
name: news-vtuber
description: URLからニュースを取得し、擬人化キャラがリップシンクで解説するVTuber風動画を生成する。「ニュースVTuber」「VTuber風」「擬人化動画」「リップシンクニュース」と言われた時に使用。
argument-hint: [URL] [パターンA-E]
---

# ニュースVTuber動画生成

## 概要

URLからニュースを取得 → 15〜30秒に要約 → 擬人化キャラがカメラに向かってリップシンクで喋る動画を生成。

**既存の `simple-manga-video` との違い:**

| 項目 | simple-manga-video | news-vtuber |
|------|-------------------|-------------|
| 形式 | スライドショー（1シーン=1静止画） | VTuber風（キャラがリップシンクで喋る） |
| 素材 | 複数画像+TTS+字幕+BGM | 1画像+TTS → リップシンク動画 |
| 合成 | Remotion（React） | fal.ai VEED Fabric 1.0（単体MP4） |
| 入力 | 台本（.md） | URL or テキスト |
| 尺 | 60〜180秒 | 15〜30秒 |
| コスト | $2〜7 | $1.4〜2.6 |

## ワークフロー

```
STEP 1: ニュース取得・要約
  → WebFetchでURL取得 → 15〜30秒の読み上げテキストに要約

STEP 2: キャラパターン選択
  → A〜Eから選択（ユーザー指定 or 提案HTML）

STEP 3: 素材生成
  → TTS音声生成（Fish Audio s1）
  → キャラ画像生成（fal.ai Gemini 3 Pro / 9:16 / 2K）

STEP 4: リップシンク動画生成
  → fal.ai VEED Fabric 1.0（画像+音声 → MP4）

STEP 5: 完成HTML + 確認
  → out/news-vtuber-[日付]-[パターン名].mp4
  → out/news-vtuber-[日付]-[パターン名].html
  → localhost:8890 経由で開く
```

## キャラパターン（5種）

### A: 渋谷ギャル×ネオンポップ

```
STYLE: anime style illustration, vibrant pop colors, neon-lit background with pink and blue lights, news studio atmosphere, high detail anime illustration
CHAR: a trendy Japanese gyaru girl with blonde wavy hair, pink eyeshadow makeup, black choker necklace, pink and white open jacket showing confident attitude, smirking expression
```

**雰囲気**: 派手・キャッチー・SNS映え

### B: クール系OL×シネマティック

```
STYLE: semi-realistic anime illustration, cinematic depth of field, moody dramatic lighting, modern office lounge background with warm lighting
CHAR: a sophisticated Japanese office lady with long straight black hair, stylish glasses, red lipstick, wearing a navy blue blazer, intelligent sharp eyes, slightly annoyed expression
```

**雰囲気**: 大人っぽい・知的・ドラマチック

### C: ストリート系男子×グラフィティ

```
STYLE: anime style illustration, bold colors, urban alley background with colorful graffiti art and spray paint, hip-hop culture vibe
CHAR: a stylish Japanese young man with silver messy hair, multiple ear piercings, wearing an oversized black hoodie with graffiti patterns, streetwear fashion, confident smirk
```

**雰囲気**: エッジー・若者向け・ヒップホップ

### D: ゴスロリ少女×ダークファンタジー

```
STYLE: dark gothic anime illustration, dark purple and crimson background with floating rose petals and soft bokeh lights, gothic atmosphere, dark fantasy aesthetic
CHAR: a mysterious Japanese girl with black twin-tail hair tied with red ribbons, gothic lolita dress with black lace and red roses, dark crimson eyes, pale porcelain skin, black choker with rose pendant, slightly annoyed judging expression
```

**雰囲気**: ミステリアス・毒舌系・深夜番組風

### E: サイバーパンクAIキャスター×近未来

```
STYLE: cyberpunk anime illustration, holographic news studio background with floating data displays and blue neon lights, sci-fi atmosphere, neon glow effects
CHAR: a futuristic AI news anchor girl with short cyan blue hair, glowing circuit patterns on skin, transparent holographic visor, sleek white and blue tech outfit, confident professional expression
```

**雰囲気**: 未来的・テック感・情報番組風

## 画像生成ルール

### 🔴 リップシンク用画像の必須条件

1. **正面向き**: キャラがカメラを直視（`facing camera directly, eye contact with viewer`）
2. **上半身**: `upper body portrait centered`
3. **口が見える**: 口元が隠れないデザイン（マスク等NG）
4. **9:16縦**: `portrait orientation vertical composition`
5. **NO_TEXT**: テキスト・文字・数字を画像に入れない

```typescript
const NO_TEXT = "CRITICAL: NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO WRITING, NO LABELS, NO CAPTIONS anywhere in the image, pure illustration only";

const prompt = `${NO_TEXT}, ${STYLE}, ${CHAR}, upper body portrait centered, facing camera directly, eye contact with viewer, portrait orientation vertical composition`;
```

## API仕様

### TTS: Fish Audio

| 項目 | 内容 |
|------|------|
| エンドポイント | `POST https://api.fish.audio/v1/tts` |
| モデル | s1 |
| ボイス | FISH_AUDIO_REFERENCE_ID（メイン）※女性キャラには女性ボイスを指定 |
| 出力 | MP3 |

### 画像: fal.ai Gemini 3 Pro

| 項目 | 内容 |
|------|------|
| モデルID | `fal-ai/gemini-3-pro-image-preview` |
| アスペクト比 | 9:16 |
| 解像度 | 2K |
| 出力 | PNG |

### リップシンク: fal.ai VEED Fabric 1.0

| 項目 | 内容 |
|------|------|
| モデルID | `veed/fabric-1.0` |
| 入力 | 画像URL + 音声URL |
| 出力 | MP4 |
| 解像度 | 480p（デフォルト）/ 720p |
| フレームレート | 25fps |

### 🔴 代替リップシンクモデル（より高品質）

| モデル | ID | 特徴 | コスト | 制限 |
|--------|-----|------|--------|------|
| **Creatify Aurora** | `fal-ai/creatify/aurora` | スタジオ品質・guidance制御可 | 480p:$0.07/秒 720p:$0.14/秒 | なし |
| **OmniHuman v1.5** | `fal-ai/bytedance/omnihuman/v1.5` | 最高品質・1080p・体全体動く | $0.16/秒 | 720p:60秒 1080p:30秒 |
| VEED Fabric 1.0 | `veed/fabric-1.0` | 安定・実績あり | 480p:$0.08/秒 720p:$0.15/秒 | なし |

**品質優先**: OmniHuman v1.5（短尺向け）
**バランス**: Creatify Aurora（VEED互換・やや安い）
**安定性**: VEED Fabric 1.0（現行デフォルト）

## コスト

| 尺 | 画像($0.15) | TTS(~$0.02) | リップシンク(480p) | 合計 |
|----|------------|-------------|------------------|------|
| 15秒 | $0.15 | $0.02 | $1.20 | **~$1.37** |
| 30秒 | $0.15 | $0.04 | $2.40 | **~$2.59** |

## 環境変数

```bash
# skills-demo/.env
FISH_AUDIO_API_KEY=your_api_key           # 🔴 必須
FISH_AUDIO_REFERENCE_ID=your_reference_id  # メインボイス
FISH_AUDIO_MODEL=s1
FAL_KEY=your_fal_api_key                   # 🔴 必須
```

### フリー女性ボイス（デフォルト設定済み）

| サンプル | モデルID | 名前 |
|---------|---------|------|
| サンプル1 | `f751fc998d764514afdc236b5e0507cb` | 01_フリー素材ボイス（女性・若い） |
| サンプル2 | `b6c45b8e02b84adc8eb7515246acb1a8` | 02_フリー素材ボイス（女性・若い） |
| サンプル3 | `eb040982b92e4034b90c9e8298012d94` | 03_フリー素材ボイス（女性・若い） |

**🔴 女性キャラには女性ボイスを明示指定すること（ユーザーの.envがカスタムボイスの可能性あり）**

## ナレーション原稿ルール

### 15秒版（ショート向け）
- 3〜4文で構成
- 結論→根拠→問いかけ の構成
- キャラの口調に合わせる（ギャルなら砕けた口調、OLなら知的等）

### 30秒版（標準）
- 5〜7文で構成
- フック→事実→影響→意見→問いかけ の構成

### 🔴 共通ルール
- 漢字混じりテキストをそのまま渡す（平仮名変換不要）
- 感情タグ禁止（`(happy)` `(break)` 等）
- 句読点あり（自然なポーズになる）
- 英語→カタカナ（YouTube→ユーチューブ）
- 多義読み漢字はひらがな化

## スクリプトテンプレート

```typescript
import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";
import { fal } from "@fal-ai/client";
import { execSync } from "child_process";

dotenv.config({ path: path.resolve(__dirname, "../.env") });
fal.config({ credentials: process.env.FAL_KEY });

const API_KEY = process.env.FISH_AUDIO_API_KEY;
const MODEL = process.env.FISH_AUDIO_MODEL || "s1";

// 🔴 ボイスID: キャラに合わせて変更
// 女性キャラ → 女性ボイス（フリーサンプル1: f751fc998d764514afdc236b5e0507cb）
// 男性キャラ → ユーザーのメインボイス or 別の男性モデル
const VOICE_ID = "f751fc998d764514afdc236b5e0507cb";

const PREFIX = "nv"; // news-vtuber
const OUTPUT_DIR = path.resolve(__dirname, "../out");
const AUDIO_DIR = path.resolve(__dirname, "../public/audio");
const IMAGE_DIR = path.resolve(__dirname, "../public/generated");

const NO_TEXT = "CRITICAL: NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO WRITING, NO LABELS, NO CAPTIONS anywhere in the image, pure illustration only";

// ===== ここを動画ごとに変更 =====
const NEWS_TEXT = "ニュースの要約テキスト";
const STYLE = "パターンのSTYLE";
const CHAR = "パターンのCHAR";
const PATTERN_NAME = "pattern-name";
// ================================

async function main() {
  [OUTPUT_DIR, AUDIO_DIR, IMAGE_DIR].forEach(d => {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  });

  const timestamp = new Date().toISOString().slice(0,10).replace(/-/g,"");
  const audioPath = path.join(AUDIO_DIR, `${PREFIX}-01.mp3`);
  const imagePath = path.join(IMAGE_DIR, `${PREFIX}-01.png`);
  const outputMp4 = path.join(OUTPUT_DIR, `news-vtuber-${timestamp}-${PATTERN_NAME}.mp4`);

  // STEP 1: TTS
  if (!fs.existsSync(audioPath)) {
    console.log("🎤 TTS生成中...");
    const res = await fetch("https://api.fish.audio/v1/tts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        model: MODEL,
      },
      body: JSON.stringify({
        text: NEWS_TEXT,
        reference_id: VOICE_ID,
        format: "mp3",
        mp3_bitrate: 128,
        normalize: false,
        latency: "normal",
      }),
    });
    if (!res.ok) { console.error("❌ TTS失敗:", await res.text()); return; }
    fs.writeFileSync(audioPath, Buffer.from(await res.arrayBuffer()));

    // ジェットカット
    const tmp = audioPath.replace(".mp3", "_cut.mp3");
    try {
      execSync(`ffmpeg -y -i "${audioPath}" -af "silenceremove=stop_periods=-1:stop_duration=0.2:stop_threshold=-40dB" -ar 44100 "${tmp}" 2>/dev/null`, { stdio: "ignore" });
      fs.renameSync(tmp, audioPath);
    } catch {}
    console.log("✅ TTS完了");
  }

  const duration = parseFloat(
    execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`, { encoding: "utf-8" }).trim()
  );
  console.log(`📏 音声: ${duration.toFixed(1)}秒`);

  // STEP 2: 画像生成
  if (!fs.existsSync(imagePath)) {
    console.log("🎨 画像生成中...");
    const result = await fal.subscribe("fal-ai/gemini-3-pro-image-preview", {
      input: {
        prompt: `${NO_TEXT}, ${STYLE}, ${CHAR}, upper body portrait centered, facing camera directly, eye contact with viewer, portrait orientation vertical composition`,
        aspect_ratio: "9:16",
        resolution: "2K",
        num_images: 1,
        output_format: "png",
      },
    });
    const url = result.data.images[0].url;
    const buf = await (await fetch(url)).arrayBuffer();
    fs.writeFileSync(imagePath, Buffer.from(buf));
    console.log("✅ 画像完了");
  }

  // STEP 3: リップシンク
  console.log("🎭 リップシンク生成中...");
  const imgUrl = await fal.storage.upload(fs.readFileSync(imagePath));
  const audUrl = await fal.storage.upload(fs.readFileSync(audioPath));

  const result = await fal.subscribe("veed/fabric-1.0", {
    input: { image_url: imgUrl, audio_url: audUrl, resolution: "480p" },
    logs: true,
  });

  const vidBuf = await (await fetch(result.data.video.url)).arrayBuffer();
  fs.writeFileSync(outputMp4, Buffer.from(vidBuf));
  const fileSize = (fs.statSync(outputMp4).size / 1024 / 1024).toFixed(1);
  console.log(`✅ 完成: ${outputMp4} (${fileSize}MB / ${duration.toFixed(1)}秒)`);
}

main().catch(console.error);
```

## スタイル提案HTML生成

ユーザーにパターンを選んでもらう場合、5パターンのサンプル画像を生成してHTML比較ページを表示:

```bash
npx tsx scripts/generate-style-proposals.ts
open out/style-proposals.html
```

## 出力先

```
out/news-vtuber-[日付]-[パターン名].mp4   # 完成動画
out/news-vtuber-[日付]-[パターン名].html  # 確認HTML
out/style-proposals/proposal-[A-E].png    # スタイル提案画像
out/style-proposals.html                  # スタイル選択HTML
```

## エラー対処

| エラー | 原因 | 対応 |
|--------|------|------|
| TTS 401 | APIキー無効 | https://fish.audio/ja/app/api-keys/ で再発行 |
| TTS 402 | 残高不足 | https://fish.audio/ja/app/billing/ でチャージ |
| fal.ai Forbidden | 残高切れ | https://fal.ai/dashboard/billing でチャージ |
| 口の動きが不自然 | 顔が正面でない | 画像を再生成（`facing camera directly` 強調） |
| 動画が短い | ジェットカットで削りすぎ | silence threshold を調整 |

## 参考リンク

- [Fish Audio](https://fish.audio/ja/)
- [fal.ai Gemini 3 Pro](https://fal.ai/models/fal-ai/gemini-3-pro-image-preview)
- [VEED Fabric 1.0](https://fal.ai/models/veed/fabric-1.0)
- [Creatify Aurora](https://fal.ai/models/fal-ai/creatify/aurora)
- [OmniHuman v1.5](https://fal.ai/models/fal-ai/bytedance/omnihuman/v1.5)
