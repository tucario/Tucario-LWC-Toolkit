# Prezka → Toolkit Mapping

For people who scanned the QR at Czech Dreamin: this is the map between every slide of the *"LWC projects don't fail because of the framework"* talk and where its idea lives in this repo as a working artifact (skill, command, agent, example).

The talk is the *why*. The toolkit is the *how to keep doing this on Monday*. If a slide isn't here, that's because it was a hook or a bridge — the framework comes from slides 8 onwards.

---

## Slide-by-slide

### Hook (Slides 1–3)

> "LWC projects don't fail because of the framework. They fail because of decisions nobody made. Built for Locker AND LWR."

| Where in the toolkit | What it does |
|---|---|
| [`CLAUDE.md`](../CLAUDE.md) opening section | Restates the hook as the project's DNA |
| [`README.md`](../README.md) opening | Same hook, public-facing for the QR |
| [`.claude/skills/locker-lwr-compat/SKILL.md`](../.claude/skills/locker-lwr-compat/SKILL.md) | "Built for Locker AND LWR" is the second pillar — this skill enforces it at code-write time |

### Problem — the two failure modes (Slides 4–6)

> "It usually starts simple. One component does everything. Or you split everything and they don't talk anymore. And all of this in an environment that isn't even consistent."

| Slide | Idea | Where in the toolkit |
|---|---|---|
| 4 | Monolith antipattern | [`examples/monolith-antipattern/`](../examples/monolith-antipattern/) — full working LWC that does everything in one component, with annotated commentary |
| 5 | Chaos antipattern | [`examples/chaos-antipattern/`](../examples/chaos-antipattern/) — four "atomic" components that talk via `window.dispatchEvent`, demonstrating how splitting without decisions is worse |
| 6 | Two worlds, one codebase (Locker vs LWR) | [`.claude/skills/locker-lwr-compat/SKILL.md`](../.claude/skills/locker-lwr-compat/SKILL.md) — every Locker-incompatible pattern as a tripwire; [`/locker-check`](../.claude/commands/locker-check.md) audits the source tree |

### The pivot (Slide 7)

> "The problem is not LWC. The problem is decisions… that nobody is making."

| Where in the toolkit | What it does |
|---|---|
| [`.claude/agents/lwc-architect.md`](../.claude/agents/lwc-architect.md) | Architect agent that produces design notes, not code, when the decisions need explicit thought |
| [`.claude/golden-rules.md`](../.claude/golden-rules.md) Rule 1 | Codifies "make the 3 decisions before writing the component" as non-negotiable |

### The framework — 3 decisions (Slide 8)

> "First — how components communicate. Second — who owns the data. Third — who is responsible for what."

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) | Walk-through with elaboration on every question, soft-prompt mode |
| [`.claude/skills/lwc-3-decisions/SKILL.md`](../.claude/skills/lwc-3-decisions/SKILL.md) | Auto-prompts the same three questions when Claude is about to edit an LWC file |
| [`.claude/hooks/lwc-edit-prompt.js`](../.claude/hooks/lwc-edit-prompt.js) | Reinforces the soft-prompt at the tool-call layer |
| [`/decisions-review`](../.claude/commands/decisions-review.md) | Audits existing LWC code against the three decisions, produces a scorecard |

### Communication (Slides 9–12)

> "Parent–child? Props down, events up. No relation but global signal? LMS. Otherwise — your architecture is the problem, not the communication."

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) Decision 1 elaboration | Three-shape rule with the *why* of each |
| [`.claude/frontend-principles.md`](../.claude/frontend-principles.md) "Communication" section | Daily-use principles |
| [`examples/chaos-antipattern/`](../examples/chaos-antipattern/) | Concrete example of doing this wrong |
| [`examples/atomic-good/`](../examples/atomic-good/) | Concrete example of doing it right |

### State (Slides 13–17)

> "Who owns the data? Where does truth live? AI makes decisions if you don't."

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) Decision 2 elaboration | "Tactic vs strategy" wording verbatim from the talk |
| [`.claude/frontend-principles.md`](../.claude/frontend-principles.md) "State" section | One-source-of-truth as a habit, not a slogan |
| [`examples/chaos-antipattern/lwc/chaosShared/`](../examples/chaos-antipattern/lwc/chaosShared/) | The "shared cache module with no invalidation" pattern, dramatized |
| [`examples/atomic-good/lwc/accountSummary/`](../examples/atomic-good/lwc/accountSummary/) | Parent owns; children render. One source per slice |

### Responsibility (Slides 18–20)

> "The problem is not component size. The problem is the lack of clear boundaries."

| Where in the toolkit | What it does |
|---|---|
| [`/decide`](../.claude/commands/decide.md) Decision 3 elaboration | "Atomic ≠ tiny" wording, with the one-sentence-contract as the success criterion |
| [`.claude/agents/lwc-architect.md`](../.claude/agents/lwc-architect.md) | Designs by stating contracts, not by writing code |
| [`examples/atomic-good/`](../examples/atomic-good/) | Each component opens with its contract as a comment |

### Case (Slides 21–22)

> "When building our product, we had to split it into many atomic components. Without these decisions, it wouldn't have worked — especially across Locker and LWR."

| Where in the toolkit | What it does |
|---|---|
| [`examples/atomic-good/`](../examples/atomic-good/) | Reference implementation that mirrors the shape from this slide |
| [`.claude/skills/appexchange-review-patterns/SKILL.md`](../.claude/skills/appexchange-review-patterns/SKILL.md) | The AppExchange constraints that *forced* the atomic shape (security review, FLS/CRUD, sharing) |

### Closing (Slides 23–26)

> "Three decisions. Decide before coding. Frameworks don't scale systems. Decisions do."

| Slide | Idea | Where in the toolkit |
|---|---|---|
| 23 | Three decisions (recap) | All over — but the cleanest restatement is the three-section header in [`CLAUDE.md`](../CLAUDE.md) |
| 24 | Decide before coding | [`.claude/hooks/lwc-edit-prompt.js`](../.claude/hooks/lwc-edit-prompt.js) is this slide as a hook; [`/decide`](../.claude/commands/decide.md) is this slide as a command |
| 25 | Resources & prompts | This entire repo |
| 26 | Decisions scale systems | [`README.md`](../README.md) opening line; [`CLAUDE.md`](../CLAUDE.md) opening pull-quote |

---

## What this toolkit deliberately does NOT include

- Slide images, recordings, or licensed conference material — separate concern, not in scope here.
- Tucario product code — the toolkit is a starter; the product is somewhere else.
- A specific AppExchange package configuration — bring your own namespace and aliases.

---

## How to use this map

If you're new to the talk: scan slide 8 (the framework), then read [`/decide`](../.claude/commands/decide.md) and the three example READMEs in order (`monolith-antipattern → chaos-antipattern → atomic-good`). That's the minimum viable path from "what's this about" to "I can use this on Monday".

If you're already familiar with the talk: clone, fill in `CLAUDE.md` placeholders, run `/start`, and start with `/decide` for your first component. The toolkit will catch you if you skip a step.
