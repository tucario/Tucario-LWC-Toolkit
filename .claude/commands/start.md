---
description: Start a session — load toolkit context, surface active plans, and remind the user where the 3 decisions framework lives.
user-invocable: true
---

# /start — Begin Session

Load all project context, present a one-screen summary, and stand by. Do not start coding from `/start`.

## Steps

1. **Read core documents in parallel:**
   - `CLAUDE.md` — project configuration + 3-decisions framework
   - `.claude/golden-rules.md` — non-negotiable rules
   - `.claude/frontend-principles.md` — LWC-specific principles
   - `.claude/operator-preferences.md` — how this operator works (if customized)
   - `docs/current-state.md` (if exists) — living state of the project

2. **Read lessons learned in parallel:**
   - `Glob` `docs/architecture/lessons-learned/*.md` and read any matches.

3. **Discover active plans:**
   - `Glob` `docs/implementation-plans/*.md`.
   - For each plan file, read the frontmatter or the first 30 lines and look for `status: approved` or `status: in_progress`.
   - For each active plan, note the next unchecked task (`- [ ]`).

4. **Discover saved decisions:**
   - `Glob` `docs/decisions/*.md`.
   - Note the most recent 3 decisions notes by date so the user sees what was last thought through.

5. **Check toolkit health:**
   - Run `git status` (just to surface current branch and dirty state).
   - Note whether `force-app/main/default/lwc/` is empty (fresh start) or populated.

6. **Present session summary:**

   ```
   Ready.

   Project: <PACKAGE_NAME from CLAUDE.md, or "[unfilled]">
   Branch: <git branch>
   Dirty: <count of modified files>

   3 decisions framework: ON. Soft-prompt activates on edits to lwc/ files.

   Active plans:
   - <plan name> — <status> — next: <next unchecked task>
   - (none if list is empty)

   Recent decisions notes:
   - <name> (YYYY-MM-DD)
   - (none if none)

   Suggested next:
   - <"/decide" if no plans and no LWC yet>
   - <"/implement <plan>" if a plan is active>
   - <"/audit" if recent activity and ready for a sweep>
   ```

## Rules

- Do **not** start coding. `/start` is context-load only.
- If `CLAUDE.md` still has `[PACKAGE_NAME]` or other placeholders, point this out and recommend filling them in.
- If `docs/current-state.md` doesn't exist, note it and offer to create one with a brief stub.
- If `force-app/main/default/lwc/` is empty AND there are no active plans, set the suggested next to `/decide` — fresh start, the right move is to think about the first component before writing it.
- Keep the summary tight. One screen. No essay.
