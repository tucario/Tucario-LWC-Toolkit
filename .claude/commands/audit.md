---
description: Project-level readiness sweep — combines AppExchange security check, code-quality scan, 3-decisions adherence, and Locker/LWR compatibility into one scored verdict.
user-invocable: true
---

# /audit — Project Readiness Audit

`$ARGUMENTS` — optional `--quick` for a fast pass (skips appexchange-audit-deep, runs lighter checks), or `--deep` for the full Checkmarx-prediction pass (delegates to `/appexchange-audit`). Default is the standard middle pass.

This is the heartbeat command. Run it when the question is *"is this project in a shippable state?"* — not at the file level (use `/quality-warden` for that) and not at the exhaustive pre-submission level (use `/appexchange-audit` for that). It's the project-wide health check that combines four lenses into one scored output.

## What it covers

| Pillar | What's checked | Delegate to |
|---|---|---|
| AppExchange readiness | Critical/High Checkmarx categories, sharing model, FLS/CRUD on DML, sensitive data in logs | `appexchange-review-patterns` skill (light pass); `/appexchange-audit` if `--deep` |
| Code quality | Lint pass, prettier check, Jest coverage on LWC, Apex test class existence, debug statements with logging level | npm scripts + grep heuristics |
| 3-decisions adherence | Per-component scorecard for Communication / State / Responsibility | `decisions-review.md` logic (delegate inline) |
| Locker/LWR compat | BLOCKER and HIGH patterns from the runtime skill | `locker-lwr-compat` skill, `/locker-check` logic inline |

The four are scored independently and then rolled up into one project verdict.

## How to run

1. **Decide pass depth.**
   - `--quick` → skip Checkmarx-prediction table, skip Jest run; everything else as below.
   - default → middle pass: lint + prettier check + LWC coverage if available + everything else.
   - `--deep` → run all of the middle pass, plus delegate to `/appexchange-audit` for the Checkmarx prediction.

2. **Run all four pillars in parallel where possible.** Each pillar produces its own subreport. Don't stop on first failure — collect all findings, then summarize.

3. **Pillar 1 — AppExchange readiness (light).**
   - Read `.claude/skills/appexchange-review-patterns/SKILL.md` and apply the most impactful checks: FLS on DML, FLS on SOQL, sharing declared, no hardcoded credentials, no `System.debug` of secrets, API version current, no XSS surface.
   - Skip the deep Checkmarx-prediction table unless `--deep`.
   - If the codebase has zero Apex (LWC-only or empty repo), record "no Apex code" and skip this pillar (note in report).

4. **Pillar 2 — Code quality.**
   - Run `npm run lint` (capture pass/fail and warning count).
   - Run `npm run prettier:verify` (capture pass/fail).
   - Run `npm run test:unit -- --passWithNoTests --coverage` if Jest is available; capture overall coverage % and count of untested components.
   - For Apex: glob `force-app/main/default/classes/*.cls`, count classes without a corresponding `*Test.cls`. Coverage % requires running on org; note this caveat.
   - For LWC: count components without a `__tests__/` folder.

5. **Pillar 3 — 3-decisions adherence.**
   - Apply the inference logic from `.claude/commands/decisions-review.md` (Communication / State / Responsibility per component).
   - Produce a counts summary: per decision, how many CLEAR / MIXED / UNCLEAR / VIOLATED.
   - List the top 5 components most worth reviewing (any with VIOLATED, then most-MIXED).

6. **Pillar 4 — Locker/LWR compatibility.**
   - Apply the patterns from `.claude/skills/locker-lwr-compat/SKILL.md`.
   - Same severity breakdown as `/locker-check`: BLOCKER, HIGH, INFORMATIONAL.

7. **Roll up to one verdict.**
   - **READY** — all four pillars green, zero BLOCKER findings.
   - **NEAR-READY** — zero BLOCKER, but ≥1 pillar amber (lint warnings, MIXED decisions, HIGH Locker patterns, missing tests).
   - **NEEDS WORK** — ≥1 BLOCKER finding, or ≥1 pillar red.
   - If `--deep` was specified: include the Checkmarx-prediction table verdict from `/appexchange-audit` in the rollup.

## Report format

```
# Project Readiness Audit

**Project:** <name from CLAUDE.md / sfdx-project.json>
**Date:** <today>
**Pass depth:** quick / standard / deep
**Branch:** <git branch>

## Verdict

READY / NEAR-READY / NEEDS WORK

<One-paragraph elevator summary: which pillars passed, which need attention, what's the single most important next action>

## Pillar scorecard

| Pillar | Status | Findings |
|--------|--------|----------|
| AppExchange readiness | GREEN / AMBER / RED | <count> |
| Code quality | GREEN / AMBER / RED | <count> |
| 3-decisions adherence | GREEN / AMBER / RED | <count VIOLATED> / <count MIXED> |
| Locker/LWR compatibility | GREEN / AMBER / RED | <count BLOCKER> / <count HIGH> |

## Pillar 1 — AppExchange readiness

<Light findings, severity-grouped. If --deep, include the full Checkmarx-prediction table from /appexchange-audit.>

## Pillar 2 — Code quality

- Lint: PASS / FAIL (X warnings, Y errors)
- Prettier: PASS / FAIL
- LWC test coverage: X% (Y components without tests)
- Apex test classes: X classes without *Test.cls
- Notes: <e.g. "Coverage % is from local Jest run; org-side Apex coverage requires sf apex run test">

## Pillar 3 — 3-decisions adherence

| Decision | CLEAR | MIXED | UNCLEAR | VIOLATED |
|----------|-------|-------|---------|----------|
| Communication | X | X | X | X |
| State | X | X | X | X |
| Responsibility | X | X | X | X |

### Top 5 components to review
1. <componentName> — <which decision is weakest, one-line reason>
2. ...

## Pillar 4 — Locker/LWR compatibility

| Severity | Count |
|----------|-------|
| BLOCKER | X |
| HIGH | X |
| INFORMATIONAL | X |

<Top 5 findings with file:line and one-line fix>

## Action items (ordered)

### Must-fix (blocks shipping)
1. ...

### Strongly recommended
1. ...

### Nice to have
1. ...

## Suggested next commands

- If READY: <"/appexchange-audit if not run yet (deep Checkmarx prediction)" or "package version create">
- If NEAR-READY: <which pillar to attack first>
- If NEEDS WORK: <single most important next step>
```

## Save the report

Save to `~/Desktop/project-audit-YYYY-MM-DD.md`. Tell the user where.

## Rules

- Run all four pillars regardless of failures. The whole point is the picture, not the first stumble.
- Do not auto-fix. The audit is read-only. Suggested fixes go in the action-items section.
- When the repo is genuinely empty (no Apex, no LWC, just the toolkit boilerplate), say so plainly. Verdict is then "READY (toolkit only) — start coding". Don't fabricate findings on an empty `force-app/`.
- Each pillar's status (GREEN / AMBER / RED) is what shows up in the rollup. Define them per pillar:
  - **AppExchange readiness:** GREEN = zero BLOCKER, zero HIGH. AMBER = zero BLOCKER, ≥1 HIGH. RED = ≥1 BLOCKER.
  - **Code quality:** GREEN = lint clean, prettier clean, ≥80% LWC coverage, every Apex class has a test class. AMBER = lint warnings or coverage 60–80%. RED = lint errors, prettier failures, or coverage <60%.
  - **3-decisions:** GREEN = zero VIOLATED, ≥80% CLEAR. AMBER = zero VIOLATED but ≥1 MIXED or UNCLEAR pattern repeated. RED = ≥1 VIOLATED.
  - **Locker/LWR:** GREEN = zero BLOCKER, zero HIGH. AMBER = zero BLOCKER, ≥1 HIGH. RED = ≥1 BLOCKER.
- The verdict at the top is the only thing some readers will see. Make it accurate and actionable.

## Boundary with other commands

- `/quality-warden` — file-level review, daily-use granularity. Use that during dev.
- `/appexchange-audit` — exhaustive pre-submission audit with full Checkmarx-prediction table. Use that before submitting.
- `/locker-check` — focused Locker-only audit with its own report. Use that before release.
- `/decisions-review` — focused 3-decisions audit with its own scorecard. Use that during architecture review.

`/audit` is the umbrella that brings them all together with one rollup. It does light versions of each, not the deep version of any. If a pillar lands AMBER or RED, the report points at the focused command for the next step.
