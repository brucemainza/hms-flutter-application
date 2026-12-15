#!/usr/bin/env bash
# Runs every check a change must pass before it is committed:
# formatting, static analysis and the test suite.
#
# Usage: tool/check.sh   (from anywhere; it changes to the app folder)
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Formatting"
dart format --output=none --set-exit-if-changed lib test integration_test test_driver tool

echo "==> Static analysis"
flutter analyze --no-pub --fatal-infos

echo "==> Tests"
flutter test --no-pub

echo "All checks passed."
