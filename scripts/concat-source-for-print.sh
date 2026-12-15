#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
DEFAULT_OUTPUT="$ROOT_DIR/export/source-print.txt"
USE_EXPORT_FILTERS=1

if [[ "${1:-}" == "--no-export" ]]; then
  USE_EXPORT_FILTERS=0
  shift
fi

OUTPUT_PATH="${1:-$DEFAULT_OUTPUT}"
SCAN_ROOT="$ROOT_DIR"

# Add extra directories to exclude by setting EXCLUDE_DIRS="dir1 dir2"
USER_EXCLUDE_DIRS="${EXCLUDE_DIRS:-}"

if [[ "$USE_EXPORT_FILTERS" -eq 1 ]]; then
  "$ROOT_DIR/scripts/export.sh"
  SCAN_ROOT="$ROOT_DIR/export"
fi

mkdir -p "$(dirname "$OUTPUT_PATH")"
: > "$OUTPUT_PATH"

output_abs="$(cd "$(dirname "$OUTPUT_PATH")" && pwd)/$(basename "$OUTPUT_PATH")"

excluded_dirs=(
  ".git"
  ".github"
  ".claude"
  ".codex"
  ".gitlab"
  ".playwright-cli"
  "node_modules"
  "npm_packages"
  ".next"
  ".turbo"
  "dist"
  "build"
  "coverage"
  ".idea"
  ".vscode"
  "skills"
  "docs"
  "export"
)

if [[ -n "$USER_EXCLUDE_DIRS" ]]; then
  # shellcheck disable=SC2206
  extra_dirs=($USER_EXCLUDE_DIRS)
  excluded_dirs+=("${extra_dirs[@]}")
fi

is_ignored_extension() {
  local lower="$1"
  case "$lower" in
    *.png|*.jpg|*.jpeg|*.gif|*.bmp|*.webp|*.ico|*.tif|*.tiff|*.heic|*.heif|*.avif|*.svg|*.pdf|*.zip|*.tar|*.gz|*.tgz|*.bz2|*.xz|*.7z|*.rar|*.jar|*.war|*.mp3|*.wav|*.ogg|*.m4a|*.flac|*.mp4|*.mov|*.avi|*.mkv|*.webm|*.woff|*.woff2|*.ttf|*.otf|*.eot|*.class|*.so|*.dylib|*.dll|*.exe)
      return 0
      ;;
  esac
  return 1
}

is_ignored_filename() {
  local base_name="$1"
  case "$base_name" in
    .env|.env.*|.gitlab-ci.yml|.gitlab-ci.yaml|Dockerfile|AGENTS.md|yarn.lock|pnpm-lock.yaml)
      return 0
      ;;
  esac
  return 1
}

is_ignored_relpath() {
  local rel_path="$1"
  local lower_path
  lower_path="$(printf '%s' "$rel_path" | tr '[:upper:]' '[:lower:]')"

  case "$lower_path" in
    scripts/*.sh|docs/*|skills/*)
      return 0
      ;;
    *claude*.md|*codex*.md|agents*.md|*/agents*.md)
      return 0
      ;;
  esac

  # Keep only README.md among markdown files at repository root.
  if [[ "$rel_path" != */* ]] && [[ "$lower_path" == *.md ]] && [[ "$rel_path" != "README.md" ]]; then
    return 0
  fi

  return 1
}

is_text_mime() {
  local mime="$1"
  case "$mime" in
    text/*|inode/x-empty|application/json|application/ld+json|application/xml|application/yaml|application/x-yaml|application/javascript|application/x-javascript|application/x-typescript|application/typescript|application/x-sh|application/x-shellscript)
      return 0
      ;;
  esac
  return 1
}

find_cmd=(find "$SCAN_ROOT")
for d in "${excluded_dirs[@]}"; do
  find_cmd+=( -path "$SCAN_ROOT/$d" -prune -o )
done
find_cmd+=( -type f -print0 )

file_count=0
skipped_binary=0
skipped_ext=0

while IFS= read -r -d '' file_path; do
  abs_path="$(cd "$(dirname "$file_path")" && pwd)/$(basename "$file_path")"

  if [[ "$abs_path" == "$output_abs" ]]; then
    continue
  fi

  lower_path="$(printf '%s' "$file_path" | tr '[:upper:]' '[:lower:]')"
  if is_ignored_extension "$lower_path"; then
    ((skipped_ext+=1))
    continue
  fi

  base_name="$(basename "$file_path")"
  if is_ignored_filename "$base_name"; then
    ((skipped_ext+=1))
    continue
  fi

  mime_type="$(file -b --mime-type "$file_path" 2>/dev/null || echo '')"
  if ! is_text_mime "$mime_type"; then
    ((skipped_binary+=1))
    continue
  fi

  rel_path="${file_path#"$SCAN_ROOT"/}"
  if is_ignored_relpath "$rel_path"; then
    ((skipped_ext+=1))
    continue
  fi

  {
    printf '===== FILE: %s =====\n' "$rel_path"
    cat "$file_path"
    printf '\n\n'
  } >> "$OUTPUT_PATH"

  ((file_count+=1))
done < <("${find_cmd[@]}" | sort -z)

printf 'Done. Wrote %d files to %s\n' "$file_count" "$OUTPUT_PATH"
printf 'Skipped by extension: %d, skipped by MIME: %d\n' "$skipped_ext" "$skipped_binary"
