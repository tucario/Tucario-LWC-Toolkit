---
description: Execute tasks from an existing implementation plan
user-invocable: true
---

# Implement

`$ARGUMENTS` — optional: plan name or specific task to work on.

## Critical Constraints
- Do NOT enter plan mode — the plan already exists.
- Follow phase order — don't skip ahead.
- One concern per task.

## Steps

1. **Find the plan**:
   - If `$ARGUMENTS` specifies a plan, find it in `docs/implementation-plans/`
   - Otherwise, find the plan with `status: in_progress` or `status: approved`
   - If multiple active plans, ask which one

2. **Load context** (in parallel):
   - Read the plan file
   - Read `.claude/golden-rules.md`
   - Read relevant architecture docs
   - Read `.claude/test-patterns.md` if Apex work is involved

3. **Identify next tasks**:
   - Find next unchecked tasks (`- [ ]`) in phase order
   - Present which tasks you will work on
   - Wait for confirmation

4. **Implement**:
   - Follow golden rules strictly
   - Trace full call path for each change
   - Write tests for new/changed code
   - Clarify ambiguities before guessing

5. **After each task**:
   - Update the plan file: check off completed tasks (`- [x]`)
   - Update `last_updated` in frontmatter
   - Add current date to `sessions` array if not already there
   - If all tasks complete, set `status: completed`
   - If first task started, transition `approved` → `in_progress`
