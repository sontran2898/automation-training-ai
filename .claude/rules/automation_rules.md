# General QA Automation Rules

> Applies to all automation testing tasks, regardless of framework Playwright.

## 1. Architecture & Framework

- **Page Object Model (POM)** is mandatory.
- Clear separation:
  - **Project structure:** follow existing structure in base code
  - **Page classes:** Declare locators + UI interaction methods
  - **Test classes:** Hold test logic + assertions
  - **Test data:** Kept separate from functional code (JSON, DataProvider, utils)
- Assertions belong **only** in test classes, **not** in page classes.

### Assertion placement — `expect` lives in the spec

A Page class **never** calls `expect`. It performs an action, or it hands the spec something to assert on. The spec does the asserting.

An action method returns nothing and is named for the user's behaviour — `login()`, `inputEmployeeForm()`, `searchEmployee()`. Everything the spec asserts on comes back from a `getXxx()` or an `isXxx()`, in this order of preference:

| Priority | Use when | Returns | Spec writes |
|---|---|---|---|
| **1** | Asserting on something **on screen** — its text, its presence, how many rows | `Locator` | `await expect(p.getToast()).toHaveText("...")` · `.toBeVisible()` · `.toHaveCount(1)` |
| **2** | The value needs **work before comparing** — several columns read into one object, a number parsed, money formatted | the value (`string` / `number` / object) | `expect(await p.getEmployeeData(email), "why").toMatchObject({...})` |
| **3** | A **logical state** the test branches on, or a composite of conditions no single locator expresses | `boolean` | `expect(await p.isXxx(), "why").toBe(true)` |

**If a Locator can be returned, return the Locator.** Only drop to priority 2 or 3 when the value genuinely has to be computed first.

```typescript
// ❌ assertion hidden inside the page object
async verifySuccessToastMessage(expectedText: string) {
  expect(this.successToastMessage).toHaveText(expectedText);
}

// ❌ priority 2 where priority 1 would do — one snapshot, no retry,
//    and a non-breaking space in the DOM fails the comparison
async getSuccessToastMessage(): Promise<string> {
  return (await this.successToastMessage.innerText()).trim();
}

// ✅ page hands over the Locator, spec asserts
getSuccessToast(): Locator {
  return this.successToastMessage;
}

// in the spec
await expect(
  employeesPage.getSuccessToast(),
  "toast confirms the employee was added",
).toHaveText("Employee has been added successfully.");
```

Why priority 1 wins on this app: `expect(locator).toHaveText()` **retries until the timeout**, so a screen that paints after its API call still passes; it **normalises whitespace**, including the `&nbsp;` MUI emits; and on failure it prints the element's real text instead of just a mismatched string. `expect(await locator.innerText())` takes one snapshot and does none of that.

A Locator getter needs no `async` — it hands back the locator, it does not await anything.

A `verifyXxx()` holding an `expect` is the anti-pattern this replaces — rename it `isXxx()` / `getXxx()` and move the `expect` into the spec.

**Waiting is not asserting.** A page method may still block until the UI is ready — `locator.waitFor({ state })`, `page.waitForURL(...)`, or the base's `expectVisible` used as a readiness gate. What it must not do is decide whether the test passes; that call belongs to the spec. Name a pure wait `waitForXxx()`.

⚠️ `isVisible()` resolves immediately and does **not** retry — it is a priority-3 tool. For "is it on screen", return the Locator and let the spec write `await expect(...).toBeVisible()`.

## 2. Test Data Generation

- All fields that must be unique (email, username, customer code, etc.) **must be generated dynamically**—no hardcoding.
- Use UUID, timestamp, or a library like Faker.
- Data must be **traceable**—from the DB you can tell which test created it:
  ```
  Format: [prefix]_[testName]_[timestamp]_[random]
  Example: auto_createCustomer_20260402_A3F2@test.com
  ```
- Support parallel runs: each test method gets its own data to avoid conflicts.

## 3. Code Quality

- No duplicated logic—extract helper methods for repeated actions.
- Keep code simple, readable, and maintainable.
- Before delivering code:
  - Remove all debug `console.log`, `print()`
  - Remove unused locators / variables (unused code)

## 4. File & Folder Management

- **Do not** delete source files automatically without user confirmation.
- Check the existing folder structure before adding new files—avoid duplicates.
- Place files in the correct folders per project architecture — use Glob to explore existing `src/` structure before adding files.
- **Never overwrite a page object another spec imports.** Before `Write`-ing to a path that already
  exists under `src/pages/`, run `grep -rn "<PageName>" src/tests src/fixtures` to see who uses it. If
  anything does, **extend** the class — do not replace it — and keep every existing method signature.
  On 2026-10-13 `EmployeeDetailPage` was overwritten for `CMN-F04-R02`, dropping the seven methods
  `addEmployee.spec.ts` calls; `TC-AE-001` and `TC-AE-010` broke at runtime and **nobody noticed for
  three days**.
- **`npm run typecheck` must be green before handover.** Playwright transpiles with esbuild, which
  strips types without checking them: a call to a method that does not exist still compiles, and
  `--list` still prints every test. Only `tsc --noEmit` catches it. A green `--list` is not evidence
  the code compiles.

## 5. Naming Conventions

### TypeScript / Playwright

| Item | Rule | Example |
|---|---|---|
| Page class | PascalCase + `Page` suffix | `LoginPage.ts`, `CartPage.ts` |
| Test file | kebab-case + `.spec.ts` | `login.spec.ts`, `cart.spec.ts` |
| Test block — TC from Product Hub | `test('{REQ-ID} / AC{n} / {caseId}: {behavior}')` | `test('CMN-F05-R02 / AC1 / TC-WL-004: closing a location with active assignments is refused')` |
| Test block — TC from Jira/Xray | `test('xrayID: behavior description')` | `test('LMSBIZ-67054: Check user is able to add employee at Employee')` |
| Locator variable | lowerCamelCase or `readonly` | `readonly loginButton` |
| Utils | PascalCase or kebab-case | `DataGenerator.ts`, `data-generator.ts` |

**On the Product Hub form:** `{caseId}` is the Product Hub case id (`uc-…`) once the case has been submitted there, otherwise the local `TC-…` id from the Markdown file. `{AC{n}}` is the reading label from the test-case file, not the raw `ac-…` uuid — and it is dropped when the case maps to no single AC. The `Verify that ` prefix belongs to the Product Hub `title` field only; the code title carries the behaviour clause alone. This matches the API convention in `.claude/rules/api_rules.md` §8, so UI and API specs read alike.

## 6. Assertions

- Every test case **must** have at least one assertion at the end.
- Prefer assertions at important intermediate steps too.
- Assertions should describe expected behavior clearly:
  ```
  ```typescript
  // Playwright
  await expect(page.getByText('Signed in successfully')).toBeVisible();
  ```

## 7. Test Independence

- Each test case must be **independent**—must not depend on another test’s outcome.
- Use clear setup/teardown (`@BeforeMethod/@AfterMethod` or `beforeEach/afterEach`).
- Do not share mutable state between test methods.
- **A pre-condition may be seeded through the API; the test itself may not.** Building the state a case
  starts from — a person, a record, a parent entity — is faster and steadier through the API, and keeps
  the case focused on what it proves. The steps that prove the case go through the surface under test:
  a UI case that asserts a UI rule by calling an API has proved nothing about the screen.
- **But a STEP is not a pre-condition, even when it only sets up.** Since a test case's set-up is now
  written as its first step rather than a `Pre-condition:` line (`generate-test-cases` §Step 4), that
  set-up is part of the case, and the script performs it **the way the case says**. A case whose step 2
  reads *"Through HR › People › Employees › Add employee, hire a new person"* is automated with
  `AddEmployeePage.hireNewPerson(...)`, not with an API seed that reaches the same state faster.

  > The script stands in for the person running the case. If it reaches the starting state by a route
  > the case does not describe, it is no longer evidence that the written case passes — which is the
  > one thing it exists to show. Settled 2026-10-31; the counter-argument, that an Add-employee break
  > would redden an address case for an unrelated reason, is about convenience, not correctness.

  The API shortcut still applies wherever the state is genuinely outside the case — a tenant, a legal
  entity, reference data the case never mentions.

## 8. POM Locator Pattern — `createLocatorGetter`

- All locator objects in Page classes **must** use `(page: Page) => page.locator(...)` arrow functions so they work with `createLocatorGetter`.
- Static CSS selectors (e.g. an ID) may be stored as plain strings without a function wrapper.
- **Never** use `() => this.page.locator(...)` — closures capturing `this.page` do not work with `createLocatorGetter`.

```typescript
private readonly candidateFormLocators = {
  firstNameInput: (page: Page) =>
    page.locator(".cmp-dialog").getByPlaceholder("Enter First Name"),
  addBtn: "#candidate-form-submit",  // plain string is fine for static selectors
};

public candidateFormElement = this.createLocatorGetter(this.candidateFormLocators);
```

## 9. Spec File Organisation — Group by Page

- Tests that share the same Page Object **must** live in the same `*.spec.ts` file as separate `test.describe` blocks.
- Do **not** create a new spec file per feature if the entry point is an existing page.
- **One screen used by several modules:** the Page Object, its fixture, data and types live in the module that **owns** the screen; the spec lives in the module whose **TC** it is, and imports across modules. Never duplicate a Page Object per module.

```
✅ src/tests/pm/ui/documentsPage.spec.ts   imports  src/fixtures/bd/ui/gatekeeper.fixture
                                                    src/data/bd/documentsData
                                                    src/types/bd/Documents
❌ a second DocumentsPage copied under src/pages/pm/
```

```
✅ jobManagementPage.spec.ts — contains both "Add Job Recruitment" and "Add Candidate" describes
❌ candidatePage.spec.ts — wrong, candidate is accessed from Job Management page
```

### `describe.configure` goes INSIDE the describe callback

`test.describe.configure({ mode: "serial" })` applies to whatever scope it is written
in. Written **above** a `test.describe(...)` it configures the **file**, not that
block — and the damage is silent: the whole file runs serially, and once one test
fails every later test in the file is reported as "did not run" rather than being
run at all. A spec can lose most of its coverage this way and still look green-ish.

```typescript
// ✅ serial for this block only
test.describe("Admin › System › Record numbering", () => {
  test.describe.configure({ mode: "serial" });   // first line INSIDE the callback
  ...
});

// ❌ silently serialises every describe in the file
test.describe.configure({ mode: "serial" });
test.describe("Admin › System › Record numbering", () => { ... });
```

Only make a block serial when its tests genuinely share state that one of them
mutates — a tenant-wide setting, a seeded record they take turns editing. Default to
parallel; `{ mode: "default" }` written inside a block is how a file-level serial
setting is undone for that block.

## 10. Test Data Generator Location — Co-locate by Page

- Data generators live in the same `src/data/` file as the page they serve — **not** in a separate entity-named file.
- One spec file → one data file.
- Every generator takes `overrides?: Partial<T>` as its last argument, so a dependent entity can inherit its parent's values: `generateCLINData({ popName: popData.popName, startDate: popData.startDate })`.
- **Random vs environment-dependent data are different things.** Only fields that must be unique are randomised. A field whose value must already exist on the environment — a dropdown option such as Office, Level, Employee Type, Country — is read from a JSON file through `getEnvValue()` (`src/utils/dataUtils.ts`), never randomised, or the test picks a value the environment does not have and fails for the wrong reason.

```
