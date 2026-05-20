import { fal } from "@fal-ai/client";
import axios from "axios";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const FAL_KEY = process.env.FAL_KEY!;
const OUTPUT_DIR = path.join(process.cwd(), "public/generated/style-samples");

fal.config({
  credentials: FAL_KEY,
});

const NO_TEXT = "CRITICAL: NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO WRITING, NO LABELS, NO CAPTIONS anywhere in the image, pure illustration only";

const ANTI_ROTATION = `STRICT VERTICAL COMPOSITION RULES (9:16 phone screen):
1. Character heads at IMAGE TOP, feet at IMAGE BOTTOM
2. Ground/floor = BOTTOM edge, sky/ceiling = TOP edge
3. All objects obey gravity: furniture legs DOWN, tabletops HORIZONTAL
4. Camera: straight-on FRONT VIEW, eye-level, NO tilting
5. DO NOT rotate scene 90 degrees. This is a PHONE SCREEN viewed VERTICALLY.
6. Imagine you are HOLDING YOUR PHONE UPRIGHT - the image must look correct in that orientation.
7. If drawing indoors: floor at bottom, ceiling at top, walls on left and right.
8. NEVER compose a landscape scene and rotate it - compose natively for portrait.`;

// テスト用シーン: 「木の下に立つ人物が光る果実を見上げている」
// CNT-00859「木を論じる者はその果実を見よ」より
const BASE_SCENE = "a person standing under a large tree looking up at glowing golden fruit on branches, wisdom and knowledge theme, portrait orientation vertical composition, front view eye-level camera angle";

// 30種類のスタイル定義（v4: 日本カルチャー + 実写版）
// #1-12: お気に入り  #13-16: アキバ系  #17-18: ギャル系
// #19: 日本アニメ  #20-21: 深夜アニメ  #22-23: ポップカルチャー
// #24-30: 実写版（全て日本人・日本ロケーション）
// ※全スタイル日本人キャラ前提
const STYLES: { id: number; name: string; nameJa: string; prompt: string }[] = [
  // === お気に入り (12) ===
  { id: 1, name: "warm-pixel-art", nameJa: "ピクセルアート（暖色）",
    prompt: "16bit pixel art style, cozy warm atmosphere, character-focused scene, warm lighting, earthy color palette (brown, orange, green, cream), cute chibi-style character, retro gaming aesthetic like classic RPG games, detailed sprite work" },
  { id: 2, name: "cool-pixel-art", nameJa: "ピクセルアート（寒色）",
    prompt: "16bit pixel art style, cool blue and teal color palette, moonlit atmosphere, crystal clear night sky, ice and frost accents, serene and mysterious mood, detailed sprite work, retro gaming aesthetic" },
  { id: 3, name: "dark-pixel-art", nameJa: "ピクセルアート（ダーク）",
    prompt: "16bit pixel art style, dark moody atmosphere, deep shadows, limited color palette with red and amber highlights, gothic fantasy mood, torchlit scene, dramatic contrast, detailed sprite work" },
  { id: 4, name: "anime", nameJa: "アニメ風",
    prompt: "modern Japanese anime style, vibrant colors, large expressive eyes, clean lineart, cel shading, detailed background art like Studio Ghibli, beautiful lighting with lens flares, high quality anime key visual" },
  { id: 5, name: "isometric", nameJa: "アイソメトリック",
    prompt: "isometric pixel art style, 30-degree angle view, detailed mini world, colorful building blocks aesthetic, tilt-shift effect, game environment design, clean geometric shapes, cute isometric diorama" },
  { id: 6, name: "kawaii", nameJa: "カワイイ",
    prompt: "super cute kawaii Japanese illustration style, pastel pink and lavender colors, round soft shapes, sparkles and hearts, adorable chibi characters with big eyes, Sanrio-inspired aesthetic, sugary sweet mood" },
  { id: 7, name: "childrens-book", nameJa: "絵本風",
    prompt: "whimsical children's book illustration style, soft rounded shapes, gentle warm colors, hand-painted watercolor and pencil mixed media, storybook aesthetic, innocent and magical mood, Eric Carle inspired textures" },
  { id: 8, name: "anime-movie", nameJa: "劇場版アニメ",
    prompt: "theatrical anime movie quality, Makoto Shinkai inspired gorgeous visuals, incredible background detail, volumetric lighting with light rays, vibrant saturated colors, cinematic widescreen composition, film-grade anime key visual, breathtaking scenery" },
  { id: 9, name: "game-cg", nameJa: "ゲームCG",
    prompt: "high quality game CG illustration, visual novel art style, beautiful detailed character design, clean professional digital coloring, soft luminous gradients, detailed expressive eyes and hair, anime game aesthetic, professional game artist quality" },
  { id: 10, name: "ukiyoe", nameJa: "浮世絵",
    prompt: "traditional Japanese ukiyo-e woodblock print style, flat bold areas of color, strong black outlines, flowing organic lines, nature motifs, Hokusai and Hiroshige inspired, traditional Japanese color palette with indigo and vermillion, washi paper texture" },
  { id: 11, name: "ink-wash", nameJa: "水墨画",
    prompt: "Japanese sumi-e ink wash painting, monochrome black ink on white rice paper, zen minimalist aesthetic, fluid expressive brush strokes, beautiful negative space, wabi-sabi philosophy, traditional East Asian painting technique, meditative serene atmosphere" },
  { id: 12, name: "3d-lowpoly", nameJa: "ローポリ3D",
    prompt: "3D low polygon art style, faceted geometric crystal surfaces, soft pastel candy colors, simple clean shapes, isometric-like perspective, modern indie game aesthetic, ambient occlusion soft lighting, minimal elegant polygons" },
  // === アキバ系の可愛い感じ (4) ===
  { id: 13, name: "akiba-moe", nameJa: "アキバ系萌え",
    prompt: "cute moe anime illustration, Akihabara otaku culture aesthetic, adorable Japanese girl character with large sparkling eyes, pastel pink and white color scheme, decorative ribbons and frills, light novel cover art quality, kawaii moe culture, soft dreamy lighting, Japanese character design" },
  { id: 14, name: "akiba-idol", nameJa: "アキバ系アイドル",
    prompt: "Japanese idol anime illustration, Akihabara idol culture, cute Japanese girl in sparkling idol costume, bright colorful stage lighting, sparkles and star particle effects, Love Live and Idolmaster inspired aesthetic, energetic dynamic pose, concert poster quality art" },
  { id: 15, name: "akiba-cosplay", nameJa: "アキバ系コスプレ",
    prompt: "Akihabara cosplay illustration style, cute Japanese cosplayer in detailed anime costume, soft beautiful lighting, colorful Akihabara electric town background, Japanese pop culture atmosphere, detailed costume accessories, adorable pose, anime meets real world aesthetic" },
  { id: 16, name: "akiba-chibi", nameJa: "アキバ系ちびキャラ",
    prompt: "super deformed chibi anime style, tiny cute proportions Japanese character, big round head with huge sparkling eyes, pastel candy colors, Akihabara merchandise art style, gacha figure and Nendoroid aesthetic, adorable expressions, Japanese kawaii goods design quality" },
  // === ギャル系 (2) ===
  { id: 17, name: "gyaru-pop", nameJa: "ギャルポップ",
    prompt: "Japanese gyaru fashion illustration, young trendy Japanese woman with bold glamorous makeup, dramatic eyelashes, blonde or colored hair, flashy fashion accessories, Shibuya 109 style, bright pop candy colors, magazine cover composition, Y2K Japanese fashion aesthetic" },
  { id: 18, name: "gyaru-street", nameJa: "ギャルストリート",
    prompt: "Japanese street fashion illustration, young gyaru Japanese woman in trendy Harajuku outfit, urban Tokyo street background with neon signs, candid fashion snap style, high contrast vibrant colors, Japanese youth culture aesthetic, street style editorial quality" },
  // === 日本アニメ (1) ===
  { id: 19, name: "japan-anime-classic", nameJa: "日本アニメ（クラシック）",
    prompt: "classic Japanese TV anime cel animation style, hand-painted cel shading, vibrant flat colors, clean precise linework, 1990s-2000s golden age anime aesthetic, Japanese animation studio quality, warm nostalgic anime feeling, traditional anime production art, Japanese character" },
  // === 深夜アニメ (2) ===
  { id: 20, name: "shinya-fantasy", nameJa: "深夜アニメ（ファンタジー）",
    prompt: "Japanese late-night fantasy anime style, magical otherworld isekai setting, elaborate detailed costume design, glowing magical particle effects, isekai anime aesthetic, detailed fantasy architecture, vibrant jewel-tone colors, Re:Zero and Mushoku Tensei quality, Japanese fantasy illustration" },
  { id: 21, name: "shinya-slice", nameJa: "深夜アニメ（日常系）",
    prompt: "Japanese late-night slice-of-life anime, warm cozy everyday scene, beautiful mundane moments captured, detailed Japanese interior setting with tatami and sliding doors, soft golden hour lighting, Violet Evergarden quality, melancholic beauty, atmospheric Japanese daily life" },
  // === ポップカルチャー (2) ===
  { id: 22, name: "harajuku-pop", nameJa: "原宿ポップ",
    prompt: "Harajuku fashion pop art style, colorful Japanese street fashion illustration, decora and fairy kei inspired, rainbow pastel color explosion, cute accessories and layered outfits, Japanese youth culture, Takeshita Street aesthetic, playful maximalist composition, kawaii pop art" },
  { id: 23, name: "shibuya-culture", nameJa: "渋谷カルチャー",
    prompt: "Shibuya crossing urban Japanese illustration, modern Tokyo cityscape at night, Japanese youth culture and trendy fashion, neon signs and digital billboards, contemporary Japanese urban art style, cool sophisticated city aesthetic, Tokyo nightlife atmosphere, J-culture lifestyle illustration" },
  // === 実写版 (7) ===
  { id: 24, name: "photo-cinematic", nameJa: "実写シネマティック",
    prompt: "photorealistic cinematic photography of Japanese person, dramatic movie-quality lighting, shallow depth of field bokeh, anamorphic lens flare, rich color grading like Japanese film, 35mm film grain texture, professional cinematography, real Japanese location" },
  { id: 25, name: "photo-portrait", nameJa: "実写ポートレート",
    prompt: "professional portrait photography of Japanese person, natural soft window light, beautiful skin tones, sharp focus on eyes, creamy bokeh background, warm golden hour tones, magazine editorial quality, authentic Japanese beauty, 85mm lens look" },
  { id: 26, name: "photo-street", nameJa: "実写ストリートスナップ",
    prompt: "candid Japanese street photography style, real Tokyo urban environment, authentic everyday moment captured, natural ambient lighting, slightly desaturated tones, documentary photography aesthetic, Japanese street culture, Daido Moriyama inspired composition" },
  { id: 27, name: "photo-dramatic", nameJa: "実写ドラマチック",
    prompt: "dramatic high-contrast photography of Japanese person, Rembrandt lighting with deep shadows, intense emotional expression, dark moody atmosphere, rich saturated colors against dark background, theatrical studio photography, powerful visual storytelling" },
  { id: 28, name: "photo-soft", nameJa: "実写ソフトフォーカス",
    prompt: "ethereal soft-focus photography of Japanese person, dreamy pastel tones, gentle diffused natural light, slight haze and glow effect, romantic atmosphere, delicate and serene mood, Japanese aesthetic wabi-sabi feeling, fine art photography quality" },
  { id: 29, name: "photo-neon", nameJa: "実写ネオン夜景",
    prompt: "neon-lit night photography of Japanese person in Tokyo, vibrant colorful neon signs reflection, Kabukicho and Shinjuku atmosphere, cyberpunk real-world aesthetic, rain-wet streets reflecting lights, high ISO grain, urban night photography, Japanese nightlife culture" },
  { id: 30, name: "photo-documentary", nameJa: "実写ドキュメンタリー",
    prompt: "authentic documentary photography style, real Japanese daily life scene, natural unposed moment, photojournalism quality, neutral color palette, available light only, genuine human emotion captured, slice of Japanese life, National Geographic quality storytelling" },
];

async function downloadImage(url: string, filepath: string) {
  const response = await axios.get(url, { responseType: "arraybuffer" });
  fs.writeFileSync(filepath, Buffer.from(response.data));
}

const CONCURRENCY = 5; // 同時生成数

async function generateOne(style: typeof STYLES[0]): Promise<string> {
  const filename = `style-${String(style.id).padStart(2, "0")}-${style.name}.png`;
  const filepath = path.join(OUTPUT_DIR, filename);

  if (fs.existsSync(filepath)) {
    console.log(`⏭️  スキップ: #${style.id} ${style.nameJa}`);
    return "skip";
  }

  console.log(`🔄 生成開始: #${style.id} ${style.nameJa}`);

  const finalPrompt = `${ANTI_ROTATION}, ${NO_TEXT}, ${style.prompt}, ${BASE_SCENE}`;

  const result = await fal.subscribe("fal-ai/gemini-3-pro-image-preview", {
    input: {
      prompt: finalPrompt,
      aspect_ratio: "9:16",
      resolution: "2K",
      num_images: 1,
      output_format: "png",
    },
    logs: false,
  });

  const imageUrl = result.data.images[0].url;
  await downloadImage(imageUrl, filepath);
  console.log(`✅ 完了: #${style.id} ${style.nameJa}`);
  return "done";
}

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // 生成が必要なスタイルをフィルタ
  const toGenerate = STYLES.filter((s) => {
    const filename = `style-${String(s.id).padStart(2, "0")}-${s.name}.png`;
    return !fs.existsSync(path.join(OUTPUT_DIR, filename));
  });

  console.log(`🎨 スタイルサンプル生成（全${STYLES.length}種 / 新規${toGenerate.length}件 / 並行${CONCURRENCY}本）`);
  console.log(`📁 出力先: ${OUTPUT_DIR}\n`);

  if (toGenerate.length === 0) {
    console.log("全てのサンプルが既に存在します。");
  } else {
    // バッチ並行処理
    for (let i = 0; i < toGenerate.length; i += CONCURRENCY) {
      const batch = toGenerate.slice(i, i + CONCURRENCY);
      console.log(`\n--- バッチ ${Math.floor(i / CONCURRENCY) + 1}/${Math.ceil(toGenerate.length / CONCURRENCY)} (${batch.length}件) ---`);
      const results = await Promise.allSettled(batch.map((s) => generateOne(s)));
      for (let j = 0; j < results.length; j++) {
        if (results[j].status === "rejected") {
          console.error(`❌ #${batch[j].id} ${batch[j].nameJa} エラー:`, (results[j] as PromiseRejectedResult).reason?.message || results[j]);
        }
      }
    }
  }

  // out/images/ にコピー（style-XX.png形式）
  const outImagesDir = path.join(process.cwd(), "out/images");
  if (!fs.existsSync(outImagesDir)) {
    fs.mkdirSync(outImagesDir, { recursive: true });
  }
  console.log("\n📋 out/images/ にコピー中...");
  for (const style of STYLES) {
    const num = String(style.id).padStart(2, "0");
    const srcFilename = `style-${num}-${style.name}.png`;
    const srcPath = path.join(OUTPUT_DIR, srcFilename);
    const destPath = path.join(outImagesDir, `style-${num}.png`);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      console.log(`  ✅ style-${num}.png`);
    }
  }

  console.log("\n✅ スタイルサンプル生成完了");
  console.log(`📁 ${OUTPUT_DIR}`);
  console.log("\n→ http://localhost:8890/style-catalog.html で確認");
}

main().catch(console.error);
