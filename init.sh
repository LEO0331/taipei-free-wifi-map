#!/usr/bin/env bash
set -euo pipefail

echo "=== Harness Initialization ==="

echo "=== npm ci ==="
npm ci

echo "=== Initialize pinned GIS dependencies ==="
npm run data:setup:geographic

echo "=== Full reproducible verification ==="
npm run verify:full

echo "=== Verification Complete ==="
echo ""
echo "Next steps:"
echo "1. Read feature_list.json to see current feature state"
echo "2. Pick ONE unfinished feature to work on"
echo "3. Implement only that feature"
echo "4. Re-run verification before claiming done"
