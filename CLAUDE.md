# Tucario LWC Toolkit

This repo is an empty SFDX starter wired with Claude Code skills, agents, and slash commands that enforce the **3-decisions framework** for LWC: Communication, State, Responsibility. It also keeps your code on the AppExchange security review track from line one.

> **Frameworks don't scale systems. Decisions do.**

The toolkit was first shared at Czech Dreamin alongside the talk *"LWC projects don't fail because of the framework — they fail because of decisions nobody made"*. Slide-by-slide mapping in `docs/prezka-mapping.md`.

---

## The 3 decisions (project DNA)

Every LWC component in this codebase must pass these three questions **before code is written**. Skills and the `lwc-architect` agent will soft-prompt you when you start editing a component.

### Decision 1 — Communication
**How does this component talk to other components?**
- **Parent–child relation?** → props ↓ / events ↑. No exceptions.
- **No relation, but global signal?** → Lightning Message Service (LMS).
- **Neither?** → the problem is your architecture, not the communication layer. Stop and rethink.

### Decision 2 — State
**Who owns the data this component touches?**
- One source of truth per slice of data.
- `@wire` vs imperative is a tactic, not a strategy. The strategy is *who owns the data*.
- AI assistants will pick a strategy if you don't. Pick one consciously.

### Decision 3 — Responsibility
**Where does this component's job end and another's begin?**
- The problem is never component size. The problem is unclear boundaries.
- Atomic ≠ chaos. Monolith ≠ simple.
- Boundaries on paper before boundaries in code.

If you cannot answer these three for the component you're about to write, run `/decide` first.

---

## Project Configuration

Fill in once after cloning:

- **Package name**: [PACKAGE_NAME]
- **Namespace**: [NAMESPACE]
- **Type**: Managed / Unlocked / Unmanaged
- **Source directory**: force-app/main/default
- **Target API version**: 66.0
- **Dev org alias**: [DEV_ORG_ALIAS]
- **Build/Packaging org alias**: [BUILD_ORG_ALIAS]
- **QA org alias**: [QA_ORG_ALIAS]
- **Lead**: [NAME]

---

## Two worlds, one codebase: Locker and LWR

This toolkit assumes you are targeting both runtime modes, because most AppExchange products do:

- **Lightning Locker** — the legacy strict sandbox. Smaller surface area, intercepted DOM, proxy wrappers around objects.
- **LWR / Lightning Web Runtime** — modern runtime. Closer to standard browser semantics.

Code that works in LWR can silently break in Locker. The `locker-lwr-compat` skill flags these gaps. Run `/locker-check` before any release.

---

## How to work

### Session lifecycle
1. `/start` — load context, surface active plans, show toolkit summary
2. `/decide` — answer the 3 questions for your next component (or skip if obvious)
3. `/plan` or `/implement` — plan or execute
4. `/quality-warden` — run on staged changes during dev
5. `/audit` — full project readiness sweep when you think you're ready
6. `/commit` — commit with docs

### Quick reference

| Command | Purpose | When |
|---|---|---|
| `/start` | Begin session, load context | Every session |
| `/decide` | Walk through the 3 decisions before coding | Before any non-trivial LWC |
| `/decisions-review` | Audit existing LWC against 3 decisions | After bigger changes |
| `/locker-check` | Locker vs LWR compatibility audit | Before release / packaging |
| `/audit` | Project-level readiness: AE + code quality + 3 decisions | Heartbeat / before submission planning |
| `/quality-warden` | File-level review against Checkmarx + Security Review + ISV best practices | Frequent during dev |
| `/appexchange-audit` | Exhaustive Checkmarx-prediction audit | Pre-submission only |
| `/plan` | Implementation plan, no code | Non-trivial work |
| `/implement` | Execute existing plan | Plan exists |
| `/fix` | Diagnose and fix a reported issue | Bug |
| `/cover` | Apex test coverage | Coverage gaps |
| `/commit` | Stage and commit with doc updates | End of unit of work |
| `/safe` | Restricted permissions | Sensitive context |
| `/yolo` | Bypass permissions | You know what you're doing |

### Skills (auto-invoked by Claude)

| Skill | Triggers on |
|---|---|
| `lwc-3-decisions` | Editing `**/lwc/**/*.js` — soft-prompts the 3 questions with elaboration |
| `locker-lwr-compat` | Editing LWC code or running `/locker-check` |
| `appexchange-review-patterns` | Editing Apex/LWC under `force-app/**` |
| `fp-doc-audit` | Before submission, when the FP doc changes, or on user request |

### Agent

| Agent | Use when |
|---|---|
| `lwc-architect` | Designing a new component, redesigning an existing one, or auditing a folder of components against the 3 decisions |

---

## Soft-prompt behavior

The `lwc-3-decisions` skill works in **soft-prompt mode**:
- It always elaborates *why* each question matters, with one or two short sentences each, before asking.
- If you say "skip" / "just write it" / answer with "obvious" — Claude proceeds.
- Skipping is logged in the response so the choice is conscious, not invisible.

This is by design. The point is to make the decision conscious, not to gate-keep code.

---

## Key files

- `CLAUDE.md` — this file
- `README.md` — public landing (the QR target)
- `docs/prezka-mapping.md` — slide → toolkit feature mapping
- `examples/` — three reference patterns (monolith antipattern, chaos antipattern, atomic good)
- `.claude/skills/` — skills that auto-trigger
- `.claude/agents/lwc-architect.md` — the architect agent
- `.claude/commands/` — slash commands
- `.claude/settings.json` — hooks and permissions

---

## Quality approach

Three tiers, each with a clear purpose:

- **`/quality-warden`** — file-level, fast, daily. Run on staged changes during dev.
- **`/audit`** — project-level heartbeat. Combines 3-decisions adherence, AE readiness, code quality, Locker/LWR compat. Run when you're "feeling done".
- **`/appexchange-audit`** — exhaustive Checkmarx-prediction audit. Run only before security review submission.

Source knowledge:
- Checkmarx AppExchange scan rules (28 rule categories)
- Salesforce AppExchange Security Review documentation
- Salesforce AppExchange Success Blueprint (Stefaniak, Packt 2023)
- Lightning Locker / LWR runtime differences
- The 3-decisions framework from the Czech Dreamin talk

---

## License & attribution

Free to use. Originally built and shared by Michal Bajdek (Tucario) at Czech Dreamin. If you fork it, keep `docs/prezka-mapping.md` so attendees who scanned the QR can find the source talk.
