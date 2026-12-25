#!/usr/bin/env bash
# Сканування секретів у репозиторії та історії git за допомогою gitleaks.
# Використання: ./run-secrets.sh > ../artifacts/secrets-before.txt
set -euo pipefail
TARGET="${1:-../../juice-shop}"
echo "# Secrets (gitleaks) — $(date -u +%FT%TZ)"
# Встановлення: https://github.com/gitleaks/gitleaks/releases
gitleaks detect --source "$TARGET" --report-format json \
  --report-path ../artifacts/secrets.json --redact -v || true
