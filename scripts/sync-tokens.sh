#!/bin/sh
# Copy the dct.ds token build into the site as dct.css.
#
# dct.ds (github.com/afterman/dct.ds) is the source of truth for tokens;
# Figma defines every colour decision. The site has no build step, so it
# keeps a copy of the built CSS rather than installing the package.
#
# Usage: scripts/sync-tokens.sh [path-to-dct.ds]   (default: ../dct.ds)
# Pull dct.ds first if you want its latest main.
set -e

SITE="$(cd "$(dirname "$0")/.." && pwd)"
DS="$(cd "${1:-$SITE/../dct.ds}" && pwd)"

cd "$DS"
[ -d node_modules ] || npm ci --silent
npm run build --silent

VERSION="$(node -p "require('./package.json').version")"
COMMIT="$(git rev-parse --short HEAD)"

{
  echo "/* @dct-ds/tokens v$VERSION ($COMMIT) — copied from dct.ds by scripts/sync-tokens.sh."
  echo "   Do not edit here: change the tokens in Figma / dct.ds and re-run the script. */"
  cat build/css/dct.css
} > "$SITE/dct.css"

echo "dct.css updated to @dct-ds/tokens v$VERSION ($COMMIT)"
