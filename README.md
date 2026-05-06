# Tucario LWC Toolkit

> **Frameworks don't scale systems. Decisions do.**

An empty SFDX starter where Claude Code enforces the **3 decisions** every LWC project secretly depends on — Communication, State, Responsibility — and keeps your code on the AppExchange security-review track from day one.

Clone it, open the folder in Claude Code, and your next LWC component starts with the right questions instead of the right syntax.

---

## What it is

```
empty SFDX project
+ Claude Code skills that auto-trigger when you edit LWC
+ slash commands that walk you through the 3 decisions
+ AppExchange Security Review tooling already wired in
+ Locker vs LWR compatibility checks
+ 3 reference examples: monolith-antipattern, chaos-antipattern, atomic-good
```

You write `lwc/myComponent/myComponent.js`. The toolkit asks: how does this communicate? who owns its state? where does its responsibility end? It elaborates each question with the *why*, lets you skip, and notes the skip if you do. Decisions become conscious, not accidental.

---

## Quick start

```bash
git clone git@github.com:tucario/Tucario-LWC-Toolkit.git tucario-lwc-toolkit
cd tucario-lwc-toolkit
npm install
# open the folder in Claude Code, then:
/start          # loads project context
/decide         # walks you through the 3 decisions for what you're about to build
/implement      # build it
/quality-warden # daily review
/audit          # project-level readiness check
```

Edit `CLAUDE.md` once: fill in `[PACKAGE_NAME]`, `[NAMESPACE]`, org aliases, lead.

---

## The 3 decisions

### 1. Communication
- Parent–child? Props ↓ / events ↑.
- No relation but global signal? LMS.
- Neither? Your architecture is the problem, not the communication.

### 2. State
- One source of truth per data slice.
- `@wire` vs imperative is tactic, not strategy.
- If you don't pick a state strategy, the AI assistant will pick one for you — and it won't be consistent.

### 3. Responsibility
- The problem is never component size. The problem is unclear boundaries.
- Atomic ≠ chaos. Monolith ≠ simple.
- Boundaries on paper before boundaries in code.

Each gets a deeper treatment in the `/decide` walk-through and the `lwc-3-decisions` skill — the toolkit elaborates *why* each question matters, what historically goes wrong when teams skip it, and what acceptable answers look like.

---

## Two worlds, one codebase

Most AppExchange products run in both **Lightning Locker** (strict sandbox, proxy-wrapped DOM) and **LWR** (modern runtime, closer to native browser). Code that runs in LWR can silently break in Locker. The `locker-lwr-compat` skill flags the most common offenders. Run `/locker-check` before any release.

---

## Concept index

Where each idea lives as a working artifact: [`docs/concepts.md`](docs/concepts.md). Maps the 3 decisions, the two failure modes, the two-runtime concern, and the AppExchange-readiness tiers to the specific skills, commands, and examples in this repo.

---

## What's NOT in here

- Real product code — `force-app/` is empty on purpose. This is your starter.
- Salesforce CLI — install separately (`npm i -g @salesforce/cli`).
- A specific AppExchange package — bring your own.

---

## What's already wired

- `eslint` + `@salesforce/eslint-config-lwc`
- `prettier` + `prettier-plugin-apex`
- `husky` + `lint-staged` (pre-commit hooks)
- `sfdx-lwc-jest` (LWC unit tests)
- 14 slash commands (`/start`, `/decide`, `/plan`, `/implement`, `/quality-warden`, `/audit`, `/appexchange-audit`, `/commit`, `/fix`, `/cover`, `/locker-check`, `/decisions-review`, `/safe`, `/yolo`)
- 4 skills (`lwc-3-decisions`, `locker-lwr-compat`, `appexchange-review-patterns`, `fp-doc-audit`)
- 1 agent (`lwc-architect`)
- 1 hook: soft-prompt on edit of `**/lwc/**/*.js`

---

## License

MIT. Use it, fork it, ship with it.
