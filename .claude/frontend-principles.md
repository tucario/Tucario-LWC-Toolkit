# Frontend (LWC) Principles

LWC-specific principles for this codebase. The 3 decisions framework lives in `CLAUDE.md`; this file is for the practical patterns that fall out of it.

---

## Component shape

- A component's public API is its `@api` properties + emitted events. Treat any change to either as a breaking change. List both at the top of the JS file in a 3-line header comment.
- Avoid `@api` methods. Prefer `@api` properties + reactive lifecycle. Methods on the component are imperative pulls; they make caller and callee tightly coupled.
- Default `@api` properties to a sensible value, not `undefined`. Components downstream don't need to special-case the bootstrap render.

## State

- One source of truth per data slice. If a component renders data, exactly one of: it's owned here, a parent passes via `@api`, a wire adapter owns it, a service module owns it, `getRecord` cache owns it.
- `@wire` adapter parameters should be primitive or shallow-object only. Avoid wiring on a derived computed property; it triggers cache misses.
- Imperative Apex calls go through a thin module that wraps `import x from '@salesforce/apex/...'` and adds error normalization. Components don't import Apex directly.
- For local UI state (open/closed, hovered, selected), `@track` an object property or use private fields. Don't reach for shared state for "is the dropdown open".

## Communication

- Parent–child: `@api` down, `CustomEvent` up. The event payload (`event.detail`) is the contract. Document it in a short JSDoc comment on the dispatch.
- LMS for cross-component signals where there's no parent–child relationship. Always `import { MessageContext } ...` and use `subscribe` lifecycle (subscribe in `connectedCallback`, unsubscribe in `disconnectedCallback`).
- Don't bubble `composed: true` events across the shadow boundary if the host might be Aura — Locker blocks. Use LMS instead in that case.

## Rendering

- The four states: loading, empty, error, populated. Every data-bound component handles all four. If one is impossible by design, leave a one-line comment where the branch would be.
- Avoid `lwc:dom="manual"`. If you need it, the boundary review is essential — call the `lwc-architect` agent first.
- Don't `querySelector` on parent or sibling DOM. Use props, events, or LMS. Querying outward breaks both the component contract and the Locker shadow boundary.

## Tests

- Every public LWC has a Jest test. The test asserts the rendered shape for at least the four states (loading / empty / error / populated) and for one event emission.
- Mock `@wire` adapters via the official harness (`createMessageChannel` for LMS, `registerLdsTestWireAdapter` for `getRecord`, etc.). Don't mock the import path with `jest.mock` — that breaks LWC compiler conventions.
- A failing test on the four-states surface is more important than coverage %. Coverage is a lagging indicator; the four states are the real reliability surface.

## Performance

- Avoid `@wire` adapters with frequently-changing parameters. Each parameter change is a cache miss.
- Don't re-render on every parent prop change if the prop didn't actually change. Use `getter`/`setter` on `@api` to short-circuit.
- For long lists, lazy-load and virtualize. `lightning-datatable` handles this for tabular data; for custom layouts, paginate.

## Locker / LWR / LWS

- Default to Locker-safe. Anything that requires LWR or LWS-only behavior must be either runtime-detected or scoped to a surface where you control the runtime.
- Don't share state through `window` or `globalThis`. Different namespaces don't see the same `window`.
- Vendor only Locker-tested third-party libraries. Maintain an allow-list (`docs/locker-allowlist.md` if you start one).

## Accessibility

- All interactive elements: keyboard reachable, ARIA labels, focus management on dynamic content.
- Color is never the only signal. Errors and warnings have a text or icon component.
- `lightning-*` base components handle most of this; if you build a custom interactive element, you're on the hook for it.

## Anti-patterns to refuse

These are red flags. If you find yourself reaching for one, stop and run `/decide` or call `lwc-architect`.

- `window.addEventListener` for a custom application event → LMS instead.
- A "shared service" module with `let cache = {}` and no invalidation strategy → wire adapter or LMS.
- `this.parentElement.querySelector(...)` to find a sibling component → restructure the parent's contract.
- A component that's "like X but slightly different" → fix X's responsibility instead.
- A component with 8+ event handlers, multiple wires, and 200+ lines of logic → split. Use `lwc-architect`.

---

## Reference materials in this repo

- `CLAUDE.md` — the 3 decisions framework
- `.claude/golden-rules.md` — non-negotiable rules
- `.claude/skills/lwc-3-decisions/SKILL.md` — soft-prompt skill behavior
- `.claude/skills/locker-lwr-compat/SKILL.md` — runtime gotchas
- `examples/` — three reference patterns (monolith antipattern, chaos antipattern, atomic good)
