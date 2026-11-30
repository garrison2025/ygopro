#!/usr/bin/env bash
set -euo pipefail
root=$(pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git init --bare -q "$tmp/remote.git"
git init -q -b main "$tmp/work"
cd "$tmp/work"
git config user.name rehearsal
git config user.email rehearsal@example.invalid
git remote add origin "$tmp/remote.git"
echo stable > state
git add state
git commit -qm stable
git push -q -u origin main
echo candidate > state
git commit -qam candidate
git push -q origin main
candidate=$(git rev-parse HEAD)
bash "$root/scripts/revert-maintenance.sh" "$candidate"
test "$(cat state)" = stable
test "$(git rev-parse HEAD)" = "$(git ls-remote origin refs/heads/main | cut -f1)"
# A newer unrelated commit must never be overwritten.
if bash "$root/scripts/revert-maintenance.sh" "$candidate"; then exit 1; fi
echo "Rollback rehearsal passed (real git push/revert, isolated local remote; not Cloudflare)"
