#!/bin/sh
# Cloudflare Pages runs this on every push. It copies only the website into dist/,
# so notes and original photos are not published.
set -e
cd "$(dirname "$0")/.."
rm -rf dist
mkdir dist
cp -r index.html sw.js css js assets dist/
