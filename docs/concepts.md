# Concepts → Toolkit

Map between the ideas this toolkit is built around and the concrete artifacts (skills, commands, agents, examples) that enforce or demonstrate them. Read this when you want to find *where* an idea is wired into the repo, not *whether* the idea is good.

---

## The 3 decisions

The load-bearing framework. Every non-trivial LWC must answer these three before code is written, or skip them explicitly with the skip noted in the audit trail.

### Decision 1 — Communication

> Parent–child? Props down, events up. No relation but global signal? LMS. Otherwise — your architecture is the problem, not the communication.

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) Decision 1 elaboration | Three-shape rule with the *why* of each |
| [`.claude/skills/lwc-3-decisions/SKILL.md`](../.claude/skills/lwc-3-decisions/SKILL.md) | Auto-prompts on LWC edits with the same three-shape rule |
| [`.claude/frontend-principles.md`](../.claude/frontend-principles.md) "Communication" section | Daily-use principles |
| [`examples/chaos-antipattern/`](../examples/chaos-antipattern/) | What goes wrong: window pubsub, cross-sibling querySelector, no parent contract |
| [`examples/atomic-good/`](../examples/atomic-good/) | What right looks like: parent–child only, `@api` down, `CustomEvent` up |

### Decision 2 — State

> One source of truth per slice of data. The strategy is *who owns the data*, not `@wire` vs imperative.

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) Decision 2 elaboration | "Tactic vs strategy" wording with concrete acceptable shapes |
| [`.claude/frontend-principles.md`](../.claude/frontend-principles.md) "State" section | One-source-of-truth as a habit |
| [`examples/chaos-antipattern/lwc/chaosShared/`](../examples/chaos-antipattern/lwc/chaosShared/) | The "shared cache module without invalidation" antipattern, dramatized |
| [`examples/atomic-good/lwc/accountSummary/`](../examples/atomic-good/lwc/accountSummary/) | Parent owns; children render. One source per slice |

### Decision 3 — Responsibility

> The problem is never component size. The problem is unclear boundaries. A 300-line component with one job is fine. A 50-line component with three jobs is not.

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) Decision 3 elaboration | "Atomic ≠ tiny" with the one-sentence-contract success criterion |
| [`.claude/agents/lwc-architect.md`](../.claude/agents/lwc-architect.md) | Designs by stating contracts, not by writing code |
| [`examples/atomic-good/`](../examples/atomic-good/) | Each component opens with its contract as a comment |

---

## The two failure modes

Splitting a monolith without making the decisions produces chaos, which is worse than the monolith. Both come from the same root cause: unmade decisions.

| Failure mode | Example | What's wrong |
|---|---|---|
| Monolith | [`examples/monolith-antipattern/`](../examples/monolith-antipattern/) | One component does everything; cannot be summarized in one sentence |
| Chaos | [`examples/chaos-antipattern/`](../examples/chaos-antipattern/) | Components nominally split, but communication is window pubsub and state is duplicated; worse than the monolith |
| Atomic, good | [`examples/atomic-good/`](../examples/atomic-good/) | Same surface, but the decisions are explicit and the contracts are one sentence each |

---

## Two runtimes, one codebase

LWC runs under three regimes (Lightning Locker, LWS, LWR) with non-trivial differences. AppExchange-targeted code must work in all three. Locker is the floor.

| Where in the toolkit | What it does |
|---|---|
| [`.claude/skills/locker-lwr-compat/SKILL.md`](../.claude/skills/locker-lwr-compat/SKILL.md) | Pattern table of BLOCKER / HIGH / INFORMATIONAL incompatibilities with fixes |
| [`/locker-check`](../.claude/commands/locker-check.md) | Audits source tree for runtime gotchas, produces severity report |
| [`.claude/golden-rules.md`](../.claude/golden-rules.md) Rule 6 | "Locker is the floor" codified as non-negotiable |

---

## AppExchange readiness

The toolkit treats security review preparation as a continuous concern, not a pre-submission scramble. Three commands, three time horizons.

| Tier | Tool | When to run |
|---|---|---|
| File-level, daily | [`/quality-warden`](../.claude/commands/quality-warden.md) | On staged changes during dev |
| Project-level, periodic | [`/audit`](../.claude/commands/audit.md) | "Feeling done" — combines AppExchange readiness, code quality, 3-decisions adherence, Locker compat |
| Exhaustive, pre-submission | [`/appexchange-audit`](../.claude/commands/appexchange-audit.md) | Before submitting to Salesforce Security Review |

Plus two skills that auto-trigger on Apex/LWC edits:

| Skill | Trigger |
|---|---|
| [`.claude/skills/appexchange-review-patterns/SKILL.md`](../.claude/skills/appexchange-review-patterns/SKILL.md) | Editing Apex (.cls/.trigger) or LWC (.js) under `force-app/**` |
| [`.claude/skills/fp-doc-audit/SKILL.md`](../.claude/skills/fp-doc-audit/SKILL.md) | Before submission, when the false-positive doc changes, or on user request |

---

## Decide before coding

The mantra of the framework. Implemented at three levels of friction:

| Level | Artifact | What it does |
|---|---|---|
| Soft, automatic | [`.claude/skills/lwc-3-decisions/SKILL.md`](../.claude/skills/lwc-3-decisions/SKILL.md) | Triggers on LWC file edits; soft-prompts the 3 questions with elaboration |
| Soft, on-demand | [`/decide`](../.claude/commands/decide.md) | Walk-through before opening the editor; saves a decisions note to `docs/decisions/` |
| Hook reinforcement | [`.claude/hooks/lwc-edit-prompt.js`](../.claude/hooks/lwc-edit-prompt.js) | `PreToolUse` hook that nudges the skill at the tool-call layer |

The audit-trail artifact (the saved decisions note) is the durable contribution — not the answers themselves, which the team often already knew, but the act of having stated them on the record.

---

## How to use this map

If you're new: read this file, then the [`/decide`](../.claude/commands/decide.md) command, then the three example READMEs in order: monolith → chaos → atomic-good. That's the minimum viable path from "what's this about" to "I can use this on Monday".

If you're already familiar: clone, fill in `CLAUDE.md` placeholders, run `/start`, and start with `/decide` for your first component. The toolkit will catch you if you skip a step.
