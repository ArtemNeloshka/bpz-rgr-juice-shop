#!/usr/bin/env bash
# Статичний аналіз (SAST) коду цілі за допомогою Semgrep.
# Використання: ./run-sast.sh > ../artifacts/sast-before.txt
set -euo pipefail
TARGET="${1:-../../juice-shop}"
echo "# SAST (Semgrep) — $(date -u +%FT%TZ)"
echo "# Ціль: $TARGET"
# Встановлення: pipx install semgrep  (або python3 -m pip install semgrep)
semgrep scan \
  --config "p/javascript" \
  --config "p/nodejs" \
  --config "p/owasp-top-ten" \
  --config "./semgrep-config.yml" \
  --metrics=off \
  --sarif --output ../artifacts/sast.sarif \
  "$TARGET" || true
# Людиночитний підсумок у stdout:
semgrep scan --config "p/owasp-top-ten" --config "./semgrep-config.yml" \
  --metrics=off "$TARGET" 2>/dev/null || true
