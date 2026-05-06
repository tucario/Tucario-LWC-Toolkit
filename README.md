# Tucario LWC Toolkit

> **Frameworks don't scale systems. Decisions do.**

An empty SFDX starter where Claude Code enforces the **3 decisions** every LWC project secretly depends on — Communication, State, Responsibility — and keeps your code on the AppExchange security-review track from day one.

If you scanned the QR from the *"LWC projects don't fail because of the framework"* talk, you're in the right place. Clone this, open it in Claude Code, and your next LWC component starts with the right questions instead of the right syntax.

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

## Slide → toolkit mapping (Czech Dreamin talk)

| Slide | Idea | Where it lives in this repo |
|---|---|---|
| 1–3 | Hook: projects fail from unmade decisions, not the framework | `CLAUDE.md` (project DNA section) |
| 4 | Monolith antipattern | `examples/monolith-antipattern/` |
| 5 | Chaos antipattern | `examples/chaos-antipattern/` |
| 6 | Two worlds, one codebase | `.claude/skills/locker-lwr-compat/`, `/locker-check` |
| 7 | The problem is unmade decisions | `lwc-architect` agent (refuses to design without 3 answers) |
| 8 | The 3 decisions framework | `/decide`, `lwc-3-decisions` skill |
| 9–12 | Communication | `/decide` Decision 1, `lwc-3-decisions` skill |
| 13–17 | State | `/decide` Decision 2, `lwc-3-decisions` skill |
| 18–20 | Responsibility | `/decide` Decision 3, `lwc-3-decisions` skill |
| 21–22 | Atomic components / your product | `examples/atomic-good/` |
| 23–24 | Decide before coding | Soft-prompt hook in `.claude/settings.json` |
| 25 | Resources & prompts | This repo |
| 26 | Decisions scale systems | The whole toolkit |

Full version: [`docs/prezka-mapping.md`](docs/prezka-mapping.md).

---

## What's NOT in here

- Real product code — `force-app/` is empty on purpose. This is your starter.
- Licensed material — no slides, no recordings.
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

## Po polsku

To repozytorium to pamiątka z prelekcji *"LWC projects don't fail because of the framework"* — pusty projekt SFDX, w którym Claude Code dba o trzy decyzje (Komunikacja / Stan / Odpowiedzialność), za każdym razem **wyjaśniając, o co chodzi w danym pytaniu**, zanim cokolwiek napisze. Plus gotowa warstwa audytów pod AppExchange Security Review i kompatybilność Locker / LWR.

Zaczynasz od `/start`, później `/decide`, potem normalnie pracujesz. Skille uruchomią się same przy edycji LWC.

---

## License

MIT. Use it, fork it, ship with it. The only ask: keep `docs/prezka-mapping.md` if you fork, so people who scanned the QR can trace it back to the talk.
