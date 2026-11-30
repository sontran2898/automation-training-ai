---
name: generate-test-case
description: Generate structured, grouped test cases for QA testers working on software projects. Use this skill whenever the user wants to create test cases, write test scenarios, generate QC checklist, or verify feature coverage from any input source — including BA requirement docs (PDF/Word), UI/UX design files (image/PDF), user stories (text), or Jira ticket descriptions. Trigger this skill even if the user just pastes a feature description or says "write test cases for this". Always group output by Positive / Negative / Edge Case categories.
---

# Generate Test Case Skill

## Purpose
Generate comprehensive, structured test cases from various input types. Output is always in Markdown, grouped by test type.

---

## Step 1: Identify Input Type

Determine what the user has provided:

| Input Type | How to handle |
|---|---|
| BA Requirement doc (PDF/Word) | Extract functional requirements, acceptance criteria |
| UI/UX Design (image/PDF) | Extract UI elements, interactions, validations, states |
| User Story (text) | Parse "As a / I want / So that" + acceptance criteria |
| Jira ticket description | Extract feature scope, requirements, and any listed ACs |
| Multiple inputs combined | Cross-reference all sources, flag any conflicts |

> If NO input is provided: Ask the user to provide at least one of the above before proceeding.

---

## Step 2: Pre-Analysis (Always do this before writing test cases)

Before generating test cases, output a brief analysis block:

```
### 📋 Requirement Analysis
- **Feature:** [Feature name]
- **Input source(s):** [List what was provided]
- **Key functionalities identified:** [Bullet list]
- **Ambiguities / Missing info:** [Flag anything unclear — e.g., missing validation rules, undefined states, unspecified error messages]
- **Assumptions made:** [List any assumptions taken to proceed]
- **⚠️ Conflicting Requirements:** [Table below — only show if conflicts exist]
```

### Conflicting Requirements Table (include when multiple sources provided)

```
| # | Conflict Area | Source A says | Source B says | Impact | Recommended Action |
|---|---|---|---|---|---|
| 1 | [Field/Feature] | [BA doc: X] | [UX design: Y] | High/Med/Low | Clarify with BA / Follow UX / Follow BA |
```

> If conflicts are found: List ALL conflicts first, then ask the user:
> - Proceed with assumptions (specify which source takes priority)?
> - Wait for clarification on specific conflicts?
>
> If no conflicts: Write `**⚠️ Conflicting Requirements:** None detected.`

---

## Step 3: Generate Test Cases

### Output Format (Markdown)

Use this structure for **every** test case:

```markdown
| Field | Value |
|---|---|
| **Test Case ID** | TC-[feature-code]-[sequence] e.g. TC-LOGIN-001 |
| **Summary** | Short description of what is being tested |
| **Preconditions** | State/data required before test execution |
| **Action (Steps)** | Numbered steps to execute |
| **Data** | Input data used (valid/invalid/boundary values) |
| **Expected Result** | Clear, observable outcome |
| **Priority** | High / Medium / Low |
| **Type** | Positive / Negative / Edge Case |
```

---

### Grouping Structure

Always organize test cases into 3 groups:

```markdown
## ✅ Positive Test Cases
> Valid inputs and expected happy-path flows
[Test cases here]

---

## ❌ Negative Test Cases
> Invalid inputs, error handling, unauthorized access
[Test cases here]

---

## ⚠️ Edge Cases
> Boundary values, empty states, concurrent actions, performance limits
[Test cases here]
```

---

## Step 4: Coverage Summary

After all test cases, append a summary table:

```markdown
---
### 📊 Test Coverage Summary
| Group | Count |
|---|---|
| Positive | X |
| Negative | X |
| Edge Case | X |
| **Total** | **X** |

**Critical flows covered:** [List the most important flows tested]
**Not covered / Out of scope:** [List anything intentionally excluded]
```

---

## Step 5: Export to Xray CSV (on request)

When the user asks to export test cases for Xray Jira import, generate a CSV file matching the Xray template format.

### Xray CSV Column Structure

```
Id | Test type | Summary | Description | Action | Data | Expected Result | Test Repo Path
```

### Mapping from Test Case fields → Xray columns

| Xray Column | Maps from | Notes |
|---|---|---|
| `Id` | TC sequence number | Numeric only (1, 2, 3...) — NOT the TC-XXX-001 format |
| `Test type` | Always `Manual` | Only fill on first row of each TC |
| `Summary` | Summary field | Only fill on first row; repeat rows use "No need to input summary again" |
| `Description` | Preconditions | Prefix with `Precondition:` on first row; repeat rows use "No need to input precondition again" |
| `Action` | Each step in Action (Steps) | One row per step |
| `Data` | Data field per step | Use blank if no data for that step |
| `Expected Result` | Expected Result per step | Can be blank for intermediate steps |
| `Test Repo Path` | Feature group path | Format: `[Feature]/[Subfeature]` — only fill on first row |

### CSV Generation Rules

- **One row per step** — a test case with 4 steps = 4 CSV rows
- **First row of each TC**: Fill `Id`, `Test type`, `Summary`, `Description` (with "Precondition:" prefix), `Test Repo Path`
- **Subsequent rows of same TC**: Same `Id`, leave `Test type`, `Summary`, `Description`, `Test Repo Path` **blank**
- **Encoding**: UTF-8 | **Delimiter**: Comma | **File name**: `TC_[feature-name]_xray.csv`

---

## Naming Conventions

- **Test Case ID format:** `TC-[FEATURE]-[3-digit number]`
  - Examples: `TC-LOGIN-001`, `TC-DASHBOARD-012`, `TC-USER-MGT-003`
- Use the feature name or Jira ticket key as the feature code
- Number sequentially within each feature (not resetting per group)

---

## Priority Guidelines

| Priority | When to assign |
|---|---|
| **High** | Core functionality, critical user flows, data integrity |
| **Medium** | Secondary features, common error scenarios |
| **Low** | UI cosmetics, rare edge cases, nice-to-have validations |
