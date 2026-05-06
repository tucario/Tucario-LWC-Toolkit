---
description: Audit the existing LWC codebase against the 3 decisions framework — Communication, State, Responsibility. Reads code; does not modify it. Produces a per-component scorecard plus a project-level pattern-of-patterns summary.
user-invocable: true
---

# /decisions-review — 3-Decisions Adherence Audit

`$ARGUMENTS` — optional path scope (default: `force-app/main/default/lwc/**` + `examples/**/lwc/**`).

This command does for *existing* code what `/decide` does for new code. It walks every LWC component in scope, infers what was decided (or not) for Communication, State, Responsibility, and produces a scorecard. The report is design-level, not security-level — for security, use `/quality-warden` or `/appexchange-audit`.

## How to run

1. **List components in scope.**
   - Run `Glob` for `**/lwc/*/` directories.
   - For each, identify the entry `.js` file (matching folder name, e.g. `accountSummary/accountSummary.js`).

2. **For each component, read all four files** (in parallel where possible):
   - `<name>.js`
   - `<name>.html`
   - `<name>.js-meta.xml`
   - `__tests__/<name>.test.js` (if present)

3. **For each component, infer the 3 decisions from the code.**

   ### Communication — what to look for

   - `@api` properties → component receives input from parent. `@api` accessor methods → exposes API to parent (flag).
   - `this.dispatchEvent(new CustomEvent(...))` → emits up. Note `bubbles`/`composed` flags.
   - `import { publish, subscribe, MessageContext } from 'lightning/messageService'` → uses LMS. Note channel.
   - `window.addEventListener` / `document.addEventListener` / global pubsub modules → flag as anti-pattern.
   - No emissions, no LMS, no `@api` → either a leaf rendering component (fine) or an isolated island with no integration (flag).

   ### State — what to look for

   - `@wire(getRecord, ...)` / other `@wire` adapters → wire-cache as source of truth. Note adapter and parameters.
   - Imperative Apex import + call → component fetches imperatively. Note where (constructor / connectedCallback / event handler).
   - `@track` on object properties holding fetched data → component is its own source of truth. Flag if other components also fetch the same shape (Decision 2 violation across components).
   - `@api` data prop receiving from parent → parent owns. Trace upward.
   - No `@wire`, no imperative, no `@api` data → component is stateless. Fine.

   ### Responsibility — what to look for

   - Number of distinct concerns. Heuristic: count distinct event handler names + wire calls + imperative Apex calls. >5 = monolith candidate.
   - Direct DOM manipulation (`querySelector` outside test, `lwc:dom="manual"`) → component is doing layout work. Flag for boundary review.
   - Component imports >10 modules → likely too broad.
   - Component is <30 lines and has 3+ `@api` props → likely too narrow / needs to absorb a sibling.
   - Boundary statement in a leading comment block → bonus; means the team already wrote it. Quote it.

4. **Score each component on each decision:**
   - **CLEAR** — decision is visible in the code. Single source, one shape.
   - **MIXED** — multiple patterns present that don't fully contradict. E.g. `@wire` AND imperative for the same data. Worth a review.
   - **UNCLEAR** — can't tell from the code; the decision was made implicitly or not at all.
   - **VIOLATED** — decision is made in a way that contradicts the framework: pubsub event bus, duplicate fetches across components, monolith doing 8 unrelated jobs, etc.

5. **Build per-component cards and the project summary.**

## Report format

```
# 3-Decisions Adherence Report

**Scope:** <paths>
**Components reviewed:** <count>
**Date:** <today>

## Project verdict

ALIGNED / DRIFTING / MISALIGNED

(ALIGNED = ≥80% CLEAR per decision, zero VIOLATED.
 DRIFTING = ≥1 MIXED or UNCLEAR pattern repeated across components.
 MISALIGNED = ≥1 VIOLATED, or framework-wide anti-pattern.)

## Scorecard

| Component | Communication | State | Responsibility |
|-----------|---------------|-------|----------------|
| accountSummary | CLEAR (parent–child) | CLEAR (@wire getRecord) | CLEAR ("renders summary, emits edit") |
| dataDashboard | MIXED (LMS + dispatchEvent overlap) | UNCLEAR (3 fetch patterns) | VIOLATED (5 unrelated concerns) |

## Per-component findings

### `<componentName>` — <verdict>
- **Communication**: <CLEAR/MIXED/UNCLEAR/VIOLATED> — <one-line reasoning, with file:line if applicable>
- **State**: <verdict> — <reasoning>
- **Responsibility**: <verdict> — <reasoning>
- **Recommendation**: <one sentence — usually "fine", or "consider running lwc-architect for redesign", or "split this", or "merge with X">

(Repeat for every component.)

## Project-level patterns

Look for patterns that show up across multiple components:

### Recurring anti-patterns
- "<count> components dispatching events with no parent listener" — likely candidates for LMS or for elimination.
- "<count> components fetching `Account.Name` independently" — Decision 2 violation. Consolidate to one source.
- "<count> components with `lwc:dom='manual'`" — Decision 3 risk. Consider lwc-architect review.

### Strengths
- "<count> components have explicit boundary comments" — keep doing this.
- "<count> components use only `@api` + dispatchEvent (no global state)" — clean parent–child layer.

## Suggested next steps

1. <Top recommendation, e.g. "Run /decide on dataDashboard before next change">
2. <Second recommendation>
3. <Third>

## Notes
- This is a design audit. For security audit run `/quality-warden` or `/appexchange-audit`.
- For runtime compatibility run `/locker-check`.
- Findings here are heuristic; treat them as conversation starters with the team, not as failing grades.
```

## Save the report

Save to `~/Desktop/decisions-review-YYYY-MM-DD.md`. Inform the user.

## Rules

- Read-only. Never modify component code from this command.
- Don't score components that are obviously test fixtures, mocks, or example antipatterns. The `examples/` folder ships intentional antipatterns — flag them as "intentional fixture", don't score them.
- For each VIOLATED finding, suggest a concrete next step (rerun `/decide`, run `lwc-architect` agent, or do a code change). Vague feedback is useless.
- The verdict is the headline. Make sure it's prominent.
- Keep the report under ~3000 words even for big repos. Truncate per-component cards beyond 30 components and replace with "+ 47 more components, scorecard table above" at the bottom.
