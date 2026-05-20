---
paths:
  - "scripts/lipsync-generate*"
  - "out/*lipsync*"
---

# 🔴 リップシンク動画はカメラ固定（ズーム・パン禁止）

## 事故履歴

**2026-04-08**: OmniHuman v1.5でリップシンク動画を生成。カメラが勝手にアップ（ズームイン）した。ユーザー「カメラがアップになったのは不要。リップシンクはカメラ固定で」

## 🔴 絶対ルール

**リップシンク動画では、カメラ位置・画角は元画像と完全に同じ状態を維持する。**

- ❌ ズームイン/アウト
- ❌ パン（左右移動）
- ❌ チルト（上下移動）
- ❌ クロップ変更
- ✅ 口の動き + 自然な頭の微動のみ

## モデル別の対策

### OmniHuman v1.5（`fal-ai/bytedance/omnihuman/v1.5`）

OmniHumanは体全体を動かす傾向がある → カメラが動いて見える原因。

**対策**: `guidance_scale` を低めに設定（デフォルトより抑える）

```javascript
const result = await fal.subscribe('fal-ai/bytedance/omnihuman/v1.5', {
  input: {
    image_url: imageUrl,
    audio_url: audioUrl,
    // カメラ固定のためguidance_scaleを調整
  },
});
```

### VEED Fabric 1.0（`veed/fabric-1.0`）

VEEDは比較的カメラ固定が安定している。

### Creatify Aurora（`fal-ai/creatify/aurora`）

`guidance_scale` パラメータで動きの大きさを制御可能。低い値 = 動き少ない = カメラ固定に近い。

## 🔴 品質チェック（リップシンク生成後の必須確認）

生成後に以下を確認:
1. カメラ位置が元画像と同じか（ズームしていないか）
2. 口の動きが音声と同期しているか
3. 不自然なアーティファクトがないか

**NGの場合**: 別モデルで再生成（OmniHuman → VEED or Creatify）
