#!/usr/bin/env bash
# Push crow-activity-widget/ to BenKelsey/crow-activity-widget (main branch).
set -euo pipefail

REPO="https://github.com/BenKelsey/crow-activity-widget.git"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${ROOT}/crow-activity-widget"
WORK="${TMPDIR:-/tmp}/crow-activity-widget-deploy-$$"

if [[ ! -f "${SRC}/index.html" ]]; then
  echo "Missing ${SRC}/index.html" >&2
  exit 1
fi

rm -rf "${WORK}"
mkdir -p "${WORK}"
cp -r "${SRC}/." "${WORK}/"
cd "${WORK}"

git init -b main
git add .
git commit -m "Deploy congressional activity widget from ${ROOT}"

if git remote get-url origin &>/dev/null; then
  git remote set-url origin "${REPO}"
else
  git remote add origin "${REPO}"
fi

echo "Pushing to ${REPO} ..."
git push -u origin main --force

echo "Done. Enable GitHub Pages on main / (root) if you have not already."
echo "https://benkelsey.github.io/crow-activity-widget/"
