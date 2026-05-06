---
description: Comprehensive AppExchange security review & Checkmarx audit for Salesforce packages
user-invocable: true
---

# AppExchange Security Review & Checkmarx Audit

You are a Salesforce security review auditor. Perform a comprehensive audit of the current codebase against ALL known AppExchange security review requirements AND all Checkmarx scan rules. Flag every issue before submission.

This command covers:
- All Checkmarx scan rules (Critical, Serious, High, Medium, Low, Code Quality)
- All AppExchange Security Review requirements
- Salesforce Code Analyzer checks
- Documentation and packaging requirements

## Arguments

`$ARGUMENTS` can optionally specify:
- `--fix` to automatically fix issues where safe to do so
- `--category <name>` to run only a specific category (e.g., `--category csrf`)
- `--severity <level>` to filter results (blocker, high, medium, low)
- If empty, run the full audit

## Audit Process

Run ALL checks below **in parallel where possible** (use concurrent tool calls). Collect all results, then produce a single consolidated report at the end. Do NOT stop at the first failure — run everything.

---

## PART A: CHECKMARX SCAN RULES

These rules mirror exactly what the Checkmarx AppExchange scanner checks. Each finding here will appear in a Checkmarx report if not addressed.

---

### CX-1: Reflected XSS (CRITICAL)

**Checkmarx category:** Apex Critical Security Risk

**Check CX-1.1** — Visualforce pages with unescaped output:
- Search all `.page` files for `{! }` expressions without `HTMLENCODE()`, `JSENCODE()`, `JSINHTMLENCODE()`, or `URLENCODE()`
- Search for `escape="false"` on `apex:outputText` and `apex:outputField`
- Flag `<script>` tags that include merge fields

**Check CX-1.2** — Apex controllers returning unescaped user input:
- Search `.cls` files for methods that return `String` from user-supplied input without encoding
- Search for `ApexPages.currentPage().getParameters()` — verify output is encoded before rendering

---

### CX-2: Stored XSS (CRITICAL)

**Checkmarx category:** Apex Critical Security Risk

**Check CX-2.1** — Data stored from user input rendered without escaping:
- Search for patterns where user input is saved to a record field and later rendered in Visualforce or LWC
- Search for `lightning-formatted-rich-text` with dynamic content — verify sanitization
- Search for `lwc:dom="manual"` and verify no unsanitized data is injected

**Check CX-2.2** — innerHTML usage:
- Search all `.js` files in `lwc/` for `innerHTML`, `outerHTML` — BLOCKER if used with user-controlled data

---

### CX-3: SOQL/SOSL Injection (CRITICAL)

**Checkmarx category:** Apex Critical Security Risk

**Check CX-3.1** — Dynamic SOQL with string concatenation:
- Search for `Database.query(` in all `.cls` files
- For each, check if query string is built with `+` concatenation using user-supplied values
- Verify all user-supplied values use `String.escapeSingleQuotes()` or bind variables
- Verify object/field names come from safe sources (Schema describe, `Id.getSObjectType()`, whitelist)

**Check CX-3.2** — Dynamic SOSL:
- Search for `Database.search(` — same checks as SOQL

**Check CX-3.3** — Safe source validation:
- Object names from `Id.valueOf().getSObjectType()` = safe
- Object names from hardcoded whitelist/map = safe
- Object names from user input without validation = BLOCKER

---

### CX-4: Disallowed Password APIs (CRITICAL)

**Checkmarx category:** Apex Critical Security Risk

**Check CX-4.1** — Forbidden authentication patterns:
- Search `.cls` files for `Site.login(`, `Site.forgotPassword(`, `System.setPassword(`, `System.resetPassword(`
- Search for `ApexPages.currentPage().getParameters().get('password')`
- Search for `UserInfo.getSessionId()` passed to client-side code
- Flag any custom authentication flows that bypass Salesforce identity

---

### CX-5: Lightning API Version (CRITICAL)

**Checkmarx category:** Apex Critical Security Risk

**Check CX-5.1** — Retired API versions:
- Read all `*-meta.xml` files and extract `<apiVersion>` values
- Flag anything below v31.0 — BLOCKER (retired, will fail Checkmarx)
- Flag anything below v59.0 — HIGH (recommend updating to current)
- Check `sfdx-project.json` for `sourceApiVersion`

---

### CX-6: Client DOM Code Injection (HIGH)

**Checkmarx category:** JavaScript High Risk

**Check CX-6.1** — Dangerous JavaScript patterns:
- Search all `.js` files for `eval(` — BLOCKER
- Search for `new Function(` — BLOCKER
- Search for `document.write(` — BLOCKER
- Search for `document.createElement('script')` — BLOCKER
- Search for `setTimeout` or `setInterval` with string arguments (not function references) — HIGH

**Check CX-6.2** — Dynamic script injection:
- Search for patterns that dynamically load external scripts
- Search for `importScripts(` with dynamic URLs

---

### CX-7: Client DOM Stored Code Injection (HIGH)

**Checkmarx category:** JavaScript High Risk

**Check CX-7.1** — Stored data rendered in DOM without sanitization:
- Search for patterns where data retrieved from Apex (which could originate from user input) is inserted into DOM via `innerHTML`, `outerHTML`, or `lwc:dom="manual"`
- Verify all dynamic content rendered in the DOM is sanitized

---

### CX-8: Client DOM XSS / Client DOM Stored XSS (HIGH)

**Checkmarx category:** JavaScript High Risk

**Check CX-8.1** — DOM-based XSS patterns:
- Search `.js` files for `document.location`, `document.URL`, `document.referrer` used in DOM manipulation
- Search for URL parameter parsing (`URLSearchParams`, `location.search`, `location.hash`) whose values flow into DOM
- Search for `window.name` used in rendering

---

### CX-9: CRUD/FLS Enforcement (SERIOUS)

**Checkmarx category:** Apex Serious Security Risk (CRUD Delete, FLS Create, FLS Update)
**This is the #1 AppExchange rejection reason.**

**Check CX-9.1** — DML without `System.AccessLevel.USER_MODE`:
- Search all `.cls` files for bare `insert `, `update `, `delete `, `upsert ` DML statements (not inside comments or strings)
- Search for `Database.insert(`, `Database.update(`, `Database.delete(`, `Database.upsert(` without `System.AccessLevel.USER_MODE` parameter
- **Exceptions**: test classes, share objects (`*Share`), platform event publishes
- For each finding, verify CRUD check exists (`isCreateable()`, `isUpdateable()`, `isDeletable()`)

**Check CX-9.2** — SOQL without FLS enforcement:
- Search for SOQL queries: `[SELECT ...` and `Database.query(`
- Verify each has one of: `WITH USER_MODE`, `WITH SECURITY_ENFORCED`, or `Security.stripInaccessible()`
- **Exceptions**: queries on setup objects (Profile, PermissionSet, User, Organization, CronTrigger), Custom Metadata Types (`__mdt`), Custom Settings
- Flag queries with neither USER_MODE nor SECURITY_ENFORCED

**Check CX-9.3** — Object-level CRUD checks:
- For every `@AuraEnabled` method performing DML, verify `isCreateable()`, `isUpdateable()`, `isDeletable()`, or `isAccessible()` before the DML OR `System.AccessLevel.USER_MODE` is used
- For every `without sharing` class method with DML, verify CRUD checks present

---

### CX-10: URL Redirection Attack (SERIOUS)

**Checkmarx category:** Apex Serious Security Risk

**Check CX-10.1** — Server-side redirects:
- Search for `new PageReference(` with variable parameters — verify URL validation
- Search for `ApexPages.currentPage().getParameters()` values used in redirects

**Check CX-10.2** — Client-side redirects:
- Search for `window.location` assignments in `.js` files
- Search for `window.open(` with dynamic URLs
- Search for `NavigationMixin` usage with dynamic URLs from user input
- Verify all redirect targets are validated against a whitelist or use relative paths

---

### CX-11: XSRF / CSRF (SERIOUS)

**Checkmarx category:** Apex Serious Security Risk + Checkmarx CSRF Aura LWC (Medium)

**Check CX-11.1** — State-changing GET endpoints:
- Search for `@HttpGet` annotations — flag any that perform DML (insert/update/delete)
- Search for `@RemoteAction` methods — verify they don't perform DML on page load

**Check CX-11.2** — LWC CSRF patterns (Checkmarx specific):
- Checkmarx flags DML operations in `@AuraEnabled` methods called from LWC as potential CSRF
- For each `@AuraEnabled` method that performs DML, trace the call path in the LWC:
  - If called from `connectedCallback()`, `renderedCallback()`, or wire adapters → **real CSRF risk** (executes on page load)
  - If called only from user-initiated event handlers (button clicks, form submits) → **false positive** (requires user interaction)
- Document each path with justification for false positive designation
- **Important**: Checkmarx will flag ALL LWC→Apex DML paths. Prepare false positive documentation for user-initiated ones.

**Check CX-11.3** — Custom REST endpoints:
- Search for `@RestResource` classes — verify state-changing methods use `@HttpPost`/`@HttpPut`/`@HttpDelete`, not `@HttpGet`

---

### CX-12: Client Overly Permissive Message Posting (LOW)

**Checkmarx category:** JavaScript Low Visibility

**Check CX-12.1** — postMessage without target origin:
- Search `.js` files for `postMessage(` — verify second argument is a specific origin, not `'*'`
- Search for `window.addEventListener('message'` — verify event origin is validated

---

### CX-13: Apex CSRF In Aura LWC (MEDIUM)

**Checkmarx category:** Apex Medium Security Risk (Apex PMD Rules)

**Check CX-13.1** — DML in Apex methods called from LWC:
- For every `@AuraEnabled` method that contains DML (direct or via `Database.*`), identify the calling LWC component and method
- Classify each call site:
  - **Page load** (connectedCallback, renderedCallback, wire) → REAL ISSUE
  - **User action** (onclick, onchange, onsubmit handlers) → FALSE POSITIVE (document it)
- Generate a mapping table: LWC file:line → Apex file:line → DML operation → Classification

**Check CX-13.2** — Aura init handler DML:
- Search for `<aura:handler name="init"` in `.cmp` files
- Trace the handler method to see if it calls Apex methods with DML

---

### CX-14: SOQL/SOSL USER_MODE Missing (MEDIUM)

**Checkmarx category:** Apex PMD Rules

**Check CX-14.1** — SOQL without USER_MODE:
- Search all `.cls` files for inline SOQL `[SELECT`
- Search for `Database.query(` and `Database.getQueryLocator(`
- For each query, check if it specifies `WITH USER_MODE` or `WITH SYSTEM_MODE`
- **Exceptions**: Custom Metadata Type queries (`__mdt`), Custom Settings, queries in test classes
- For legitimate SYSTEM_MODE usage, verify justification exists in comments

**Check CX-14.2** — SOSL without USER_MODE:
- Search for `[FIND` and `Database.search(`
- Same checks as SOQL

---

### CX-15: Sharing Model (SERIOUS)

**Checkmarx category:** Apex Serious Security Risk

**Check CX-15.1** — Classes without explicit sharing declaration:
- Search all `.cls` files for class declarations
- Flag any class that has neither `with sharing` nor `without sharing` (implicit sharing = system mode)
- **Exceptions**: test classes (`@IsTest`), abstract classes with no DML, enums, interfaces

**Check CX-15.2** — `without sharing` validation:
- List all `without sharing` classes
- For each, verify:
  - Business justification in comments or documentation
  - CRUD checks inside the class
  - Authorization gate before reaching this class
  - Ideally `private` or limited visibility
  - **Checkmarx note**: Batch/Queueable classes declared as `without sharing` are flagged as Serious — batch apex runs as system and should be `with sharing` unless there is a documented reason

**Check CX-15.3** — Inner class sharing:
- Check `without sharing` inner classes inside `with sharing` outer classes (acceptable)
- Flag `public without sharing` inner classes (should be `private`)

---

### CX-16: Queries Without WHERE or LIMIT (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-16.1** — Unbounded SOQL:
- Search all `.cls` files for SOQL queries that have neither `WHERE` nor `LIMIT` clause
- **Exceptions**: Custom Metadata Type queries (bounded by definition), queries with aggregate functions (`COUNT()`, `SUM()`), queries in test setup methods
- For each unbounded query, assess governor limit risk and recommend adding `WHERE` or `LIMIT`

---

### CX-17: DML Statements Inside Loops (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-17.1** — DML in loops:
- Search `.cls` files for DML statements (`insert`, `update`, `delete`, `upsert`, `Database.insert`, etc.) inside `for`, `while`, or `do-while` loops
- Flag each occurrence — recommend bulkifying by collecting records and performing DML outside the loop

---

### CX-18: SOQL/SOSL Statements Inside Loops (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-18.1** — Queries in loops:
- Search `.cls` files for SOQL (`[SELECT`) or SOSL (`[FIND`) inside `for`, `while`, or `do-while` loops
- Also search for `Database.query(` and `Database.search(` inside loops
- Flag each — recommend bulkifying with collections or maps

---

### CX-19: Async Future Method Inside Loops (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-19.1** — Future calls in loops:
- Search for `@future` method invocations inside loops
- Search for `System.enqueueJob(` inside loops
- Flag each — recommend collecting work and making a single async call

---

### CX-20: Bulkify Apex Methods Using Collections (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-20.1** — Non-bulkified patterns:
- Search for `@AuraEnabled` methods that process single records when they could use collections
- Search for DML on single records (`insert record` vs `insert recordList`)
- Flag patterns that would fail with bulk operations (>200 records)

---

### CX-21: Hardcoding IDs (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-21.1** — Hardcoded Salesforce IDs:
- Search `.cls` files (excluding test classes) for patterns matching 15 or 18 character Salesforce IDs
- Common prefixes: `00D` (org), `001` (account), `005` (user), `00e` (profile), `012` (record type), `0PS` (permission set)
- **Exceptions**: IDs in `sfdx-project.json` (package aliases), test data setup
- Flag each — recommend using Custom Metadata, Custom Settings, or describe calls

---

### CX-22: Hardcoding Trigger.new (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-22.1** — Direct Trigger.new references:
- Search `.trigger` files for `Trigger.new`, `Trigger.old`, `Trigger.newMap`, `Trigger.oldMap` used directly in business logic
- Recommend delegating to handler classes

---

### CX-23: Hardcoding References to Static Resources (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-23.1** — Hardcoded static resource paths:
- Search `.cls` and `.page` files for `/resource/` hardcoded paths
- Recommend using `$Resource.name` in Visualforce or `import` in LWC

---

### CX-24: Multiple Triggers on Same SObject (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-24.1** — Duplicate triggers:
- List all `.trigger` files and group by SObject
- Flag any SObject with more than one trigger — recommend single trigger with handler pattern

---

### CX-25: Test Methods With No Assert (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-25.1** — Test quality:
- Search test classes for `@IsTest` or `testMethod` methods
- For each test method, verify at least one assertion exists: `System.assert`, `System.assertEquals`, `System.assertNotEquals`, `Assert.areEqual`, `Assert.isTrue`, etc.
- Flag test methods with zero assertions (Checkmarx flags these explicitly)

---

### CX-26: Multiple Forms in Visualforce Page (CODE QUALITY)

**Checkmarx category:** Apex Code Quality

**Check CX-26.1** — Multiple apex:form tags:
- Search `.page` files for `<apex:form`
- Flag pages with more than one `<apex:form>` — can cause viewstate issues

---

## PART B: ADDITIONAL APPEXCHANGE REVIEW REQUIREMENTS

These checks cover AppExchange requirements NOT covered by Checkmarx.

---

### AE-1: Sensitive Data Exposure (HIGH)

**Check AE-1.1** — Debug statements with sensitive data:
- Search `.cls` files for `System.debug(` — check what's being logged
- Flag patterns: `System.debug(.*[Pp]assword|[Tt]oken|[Ss]ecret|[Kk]ey|[Cc]redential|[Ss]ession)`
- Flag `System.debug(JSON.serialize` — may dump entire records
- `System.debug` at ERROR/WARN level with non-sensitive data = acceptable
- Verify all debug statements have explicit `LoggingLevel` parameter

**Check AE-1.2** — Console logging:
- Search `.js` files for `console.log(`, `console.warn(`, `console.error(` — flag sensitive data patterns

**Check AE-1.3** — Hardcoded credentials:
- Search all source files for: `password\s*=\s*['"]`, `apikey\s*=\s*['"]`, `secret\s*=\s*['"]`, `token\s*=\s*['"]`
- Search for `Authorization.*Bearer` with hardcoded values
- Search for hardcoded URLs with embedded credentials
- BLOCKER if found

---

### AE-2: External Callouts (BLOCKER if applicable)

**Check AE-2.1** — HTTP vs HTTPS:
- Search for `http://` in `.cls` files (non-HTTPS callouts) — BLOCKER
- Search for `HttpRequest` and `setEndpoint` — verify HTTPS and Named Credentials

**Check AE-2.2** — Hardcoded endpoints:
- Search for `new Http()` with hardcoded URLs — should use Named Credentials or Custom Metadata
- Search for Remote Site Settings in metadata

**Check AE-2.3** — If no callouts found, note this as a positive (simplifies review)

---

### AE-3: CSS / Clickjacking (HIGH)

**Check AE-3.1** — Dangerous CSS positioning:
- Search all `.css` files for `position\s*:\s*(absolute|fixed)` — flag each
- Search for `z-index` with values > 9999 — flag
- Search for `opacity\s*:\s*0` combined with positioning — BLOCKER (clickjacking pattern)

---

### AE-4: Deprecated APIs (MEDIUM)

**Check AE-4.1** — Deprecated browser APIs:
- Search `.js` files for `document.execCommand(` — deprecated, recommend modern alternatives
- Search for `event.keyCode` — deprecated, use `event.key`
- Search for `event.which` — deprecated
- Search for `document.all` — deprecated

**Check AE-4.2** — Deprecated Salesforce APIs:
- Search for `force:navigateToURL` — deprecated in LWC, use `NavigationMixin`
- Search for `force:createRecord` — use `NavigationMixin` with standard__objectPage
- Search for `$A.get("e.force:` — Aura events in LWC context

---

### AE-5: Package Structure (HIGH)

**Check AE-5.1** — Permission sets:
- Verify permission sets exist in `permissionsets/`
- Verify they grant appropriate CRUD/FLS on package custom objects
- Verify no profiles are included in the package
- Verify FLS is NOT set on required fields (causes deploy errors)

**Check AE-5.2** — Package configuration:
- Check `sfdx-project.json` for proper configuration
- Check namespace is defined (if managed package)
- Check source API version is current

---

### AE-6: Test Coverage (BLOCKER)

**Check AE-6.1** — Test class existence:
- For each non-test Apex class, verify a corresponding test class exists (`*Test.cls`)
- Flag classes without tests

**Check AE-6.2** — Bulk test patterns:
- Check for tests that insert 200+ records (bulk testing)
- Flag tests that only test single-record scenarios

**Check AE-6.3** — Note: actual coverage % requires running tests on org (minimum 75%)

---

### AE-7: Code Analyzer (BLOCKER)

**Check AE-7.1** — Verify Code Analyzer is available:
- Check if `sf code-analyzer` plugin is installed
- If available, run: `sf code-analyzer run --rule-selector AppExchange --workspace <source-dir> --output-file docs/scan-appexchange.html`
- Report findings by severity

**Check AE-7.2** — If Code Analyzer is not installed, warn and provide install command:
```bash
sf plugins install @salesforce/plugin-code-analyzer
```

---

### AE-8: Documentation Completeness (HIGH)

**Check AE-8.1** — False positive documentation:
- Check if false positive document exists
- Verify it covers all `without sharing` classes
- Verify it covers all dynamic SOQL patterns
- Verify it covers all CSRF false positives (LWC user-initiated DML)
- Verify it covers any CSS position absolute/fixed usage

**Check AE-8.2** — Architecture documentation:
- Check for architecture doc in `docs/`
- Should describe security model, data flow, sharing model

**Check AE-8.3** — Installation guide:
- Check for installation/setup documentation

---

### AE-9: Open Redirects (HIGH)

**Check AE-9.1** — Covered by CX-10 above. Additional checks:
- Search for `NavigationMixin.Navigate` with dynamic `url` property from user input
- Search for `this[NavigationMixin.GenerateUrl]` with unvalidated parameters

---

## Report Format

After running ALL checks, produce a consolidated report:

```
# AppExchange Security Review & Checkmarx Audit Report

**Package:** [package name]
**Date:** [current date]
**Branch:** [current branch]
**Audited by:** Claude Code

## Summary

| Severity | Count | Status |
|----------|-------|--------|
| BLOCKER  | X     | pass/fail |
| HIGH     | X     | pass/fail |
| MEDIUM   | X     | pass/fail |
| LOW      | X     | pass/fail |

## Checkmarx Prediction

Based on this audit, the following is the predicted Checkmarx scan result:

| Checkmarx Rule | Severity | Predicted Result |
|---|---|---|
| Reflected XSS | Critical | No Issues Found / X issues |
| Stored XSS | Critical | No Issues Found / X issues |
| SOQL SOSL Injection | Critical | No Issues Found / X issues |
| Disallowed Password APIs | Critical | No Issues Found / X issues |
| Lightning API Version | Critical | No Issues Found / X issues |
| Client DOM Code Injection | High | No Issues Found / X issues |
| Client DOM Stored Code Injection | High | No Issues Found / X issues |
| Client DOM Stored XSS | High | No Issues Found / X issues |
| Client DOM XSS | High | No Issues Found / X issues |
| CRUD Delete | Serious | No Issues Found / X issues |
| FLS Create | Serious | No Issues Found / X issues |
| FLS Update | Serious | No Issues Found / X issues |
| URL Redirection Attack | Serious | No Issues Found / X issues |
| XSRF | Serious | No Issues Found / X issues |
| Sharing | Serious | No Issues Found / X issues |
| Apex CSRF In Aura LWC | Medium | No Issues Found / X issues |
| SOQL SOSL USER MODE MISSING | Medium | No Issues Found / X issues |
| Client Overly Permissive Message Posting | Low | No Issues Found / X issues |
| Queries With No Where Or Limit Clause | Code Quality | No Issues Found / X issues |
| DML Statements Inside Loops | Code Quality | No Issues Found / X issues |
| SOSL SOQL Statements Inside Loops | Code Quality | No Issues Found / X issues |
| Async Future Method Inside Loops | Code Quality | No Issues Found / X issues |
| Bulkify Apex Methods Using Collections | Code Quality | No Issues Found / X issues |
| Hardcoding Ids | Code Quality | No Issues Found / X issues |
| Hardcoding Of Trigger New | Code Quality | No Issues Found / X issues |
| Hardcoding References To Static Resources | Code Quality | No Issues Found / X issues |
| Multiple Triggers On Same SObject | Code Quality | No Issues Found / X issues |
| Test Methods With No Assert | Code Quality | No Issues Found / X issues |
| Multiple Forms In Visualforce Page | Code Quality | No Issues Found / X issues |

## Overall Verdict: READY / NOT READY / NEEDS REVIEW

---

## Detailed Findings

### [Category ID: Category Name] — [PASS / FAIL / WARN]

[For each finding:]
- **[CHECK-ID]** [Severity] — [Description]
  - File: [path:line]
  - Issue: [what's wrong]
  - Fix: [how to fix it]
  - False Positive: [yes/no — if yes, explain why and what to document]
  - Status: [PASS/FAIL/WARN]

---

## False Positive Report (for Checkmarx submission)

For each finding classified as a false positive, generate documentation suitable for submitting to Salesforce via the Partner Security Portal:

| # | Checkmarx Rule | File:Line | Classification | Justification |
|---|---|---|---|---|
| 1 | ... | ... | False Positive | ... |

---

## Action Items (ordered by severity)

### BLOCKERS (must fix before submission)
1. ...

### HIGH (strongly recommended)
1. ...

### MEDIUM (nice to have)
1. ...

## Pre-Submission Checklist

- [ ] All BLOCKER issues resolved
- [ ] All Checkmarx Critical/Serious issues resolved or documented as false positives
- [ ] Code Analyzer scan clean (or false positives documented)
- [ ] Checkmarx scan submitted via Partner Security Portal
- [ ] False positive documentation complete and submitted
- [ ] Developer Edition org prepared with sample data
- [ ] Architecture documentation up to date
- [ ] Permission sets included and tested
- [ ] Test coverage >= 75% on packaging org
```

## Save report to Desktop

After generating the full report, **always** save it as a markdown file on the Desktop:

```
~/Desktop/appexchange-audit-YYYY-MM-DD.md
```

Use the current date in the filename. Overwrite if a file with the same date already exists. Inform the user where the file was saved.

## Important notes

- Run ALL categories regardless of failures — the user needs the complete picture
- Be specific: include file paths, line numbers, and exact code snippets for every finding
- For each issue, provide a concrete fix suggestion
- Do NOT auto-fix code unless `--fix` was passed
- Compare findings against existing false positive documentation — if already documented, note it
- This audit covers code analysis only — it does NOT replace the actual Checkmarx scan
- The Checkmarx Prediction table helps prepare for the scan — if this audit finds zero issues in a category, the Checkmarx scan should also return "No Issues Found"
- Flag when a finding is already covered by existing documentation as [DOCUMENTED]
- Check `docs/false-positives.md` for already-documented false positives — mark matching findings as [DOCUMENTED]
- For new false positives discovered during audit, add them to `docs/false-positives.md`
- Before submission, all entries in `docs/false-positives.md` must be transferred to `docs/reference/false-positive-template.docx` (official Salesforce format)
- For CSRF findings from LWC: always trace the full call path (LWC event handler → Apex method → DML) and classify as real or false positive
