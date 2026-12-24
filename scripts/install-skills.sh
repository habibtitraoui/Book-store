#!/usr/bin/env bash
#
# Install the project's agent skills from their upstream GitHub repos.
#
# Skills are written to both standard harness locations:
#   .claude/skills   - Claude Code
#   .agents/skills   - Codex and other Agent-Skills-compatible harnesses
#
# Safe to re-run: both target directories are rebuilt from scratch each time.
#
# Usage: bash scripts/install-skills.sh
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

MATT_REPO="https://github.com/mattpocock/skills.git"
UIUX_REPO="https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git"
MOTIONSITES_REPO="https://github.com/Motionsites-AI/claude-skill.git"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

log() { printf '\033[1;34m[skills]\033[0m %s\n' "$*"; }

clone() {
  local url="$1" dest="$2"
  log "cloning $url"
  git clone --depth 1 --quiet "$url" "$dest"
}

install_dir() {
  # install_dir <source-dir> <target-root> [target-name]
  # NOTE: keep these declarations separate. Bash expands every word of a single
  # `local a=... b=...` statement before assigning any of them, so deriving one
  # name from another in the same statement reads the previous call's value.
  local src="$1"
  local root="$2"
  local name="${3:-}"
  if [ -z "$name" ]; then
    name="$(basename "$src")"
  fi
  mkdir -p "$root"
  rm -rf "$root/$name"
  cp -a "$src" "$root/$name"
  log "installed $name -> $root"
}

main() {
  clone "$MATT_REPO" "$WORK/matt-skills"
  clone "$UIUX_REPO" "$WORK/uiux"
  clone "$MOTIONSITES_REPO" "$WORK/claude-skill"

  rm -rf .claude/skills .agents/skills
  mkdir -p .claude/skills .agents/skills

  # 1) Matt Pocock: promoted skills only (engineering + productivity).
  #    This matches .claude-plugin/plugin.json in the upstream repo.
  for bucket in engineering productivity; do
    for skill_dir in "$WORK"/matt-skills/skills/$bucket/*/; do
      install_dir "$skill_dir" .claude/skills
      install_dir "$skill_dir" .agents/skills
    done
  done

  # 2) UI/UX Pro Max: orchestrator plus its six sibling sub-skills.
  for skill_dir in "$WORK"/uiux/.claude/skills/*/; do
    install_dir "$skill_dir" .claude/skills
    install_dir "$skill_dir" .agents/skills
  done

  # 3) MotionSites Web Builder.
  local ms="$WORK/claude-skill/plugins/motionsites-web-builder/skills/motionsites-web-builder"
  install_dir "$ms" .claude/skills
  install_dir "$ms" .agents/skills

  # The installer rebuilds .claude/skills from scratch, so regenerate the
  # human-facing index from its template.
  cp scripts/skills-README.md .claude/skills/README.md

  local count
  count="$(find .claude/skills -mindepth 1 -maxdepth 1 -type d | wc -l | tr -d ' ')"
  log "done: $count skills in .claude/skills and .agents/skills"
  log "see .claude/skills/README.md for sources and usage"
}

main "$@"
