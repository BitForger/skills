#!/usr/bin/env bash
set -eu
SRC="$(cd "$(dirname "$0")/files" && pwd)"
DEST="${1:-.}"
mkdir -p "$DEST"
cd "$DEST"
cp -R "$SRC/base/." .
git init -q -b main
git -c user.name=dev -c user.email=dev@example.com add -A
git -c user.name=dev -c user.email=dev@example.com commit -q -m "Ledger API 3.2.0"
git checkout -q -b feat/partner-signin
cp -R "$SRC/feature/." .
git -c user.name=dev -c user.email=dev@example.com add -A
git -c user.name=dev -c user.email=dev@example.com commit -q -m "Partner ID sign-in for bookkeepers, CSV links that open in a new tab, health check"
