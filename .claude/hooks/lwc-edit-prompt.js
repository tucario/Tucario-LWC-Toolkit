#!/usr/bin/env node
// PreToolUse hook: when Claude is about to Write/Edit an LWC file,
// inject a reminder so the lwc-3-decisions skill fires reliably even
// if the model didn't pick it up from the skill description alone.
//
// Soft-prompt only — never blocks the tool call.

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  try {
    const payload = input ? JSON.parse(input) : {};
    const toolName = payload.tool_name || '';
    const filePath =
      (payload.tool_input && payload.tool_input.file_path) || '';

    if (!/^(Write|Edit|MultiEdit)$/.test(toolName)) {
      process.exit(0);
    }

    const isLwcFile = /[\\\/]lwc[\\\/][^\\\/]+[\\\/][^\\\/]+\.(js|html|js-meta\.xml)$/i.test(
      filePath
    );

    const isExampleAntipattern = /[\\\/]examples[\\\/](monolith-antipattern|chaos-antipattern)[\\\/]/i.test(
      filePath
    );

    if (isLwcFile && !isExampleAntipattern) {
      const reminder = [
        '[lwc-3-decisions reminder]',
        'Before completing this LWC edit, invoke the lwc-3-decisions skill in soft-prompt mode:',
        '  1. Communication — parent–child / LMS / rethink? (elaborate why before asking)',
        '  2. State — single source of truth? (elaborate why before asking)',
        '  3. Responsibility — boundary statement? (elaborate why before asking)',
        'Skipping any is allowed but must be logged in the response.',
        'Skill body: .claude/skills/lwc-3-decisions/SKILL.md'
      ].join('\n');
      console.error(reminder);
    }
  } catch (err) {
    // Hooks must never block — swallow errors silently.
  }
  process.exit(0);
});
