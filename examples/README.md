# Examples

Three LWC reference examples, each tied directly to a slide from the Czech Dreamin talk. Two are **antipatterns** that demonstrate what goes wrong when the 3 decisions are unmade. One is the **good** pattern that demonstrates what conscious decisions look like in code.

These are teaching fixtures, not production code. They live in `examples/` (not `force-app/`) on purpose — they should never be deployed.

The `lwc-3-decisions` soft-prompt skill **does not fire** when editing files in `examples/monolith-antipattern/` or `examples/chaos-antipattern/`. The pattern is intentional there.

---

## Same business case, three implementations

All three examples render an "Account Summary" surface: account header (name, industry, owner) plus a list of related contacts plus a quick-edit form for the account. The same UI; three very different ways of building it.

| Example | Slide | Decision 1: Communication | Decision 2: State | Decision 3: Responsibility |
|---|---|---|---|---|
| `monolith-antipattern/` | 4 | N/A — one component, no communication | One component owns everything | One component does everything |
| `chaos-antipattern/` | 5 | Window pubsub + querySelector across siblings | Each component re-fetches the same data | "Split", but boundaries don't exist |
| `atomic-good/` | 21 | Parent–child via `@api` + events; LMS only when no relation | One source of truth (parent owns; children render) | Each component has a one-sentence contract |

---

## How to read these

Open each folder in this order: `monolith-antipattern → chaos-antipattern → atomic-good`. The contrast between #2 and #3 is the most important: both look "atomic" at a glance, but only #3 actually has the decisions in place. Splitting components without making the decisions is **not** atomic — it's worse than the monolith.

Each folder has its own README explaining:
- What the example does
- Which slide it dramatizes
- Specifically what's wrong (for antipatterns) or right (for the good one)
- The "tell" — the smell that diagnoses the pattern at a glance
- The fix path from antipattern to good

---

## Why two antipatterns and one good

Because the talk's whole point is that there are *two* failure modes, not one. Slide 4 is monolith. Slide 5 is chaos. Both come from the same root cause — unmade decisions — and both are common. Showing only one antipattern would imply the cure is "split your components", which is exactly what the chaos antipattern shows is *not* the cure.

The cure is: **make the decisions consciously.** Atomic shape (slide 21) is a side effect of the decisions, not the goal of them.
