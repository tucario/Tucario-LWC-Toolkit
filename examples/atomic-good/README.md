# Atomic Good (Slide 21)

Same business case as the two antipatterns. Three components plus one container. The 3 decisions are explicit, the contracts are one-sentence-each, and the data flow goes one direction.

This is what falls out of running `/decide` *before* writing code, not after.

---

## Which slide this dramatizes

Slide 21 — atomic components from real product code, made possible by Locker + LWR + AppExchange constraints (slide 22). The shape is the *consequence* of the 3 decisions, not the goal.

---

## The 3 decisions, as made here

| Decision | What's in this example | Verdict |
|---|---|---|
| Communication | Parent (`accountSummary`) owns the layout and uses `@api` props down + `CustomEvent` up. No window events. No querySelector across siblings. | CLEAR (parent–child) |
| State | Parent owns the account record via `@wire(getRecord)`. Contacts are owned by `accountSummaryContacts` because they're a separate data slice with a separate lifecycle. Each slice has exactly one source. | CLEAR (one source per slice) |
| Responsibility | Each component has a one-sentence contract documented at the top of its `.js` file. The contracts don't overlap. | CLEAR (one-sentence boundaries) |

---

## Component contracts

| Component | Contract |
|---|---|
| `accountSummary` | Renders the account summary surface. Owns the account record. Orchestrates children. Handles save and navigation. |
| `accountSummaryHeader` | Renders the account header. Stateless. Emits `edit` when the user clicks edit. |
| `accountSummaryContacts` | Renders the related contacts list. Owns its own data via `@wire`. Emits `contactselect` on row click. |
| `accountSummaryEditForm` | Renders the edit form. Stateless. Emits `save` with payload, `cancel` on dismiss. Validates on emit. |

Each contract is one sentence. If you ever add a second sentence, that's the boundary breaking.

---

## How `accountSummary` orchestrates without doing too much

The parent's job is: *"Own the account record. Pass slices of it to children. Handle the events they emit."*

That's it. It doesn't render contact details. It doesn't validate the edit form. It doesn't navigate to contacts (that's a child's emit + parent's response).

When a new feature requires the parent to do something that doesn't fit "own + pass + handle", that's a signal: probably a new child component is hiding in the requirement.

---

## The tells of "good"

- One source per data slice. Searching the codebase for the field name should turn up exactly one fetch.
- All event names are nouns or verb phrases (`edit`, `save`, `cancel`, `contactselect`). Each has a documented `event.detail` shape next to its dispatch.
- No `window.dispatchEvent`. No `document.querySelector` across components. No `let cache = {}` modules.
- You can describe the data flow as a tree on a whiteboard. (You can't for the chaos antipattern.)

---

## The cost

This shape is more files than the monolith, more disciplined than the chaos. The cost is the discipline. The benefit is that the codebase ages well: a new requirement adds a child component and an event, doesn't ripple through 5 files. AI assistants given this shape extend it correctly because the pattern is regular.

---

## Files

- `lwc/accountSummary/` — container; owns state; orchestrates
- `lwc/accountSummaryHeader/` — atomic; renders header; emits `edit`
- `lwc/accountSummaryContacts/` — atomic; renders contacts; owns its own @wire; emits `contactselect`
- `lwc/accountSummaryEditForm/` — atomic; renders form; emits `save` / `cancel`

Read in this order: `accountSummary` first (the contract for the surface), then the children. The parent's HTML reads like an outline of the surface — that's what good looks like.
