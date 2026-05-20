/**
 * PV動画生成スクリプト（KlingAI 公式 API）
 *
 * PVごとに PREFIX, MODEL, ASPECT_RATIO, scenes を書き換えて使用する。
 * generate-pv-image.ts で生成した画像をKlingAIで動画化する。
 *
 * 使い方: npx tsx scripts/generate-pv-video.ts
 *        または: npm run pv:video
 *
 * KlingAI 公式 API 仕様:
 *   エンドポイント : POST https://api.klingai.com/v1/videos/image2video
 *   認証          : JWT（HS256, access_key/secret_key）
 *   ポーリング    : GET  https://api.klingai.com/v1/videos/image2video/{task_id}
 *   環境変数      : KLING_ACCESS_KEY, KLING_SECRET_KEY
 *   参照          : https://app.klingai.com/global/dev
 */

import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";
import * as crypto from "crypto";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

// ============================================================
// 🔴 PVごとに書き換える
// ============================================================
const PREFIX = "sample";

// 最新モデル: kling-v2-6 / kling-v2-1 / kling-v1-6
const MODEL = "kling-v2-6";

// "pro" = 高品質（推奨） / "std" = 標準
const MODE = "pro";

// 画像アスペクト比（generate-pv-image.ts と揃える）
// "16:9"（横）/ "9:16"（縦）/ "1:1"
const ASPECT_RATIO = "16:9";

const scenes: Array<{
  id: string;
  imageFile: string;
  prompt: string;
  duration?: "5" | "10";
}> = [
  {
    id: "01",
    imageFile: `${PREFIX}-01.png`,
    prompt: "cherry blossom petals gently falling, subtle hair movement in breeze, slow blink, slight head tilt",
    duration: "5",
  },
  {
    id: "02",
    imageFile: `${PREFIX}-02.png`,
    prompt: "rain drops falling on the street, hair and dress moving in wind, bokeh city lights shimmering",
    duration: "5",
  },
];
// ============================================================

const KLING_BASE_URL = "https://api.klingai.com";

// JWT生成（jsonwebtoken不要 — Node.js標準のcryptoのみ使用）
function generateJWT(): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");

  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      iss: process.env.KLING_ACCESS_KEY,
      exp: now + 1800, // 30分有効
      nbf: now - 5,    // 5秒前から有効（時刻ズレ対策）
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", process.env.KLING_SECRET_KEY!)
    .update(`${header}.${payload}`)
    .digest("base64url");

  return `${header}.${payload}.${signature}`;
}

// KlingAI API リクエスト共通ヘルパー
async function klingRequest<T>(method: string, endpoint: string, body?: object): Promise<T> {
  const token = generateJWT();
  const res = await fetch(`${KLING_BASE_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json() as { code: number; message?: string; data: T };

  if (!res.ok || json.code !== 0) {
    throw new Error(`KlingAI API Error [${res.status}] code=${json.code}: ${json.message ?? ""}`);
  }

  return json.data;
}

// 動画生成タスク作成
async function createVideoTask(imageBase64: string, prompt: string, duration: string): Promise<string> {
  const data = await klingRequest<{ task_id: string }>(
    "POST",
    "/v1/videos/image2video",
    {
      model_name: MODEL,
      mode: MODE,
      image: imageBase64,
      prompt,
      duration,
      cfg_scale: 0.5,
    }
  );
  return data.task_id;
}

// タスクのポーリング（完了まで待機）
async function waitForVideo(taskId: string): Promise<string> {
  const POLL_INTERVAL_MS = 15_000; // 15秒間隔（Tier制限対策）
  const TIMEOUT_MS = 10 * 60 * 1000; // 10分タイムアウト
  const startedAt = Date.now();

  while (true) {
    if (Date.now() - startedAt > TIMEOUT_MS) {
      throw new Error(`タイムアウト: task_id=${taskId}`);
    }

    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));

    const data = await klingRequest<{
      task_status: string;
      task_result?: { videos?: Array<{ url: string }> };
    }>("GET", `/v1/videos/image2video/${taskId}`);

    process.stdout.write(`\r  ステータス: ${data.task_status} (${Math.floor((Date.now() - startedAt) / 1000)}s)`);

    if (data.task_status === "succeed") {
      const url = data.task_result?.videos?.[0]?.url;
      if (!url) throw new Error("動画URLが取得できませんでした");
      process.stdout.write("\n");
      return url;
    }

    if (data.task_status === "failed") {
      throw new Error(`動画生成失敗: task_id=${taskId}`);
    }
  }
}

async function generateVideos() {
  if (!process.env.KLING_ACCESS_KEY || !process.env.KLING_SECRET_KEY) {
    console.error("❌ KLING_ACCESS_KEY または KLING_SECRET_KEY が設定されていません。");
    console.error("   skills-demo/.env に追加してください。");
    console.error("   キー取得: https://app.klingai.com/global/dev");
    process.exit(1);
  }

  const imageDir = path.resolve(__dirname, "../public/generated");
  const videoDir = path.resolve(__dirname, "../public/video");
  if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

  console.log(`PV動画生成開始（KlingAI ${MODEL} / ${MODE}）`);
  console.log(`シーン数: ${scenes.length} / アスペクト比: ${ASPECT_RATIO}\n`);

  for (const scene of scenes) {
    const outputFile = `${PREFIX}-${scene.id}.mp4`;
    const outputPath = path.join(videoDir, outputFile);

    if (fs.existsSync(outputPath)) {
      console.log(`スキップ（既存）: ${outputFile}`);
      continue;
    }

    const imagePath = path.join(imageDir, scene.imageFile);
    if (!fs.existsSync(imagePath)) {
      console.error(`画像が見つかりません: ${imagePath}`);
      console.error(`  先に npm run pv:image を実行してください`);
      continue;
    }

    console.log(`生成中: ${outputFile}`);
    console.log(`  プロンプト: ${scene.prompt}`);

    try {
      // 画像をbase64エンコード
      const imageBase64 = fs.readFileSync(imagePath).toString("base64");

      // タスク作成
      const taskId = await createVideoTask(imageBase64, scene.prompt, scene.duration ?? "5");
      console.log(`  task_id: ${taskId}`);

      // 完了待機（ポーリング）
      console.log(`  KlingAI 処理中... (目安 3〜5分)`);
      const videoUrl = await waitForVideo(taskId);
      console.log(`  動画URL: ${videoUrl}`);

      // ダウンロード
      const res = await fetch(videoUrl);
      const buffer = await res.arrayBuffer();
      fs.writeFileSync(outputPath, Buffer.from(buffer));

      const sizeMB = (fs.statSync(outputPath).size / 1024 / 1024).toFixed(1);
      console.log(`  完了: ${outputFile} (${sizeMB} MB)\n`);

    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  エラー: ${outputFile} — ${msg}\n`);
    }
  }

  console.log("全動画生成が完了しました！");
  console.log(`保存先: public/video/${PREFIX}-*.mp4`);
}

generateVideos().catch(console.error);
