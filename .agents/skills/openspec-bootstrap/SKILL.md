---
name: openspec-bootstrap
description: Install and verify the pinned OpenSpec CLI in an ephemeral cloud agent sandbox. Run once at session start, before any other OpenSpec workflow.
allowed-tools: Bash(npm:*), Bash(openspec:*)
license: MIT
metadata:
  author: efmie
  version: "1.0"
---

Bootstrap the OpenSpec CLI for this session.

Cloud agent sandboxes are ephemeral: the CLI must be installed at session
time, idempotently, with a pinned version matching the generated skills.

## Steps

1. From the repository root, run:

   ```sh
   bash .agents/skills/openspec-bootstrap/install.sh
   ```

   The script is idempotent: it exits immediately when the pinned version is
   already installed, otherwise it installs `@fission-ai/openspec` globally
   with telemetry disabled (falling back to `sudo` or a user-local prefix
   when the global npm directory is not writable).

2. Verify the install:

   ```sh
   openspec --version
   ```

   It must print `2.4.2`. Do not proceed with other OpenSpec workflows on a
   different version.

3. If the install fails (typically no network access), do not retry endlessly.
   Fall back to reading and editing the Markdown artifacts in `openspec/`
   directly, tell the user that CLI validation could not be run, and leave
   validation to CI (`.github/workflows/ci.yml` runs
   `openspec validate --all --strict`).
