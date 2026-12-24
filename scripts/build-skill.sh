#!/usr/bin/env bash
# build-skill.sh — Build access-to-services.skill, the package Claude loads.
#
# Usage: bash scripts/build-skill.sh           rebuild access-to-services.skill
#        bash scripts/build-skill.sh --check   fail if the package is out of date
#
# The package is a gzipped tar with everything under access-to-services/.
# It is built from two places in this repo:
#
#   skill/    The skill's own files: SKILL.md, README.md, references/,
#             templates/, mcp-server-schema.md and test-cases.md. Edit them
#             here, so a change shows up line by line in a pull request.
#   OWNED     Files the rest of the repo also uses (the resource directory,
#             its schema guide and the eval results). They stay at the repo
#             root and are copied into the package at the paths listed below.
#
# After any change to skill/ or to an OWNED file, rebuild and commit the
# package, or Claude keeps loading the old copy. CI runs --check on every pull
# request.
#
# The build is deterministic: sorted names, fixed mtime, root owner, gzip -n.
# --check rebuilds into a temp dir and compares the extracted file contents
# with the committed package.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
PACKAGE="access-to-services.skill"
TOP="access-to-services"
SOURCES="skill"

# repo file -> path inside the package
OWNED=(
  "mo-resources.json:data/mo-resources.json"
  "SCHEMA.md:data/SCHEMA.md"
  "eval-results.md:eval-results.md"
)

mode="build"
[ "${1:-}" = "--check" ] && mode="check"

cd "$REPO"
[ -f "$SOURCES/SKILL.md" ] || { echo "::error::$SOURCES/SKILL.md is missing"; exit 1; }

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/src/$TOP" "$tmp/committed" "$tmp/fresh"

# Base: the skill's own files. No dotfiles, no editor leftovers, no symlinks.
while IFS= read -r -d '' path; do
  rel="${path#"$SOURCES"/}"
  if [ -L "$path" ]; then
    echo "::error::$path is a symlink; the package only takes regular files"
    exit 1
  fi
  mkdir -p "$tmp/src/$TOP/$(dirname "$rel")"
  cp "$path" "$tmp/src/$TOP/$rel"
done < <(find "$SOURCES" -name '.*' -prune -o \( -type f -o -type l \) ! -name '*~' ! -name '*.swp' -print0)

# Overlay: the files the rest of the repo owns. skill/ must not hold its own copy.
for pair in "${OWNED[@]}"; do
  src="${pair%%:*}"
  inside="${pair#*:}"
  dest="$tmp/src/$TOP/$inside"
  [ -f "$src" ] || { echo "::error::missing $src"; exit 1; }
  if [ -e "$SOURCES/$inside" ]; then
    echo "::error::$SOURCES/$inside would be replaced by $src; delete it and edit $src instead"
    exit 1
  fi
  mkdir -p "$(dirname "$dest")"
  cp "$src" "$dest"
done

find "$tmp/src" -type d -exec chmod 755 {} +
find "$tmp/src" -type f -exec chmod 644 {} +
tar --sort=name --owner=0 --group=0 --numeric-owner \
    --mtime='2026-01-01 00:00:00Z' --format=gnu \
    -C "$tmp/src" -cf - "$TOP" | gzip -9n > "$tmp/$PACKAGE"

if [ "$mode" = "build" ]; then
  cp "$tmp/$PACKAGE" "$REPO/$PACKAGE"
  echo "Built $PACKAGE ($(tar -tzf "$PACKAGE" | grep -vc '/$') files)"
  exit 0
fi

[ -f "$PACKAGE" ] || { echo "::error::$PACKAGE is missing; run: bash scripts/build-skill.sh"; exit 1; }
tar -xzf "$PACKAGE" -C "$tmp/committed"
tar -xzf "$tmp/$PACKAGE" -C "$tmp/fresh"
if diff -rq "$tmp/committed" "$tmp/fresh" > "$tmp/diff.txt"; then
  echo "OK: $PACKAGE matches $SOURCES/ and the repo's copies of ${OWNED[*]%%:*}"
  exit 0
fi

sed -E -e "s#^Files $tmp/committed/$TOP/([^ ]+) and .* differ\$#  out of date in package: \1#" \
       -e "s#^Only in $tmp/committed/?#  only in the committed package: #" \
       -e "s#^Only in $tmp/fresh/?#  missing from the committed package: #" "$tmp/diff.txt"
echo "::error::$PACKAGE is out of date. Run: bash scripts/build-skill.sh, then commit $PACKAGE."
exit 1
