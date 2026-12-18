#!/usr/bin/env bash
# Serve this repo at /coloring-book-play/ so relative URLs match GitHub Pages.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="${TMPDIR:-/tmp}/cb-www-$$"
mkdir -p "$tmp"
ln -s "$root" "$tmp/coloring-book-play"
cleanup() { rm -rf "$tmp"; }
trap cleanup EXIT
exec python3 -m http.server "${PORT:-8765}" --directory "$tmp" --bind 127.0.0.1
