#!/usr/bin/env bash
# Reports the "OpenSpec archive gate" check run for the current head SHA.
# Option 2: the check stays in_progress (permanently pending) while
# unarchived changes exist, and completes as success once they are archived.
# The workflow job itself stays green; the merge block is carried by the
# pending check, not by a CI failure.
set -euo pipefail

CHECK_NAME="OpenSpec archive gate"
REPO="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required}"
HEAD_SHA="${HEAD_SHA:?HEAD_SHA is required}"

count=$(openspec list --json | jq '.changes | length')

if [ "$count" -eq 0 ]; then
  status="completed"
  conclusion="success"
  title="No unarchived OpenSpec changes"
  summary="Merge allowed: openspec list reports no active changes."
else
  status="in_progress"
  conclusion=""
  title="$count unarchived OpenSpec change(s): archive before merging"
  summary="$(openspec list)

Archive the change(s) with \`openspec archive <name>\` to clear this gate.
The check stays pending until then; this is a merge gate, not a CI failure."
fi

payload=$(jq -n \
  --arg name "$CHECK_NAME" \
  --arg status "$status" \
  --arg conclusion "$conclusion" \
  --arg title "$title" \
  --arg summary "$summary" \
  '{name: $name, status: $status, output: {title: $title, summary: $summary}}
   | if $conclusion != "" then . + {conclusion: $conclusion} else . end')

encoded_name=$(jq -rn --arg n "$CHECK_NAME" '$n | @uri')
existing_id=$(gh api "/repos/$REPO/commits/$HEAD_SHA/check-runs?check_name=$encoded_name&per_page=100" \
  | jq -r --arg n "$CHECK_NAME" '.check_runs[] | select(.name == $n) | .id' \
  | head -1 || true)

if [ -n "$existing_id" ]; then
  method="PATCH"
  endpoint="/repos/$REPO/check-runs/$existing_id"
else
  method="POST"
  endpoint="/repos/$REPO/check-runs"
  payload=$(printf '%s' "$payload" | jq --arg sha "$HEAD_SHA" '. + {head_sha: $sha}')
fi

if printf '%s' "$payload" | gh api --method "$method" "$endpoint" --input - >/dev/null; then
  echo "Gate check reported: $status ${conclusion:-pending} ($count unarchived change(s)) via $method"
else
  echo "::warning::Could not report the '$CHECK_NAME' check run (read-only token, e.g. fork PR)."
  if [ "$count" -gt 0 ]; then
    echo "::error::Unarchived OpenSpec changes exist and the gate check could not be reported; failing closed."
    exit 1
  fi
fi
