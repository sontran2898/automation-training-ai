# Prompt Templates

Reusable prompt templates for common QA automation tasks. The agent can use them when a specific output format is needed or when the user’s request is ambiguous.

---

## 1. Test Case Generation

```
Analyze the following requirement and generate test cases:

**Requirement:** [Requirement description]

**Output format:**
| TC ID | Test Case Title | Precondition | Steps | Expected Result | Priority | Type |

**Requirements:**
- Include positive, negative, boundary, and edge cases
- Use English for descriptions (or specify another language if needed)
- Priority: High / Medium / Low
- Type: Positive / Negative / Boundary / Edge
```

---

## 2. Automation Script Generation

```
Convert the following test case into an automation script:

**Test Case:** [TC content]
**Framework:** [Selenium Java / Playwright TypeScript]
**Pattern:** Page Object Model

**Output:**
1. Page Object class(es)
2. Test class
3. Test data (if needed)

**Rules:**
- Smart waits only (no hard sleep)
- Random test data with prefix + timestamp
- Clear assertions
```

---

## 3. API Test Generation

```
Generate API tests from a Swagger specification:

**Swagger URL:** [URL]
**Endpoint(s):** [Endpoints to cover]
**Framework:** REST Assured + TestNG

**Include:**
- Happy path (200 OK)
- Validation errors (400)
- Authentication (401/403)
- Not found (404)
- Boundary values
- Schema validation
```

> 💡 **Getting the raw spec:** Swagger UI pages are often just a JS shell — the visible page has no spec content until the browser executes it. Append `-json` to the swagger path (e.g. `/am-svc/swagger-json`) to fetch the raw OpenAPI document directly. The same JSON can be imported straight into Postman if a collection is wanted.

---

## 4. Locator Generation

```
Inspect the element and generate a stable locator:

**Element:** [Description of the target element]
**Page URL:** [URL]
**Tool:** [Selenium / Playwright]

**Output:**
- Primary locator
- Fallback locator
- Brief rationale for the choice
```

---

## 5. Flaky Test Analysis

```
Analyze this flaky test and propose a fix:

**Test file:** [Path to test]
**Symptoms:** [Describe flaky behavior]

**Deliver:**
1. Root cause
2. Pattern (timing, data, environment, selector)
3. Concrete fix recommendation
4. Code fix (if applicable)
```

---

## 6. Test Data Generation

```
Generate test data for this module:

**Module:** [Module name]
**Fields:** [Fields that need data]

**Include:**
- Valid data (happy path)
- Invalid data (negative)
- Boundary values (min, max, empty, null)
- Special characters
- Format: JSON / CSV / Excel
```
