---
name: test-data-generator
description: Skill for generating structured, unique, traceable test data for automation—including positive, negative, boundary, and edge cases.
---

# Test Data Generator

Purpose: Generate reliable test data for automation tests.

---

## When to Use

Use this skill when:

- Creating test data for new test cases
- Generating boundary and edge case data
- Setting up data-driven tests
- Creating API request payloads

---

## Responsibilities

Generate test data for:

- Registration forms
- Login credentials
- Form submissions
- API payloads
- Search queries
- File uploads

---

## Data Rules

All generated data must be:

- **Unique** — No duplication within the test suite
- **Deterministic** — Same seed produces the same data (when needed)
- **Traceable** — You can tell which test produced it

---

## Unique Data Pattern

Recommended format (4-part — matches `.claude/rules/automation_rules.md` §2, supports parallel runs):

```
<prefix>_<testName>_<timestamp>_<random>
```

Examples:

```
auto_register_20260402133000_A3F2
test_login_1712024100_B7C1
```

---

## Common Data Types

### Email
```
auto_<testName>_<timestamp>_<random>@test.com
```
Example: `auto_register_20260402_A3F2@test.com`

### Username
```
user_<testName>_<timestamp>_<random>
```
Example: `user_login_20260402133000_B7C1`

### Phone
```
Random 10-digit number starting with valid prefix
```
Example: `0912345678`

### Password
```
Mix of uppercase, lowercase, digits, special chars
```
Example: `Test@12345`

---

## Data Categories

### Positive Data (Happy Path)
- Valid format, within constraints
- All required fields filled
- Standard business values

### Negative Data
- Missing required fields
- Invalid format (wrong email, short password)
- Invalid characters
- Already existing values (duplicate check)

### Boundary Values
- Minimum length (e.g., 1 character)
- Maximum length (e.g., 255 characters)
- Min + 1, Max - 1
- Empty string vs null
- Zero, negative numbers

### Edge Cases
- Unicode / special characters
- Very long strings
- SQL injection patterns (for security testing)
- HTML tags in text fields
- Leading/trailing whitespace

---

## Constraints

Test data must:

- Respect field validation rules (from DOM inspection)
- Match input format (date format, phone format)
- Avoid duplication across test runs
- Not contain real PII (personal data)

---

## Output Format

Provide data in structured format:

```json
{
  "positive": [
    { "email": "auto_tc01_20260402@test.com", "password": "Test@12345" }
  ],
  "negative": [
    { "email": "", "password": "Test@12345", "expectedError": "Email is required" },
    { "email": "invalid-email", "password": "Test@12345", "expectedError": "Invalid email format" }
  ],
  "boundary": [
    { "email": "a@b.co", "password": "12345678", "note": "Min length" }
  ]
}
```

---

## Multi-Step Data Pipeline (Cross-Module)

> Use when test data must flow through **multiple sequential modules** before the final module has complete data.

### When to use

- The feature spans a chain of N modules (e.g., Partner → Payment → Tax → Record)
- A later module’s data **depends** on a previous module’s output (reference fields)
- You need to create real data in the system via the browser

### Data Chain Pattern

```
Module 1 → Output: {id_1, code_1}
    ↓ (Reference)
Module 2 → Input: {id_1} → Output: {id_2}
    ↓ (Reference)
Module 3 → Input: {id_1, id_2} → Output: {id_3}
    ↓ (Reference)
Module N → Input: {id_1..id_N-1} → Output: Final Result
```

### Field Classification

| Field type | Description | How to generate |
|-----------|---------------|-----------------|
| **Dimension field** | Value is a dimension in the combination matrix | Take exactly from the combo set — **do not** randomize |
| **Supporting field** | Required but not a dimension | Random + unique + traceable |
| **Reference field** | ID/code from a previous module’s output | Copy from the previous step in the chain |
| **Computed field** | Derived from formula / business rules | Compute from formula — must verify |

### Data Chain Tracing Format

```
auto_combo{XX}_{module_short}_{timestamp}
```

Example for combo 01:

```
Module 1: partner_name  = "auto_c01_partner_1712049200"
Module 2: payment_desc  = "auto_c01_payment_1712049200"
Module 3: tax_note      = "auto_c01_tax_1712049200"
→ Traceable: which records combo 01 produced in each module
```

---

## Combinatorial Data Generation

> Generate datasets for a **multi-dimensional combination matrix** — each combination = one complete dataset.

### When to use

- You already have a combination matrix (from `/generate_cross_module_test_plan`)
- You need N datasets for N combinations
- Each dataset must include expected output (template, formula, computed values)

### Combinatorial Data Structure

```json
{
  "combination_id": "COMBO_01",
  "dimensions": {
    "D1": "value_from_matrix",
    "D2": "value_from_matrix"
  },
  "module_data": {
    "module_1": { "field1": "...", "field2": "..." },
    "module_2": { "ref_from_module1": "...", "field3": "..." }
  },
  "expected_output": {
    "template": "EXPECTED_TEMPLATE_CODE",
    "formula": "Amount × Rate",
    "computed_values": { "total": 110000000 }
  }
}
```

### Rules for Combinatorial Data

| # | Rule |
|---|------|
| 1 | Dimension values **must** match the matrix 100% — **do not** randomize |
| 2 | Each combination uses its own data (unique per combo) |
| 3 | Computed values must match the formula |
| 4 | Each combination **must** have expected output |
| 5 | Traceable: prefix `auto_combo{XX}` |

---

## Rules References

- `.claude/rules/automation_rules.md` — Test data generation rules (Section 2)
