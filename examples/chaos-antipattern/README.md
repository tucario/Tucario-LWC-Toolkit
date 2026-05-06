# Chaos Antipattern (Slide 5)

> *"You split everything into smaller components… and suddenly they don't communicate properly anymore. Everything talks to everything."*

This example dramatizes the failure mode that's *worse than the monolith*: nominally split into "atomic" components, but the splitting was done without the 3 decisions. Each component fetches its own data. They communicate via `window.dispatchEvent` and `window.addEventListener`. They `querySelector` across each other. The wiring is invisible and the data goes inconsistent the moment any of them mutates anything.

This is what happens when a team hears "split your monolith" and skips the harder question: *into what?*

---

## Which slide this dramatizes

Slide 5 — chaos. The team reacted to the monolith problem by extracting components, but never asked the 3 decisions. The result is a worse version of the monolith because at least the monolith was readable top-to-bottom. The chaos version requires a debugger and stamina.

---

## The 3 decisions, as made (or not) here

| Decision | What's in this example | Verdict |
|---|---|---|
| Communication | `window.dispatchEvent` for everything. Sibling components reach across via document.querySelector. No parent–child wiring. No LMS. | VIOLATED (custom event-bus on `window`) |
| State | Each of the 3 components fetches its own copy of the same account record. They reconcile by listening for "account-updated" window events. | VIOLATED (3 sources of truth) |
| Responsibility | Each component looks atomic at first glance, but the edit form does its own fetch, the header does its own fetch, the contacts list does its own fetch — and they all touch the cache. Boundaries don't exist. | VIOLATED (split without contracts) |

---

## The tells

- `window.addEventListener('account-updated', ...)` in three different components.
- Each component has its own `fetchAccount()` method.
- `document.querySelector('c-chaos-header')` in another component's code.
- A "shared utility module" with `let cache = {}` and no invalidation.

If you see *any* of these, the team didn't do Decision 1 or 2.

---

## What goes wrong

- **Inconsistent UI.** User updates the name in the edit form. Header re-fetches. Contacts list doesn't (different event subscription). Now the page shows two different names for the same account. The bug ticket says "stale data". The cause is "no state strategy".
- **Locker breaks it silently.** `window` is namespace-scoped under Locker. Cross-namespace events fail to deliver. Works in dev org, breaks in subscriber org. No error message — events just don't fire.
- **AI assistants make it worse.** Ask Claude to add a "refresh" button: it adds another `window.dispatchEvent` call. The chaos amplifies itself.
- **Untraceable.** "Where does this state come from?" requires reading three files and a `window` event listener registry. There is no one place to look.

---

## The fix path

The fix is **not** to merge these back into a monolith. The monolith was already wrong. The fix is to step back, run `/decide`, and answer the 3 questions for the surface as a whole:

- Communication: parent–child via `@api` props down, `CustomEvent` up. No `window.dispatchEvent`.
- State: parent owns the account record (via `@wire(getRecord)`). Children render. No child fetches.
- Responsibility: each child has a one-sentence contract. Parent orchestrates.

The result is `examples/atomic-good/`.

---

## Files in this example

- `lwc/chaosHeader/` — fetches its own account, listens to window events, can't be tested in isolation
- `lwc/chaosContacts/` — fetches its own contacts, also re-fetches account when window event fires
- `lwc/chaosEditForm/` — fetches its own account *again*, dispatches `window.dispatchEvent('account-updated')` on save
- `lwc/chaosShared/` — a "utility module" with global mutable state, predictably abused

Read them in any order. The point is that there *is* no order. They float in the same namespace and reach into each other's worlds.

---

## Why this antipattern is sneakier than the monolith

The monolith advertises its problem — it's obviously big. The chaos version advertises *false health*: small components, "looks atomic", "follows best practices". A casual reviewer sees five small components and assumes the team did the work.

The 3 decisions framework exists precisely to spot the difference. Atomic ≠ small. Atomic = consciously bounded. Small without bounds is just shrapnel.
