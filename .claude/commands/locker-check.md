---
description: Audit the LWC source tree for patterns that work in LWR/LWS but break in Lightning Locker. Run before any release of an AppExchange package.
user-invocable: true
---

# /locker-check — Locker / LWR Compatibility Audit

`$ARGUMENTS` — optional path scope (e.g. `force-app/main/default/lwc/accountSummary` for one component, or empty for the whole repo).

This command runs the patterns from the `locker-lwr-compat` skill across the codebase and produces a verdict report. It exists because LWR-friendly code can pass Jest, lint, and the dev org and still fail silently in a subscriber org running Locker — and AppExchange products always have to assume Locker until proven otherwise.

## How to run

1. **Determine scope.**
   - If `$ARGUMENTS` is a path, audit only that path.
   - Else: scan all of `force-app/main/default/lwc/**` and `examples/**/lwc/**`.

2. **Read the skill file** at `.claude/skills/locker-lwr-compat/SKILL.md` to ground yourself in the BLOCKER / HIGH / INFORMATIONAL pattern lists. The skill's pattern table is the source of truth for this command.

3. **For each `.js` file in scope**, grep for every BLOCKER and HIGH pattern. Use literal-string searches where possible; use regex only when needed (e.g. `globalThis|window\.[A-Za-z_]+\s*=`).

4. **For each match, verify in context.** A grep hit on `window` inside a string literal or comment is not a finding. A grep hit on `window.foo = bar` outside a comment is. Inspect ±5 lines around each match.

5. **Cross-check `loadScript` calls.** For every `loadScript(this, <staticResource>)`, inspect the static resource name. If the loaded library isn't on a known-Locker-tested allow-list (you don't have one yet — flag this), mark as INFORMATIONAL but visible.

6. **Cross-check shadow-boundary assumptions.** For every `composed: true` on a `CustomEvent`, check whether the host is an Aura component (`<aura:component>` wrapping). If any host is Aura, flag as HIGH. (This usually requires reading the parent context; if ambiguous, mark as "needs human review".)

7. **Build the report.**

## Report format

```
# Locker / LWR Compatibility Report

**Scope:** <files / paths reviewed>
**Date:** <today>
**Branch:** <git branch if available>

## Verdict

LOCKER-SAFE / NEEDS REVIEW / BLOCKED

## Findings by severity

### BLOCKER (will fail in Locker)
| # | File:Line | Pattern | Snippet | Fix |
|---|-----------|---------|---------|-----|
| 1 | ... | window mutation across namespace | `window.foo = bar` | LMS for cross-namespace; module state for same-namespace |

### HIGH (works but suspicious)
| # | File:Line | Pattern | Snippet | Fix |
|---|-----------|---------|---------|-----|

### INFORMATIONAL (LWS/LWR-only patterns; OK if surface is exclusively LWS/LWR)
| # | File:Line | Pattern | Snippet | Note |
|---|-----------|---------|---------|------|

## Third-party libraries flagged
| Library | Loaded by | Locker tested? | Action |
|---------|-----------|----------------|--------|

## Pre-release checklist
- [ ] Zero BLOCKER findings
- [ ] HIGH findings: each has a documented mitigation or runtime detect
- [ ] All `loadScript`-loaded libraries on a Locker-tested allow-list
- [ ] Manual smoke test on a Locker-enabled scratch org performed
- [ ] If targeting AppExchange: report attached to release notes

## Notes
- This audit is heuristic. It catches known Locker gotchas; it does NOT replace running on a Locker-enabled org.
- For a comprehensive AppExchange security audit including Locker patterns, run `/appexchange-audit`.
```

## Save the report

Always save a copy of the report to `~/Desktop/locker-check-YYYY-MM-DD.md` (overwrite if same date) so the user can attach it to release notes or a PR. Tell the user where it was saved.

## Verdict thresholds

- **LOCKER-SAFE** — zero BLOCKER, zero HIGH unmitigated.
- **NEEDS REVIEW** — zero BLOCKER, ≥1 HIGH, OR ≥1 third-party lib without Locker-tested status.
- **BLOCKED** — ≥1 BLOCKER. Do not release.

## Important

- Do not auto-fix unless the user passed `--fix` and the fix is mechanical (e.g. swap `window.foo` for an LMS publish call). Most fixes need a human eye.
- For BLOCKER findings, also recommend a corresponding Jest test that would catch a regression — but keep that recommendation to one line per finding.
- This command is for AppExchange-targeted code. If the user's surface is internal-only LWR (e.g. Experience Cloud LWR site never deployed elsewhere), say so in the verdict and downgrade BLOCKER patterns to HIGH for that scope. Ask the user if you're unsure of the surface.
