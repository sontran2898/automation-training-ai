# Step 8: Review & Refactor

**Workflow:** `/generate-automation-from-testcases` (continued)
**Skill:** `review-and-refactor`

---

## Purpose

After the test PASSES locally, "clean up" the code to **Clean Code** standard before merging into the repository. Prevents junk code from polluting the project.

## How to use

1. Invoke this skill after the test has PASSED in Step 7 (headed mode).
2. The AI will:
   - Remove debug logs, commented-out code, unused variables/locators/imports
   - Review code quality (naming, long methods, duplicated logic, clean imports)
   - Verify POM architecture per `automation_rules.md` (assertions in spec files, `createLocatorGetter` pattern, spec/data co-location)
   - Verify test stability (no hard sleeps, assertions present, unique traceable data, independent tests)
   - Verify the Test ID follows the `LMSBIZ-XXXX` format
3. Receive the final code → commit/merge.

## Review Checklist

| # | Check | Status |
|---|---|---|
| 1 | No `console.log` left behind | ☐ |
| 2 | No commented-out code (descriptive comments kept) | ☐ |
| 3 | No unused variables/locators/imports | ☐ |
| 4 | POM respected — assertions only in spec files | ☐ |
| 5 | Locators use `(page: Page) => ...` for `createLocatorGetter` | ☐ |
| 6 | Tests grouped by page; data generator co-located | ☐ |
| 7 | Clear, meaningful names; no method > 20 lines | ☐ |
| 8 | No duplicated logic (extracted to helpers) | ☐ |
| 9 | No hard sleep (`waitForTimeout` / `Thread.sleep`) | ☐ |
| 10 | Assertions sufficient and accurate | ☐ |
| 11 | Test data unique, traceable, format per §2 | ☐ |
| 12 | Each test case independent | ☐ |
| 13 | Test ID present in `LMSBIZ-XXXX` format | ☐ |

## Notes

- This step can run automatically within the One-Click workflow (the AI cleans up by itself after the test PASSES).
- If run manually, paste the source code in for the AI to review.
- Code must meet the `.claude/rules/automation_rules.md` standard before committing.
