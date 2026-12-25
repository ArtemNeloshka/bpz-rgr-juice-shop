#!/usr/bin/env bash
# Аналіз складу ПЗ (SCA): відомі вразливості в залежностях.
# Використання: ./run-sca.sh > ../artifacts/sca-before.json
set -euo pipefail
TARGET="${1:-../../juice-shop}"
cd "$TARGET"
echo "# SCA — $(date -u +%FT%TZ)" 1>&2
# Варіант А — npm audit (потрібен package-lock.json):
npm audit --json || true
# Варіант Б — OSV-Scanner (точніший, за наявності):
#   osv-scanner --format json --lockfile package-lock.json .
