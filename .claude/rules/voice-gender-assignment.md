---
paths:
  - "scripts/generate-tts*.ts"
  - ".env"
  - ".env.example"
---

# ボイス男女割り当てルール

## 🔴 男女別ボイス設定

| 性別 | ボイス | .envキー | 速度 | 配布 |
|------|--------|---------|------|------|
| **女性** | サンプルボイス（フリーモデル） | `FISH_AUDIO_VOICE_FEMALE` or `.env.example` デフォルト | 1.0倍 | ✅ OK |
| **男性** | ユニコボイス（個人モデル） | `FISH_AUDIO_REFERENCE_ID` | 1.0倍 | 🔴 配布禁止 |

## 🔴🔴🔴 配布時のセキュリティ

**ユニコの個人ボイスID（男性ボイス）は以下のルールで管理:**

1. `skills-demo/.env` にのみ記載（`.gitignore` 済み）
2. `.claude/` 配下のいかなるファイルにも書かない
3. `.claude/.env.example` にはフリーモデルIDのみ記載
4. 配布ZIP作成時に `.env` は含めない

## 使い分けの判断基準

- **ポッドキャスト動画**: 画像の人物の性別に合わせてボイスを切り替え
- **マンガ動画（通常）**: 台本のナレーターキャラの性別に合わせる
- **VTuber動画**: キャラパターン（A〜E）ごとにボイスが固定

## generate-tts.ts での切り替え方

```typescript
// 女性ボイス
const voiceId = process.env.FISH_AUDIO_VOICE_FEMALE || process.env.FISH_AUDIO_REFERENCE_ID;

// 男性ボイス（ユニコボイス）
const voiceId = process.env.FISH_AUDIO_REFERENCE_ID;
```

## 事故履歴

| 日付 | 事象 | 対処 |
|------|------|------|
| 2026-04-08 | ポッドキャスト画像の男女でボイスを分ける要件が発生。配布時にユニコボイスIDが含まれないよう明文化 | 本ルールファイル作成 |
