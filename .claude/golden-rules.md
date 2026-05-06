# Golden Rules

Non-negotiable rules for this codebase. If a rule conflicts with what feels easier in the moment, the rule wins. Edit this file when a new rule is hard-earned through a real incident.

---

## 1. Make the 3 decisions before writing the component

For any non-trivial LWC, run `/decide` (or let the `lwc-3-decisions` skill soft-prompt) before opening the editor. Communication / State / Responsibility — answered explicitly or skipped explicitly. No silent third option.

**Why:** the talk this toolkit comes from. Projects don't fail from the framework; they fail from unmade decisions.

---

## 2. Single source of truth per data slice

A given piece of data is owned by exactly one place: a wire adapter, a parent component's `@api`, a service module, or `getRecord`. If two components fetch the same shape independently, the second one is wrong by default — consolidate.

**Why:** the `@wire`-vs-imperative argument is a tactic. The strategy is who owns the data. Without strategy, the UI shows two values for the same record.

---

## 3. Communication: parent–child or LMS, no third option

Components in a parent–child DOM relation: `@api` props down, `CustomEvent` up. Components with no relation but global signal: Lightning Message Service. Anything else (custom event bus, `window.dispatchEvent`, pubsub modules) is a sign the architecture is wrong, not the communication.

**Why:** custom buses survive day one and rot by month six. LMS exists exactly for this case.

---

## 4. FLS/CRUD on every DML and SOQL that touches user-visible data

Use `as user` on DML, `WITH USER_MODE` on SOQL, or `Security.stripInaccessible()`. Object-level CRUD checks (`isCreateable()` etc.) are not enough on their own — Salesforce reviewers reject them.

**Why:** the #1 AppExchange rejection reason. Codified in `appexchange-review-patterns` skill (Lesson 1).

---

## 5. Server-side authorization in code, not in comments

A comment claiming "users can only reach this via the UI" is not a control. `@AuraEnabled` and `@RestResource` endpoints are public from an attacker's perspective. Real auth gate is one of:
- Boolean check + `throw new AuraHandledException` at method entry
- `with sharing` re-query of parent record (returns 0 if no access)
- Profile / permission check via SOQL

**Why:** codified in `appexchange-review-patterns` skill (Lesson 2).

---

## 6. Locker is the floor

Code targeting AppExchange must work in Lightning Locker. LWS/LWR-only patterns are fine for surfaces explicitly scoped to those runtimes — and only with explicit runtime detection. Default to Locker-safe.

**Why:** subscriber orgs run what they run. Your dev org doesn't choose for them. Run `/locker-check` before any release.

---

## 7. Sharing declared, explicitly

Every Apex class declares `with sharing` or `without sharing`. No implicit sharing (which means system mode silently). `without sharing` requires:
- Justification in code comments AND in the false-positive doc
- CRUD/FLS checks inside the class regardless
- Authorization gate before reaching this class

**Why:** Checkmarx CX-15 + manual review.

---

## 8. False-positive claims are grep-provable

Every entry in the false-positive doc must make a claim that can be verified by reading the cited code. "All read queries use `WITH USER_MODE`" is grep-provable. "Users can only reach this via the UI" is not — that's a weak justification and reviewers reject it.

**Why:** codified in `fp-doc-audit` skill. A real submission failed because a claim was materially false.

---

## 9. Do not commit half-finished implementations

If `/implement` is interrupted, either finish the unit of work or revert. Half-finished code that compiles but doesn't deliver is the worst outcome — it pollutes history and looks done.

**Why:** session ergonomics, but also a security thing — half-finished error handling is the #1 cause of the "missing FLS" finding in audits.

---

## 10. Documentation lives next to code

Plans in `docs/implementation-plans/`. Decisions notes in `docs/decisions/`. Lessons learned in `docs/architecture/lessons-learned/`. Current state in `docs/current-state.md`. Don't put implementation context in commit messages alone — they get lost.

**Why:** the team after you needs the context. Commit messages get truncated, deleted, rewritten.

---

## 11. The four states: loading, empty, error, populated

Every data-bound LWC handles all four states explicitly. If a state is impossible by design, comment why next to the missing branch.

**Why:** the #2 most common "polish" finding in security review. And users hate apps that flash blank.

---

## 12. No secrets, ever, in any source file

API keys, tokens, OAuth client secrets, internal URLs. Use Protected Custom Metadata for shipping secrets, Named Credentials for environment-specific endpoints. `System.debug` of a record's full JSON is a secret leak in disguise.

**Why:** Checkmarx, Security Review, common sense.

---

## 13. The audit trail is the artifact

Decisions notes, lessons-learned files, false-positive doc entries. These are the durable contributions — not the code, which will get rewritten. Every `/decide` saves a note. Every `/audit` saves a report. Don't suppress these to keep the chat tidy.

**Why:** future you and future teammates can't read your screen.

---

Add new rules here as they are earned. Keep entries short. The list is meant to be re-read, not skimmed once.
