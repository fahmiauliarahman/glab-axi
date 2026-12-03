#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

git add -- src/commands/label.ts test/label.test.ts scripts/commit-changes.sh
git commit -sS -m 'fix: align label mutations with glab CLI'

git add -- src/commands/search.ts test/search.test.ts src/skill.ts skills/glab-axi/SKILL.md
git commit -sS -m 'docs: advertise only supported search types'

git add -- src/commands/ci.ts test/ci.test.ts README.md
git commit -sS -m 'feat: expose glab CI lint with accurate documentation'
