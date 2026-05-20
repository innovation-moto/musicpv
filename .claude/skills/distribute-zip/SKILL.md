---
name: distribute-zip
description: .claudeフォルダを配布用ZIPにパッケージングする。個人情報チェック→ZIP作成→結果報告。「ZIP化」「配布ZIP」「パッケージ」「distribute」「ZIP作って」と言われた時に使用。
---

# distribute-zip スキル

`.claude` フォルダを配布用ZIPにパッケージングする。

## トリガーワード

「ZIP化」「配布ZIP」「パッケージ」「distribute」「ZIP作って」

## ファイル名フォーマット

```
YYYY-MM-DD_HHMM_remotion-skills-claude.zip
```

例: `2026-04-08_0030_remotion-skills-claude.zip`

## 出力先

プロジェクトルート直下（`skills-demo/` と同じ階層）

## 🔴🔴🔴 除外ファイル（ZIP に入れてはいけない）

| ファイル | 理由 |
|---------|------|
| `settings.local.json` | 個人のBash許可履歴・環境IDが含まれる |
| `.env` | APIキー実値 |
| `*.backup` | CLAUDE.mdバックアップ |
| `.DS_Store` | macOS自動生成 |
| `__MACOSX/` | macOS ZIP自動生成 |

## 実行手順

### 1. 配布前セキュリティチェック（全項目パスしないとZIP化しない）

```bash
cd /path/to/project

echo "=== 1. 個人パス（settings.local.json除外）==="
grep -r "/Users/" .claude/ --include="*.md" --include="*.html" --include="*.json" --include="*.sh" --include="*.ts" --include="*.example" | grep -v "settings.local.json" | grep -v ".backup" || echo "✅ なし"

echo "=== 2. 個人名 ==="
grep -ri "hika\|kuriemi\|yuzhiyong" .claude/ --include="*.md" --include="*.html" --include="*.json" --include="*.sh" | grep -v "settings.local.json" | grep -v ".backup" | grep -v "grep\|チェック\|確認\|検索" || echo "✅ なし"

echo "=== 3. APIキー実値 ==="
grep -rE "sk-[a-zA-Z0-9]{20,}|sk_[a-zA-Z0-9]{20,}" .claude/ --include="*.md" --include="*.json" --include="*.example" | grep -v "settings.local.json" | grep -v "grep\|チェック" || echo "✅ なし"

echo "=== 4. 非フリーのボイスID ==="
# フリーモデル3つ以外のUUIDがないか確認
grep -roE "[0-9a-f]{32}" .claude/ --include="*.md" --include="*.json" --include="*.example" | grep -v "settings.local.json" | awk -F: '{print $2}' | sort -u | while read id; do
  case "$id" in
    f751fc998d764514afdc236b5e0507cb|b6c45b8e02b84adc8eb7515246acb1a8|eb040982b92e4034b90c9e8298012d94) ;;
    *) echo "⚠️ 不明ID: $id" ;;
  esac
done || echo "✅ フリーモデルIDのみ"

echo "=== 5. settings.json defaultMode ==="
python3 -c "
import json
d = json.load(open('.claude/settings.json'))
m = d.get('permissions',{}).get('defaultMode','')
valid = ['acceptEdits','bypassPermissions','default','dontAsk','plan','auto']
ok = m in valid
print(f'defaultMode: {m} → {\"✅\" if ok else \"❌\"}')
if not ok: exit(1)
"

echo "=== 6. scaffold コンポーネント ==="
ls .claude/scaffold/src/components/*.tsx | wc -l
# → 8が正常（SimpleFadeIn, CenterSubtitle, ShortsSubtitle, MovieSubtitle, NewsHeader, NewsHeadline, NewsInfoCard, DisclaimerBar）

echo "=== 7. リソース ==="
echo -n "BGM: "; test -f .claude/resources/bgm/default-bgm.mp3 && echo "✅" || echo "❌"
echo -n "スタイルカタログHTML: "; test -f .claude/resources/style-catalog.html && echo "✅" || echo "❌"
echo -n "スタイル画像: "; ls .claude/resources/style-samples/style-*.jpg | wc -l
echo -n "テンプレート: "; ls .claude/templates/*.html | wc -l
echo -n ".env.example: "; test -f .claude/.env.example && echo "✅" || echo "❌"
echo -n "setup.sh: "; test -f .claude/setup.sh && echo "✅" || echo "❌"

echo "=== 8. settings.local.jsonが除外対象であることを確認 ==="
test -f .claude/settings.local.json && echo "⚠️ settings.local.json が存在 → ZIP除外必須" || echo "✅ なし"
```

### 2. ZIP作成

```bash
TIMESTAMP=$(date +"%Y-%m-%d_%H%M")
ZIPNAME="${TIMESTAMP}_remotion-skills-claude.zip"

cd /path/to/project
zip -r "$ZIPNAME" .claude/ \
  -x ".claude/settings.local.json" \
  -x ".claude/.env" \
  -x ".claude/*.backup" \
  -x "*.DS_Store" \
  -x "__MACOSX/*"

ls -lh "$ZIPNAME"
```

### 3. 古いZIPの処理

新しいZIPを作成したら、古いZIPファイル（日付なしの `remotion-skills-claude.zip` 等）は削除してよい。
ただし、過去の日付付きZIPは履歴として残す（ユーザーが明示的に削除を指示しない限り）。

### 4. 結果報告

```
✅ 配布ZIP作成完了

ファイル: [ファイル名]
サイズ: [サイズ]
チェック: 全8項目パス

含まれるもの:
- CLAUDE.md（自動セットアップ指示付き）
- scaffold/（skills-demo/ 骨格 — コンポーネント8種含む）
- setup.sh（ワンコマンドセットアップ）
- resources/（BGM・スタイルカタログ・サンプル画像30枚）
- templates/（HTML4種）
- skills/（12スキル）
- agents/（5エージェント）
- rules/（ルールファイル群）
- settings.json
- .env.example

除外したもの:
- settings.local.json（個人Bash履歴）
- .env（APIキー実値）
- *.backup
```

## 🔴 注意書き一覧

| 項目 | ルール |
|------|--------|
| **個人ボイスID** | `.claude/` に書かない。`skills-demo/.env` のみ |
| **settings.local.json** | ZIP除外必須（個人パス・環境ID含有） |
| **フリーモデルID** | 3つのみ配布OK（f751fc..., b6c45b..., eb0409...） |
| **ユニコの個人ボイス** | 絶対に `.claude/` に書かない。配布禁止 |
