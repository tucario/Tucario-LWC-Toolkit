---
description: Write test coverage for Apex classes
user-invocable: true
---

# Cover

`$ARGUMENTS` — class name(s) to cover, or "all" for uncovered classes.

## Steps

1. **Load context** (in parallel):
   - Read `.claude/golden-rules.md`
   - Read `.claude/test-patterns.md`

2. **Determine scope**:
   - If specific class: read the class and identify all public/AuraEnabled methods
   - If "all": find classes without corresponding `*Test.cls` files

3. **Analyze the class**:
   - Identify error-handling patterns (throws exception vs returns error DTO)
   - Check for MIXED_DML risks (setup + non-setup objects)
   - Check for test data factory patterns in the project
   - Identify edge cases and boundary conditions

4. **Write test class**:
   - Follow naming convention: `[ClassName]Test.cls`
   - Use `@TestSetup` for shared data
   - Every test method has real assertions (not just "runs without error")
   - Include bulk test (200+ records) if applicable
   - Cover positive, negative, and edge cases
   - Use `System.runAs()` for sharing/permission testing

5. **Present summary**:
   ```
   | Method | Test Methods | Scenarios Covered |
   |--------|-------------|-------------------|
   ```

6. Wait for approval, then deploy and run tests on org.
