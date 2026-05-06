# Hooks

Shell-level nudges that fire on Claude Code tool events. Configured in `.claude/settings.json`.

## `lwc-edit-prompt.js`

**Trigger:** `PreToolUse` on `Write`, `Edit`, or `MultiEdit`
**Action:** when the file path looks like an LWC source file (`**/lwc/<component>/<file>.{js,html,js-meta.xml}`), prints a reminder to stderr that nudges Claude to invoke the `lwc-3-decisions` skill.
**Block?** Never. Errors are swallowed; exit code is always 0.
**Excludes:** `examples/monolith-antipattern/` and `examples/chaos-antipattern/` — those folders are intentional teaching antipatterns and the prompt would be noise there.

This hook is belt-and-suspenders. The `lwc-3-decisions` skill description already triggers the skill on LWC edits — the hook is a backup nudge in case the model is mid-task and didn't pick up the skill by description alone.

## Disabling

If the prompt becomes noisy, edit `.claude/settings.json` and remove the `Write|Edit|MultiEdit` matcher block, or move the script to a path the matcher won't reach.

## Adding new hooks

Drop the script in this folder, register it in `.claude/settings.json` under `hooks`, and document it here in one paragraph: trigger, action, blocking behavior.
