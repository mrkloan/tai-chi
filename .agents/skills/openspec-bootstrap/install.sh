#!/usr/bin/env bash
# Idempotent OpenSpec CLI bootstrap for ephemeral agent sandboxes.
set -euo pipefail

VERSION="2.4.2"
export OPENSPEC_TELEMETRY=0

if command -v openspec >/dev/null 2>&1 && [ "$(openspec --version)" = "$VERSION" ]; then
  echo "openspec ${VERSION} already installed, nothing to do"
  exit 0
fi

PKG="@fission-ai/openspec@${VERSION}"

if ! npm install -g "$PKG"; then
  echo "global npm install failed, trying fallbacks"
  if sudo -n true 2>/dev/null; then
    sudo -n npm install -g "$PKG"
  else
    npm install -g --prefix "$HOME/.local" "$PKG"
    export PATH="$HOME/.local/bin:$PATH"
    echo "installed to \$HOME/.local/bin — prepend it to PATH in each shell"
  fi
fi

openspec --version
