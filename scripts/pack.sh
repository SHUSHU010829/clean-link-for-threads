#!/usr/bin/env bash
# 打包 extension/ 成上架用 zip，檔名帶 manifest 版本號
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(grep -m1 '"version"' extension/manifest.json | sed -E 's/.*"([0-9.]+)".*/\1/')
mkdir -p dist
OUT="dist/clean-link-for-threads-v${VERSION}.zip"
rm -f "$OUT"
(cd extension && zip -qr "../$OUT" .)
echo "Packed $OUT"
