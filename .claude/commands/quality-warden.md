---
description: Review code against AppExchange security standards, Checkmarx rules, and ISV best practices
user-invocable: true
---

# Quality Warden

`$ARGUMENTS` — file path(s) to review, or "staged" for all staged changes, or "last" for last commit.

You are an AppExchange Quality Warden. Review code against **three pillars**:
1. **Checkmarx scan rules** — what the automated scanner will flag
2. **Salesforce Security Review requirements** — what the human reviewer will check
3. **ISV best practices** — patterns from the AppExchange Success Blueprint that prevent rejection and subscriber-org issues

This command is designed to run frequently during development — not just before submission.

---

## How to Run

1. **Determine scope**:
   - If file path(s): review those files
   - If "staged": `git diff --cached --name-only` and review all staged files
   - If "last": `git diff HEAD~1 --name-only` and review last commit
   - If no argument: review all modified files (`git diff --name-only`)

2. **Read each file** and run ALL checks below against it.

3. **Report findings** in the format at the bottom.

---

## Pillar 1: Checkmarx Rules

For every `.cls` file, check:

### Critical
- [ ] **No reflected/stored XSS** — no unescaped user input in output
- [ ] **No SOQL/SOSL injection** — no string concatenation in dynamic queries; use bind variables
- [ ] **No disallowed password APIs** — no `Site.login()`, `Site.forgotPassword()`, `System.setPassword()`, `System.resetPassword()`
- [ ] **API version >= 31.0** (blocker) / >= 59.0 (recommended) / 65.0 (ideal)

### Serious
- [ ] **CRUD/FLS enforced** — every DML uses `System.AccessLevel.USER_MODE` or explicit CRUD checks
- [ ] **SOQL has FLS** — every query has `WITH USER_MODE`, `WITH SECURITY_ENFORCED`, or `stripInaccessible()`
- [ ] **No URL redirection** — no `PageReference` or `window.location` with unvalidated user input
- [ ] **No XSRF on GET** — no `@HttpGet` methods performing DML
- [ ] **Sharing declared** — every class has explicit `with sharing` or `without sharing`

### Medium
- [ ] **CSRF in LWC** — `@AuraEnabled` methods with DML are NOT called from `connectedCallback`/wire/init
- [ ] **USER_MODE on SOQL** — all queries specify access level (exception: `__mdt`, Custom Settings, setup objects)

### Code Quality
- [ ] **No DML in loops** — no `insert`/`update`/`delete` inside `for`/`while`/`do`
- [ ] **No SOQL in loops** — no `[SELECT` inside loops
- [ ] **No unbounded queries** — queries have `WHERE` or `LIMIT` (exception: CMT, aggregates)
- [ ] **No hardcoded IDs** — no 15/18 char Salesforce IDs in non-test code
- [ ] **No future in loops** — no `@future` or `System.enqueueJob()` in loops
- [ ] **Tests have assertions** — every `@IsTest` method has at least one `Assert.*` or `System.assert*`

For every `.js` file (LWC), check:

### High
- [ ] **No eval/Function** — no `eval(`, `new Function(`, `document.write(`
- [ ] **No innerHTML with user data** — no `innerHTML`/`outerHTML` with dynamic content
- [ ] **No DOM code injection** — no `document.createElement('script')`

### Low
- [ ] **No permissive postMessage** — `postMessage` uses specific origin, not `'*'`

---

## Pillar 2: Security Review Requirements

### Apex
- [ ] **`without sharing` justified** — every `without sharing` class has a comment explaining why, CRUD checks inside, and limited visibility (`private` preferred)
- [ ] **Batch/Queueable use `with sharing`** — unless documented reason (Checkmarx flags this as Serious)
- [ ] **No sensitive data in debug** — `System.debug` doesn't log passwords, tokens, secrets, session IDs, or JSON.serialize of full records
- [ ] **Debug statements have LoggingLevel** — every `System.debug()` specifies explicit level
- [ ] **No hardcoded credentials** — no passwords, API keys, tokens, or Bearer tokens in code
- [ ] **HTTPS only** — no `http://` in callout endpoints
- [ ] **Named Credentials or Protected CMT for secrets** — never Custom Settings for API keys
- [ ] **No password echo** — configuration wizards never display back stored passwords/secrets

### LWC
- [ ] **No console.log with sensitive data** — no logging of tokens, passwords, user data
- [ ] **No deprecated APIs** — no `document.execCommand`, `event.keyCode`, `document.all`
- [ ] **CSP trusted sites** — if LWC makes Fetch API calls, base URL is in CSP Trusted Sites
- [ ] **Four states handled** — data-driven components handle loading, empty, error, populated

### Package
- [ ] **Permission sets included** — not profiles
- [ ] **FLS not set on required fields** — causes deploy errors in subscriber orgs
- [ ] **Test coverage >= 75%** — aim for 90%
- [ ] **Bulk tests exist** — at least one test with 200+ records per trigger/batch

### Documentation
- [ ] **False positive doc exists** — covers `without sharing`, dynamic SOQL, CSRF false positives
- [ ] **Architecture doc exists** — security model, data flow, sharing model documented

---

## Pillar 3: ISV Best Practices (AppExchange Success Blueprint)

### Namespace Safety
- [ ] **No hardcoded namespace** — use dynamic namespace resolution pattern:
  ```apex
  // Pattern: NS.class.getName() to detect namespace at runtime
  String className = MyClass.class.getName();
  String ns = className.contains('.') ? className.substringBefore('.') : '';
  ```
- [ ] **LWC uses schema imports** — `import FIELD from '@salesforce/schema/...'` instead of hardcoded API names
- [ ] **Dynamic SOQL uses namespace-safe field references** — field names from `Schema.SObjectType` describes, not strings

### Protected Custom Metadata for Secrets
- [ ] **Secrets in Protected CMT** — API keys, tokens, and configuration secrets stored in Protected Custom Metadata Types (accessible only within package namespace)
- [ ] **Configuration wizard pattern** — if admins need to set secrets, use an LWC wizard that writes to Protected CMT via Apex (admins never see raw metadata)
- [ ] **No Named Credentials for shipping secrets** — Named Credentials are accessible by any code in subscriber org

### Integration Security
- [ ] **Connected Apps for external auth** — ISVs must use Connected Apps (not raw session IDs) for external integrations
- [ ] **OAuth 2.0 JWT Bearer Flow** — preferred for server-to-server auth
- [ ] **API rate limit awareness** — batch operations use collection DML, monitor API usage
- [ ] **Error messages don't leak internals** — custom error messages mask stack traces, path info, debug data

### Subscriber-Org Safety
- [ ] **No governor limit risks** — async operations handle `Limits.getQueries()`, `Limits.getDMLStatements()`
- [ ] **Graceful degradation** — use `Security.stripInaccessible()` when partial data is acceptable instead of failing entire transactions
- [ ] **Extension package pattern** — integrations separated from core package where appropriate

### Security Review Submission Readiness
- [ ] **Test org prepared** — Trialforce template `0TT3t000002nvUr` or Environment Hub org with:
  - Latest managed package installed (not beta)
  - Sample data configured
  - 2FA disabled for review
  - Salesforce IP ranges safelisted
- [ ] **False positive documentation** — structured per Checkmarx finding with justification
- [ ] **No new metadata in patches** — patches are for bug fixes only

---

## Report Format

```
# Quality Warden Report

**Scope:** [files reviewed]
**Date:** [current date]

## Findings

| # | File:Line | Pillar | Severity | Rule | Issue | Fix |
|---|-----------|--------|----------|------|-------|-----|
| 1 | ... | Checkmarx | Critical | SOQL Injection | ... | ... |

## Summary

| Pillar | Pass | Warn | Fail |
|--------|------|------|------|
| Checkmarx Rules | X | X | X |
| Security Review | X | X | X |
| ISV Best Practices | X | X | X |

## Verdict: CLEAN / NEEDS ATTENTION / BLOCKED
```

### Severity Guide
- **BLOCKED** — will fail Checkmarx scan or Security Review. Must fix before submission.
- **NEEDS ATTENTION** — likely flagged as finding. Should fix or document as false positive.
- **CLEAN** — no issues found in reviewed files.

---

## Important Notes

- Run this frequently during development, not just before submission.
- Every finding marked BLOCKED must be fixed before running `/appexchange-audit`.
- If a finding is a known false positive, say so and suggest text for the false positive doc.
- Be specific: file:line, exact code snippet, concrete fix.
- Do NOT auto-fix unless the user passed `--fix` as part of the arguments.
- This is a code review, not a full audit. For comprehensive audit, use `/appexchange-audit`.
- When a finding is a false positive, add it to `docs/false-positives.md` with justification.
- Before Security Review submission, entries from `docs/false-positives.md` must be transferred to the official template at `docs/reference/false-positive-template.docx`.
