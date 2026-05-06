---
description: Diagnose and fix a reported issue
user-invocable: true
---

# Fix

`$ARGUMENTS` — description of the issue or error.

## Steps

1. **Load context** (in parallel):
   - Read `.claude/golden-rules.md`
   - Read `.claude/operator-preferences.md`
   - Read relevant lessons learned

2. **Find root cause**:
   - Trace the code path end-to-end (UI → controller → service → data)
   - Read the relevant files fully — don't guess
   - Check lessons learned for similar past issues
   - Identify the actual cause, not just the symptom

3. **Present findings**:
   - Explain what's happening and why
   - Propose the fix with specific file:line references
   - Wait for confirmation before coding

4. **Implement fix**:
   - Smallest change that resolves the issue
   - Update or add tests to cover the scenario
   - Verify the fix traces correctly through the full path

5. **After fixing**:
   - If the root cause was non-obvious, suggest running `/capture-lesson`
