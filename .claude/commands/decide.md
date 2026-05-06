---
description: Walk through the 3 decisions (Communication, State, Responsibility) before writing or substantially changing an LWC. Always elaborates *why* each question matters before asking.
user-invocable: true
---

# /decide — The 3 Decisions Walk-Through

`$ARGUMENTS` — optional component name or path (e.g. `accountSummary` or `force-app/main/default/lwc/accountSummary`). If omitted, ask which component the user is about to work on.

This command is the explicit, user-triggered version of the `lwc-3-decisions` skill. The skill auto-prompts on file edit; `/decide` is for the moments when the user wants to think through a component *before* opening any file.

## How to run

1. **Determine target.**
   - If `$ARGUMENTS` is a name or path, use it.
   - If empty, ask: *"Which component or feature are you about to work on? Name or rough description is fine."*
   - Note explicitly: the answer doesn't have to be a real folder yet — `/decide` works for components that don't exist yet.

2. **Set context with one short sentence.** Example: *"Three decisions before code. Each comes with a why first, then the question. You can skip any of them — it'll just be noted in the summary."*

3. **Run the three decisions one at a time, in order.** Use the elaboration blocks from `.claude/skills/lwc-3-decisions/SKILL.md`. Wait for the user's answer (or "skip") before moving on. Do not batch them.

4. **For each decision, after the user answers:**
   - If the answer fits a clean shape (parent–child / LMS / `@wire(getRecord)` / explicit boundary statement), confirm it back briefly and move on.
   - If the answer is fuzzy ("not sure", "maybe…"), ask one clarifying question. If still fuzzy, treat as soft-skip — log Claude's best inference instead.
   - If the answer matches a known anti-pattern (global event bus, duplicate fetches across components, "this is like X but different"), gently push back with the recommended alternative. Don't argue twice — push once, then accept the user's choice.

5. **End with a structured summary block.** Same format as the skill:

   ```
   ## Decisions taken — <component>
   - Communication: <answer or "skipped — assumed …">
   - State: <answer or "skipped — assumed …">
   - Responsibility: <answer or "skipped — boundary inferred from …">

   ## Notes
   - <flags raised>
   - <suggested follow-up: e.g. "run /locker-check after first iteration", "consider lwc-architect agent if scope grows">
   ```

6. **Offer a next step.**
   - If decisions are clear → suggest `/implement` (with a brief plan) or direct coding.
   - If decisions exposed real architectural questions (multiple skips, anti-patterns) → suggest the `lwc-architect` agent for a full design note.
   - If the component design is genuinely complex (3+ components, both runtimes, exposed APIs) → suggest `/plan` first.

## Rules

- Always elaborate *before* asking. The user explicitly asked for elaboration on each question. Two to four short sentences per decision, plus the question.
- Soft-prompt only. Skipping is allowed and logged; never block.
- Do **not** start writing code from `/decide`. End by handing off to `/implement` or to the user's editor. The point of this command is to make the decisions visible, not to produce a patch.
- The output summary is the audit trail. It must always appear, even if everything was skipped.

## Edge cases

- **User skips all three immediately.** Fine. Produce the summary with all three marked skipped and Claude's inferred defaults. Suggest the user revisit if the component grows.
- **User asks to skip the elaboration ("just ask me the questions").** Acceptable — abridge to one-sentence reminders. But still preserve the order and the audit trail.
- **User describes something that's not really an LWC concern** (e.g. an Apex utility class). Politely note that this command is LWC-focused and suggest `/plan` or `/investigate` instead.

## Why this command exists

In the talk this toolkit was born from, slide 24 says "Decide before coding." This command is that slide as a tool. It exists to convert a soft instinct ("we should think this through") into a concrete artifact (the decisions block in chat history). The artifact is the contribution — not the answers themselves, which the team already knew, but the act of having stated them out loud and on the record.
