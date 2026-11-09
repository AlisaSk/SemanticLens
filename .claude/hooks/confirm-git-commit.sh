#!/usr/bin/env bash
# PreToolUse hook: force an explicit confirmation before any `git commit`.
set -euo pipefail

payload="$(cat)"
command="$(printf '%s' "$payload" | jq -r '.tool_input.command // empty')"

if ! printf '%s' "$command" | grep -Eq '(^|[;&|[:space:]])git[^;&|]*[[:space:]]commit([[:space:]]|$)'; then
  exit 0
fi

jq -n '{
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "ask",
    permissionDecisionReason: "Project rule: always confirm with the user before creating a git commit (and never add co-authors)."
  }
}'
