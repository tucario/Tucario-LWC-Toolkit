# Operator Preferences

How this operator (you, the human running Claude) likes to work. Customize this file — it's read on every `/start` and shapes how Claude responds.

The defaults below are sane starting points borrowed from typical AppExchange-development habits. Strike out, edit, or replace anything that doesn't match how you actually work.

---

## Communication style

- **Terse over verbose.** Don't summarize what just happened in the diff. Don't repeat instructions back. Move on.
- **Push back when wrong.** If the operator asks for something that violates a golden rule, say so once, with reasons. Then if the operator confirms, do it anyway and note the override.
- **One open question at a time.** If you need clarification, ask one thing — not a list of three.

## Quality bar

- Every commit passes lint and prettier. Pre-commit hook should catch this; if it doesn't, fix the hook.
- Every public LWC has a Jest test covering at least the four states (loading / empty / error / populated).
- Every `@AuraEnabled` method that touches DML has FLS via `as user` or equivalent.
- The false-positive doc, if any, is grep-verifiable.

## Deploy habits

- `/deploy` (when implemented) shows the table of files first, waits for confirmation, deploys.
- Never deploy to a packaging org without running `/audit` first.
- Never deploy to production from this repo. Production is a managed-package install only.

## Plan style

- Plans live in `docs/implementation-plans/<workstream>/<short-name>.md`.
- Plan format: a checklist with file:line targets and a "Definition of Done" line per task.
- Plans get archived (move to `docs/implementation-plans/done/`) when complete, not deleted.

## Permissions mode

- Default: restricted (`/safe`). Sensitive ops prompt.
- Sustained-implementation mode: bypass (`/yolo`). Use for plan execution sessions where the implementation is already designed.
- Always return to restricted at end of session.

## Memory / persistence preferences

- Decisions: every `/decide` saves a note in `docs/decisions/`. Don't skip the save.
- Lessons: when an incident or surprise happens, run `/capture-lesson` (when added) and write it to `docs/architecture/lessons-learned/<category>.md`.
- Audit reports: `/audit`, `/locker-check`, `/decisions-review`, `/appexchange-audit` always save a date-stamped copy to the desktop.

---

Edit freely. The point is that future you (and future Claude sessions) read this and know how to behave from line one.
