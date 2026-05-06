---
description: Commit session work with documentation updates
user-invocable: true
---

# Commit

`$ARGUMENTS` — optional: commit message hint.

## Steps

1. **Update living docs** (if applicable):
   - `docs/current-state.md` — reflect what changed
   - Active plan — check off completed tasks, update `last_updated`
   - Architecture docs — if structure or patterns changed

2. **Check git status**:
   - Show staged and unstaged changes
   - Show recent commit messages for style reference

3. **Stage files**:
   - Stage all modified source files
   - Stage updated documentation
   - Do NOT stage `.env`, credentials, or IDE-specific files

4. **Draft commit message**:
   - Concise, focused on "why" not "what"
   - Follow existing commit message style in the repo

5. **Show the commit** and wait for confirmation:
   ```
   Files to commit:
   - [list]
   
   Message: [draft message]
   ```

6. Execute commit after approval.

## Rules
- Docs updated in same commit as code.
- Never commit secrets or credentials.
- One commit per logical unit of work (unless operator prefers bundled).
