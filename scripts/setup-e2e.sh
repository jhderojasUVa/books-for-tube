#!/bin/bash
# Setup script for E2E testing with Playwright
# This installs the necessary browser binaries and system dependencies for Playwright tests

echo "📦 Installing Playwright browsers..."
npx playwright install

echo ""
echo "📦 Installing system dependencies (requires sudo)..."
echo "This installs libraries like libasound2, fonts, and other browser dependencies."
echo ""

# Prompt for sudo if not in CI
if [ -z "$CI" ]; then
  sudo npx playwright install-deps
else
  npx playwright install-deps
fi

echo ""
echo "✅ Playwright setup complete!"
echo ""
echo "You can now run E2E tests with:"
echo "  npm run test:e2e       - Run all E2E tests"
echo "  npm run test:e2e:ui    - Run with Playwright UI"
echo "  npm run test:e2e:debug - Run in debug mode"


