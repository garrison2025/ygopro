#!/usr/bin/env bash
set -euo pipefail
candidate="$1"
branch="${2:-main}"
git fetch origin "$branch"
if [ "$(git rev-parse "origin/$branch")" != "$candidate" ] || [ "$(git rev-parse HEAD)" != "$candidate" ]; then
  echo "Rollback refused: remote or local HEAD differs from candidate" >&2
  exit 2
fi
git revert --no-edit "$candidate"
git push origin "HEAD:$branch"
