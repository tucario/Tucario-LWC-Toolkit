# Workflow Reference

Lifecycle of a unit of work in this toolkit, from idea to commit. Read once; refer back when a session feels stuck.

---

## The arc

```
   /start
     │
     ▼
   /decide  ◄────────  ┐
     │                 │
     ▼                 │ (any decision skipped, scope grew, runtime questions)
   /plan               │
     │                 │
     ▼                 │
   /implement   ──────►  lwc-architect agent
     │
     ▼
   /quality-warden  ◄─── on every save / staged change
     │
     ▼
   /audit  ◄──────  middle pass when "feeling done"
     │
     ▼
   /commit
     │
     ▼
   /locker-check + /appexchange-audit  ◄── before release
     │
     ▼
   package version create / submit
```

---

## Stage 1 — Frame the work (`/start`, `/decide`)

- `/start` loads context. Run it once per session.
- `/decide` walks the 3 decisions for whatever's about to be built. Soft-prompt; skipping is allowed but logged.
- Output: a Decisions Note in `docs/decisions/`.

## Stage 2 — Plan (`/plan`)

- Translate the Decisions Note into a checklist of concrete tasks.
- Plan format: front-matter with `status: approved | in_progress | done`, body is a checklist with file:line targets and a Definition of Done line per task.
- Output: a plan file in `docs/implementation-plans/<workstream>/<name>.md`.

## Stage 3 — Build (`/implement`)

- Execute the plan, task by task.
- Skills auto-trigger: `lwc-3-decisions` re-prompts if the contract shifts mid-implementation, `appexchange-review-patterns` flags security gaps as code is written, `locker-lwr-compat` flags runtime risks.
- Mark plan tasks done (`- [x]`) as you go.
- For non-trivial design decisions during the build, escalate to the `lwc-architect` agent.

## Stage 4 — Verify (`/quality-warden`, then `/audit`)

- `/quality-warden` is the daily file-level check. Run on staged changes. Fast.
- `/audit` is the project-level heartbeat. Run when "the work feels done" — combines AE readiness, code quality, 3-decisions adherence, Locker compat. Single verdict.

## Stage 5 — Commit (`/commit`)

- Stage relevant files only. No `git add -A`.
- Commit with a message that says **why**, not what. The diff says what.
- Update living docs (`docs/current-state.md`) if the change altered observable behavior.

## Stage 6 — Pre-release (`/locker-check`, `/appexchange-audit`)

- `/locker-check` before any package version that ships to subscribers. Saves a report to the desktop for release notes.
- `/appexchange-audit` before any Security Review submission. Exhaustive Checkmarx prediction.
- If either lands BLOCKED, do not proceed. Fix and re-run.

---

## When to deviate

- **Trivial change** (typo, comment, single-line CSS, formatting): skip stages 1–3, go straight to Stage 4 lightly.
- **Spike / exploration** (no commitment to ship): use `/investigate` (when added) instead of `/plan`. Output is research notes, not a plan.
- **Hot fix**: skip `/decide`, go to `/fix` directly. Capture the lesson afterward in `docs/architecture/lessons-learned/`.

---

## Anti-arcs (don't do these)

- `/implement` without a Decisions Note → ungrounded code. Run `/decide` first, even if you skip all three questions explicitly.
- `/commit` without `/quality-warden` → security findings ship by accident.
- `/appexchange-audit` once a year, right before submission → always too late. Use `/audit` as the heartbeat in between.
- Decisions Notes that all skip everything → the framework loses its point. Soft-prompt allows skip; the goal is making the choice visible, not reflexively skipping.
