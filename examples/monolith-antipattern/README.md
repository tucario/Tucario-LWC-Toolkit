# Monolith Antipattern (Slide 4)

> *"You add more features… more logic… and suddenly you have a component that does everything — and nobody wants to touch it."*

One component. Fetches the account. Fetches the contacts. Renders the header. Renders the contacts list. Renders the edit form. Handles the save. Handles navigation. ~200 lines, 7 event handlers, 3 wires, 1 imperative call. Works on day one. Untouchable by sprint 6.

---

## Which slide this dramatizes

Slide 4 — the monolith failure mode. The component grew organically: each new requirement just got added inside. There was never a moment where someone asked "should this be a new component, or part of this one?" — so the answer to that question, every time, became "part of this one."

---

## The 3 decisions, as made (or not) here

| Decision | What's in this example | Verdict |
|---|---|---|
| Communication | Doesn't matter — there are no other components to talk to. The "decision" was made by accident: don't have any. | UNCLEAR (decision avoided by absence) |
| State | The component owns everything. There's no contract for what state is component-local vs shared. Every variable is just `@track`. | UNCLEAR (no strategy, just tactics) |
| Responsibility | The component is responsible for: fetching, rendering, navigating, mutating, validating, error-handling, layout. | VIOLATED (no boundary) |

---

## The tell

You open `accountMonolith.js` and the first thing you see is 14 imports and 6 `@track` properties. The second thing is that you can't summarize the component in one sentence — every sentence has an "and" in it. *"It renders the account header AND the contacts list AND the edit form AND…"*

That sentence is the diagnosis. A component you can't sentence in one breath is the monolith pattern.

---

## What goes wrong

- **Untestable.** Jest tests for this thing have to mock 5 different data sources before the component even renders.
- **Unrefactorable.** Any change to layout risks regressions in fetching logic three screens down.
- **Owned by no one.** "Whoever added the field knows that part" becomes the org's tribal knowledge. Original author left two years ago.
- **AI-assistant trap.** When you ask Claude to add a new feature, it will reach into this component and add it inline, because that's where everything else lives. The monolith grows itself.

---

## The fix path

Run `/decide` for the surface, not the component. Ask: what is the user actually doing here? Three things — viewing the account, reading the contacts, editing the account. That's three responsibilities, three components, with one parent that owns state and orchestrates.

The output of `/decide` should produce something close to `examples/atomic-good/`.

The fix is **not** "split this monolith into 5 components by extracting random pieces." That route — split-without-decisions — is the chaos antipattern, which is what `examples/chaos-antipattern/` shows.

---

## Files in this example

- `lwc/accountMonolith/accountMonolith.js`
- `lwc/accountMonolith/accountMonolith.html`
- `lwc/accountMonolith/accountMonolith.js-meta.xml`

Open the `.js` first. Notice how long it takes to find the answer to: *"What is this component answerable for?"* If you're scrolling past line 50 still looking, that's the diagnosis.
