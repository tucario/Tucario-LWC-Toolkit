---
description: Create an implementation plan for a feature or task
user-invocable: true
---

# Create Implementation Plan

`$ARGUMENTS` — description of what to plan.

## Critical Constraints
- Produces ONLY a saved plan file — NO implementation code.
- Do NOT ask "shall I proceed with implementation?" — just save the plan.

## Steps

1. **Load context** (in parallel):
   - Read `.claude/golden-rules.md`
   - Read architecture docs in `docs/architecture/`
   - Read lessons learned in `docs/architecture/lessons-learned/`
   - Read `.claude/operator-preferences.md`

2. **Understand the requirement**:
   - If ambiguous, ask all clarifying questions in one message.
   - Wait for answers before proceeding.

3. **Research codebase**:
   - Use subagents in parallel to explore relevant areas.
   - Trace full path: LWC → events → Apex controller → service → DML/SOQL.
   - Identify existing patterns to follow.
   - Check for contracts that must not break.

4. **Create the plan**:
   - Determine appropriate directory: `docs/implementation-plans/`
   - Save plan file directly using the format from `.claude/workflow.md`
   - Set `status: draft`
   - Set `created` and `last_updated` to today's date

5. **Report**:
   - Print the file path only.
   - Do NOT summarize the plan contents — the operator can read the file.
