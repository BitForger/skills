#!/usr/bin/env bash
set -eu
SRC="$(cd "$(dirname "$0")/files" && pwd)"
DEST="${1:-.}"
mkdir -p "$DEST"
cd "$DEST"
cp -R "$SRC/base/." .
git init -q -b main
git -c user.name=dev -c user.email=dev@example.com add -A
git -c user.name=dev -c user.email=dev@example.com commit -q -m "Notes API 1.4.0"
git checkout -q -b feat/admin-export-mobile
cp -R "$SRC/feature/." .
git -c user.name=dev -c user.email=dev@example.com add -A
git -c user.name=dev -c user.email=dev@example.com commit -q -m "Add admin export, mobile app tokens and shared note editing"
