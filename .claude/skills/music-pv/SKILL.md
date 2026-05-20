---
name: music-pv
description: 歌詞からPV動画を制作。OpenAI gpt-image-2で画像生成→KlingAI公式APIで動画化→Remotionで統合。「PV作って」「ミュージックビデオ」「MV作って」と言われた時に使用。
argument-hint: [歌詞.md or 歌詞テキスト]
---

# 音楽PV制作スキル

## 概要

歌詞を受け取り、シーン分割→画像生成（OpenAI gpt-image-2）→動画化（KlingAI公式API）→統合（Remotion）の4フェーズでPV動画を制作する。

## 作業ディレクトリ

```bash
cd skills-demo
```

## 環境変数（必須チェック）

**STEP 1の前に `skills-demo/.env` の以下を確認:**

```bash
OPENAI_API_KEY=sk-proj-...   # OpenAI API（gpt-image-2 画像生成）
KLING_ACCESS_KEY=...          # KlingAI 公式 API（動画生成）
KLING_SECRET_KEY=...          # KlingAI 公式 API（JWT署名用）
```

**未設定の場合**: 対話的にAPIキーを設定してから制作に進む。
- OpenAI: https://platform.openai.com/api-keys
- KlingAI: https://app.klingai.com/global/dev → 「Create a new API Key」

## 必要パッケージ

```bash
cd skills-demo
npm install openai            # OpenAI SDK（未インストールの場合のみ）
```

---

## 制作フロー（7ステップ）

### STEP 0: 🎵 歌詞・楽曲情報の受け取り

ユーザーから以下を確認する:

1. **歌詞テキスト**（必須）
2. **曲名・アーティスト名**（任意・HTML表示に使用）
3. **BGM/楽曲ファイルパス**（任意 — Remotion統合時に使用）
4. **PV向き**: 横（16:9）/ 縦（9:16）— デフォルト: **横16:9**
5. **アーティスト・人物イメージ**（任意 — 画像生成プロンプト用）

---

### STEP 1: 🎬 シーン分割 + コンセプト提案

📄 **HTML確認①**: `out/[PREFIX]-STEP-01-scene-plan.html`

**歌詞からシーン構成を自動生成する:**

```
分割ルール:
- 1フレーズ = 1シーン（サビは分割可）
- 1シーン = 5秒動画（Kling標準）
- シーン数 = 歌詞の意味のまとまりで判断（6〜16シーン が標準）
- 繰り返しサビは別プロンプトで差分を付ける
```

**各シーンに以下を設定:**

| 要素 | 説明 |
|------|------|
| `lyrics` | 対応する歌詞テキスト |
| `image_concept` | 生成する静止画のイメージ説明（日本語） |
| `video_motion` | Kling動画化時の動きの指示（英語） |
| `duration` | このシーンの尺（秒）— デフォルト5秒 |

**シーンプラン確認HTMLを生成:**

```html
<!-- out/[PREFIX]-STEP-01-scene-plan.html の構成 -->
- 曲名・アーティスト名ヘッダー
- シーン一覧カード（歌詞 / 画像コンセプト / 動画モーション / 尺）
- 「修正して」「OKです」のFBポイント説明
```

```bash
open out/[PREFIX]-STEP-01-scene-plan.html
```

**ユーザーのFBを待ってSTEP 2へ。修正があれば反映してHTMLを再生成。**

---

### STEP 2: ✅ シーンプラン確定

OKが出たら以下を決定:
- `PREFIX`（英語・短縮形 例: `sakura`, `yoru-no-umi`）
- シーン一覧（配列として確定）
- DALL-E 3向け 共通STYLEプロンプト

---

### STEP 3: 🖼️ 画像生成（OpenAI DALL-E 3）

📄 **HTML確認②**: `out/[PREFIX]-STEP-03-images.html`

**`scripts/generate-pv-image.ts` を動画ごとに書き換えて実行:**

```typescript
// ============================================================
// 🔴 PVごとに書き換える定数
// ============================================================
const PREFIX = "sakura";       // 動画プレフィックス
const ASPECT_RATIO = "16:9";  // "16:9" or "9:16"

// 画風の一貫性を保つスタイル定義
const STYLE = `
  cinematic music video photography, professional lighting,
  dramatic composition, film grain texture, 4K quality,
  no text, no watermark, no subtitles
`;

// 人物・世界観の共通定義（全シーン統一）
const SUBJECT = `
  young Japanese woman with long black hair,
  wearing a white dress, expressive emotion
`;

const scenes = [
  {
    id: "01",
    lyrics: "桜の花びらが舞う",
    prompt: `${STYLE}, ${SUBJECT}, standing under blooming cherry blossom trees,
             petals falling around her, gentle wind, spring morning light,
             16:9 landscape composition`,
    motion: "cherry blossom petals gently falling, subtle hair movement in breeze, slow blink",
  },
  // ... 以降のシーン
];
// ============================================================
```

**実行:**

```bash
npx tsx scripts/generate-pv-image.ts
```

**画像は `public/generated/[PREFIX]-[id].png` に保存。**

**重複チェック（必須）:**

```bash
md5 public/generated/[PREFIX]-*.png | awk '{print $4, $2}' | sort
```

**画像確認HTMLを生成して開く:**

```bash
open out/[PREFIX]-STEP-03-images.html
```

---

### STEP 4: 👀 画像確認

ユーザーがNG出したシーンのみ再生成（既存ファイルを削除して再実行）:

```bash
rm public/generated/[PREFIX]-[id].png
npx tsx scripts/generate-pv-image.ts   # 削除したファイルだけ再生成
```

全画像OKが出たらSTEP 5へ。

---

### STEP 5: 🎥 動画生成（KlingAI 公式 API）

📄 **HTML確認③**: `out/[PREFIX]-STEP-05-videos.html`

**`scripts/generate-pv-video.ts` を実行:**

```typescript
// ============================================================
// 🔴 PVごとに書き換える定数
// ============================================================
const PREFIX = "sakura";

// モデル: kling-v2-6（最新）/ kling-v2-1 / kling-v1-6
const MODEL = "kling-v2-6";

// モード: "pro"（高品質・推奨）/ "std"（標準）
const MODE = "pro";

// 画像と同じアスペクト比を使う
const ASPECT_RATIO = "16:9";

const scenes = [
  {
    id: "01",
    imageFile: `${PREFIX}-01.png`,
    prompt: "cherry blossom petals gently falling, subtle hair movement in breeze, slow blink",
    duration: "5" as const,
  },
  // ...
];
// ============================================================
```

```bash
npm run pv:video
```

**動画は `public/video/[PREFIX]-[id].mp4` に保存。**

**動画確認HTMLを生成して開く:**

```bash
open out/[PREFIX]-STEP-05-videos.html
```

---

### STEP 6: 👀 動画確認

NG動画はプロンプトを調整して再生成:

```bash
rm public/video/[PREFIX]-[id].mp4
npx tsx scripts/generate-pv-video.ts
```

全動画OKが出たらSTEP 7へ。

---

### STEP 7: 🎬 Remotionで統合・レンダリング

📄 **HTML確認④（完成動画）**: `out/[PREFIX]-STEP-07-[曲名].html`

**コンポーネント作成**: `src/compositions/[PrefixPascal]PV.tsx`

```typescript
// 構成テンプレート
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";

// シーン定義（durationInFrames = duration_sec * 30）
const SCENES = [
  { id: "01", durationInFrames: 150, lyrics: "桜の花びらが舞う" },
  // ...
];

// 累積フレーム数を計算
let offset = 0;
const START: Record<string, number> = {};
SCENES.forEach(s => { START[s.id] = offset; offset += s.durationInFrames; });

export const [PrefixPascal]PV: React.FC = () => {
  const totalFrames = SCENES.reduce((a, s) => a + s.durationInFrames, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* BGM（楽曲ファイルがある場合） */}
      {/* <Audio src={staticFile("bgm/song.mp3")} volume={1.0} /> */}

      {SCENES.map(scene => (
        <Sequence key={scene.id} from={START[scene.id]} durationInFrames={scene.durationInFrames}>
          <OffthreadVideo
            src={staticFile(`video/${PREFIX}-${scene.id}.mp4`)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            muted
          />
          {/* 歌詞オーバーレイ（任意） */}
          <PVLyrics text={scene.lyrics} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
```

**レンダリング:**

```bash
npx remotion render src/index.ts [PrefixPascal]PV out/[prefix]-pv.mp4
```

**完成動画HTMLを生成・開く（localhost経由）:**

```bash
cd out && npx serve -l 8890 &>/dev/null &
open http://localhost:8890/[PREFIX]-STEP-07-[曲名].html
```

---

## 歌詞オーバーレイ（LyricsOverlay）

PVに歌詞を表示したい場合のコンポーネント例:

```typescript
// src/components/PVLyrics.tsx
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const PVLyrics: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      position: "absolute",
      bottom: "8%",
      left: 0,
      right: 0,
      textAlign: "center",
      opacity,
      padding: "0 40px",
    }}>
      <p style={{
        color: "white",
        fontSize: 48,
        fontWeight: "bold",
        textShadow: "0 2px 8px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.6)",
        lineHeight: 1.4,
        whiteSpace: "pre-wrap",
      }}>
        {text}
      </p>
    </div>
  );
};
```

---

## OpenAI gpt-image-2 API仕様

**モデル名**: `"gpt-image-2"`（最新スナップショット: `gpt-image-2-2026-04-21`）

| パラメータ | 説明 | 推奨値 |
|-----------|------|--------|
| `model` | モデル | `"gpt-image-2"` |
| `prompt` | 生成プロンプト | シーンごとに設定 |
| `size` | サイズ | `"1536x1024"`（16:9） / `"1024x1536"`（9:16） |
| `quality` | 品質 | `"high"` / `"medium"` / `"low"` / `"auto"` |
| `n` | 枚数 | `1` |
| `response_format` | レスポンス形式 | `"b64_json"`（URLではなくbase64で返す） |

**DALL-E 3との主な違い**:
- `response_format: "b64_json"` が基本（URLは期限切れになる）
- `style` パラメータは不要（廃止）
- `size` は柔軟（16の倍数・3:1比率以内なら自由に指定可）
- 最大4K（4096×4096）対応

**コスト（サイズ別）**:

| quality | 1024×1024 | 1536×1024（16:9） | 1024×1536（9:16） |
|---------|-----------|-----------------|-----------------|
| low | $0.006 | $0.005 | $0.005 |
| medium | $0.053 | $0.041 | $0.041 |
| **high** | **$0.211** | **$0.165** | **$0.165** |

**レートリミット**: Tier 1 = 5 IPM（Images Per Minute）→ 生成間隔に1.2秒スリープ推奨

**APIキー**: `.env` の `OPENAI_API_KEY`

---

## コスト概算（1シーンあたり）

| 処理 | API | モデル | コスト |
|------|-----|--------|--------|
| 画像生成（high / 1536×1024） | OpenAI | gpt-image-2 | $0.165 |
| 動画生成（5秒 / pro）| KlingAI 公式 | kling-v2-6 | 公式プライシング参照 |
| **1シーン合計** | | | **$0.165 + 動画費** |

**KlingAI プライシング**: https://app.klingai.com/global/dev/document-api/productBilling

**画像コスト削減オプション**: `quality: "medium"` に下げると $0.041/枚

---

## KlingAI 公式 API 仕様

**キー取得**: https://app.klingai.com/global/dev → 「Create a new API Key」

**認証方式**: JWT（HS256）— `access_key` + `secret_key` から生成

```
Header  : { "alg": "HS256", "typ": "JWT" }
Payload : { "iss": KLING_ACCESS_KEY, "exp": now+1800, "nbf": now-5 }
Sign    : HMAC-SHA256(secret_key)
```

**エンドポイント**:

| 操作 | メソッド | URL |
|------|---------|-----|
| 動画生成タスク作成 | POST | `https://api.klingai.com/v1/videos/image2video` |
| タスク状態ポーリング | GET | `https://api.klingai.com/v1/videos/image2video/{task_id}` |

**リクエストパラメータ（image2video）**:

| パラメータ | 型 | 説明 |
|-----------|-----|------|
| `model_name` | string | `"kling-v2-6"` / `"kling-v2-1"` / `"kling-v1-6"` |
| `mode` | string | `"pro"`（高品質）/ `"std"`（標準） |
| `image` | string | 画像のbase64エンコード文字列 |
| `prompt` | string | 動作の説明（英語推奨・最大2500文字） |
| `duration` | string | `"5"` または `"10"` 秒 |
| `cfg_scale` | float | ガイダンス強度（0〜1 / 推奨: 0.5） |
| `negative_prompt` | string | 除外要素（オプション） |

**タスクステータス**: `processing` → `succeed` / `failed`

**外部ライブラリ不要**: JWT生成は Node.js 標準 `crypto` モジュールで実装済み

**環境変数**:
```
KLING_ACCESS_KEY=your_access_key
KLING_SECRET_KEY=your_secret_key   # 作成時のみ表示 — 必ず控えること
```

---

## ファイル構成

```
skills-demo/
├── scripts/
│   ├── generate-pv-image.ts      # gpt-image-2画像生成（PVごとに書き換え）
│   └── generate-pv-video.ts      # KlingAI動画生成（PVごとに書き換え）
├── public/
│   ├── generated/[PREFIX]-*.png  # gpt-image-2生成画像
│   ├── video/[PREFIX]-*.mp4      # KlingAI生成動画
│   └── bgm/                      # BGM（楽曲ファイル）
├── src/
│   ├── compositions/[Name]PV.tsx # Remotionコンポーネント
│   └── components/PVLyrics.tsx   # 歌詞オーバーレイ
└── out/
    ├── [PREFIX]-STEP-01-scene-plan.html
    ├── [PREFIX]-STEP-03-images.html
    ├── [PREFIX]-STEP-05-videos.html
    └── [PREFIX]-STEP-07-[曲名].html
```

---

## 確認HTML一覧

| STEP | ファイル | 内容 | 開き方 |
|------|---------|------|--------|
| 1 | `out/[PREFIX]-STEP-01-scene-plan.html` | シーン分割・コンセプト確認 | `open` |
| 3 | `out/[PREFIX]-STEP-03-images.html` | 生成画像一覧確認 | `open` |
| 5 | `out/[PREFIX]-STEP-05-videos.html` | 生成動画一覧確認 | `open` |
| 7 | `http://localhost:8890/[PREFIX]-STEP-07-*.html` | 完成PV（ダウンロード付き） | `localhost` |

---

## 事故防止チェックリスト

- [ ] `.env` に `OPENAI_API_KEY` が設定されている
- [ ] `.env` に `KLING_ACCESS_KEY` と `KLING_SECRET_KEY` が設定されている
- [ ] `openai` パッケージがインストール済み（`npm list openai`）
- [ ] 画像の重複チェック完了（MD5ハッシュ）
- [ ] `generate-pv-image.ts` と `generate-pv-video.ts` の `ASPECT_RATIO` が一致している
- [ ] Remotionコンポーネントの `durationInFrames` 合計が Root.tsx と一致
- [ ] OffthreadVideo に `muted` が付いている（BGMと競合防止）
- [ ] レンダリング後のファイルサイズが妥当（16:9 / 60sec で 30MB以上）
