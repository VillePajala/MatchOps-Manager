#!/usr/bin/env bash
# Runs the Playwright tests (e2e/) inside the official Playwright Docker image, the same environment CI uses,
# so screenshot baselines match exactly. Arguments go to `playwright test` (e.g. --update-snapshots, a file name).
set -euo pipefail
VERSION=$(node -p "require('@playwright/test/package.json').version")
docker run --rm --ipc=host \
  -v "$PWD":/work -v /work/node_modules -v /work/.next-e2e -w /work \
  -e CI="${CI:-}" -e HOST_ID="$(id -u):$(id -g)" \
  "mcr.microsoft.com/playwright:v${VERSION}-noble" \
  bash -c 'npm ci --no-audit --no-fund >/dev/null && npx playwright test "$@"; s=$?; chown -R "$HOST_ID" e2e test-results playwright-report 2>/dev/null; exit $s' -- "$@"
