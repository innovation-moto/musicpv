/**
 * PV画像生成スクリプト（OpenAI gpt-image-2）
 *
 * PVごとに PREFIX, IMAGE_SIZE, STYLE, SUBJECT, scenes を書き換えて使用する。
 * Claude Codeが歌詞シーン分割に基づいて自動で書き換える。
 *
 * 使い方: npx tsx scripts/generate-pv-image.ts
 *        または: npm run pv:image
 *
 * モデル仕様（gpt-image-2）:
 *   - 対応サイズ: 1536x1024（16:9）/ 1024x1536（9:16）/ 1024x1024 他
 *     ※ 最大辺3840px以下・両辺16の倍数・比率3:1以内
 *   - quality: "low" | "medium" | "high" | "auto"
 *   - output_format: "png" | "jpeg" | "webp"
 *   - レスポンス: base64（response_format: "b64_json"）
 *   - コスト: high/1536x1024 = $0.165/枚
 */

import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";
import OpenAI from "openai";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ============================================================
// 🔴 PVごとに書き換える
// ============================================================
const PREFIX = "sample";

// 16:9横動画: "1536x1024" / 9:16縦動画: "1024x1536"
const IMAGE_SIZE = "1536x1024" as const;

// quality: "low"($0.041) / "medium"($0.041) / "high"($0.165) — 品質と費用のトレード
const IMAGE_QUALITY = "high" as const;

// 全シーン共通の画風定義（一貫した世界観のために必須）
const STYLE = `
  cinematic music video photography, professional dramatic lighting,
  film grain texture, rich saturated colors, shallow depth of field,
  CRITICAL: absolutely no text, no watermark, no subtitles, no letters anywhere in the image
`.trim();

// 全シーン共通の人物・世界観定義（全シーンで同じキャラクターを使う場合）
const SUBJECT = `
  young Japanese woman with long black hair, wearing a white flowing dress,
  expressive emotional face, soft natural makeup
`.trim();

const scenes: Array<{ id: string; lyrics: string; prompt: string }> = [
  {
    id: "01",
    lyrics: "（ここに対応する歌詞を書く）",
    prompt: [
      STYLE,
      SUBJECT,
      "standing under blooming cherry blossom trees, petals falling gently around her",
      "spring morning golden hour light, 16:9 landscape composition",
    ].join(", "),
  },
  {
    id: "02",
    lyrics: "（ここに対応する歌詞を書く）",
    prompt: [
      STYLE,
      SUBJECT,
      "running through an empty night street, city lights blurring in bokeh",
      "rain reflection on wet asphalt, dramatic contrast, 16:9 landscape composition",
    ].join(", "),
  },
];
// ============================================================

async function generateImages() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ OPENAI_API_KEY が設定されていません。");
    console.error("   skills-demo/.env に OPENAI_API_KEY=sk-proj-... を追加してください。");
    process.exit(1);
  }

  const outputDir = path.resolve(__dirname, "../public/generated");
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  console.log(`PV画像生成開始（gpt-image-2 / ${IMAGE_QUALITY} / ${IMAGE_SIZE}）`);
  console.log(`シーン数: ${scenes.length}枚 / 合計コスト目安: $${(scenes.length * 0.165).toFixed(3)}\n`);

  for (const scene of scenes) {
    const filename = `${PREFIX}-${scene.id}.png`;
    const outputPath = path.join(outputDir, filename);

    if (fs.existsSync(outputPath)) {
      console.log(`スキップ（既存）: ${filename}`);
      continue;
    }

    console.log(`生成中: ${filename}`);
    console.log(`  歌詞: ${scene.lyrics}`);

    try {
      const response = await client.images.generate({
        model: "gpt-image-2",
        prompt: scene.prompt,
        size: IMAGE_SIZE,
        quality: IMAGE_QUALITY,
        n: 1,
        response_format: "b64_json",
      });

      const b64 = response.data[0].b64_json;
      if (!b64) throw new Error("base64データが取得できませんでした");

      fs.writeFileSync(outputPath, Buffer.from(b64, "base64"));

      const sizeMB = (fs.statSync(outputPath).size / 1024 / 1024).toFixed(2);
      console.log(`  完了: ${filename} (${sizeMB} MB)\n`);

      // gpt-image-2 のレートリミット対策（Tier 1: 5 IPM）
      await new Promise(r => setTimeout(r, 1200));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  エラー: ${filename} — ${msg}`);

      if (msg.includes("insufficient_quota") || msg.includes("billing")) {
        console.error("  💳 OpenAI の残高が不足しています。");
        console.error("     https://platform.openai.com/settings/organization/billing");
      }
    }
  }

  console.log("全画像生成が完了しました！");
  console.log(`保存先: public/generated/${PREFIX}-*.png`);
  console.log("\n重複チェック（必須）:");
  console.log(`  md5 public/generated/${PREFIX}-*.png | awk '{print $4, $2}' | sort`);
}

generateImages().catch(console.error);
