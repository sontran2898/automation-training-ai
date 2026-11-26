---
name: generate-code-for-tc
description: Generate Playwright automation code for ERP projects — follows project POM pattern with BasePage/BaseTable, fixture chain, DataFactory, and TestDataRepository. Reads TC from .md or .xlsx, explores app via Playwright CLI for real locators, generates type + factory + page object + fixture + spec files. Use when user says "run tc", "automate test case", "gen test", "viết test", "tạo test case", or provides a list of test steps to automate.
---

# Skill: Execute Test Cases — ERP Automation

## Project Structure

```
playwright-project/
├── src/
│   ├── api/
│   │   ├── schemas/
│   │   │   ├── common/                       # Shared schemas (errors, common types)
│   │   │   └── {module}/*Schemas.ts          # Per-module Zod schemas
│   │   └── services/
│   │       ├── base/BaseService.ts            # GET/POST/PUT/DELETE + Zod validate + logging
│   │       └── {module}/*Service.ts           # Per-module services
│   ├── components/
│   │   ├── header/Header.ts                   # Module switching, notifications
│   │   └── sidebar/SidebarMenu.ts             # Menu navigation with path support
│   ├── data/{module}/
│   │   ├── json/                              # Static data (login.json, products.json…)
│   │   ├── *DataFactory.ts                    # Faker-based dynamic data
│   │   └── TestDataRepository.ts              # Load JSON by namespace/key; parameterized tests
│   ├── fixtures/
│   │   ├── common/
│   │   │   └── auth/auth.fixture.ts           # Injects authed page (after login)
│   │   └── {module}/
│   │       └── ui/
│   │           ├── app.fixture.ts             # Maps page class → fixture name
│   │           ├── gatekeeper.fixture.ts      # auth + app → export test, expect
│   │           └── auth.setup.ts              # Login + save storageState
│   ├── helpers/
│   │   ├── {module}/                          # Module-specific helpers
│   │   └── common/                            # Shared helpers (constants, enums…)
│   ├── types/{module}/                        # TypeScript interfaces (Employee.ts…)
│   ├── pages/
│   │   ├── base/
│   │   │   ├── BasePage.ts                    # goto, clickWithLog, fillWithLog, expectVisible…
│   │   │   └── BaseTable.ts                   # searchRecord, getRowIndex, getValuesByColumn
│   │   └── {module}/*Page.ts                  # Concrete pages
│   ├── utils/
│   │   ├── EnvManager.ts                      # Typed env vars — never use process.env
│   │   └── Logger.ts                          # Logger.ui.info / Logger.api.debug
│   └── tests/{module}/
│       ├── ui/*.spec.ts
│       └── api/*.spec.ts
├── auth/*State.json
├── reports/
├── playwright.config.ts
├── .env
└── tsconfig.json                              # @pages/*, @fixtures/*, @data/*, @utils/*
```

**POM hierarchy:** `BasePage → BaseTable → YourPage`
- `BaseTable`: pages with searchable table/list
- `BasePage`: form-only or dialog-only pages

---

## Step 0 — Clarify inputs

Ask if not already provided:
- Feature/module name? (e.g. `am`, `hr`, `identity`…)
- TC source: `.md`, `.xlsx` (Xray), or typed directly?
- TC ID(s) + Tag: `@smoke` / `@e2e`
- Base URL? (e.g. `https://staging.erp.com`) Login required?
- XRAY-ID to put in test description? (e.g. `LMSBIZ-12345`)

After receiving Base URL → check `.env`:
- If `BASE_URL` not set → append `BASE_URL=[url]`
- Use `[BASE_URL]` for all subsequent steps — never hardcode URL anywhere else

---

## Step 1 — Read test cases

**If .md:** read from `src/tests/{module}/TC-[feature].md` — extract TC ID, Preconditions, Steps, Expected Result, Priority, Type.

**If .xlsx (Xray):**

| Column | Description |
|--------|-------------|
| Id | TC sequence — group rows with same Id into one TC |
| Summary / Description | Only on first row per TC |
| Action / Data | Each row = one step |
| Expected Result | What to verify |

Show confirmation before proceeding:
```
Đọc được X TC từ [file] — High: X / Medium: X / Low: X
TC IDs: [list] | Tag: @smoke
Tiếp tục?
```

## Step 2 — Explore app, get real locators

**Before writing any code**, resolve locators for every TC step via Playwright CLI.

```bash
playwright-cli open [BASE_URL]/[feature-path]
playwright-cli snapshot          # read roles, names, labels, placeholders
playwright-cli screenshot
playwright-cli close
```

Map each step using this priority:

| Priority | Locator | Use when |
|----------|---------|----------|
| 1 | `getByRole('button', { name: '...' })` | Buttons, tabs, links |
| 2 | `getByLabel('...')` | Form inputs with visible label |
| 3 | `getByPlaceholder('...')` | Inputs with placeholder |
| 4 | `getByText('...')` | Static labels |
| 5 | `locator('[data-testid="..."]')` | Test IDs |
| 6 | `locator('css')` | Last resort |

Verify: `playwright-cli eval "document.querySelector('[selector]')?.textContent"`

If locator not found after all priorities:
```
⚠️ Không tìm được locator cho: [step]
Snapshot cho thấy: [actual elements]
Gợi ý: [alternative]
```
**Do NOT proceed until every step has a verified locator.**

---

## Step 4 — Generate TypeScript type

**File:** `src/types/{module}/{Feature}.ts`

Both `interface` and `type` are acceptable — use whichever fits the context:

```typescript
// Option A — interface (preferred for object shapes)
export interface EmployeeType {
  firstName: string;
  lastName: string;
  email: string;      // always "" — generated at action time in page method
  department: string;
  jobTitle?: string;  // optional fields use ?
}

// Option B — type alias (union types, mapped types)
export type EmployeeType = {
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  jobTitle?: string;
};
```

---

## Step 5 — Generate data factory

**File:** `src/data/{module}/{featurePage}.ts`

> Naming convention: match the page name in kebab-case (e.g., `accountManagementPage.ts`, `rolePermissionPage.ts`). Use `{Feature}DataFactory.ts` only when a single module has multiple unrelated factories.

```typescript
import { faker } from '@faker-js/faker';
import { EmployeeType } from '@types/{module}/Employee';
import { SOME_CONSTANT } from '@helpers/common/constants';

export const generateEmployeeData = (variant?: 'full' | 'minimal'): EmployeeType => ({
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  email: '',            // always "" — filled in page method at action time
  department: SOME_CONSTANT,
  jobTitle: variant === 'full' ? faker.person.jobTitle() : undefined,
});
```

**Rules:**
- Email always `""` — filled in page method with timestamp to ensure uniqueness
- Use constants from `@helpers/common/constants` for shared values — never hardcode
- Use `EnvManager.get()` for env-based values — never `process.env` directly

---

## Step 6 — Generate page object

**File:** `src/pages/{module}/{Feature}Page.ts`

### 6a — Locator pattern with `createLocatorGetter()`

Group locators into private objects, then expose via `createLocatorGetter()`. This converts the object into a typed accessor function `element('key')`:

```typescript
import { Page, expect } from '@playwright/test';
import { BaseTable } from '@pages/base/BaseTable';
import { Logger } from '@utils/Logger';
import { EnvManager } from '@utils/EnvManager';
import { SidebarMenu } from '@components/sidebar/SidebarMenu';
import { Header } from '@components/header/Header';
import { EmployeeType } from '@types/{module}/Employee';
import { SubdomainCodes, NAME_MODULE } from '@helpers/common/constants';

export class EmployeesPage extends BaseTable {

  // Page-level locators
  private readonly employeesPageLocators = {
    addBtn:  (page: Page) => page.getByRole('button', { name: 'Add Employee', exact: true }),
    title:   (page: Page) => page.getByRole('heading', { name: 'Employees' }),
  };

  // Dialog/form locators — scope to dialog container
  private readonly employeeFormLocators = {
    dialog:     (page: Page) => page.locator('[role="dialog"]'),
    firstName:  (page: Page) => page.locator('[role="dialog"]').getByLabel('First Name'),
    lastName:   (page: Page) => page.locator('[role="dialog"]').getByLabel('Last Name'),
    email:      (page: Page) => page.locator('[role="dialog"]').getByLabel('Email'),
    department: (page: Page) => page.locator('[role="dialog"]').getByLabel('Department'),
    saveBtn:    (page: Page) => page.locator('[role="dialog"]').getByRole('button', { name: 'Save' }),
  };

  // Typed accessors — call as this.employeesPageElement('addBtn')
  public employeesPageElement   = this.createLocatorGetter(this.employeesPageLocators);
  public employeeFormElement    = this.createLocatorGetter(this.employeeFormLocators);

  // ...
}
```

> **Why `createLocatorGetter()`?** It wraps the locator functions and passes `this.page` automatically, giving you a clean `element('key')` API without exposing `Page` in every call site.

### 6b — Navigation with Header + SidebarMenu

Use `Header` to switch modules and `SidebarMenu` to navigate within a module. Compose them as getters so they share `this.page`:

```typescript
  get sidebarMenu() {
    return new SidebarMenu(this.page);
  }

  get header() {
    return new Header(this.page);
  }

  // Option A — navigate via sidebar menu path (recommended for in-module navigation)
  async navigateToMenuItem(path: string[]) {
    await this.gotoHomePage();
    if (!(await this.header.isTheModuleVisible(SubdomainCodes.AM))) {
      await this.header.navigateToSpecificModule(NAME_MODULE.AM);
    }
    await this.sidebarMenu.clickMenuItem(path);
  }

  // Option B — direct URL navigation (use when path is known and stable)
  async navigateTo() {
    await super.navigateTo(`${EnvManager.getBaseUrl({ module: 'am' })}/[feature-path]`);
  }
```

> Use **Option A** for most ERP features — sidebar paths are more resilient to URL changes. Use **Option B** only when the feature has a stable, bookmarkable URL.

### 6c — Action and verify methods

```typescript
  async verifyOnPage() {
    await this.expectVisible(this.employeesPageElement('title'));
  }

  async createEmployee(data: EmployeeType) {
    await this.clickWithLog(this.employeesPageElement('addBtn'), 'Add Employee');
    await this.expectVisible(this.employeeFormElement('dialog'));

    // Generate unique email at action time — never in factory
    data.email = `qa.${data.firstName}.${data.lastName}.${Date.now()}@test.com`;

    await this.fillWithLog(this.employeeFormElement('firstName'), data.firstName);
    await this.fillWithLog(this.employeeFormElement('lastName'), data.lastName);
    await this.fillWithLog(this.employeeFormElement('email'), data.email);
    await this.fillWithLog(this.employeeFormElement('department'), data.department);
    await this.clickWithLog(this.employeeFormElement('saveBtn'), 'Save');
    Logger.ui.info(`Created employee: ${data.email}`);
  }

  async verifyFormClosed() {
    await this.expectHidden(this.employeeFormElement('dialog'));
  }

  async verifyEmployeeInTable(data: EmployeeType) {
    await this.searchRecord(data.email);
    await this.checkDuplicateRecord();
    const row = await this.getRowIndexByUniqueValue('Email', data.email);
    const actual = await this.getValuesByColumnAndRow(['First Name', 'Last Name', 'Department'], row);
    expect(actual).toMatchObject({
      'First Name': data.firstName,
      'Last Name': data.lastName,
      'Department': data.department,
    });
  }
```

**Rules:**
- Extend `BaseTable` (table pages) or `BasePage` (form-only)
- Always use `clickWithLog()` / `fillWithLog()` / `expectVisible()` / `expectHidden()`
- `expect()` only in `verify*()` methods — never in action methods
- Locators in private `{name}Locators` objects → exposed via `createLocatorGetter()`
- `Logger.ui.info()` for key actions | `EnvManager.get()` or `EnvManager.getBaseUrl()` for config

**Available base methods:**

| Class | Method | Purpose |
|-------|--------|---------|
| BasePage | `goto(url)` | navigate to absolute URL |
| BasePage | `gotoHomePage()` | navigate to app home |
| BasePage | `clickWithLog(locator, label?)` | click + log |
| BasePage | `fillWithLog(locator, value)` | fill + log |
| BasePage | `expectVisible(locator)` | assert visible |
| BasePage | `expectHidden(locator)` | assert hidden |
| BasePage | `expectOnPage(expectedItem)` | assert page heading visible |
| BasePage | `verifySuccessToastMessage(text)` | assert toast after action |
| BasePage | `deleteRecord(deleteBtnLocator)` | click delete + confirm dialog |
| BasePage | `createLocatorGetter(obj)` | convert locator object to accessor fn |
| BaseTable | `searchRecord(value)` | search + wait for results |
| BaseTable | `checkDuplicateRecord(n?)` | assert row count = 1 (or n) |
| BaseTable | `getRowIndexByUniqueValue(col, val)` | find row index |
| BaseTable | `getValuesByColumnAndRow(cols[], row)` | read cell values |

**Header & SidebarMenu:**

| Component | Method | Purpose |
|-----------|--------|---------|
| Header | `isTheModuleVisible(code)` | check if module is already active |
| Header | `navigateToSpecificModule(name)` | switch to a different module |
| SidebarMenu | `clickMenuItem(path[])` | navigate menu by path array |

---

## Step 7 — Register in app.fixture.ts

**File:** `src/fixtures/{module}/ui/app.fixture.ts` — add new entry:

```typescript
import { AuthFixtures } from '@fixtures/common/auth/auth.fixture';
import { PlaywrightTestArgs } from '@playwright/test';
import { EmployeesPage } from '@pages/{module}/EmployeesPage';

export type AppFixtures = {
  // ...existing...
  employeesPage: EmployeesPage;
};

type AppDeps = PlaywrightTestArgs & AuthFixtures;

export const appFixtures = {
  // ...existing...
  employeesPage: async (
    { authedPage }: AppDeps,
    use: (p: EmployeesPage) => Promise<void>,
  ) => {
    await use(new EmployeesPage(authedPage));
  },
};
```

> `gatekeeper.fixture.ts` auto-picks up new entries — no changes needed there.

---

## Step 8 — Generate spec file

**File:** `src/tests/{module}/ui/{feature}.spec.ts`

```typescript
import { test, expect } from 'src/fixtures/{module}/ui/gatekeeper.fixture';
import { generateEmployeeData } from '@data/{module}/{featurePage}';

test.describe('Create Employee', { tag: '@smoke' }, () => {
  test('TC-001: Verify user can create a new employee successfully', async ({ employeesPage }) => {
    // step 1: navigate
    await employeesPage.navigateToMenuItem(['Employees']);
    await employeesPage.verifyOnPage();

    // step 2: create with dynamic data
    const data = generateEmployeeData();
    await employeesPage.createEmployee(data);

    // step 3: verify result
    await employeesPage.verifyFormClosed();
    await employeesPage.verifyEmployeeInTable(data);
  });
});
```

**Rules:**
- `test.describe` = action: `'Create Employee'`, `'Update Role Permission'`
- `test` = TC ID first: `'TC-001: Verify...'`
- Comments = `// step N:` matching TC steps
- No `expect()` in spec — delegate to `verify*()` in page object
- Always import from `gatekeeper.fixture` of the correct module — never from `@playwright/test`

---

## Step 9 — Run and fix

Execution order: **High → Medium → Low**

```bash
npx playwright test src/tests/{module}/ui/{feature}.spec.ts --headed
npx playwright test --grep @smoke --headed
npx playwright test --grep "TC-001"
npx playwright test --debug
npx playwright show-report
```

**Common fixes:**
- Locator not found → re-snapshot, update in page object
- Timeout → add `waitForLoadState('networkidle')`
- Dropdown fails → `.filter({ hasText: value })` + `.waitFor()`
- Table data wrong → verify column names (case-sensitive)
- Flaky → replace `sleep()` with `waitForResponse()`

---

## Step 10 — Save execution report

**File:** `reports/EXECUTION-{feature}-{date}.md`

```markdown
# Execution Report — {Feature}
- Date: DD/MM/YYYY | Env: dev/staging/prod | URL: [URL] | Tag: @smoke

## Summary
| Total | Pass | Fail | Skip |
|-------|------|------|------|
| X     | X    | X    | X    |

## Details
### ✅ TC-001 — PASS (Xs)
### ❌ TC-002 — FAIL
- Step 3 | Expected: "HR" | Actual: TimeoutError | Screenshot: reports/screenshots/TC-002.png
## Skipped: TC-003 — blocked by TC-001
```

---

## Step 11 — Log bugs if FAIL exists

List failed TCs → confirm with user → log to Jira:

**Bug Title Format:** `[{Module}] {TC_ID}: {Short description}`
- Example: `[AM] TC-001: Unable to create employee with special characters in email`

**Required Fields:**
- Summary: `[{Module}] {TC_ID}: {Short description}`
- Description: Steps to reproduce + Expected vs Actual + Root Cause (nếu xác định được)
- Labels: `AI_bug`
- Severity: Critical / Major / Minor
- Attachments: Screenshot from `reports/screenshots/`

---

## Auth — Shared setup

Auth state is generated once via `auth.setup.ts` and reused via `auth.fixture.ts`. Do NOT recreate login logic per test.

`src/fixtures/{module}/auth.setup.ts` — runs login, saves storageState to `auth/*State.json`
`src/fixtures/common/auth/auth.fixture.ts` — injects authed page from saved state
`src/fixtures/{module}/*AuthProvider.ts` — login logic (UI or API) per module

When adding a new module that needs a different auth role → create a new `*AuthProvider.ts` and register in `auth.setup.ts`. Do not touch `gatekeeper.fixture.ts`.

---

## Best Practices

1. **Page object pattern**
   - Extend `BaseTable` for pages with table; `BasePage` for form/dialog-only
   - Methods named by intent: `createEmployee()` not `clickAddButton()`
   - No `expect()` inside page objects — only in `verify*()` methods
   - Action methods: `void`. Verify methods: contain `expect()` assertions
   - Locators in private `{name}Locators` objects → exposed via `createLocatorGetter()`
   - Compose Header + SidebarMenu as getters for navigation

2. **Navigation pattern**
   - Use `navigateToMenuItem(path[])` + Header + SidebarMenu for in-module navigation
   - Use `super.navigateTo(url)` / `goto(url)` only for direct URL navigation
   - Always call `gotoHomePage()` before sidebar navigation to ensure clean state

3. **Data pattern**
   - Static reusable data → `data/{module}/json/` + `TestDataRepository`
   - Dynamic unique data → `generate{Feature}Data()` function with Faker
   - Email always `""` in factory — generate inside page method at action time
   - Use constants from `@helpers/common/constants` for shared values

4. **Fixture pattern**
   - Never import `{ test }` from `@playwright/test` in spec files
   - Always import from `gatekeeper.fixture` of the correct module — it merges auth + app
   - New page object → register in `{module}/ui/app.fixture.ts` only; gatekeeper auto-picks up
   - Cross-module tests → use `unified.fixture.ts`

5. **Test naming**
   - `test.describe` = feature action: `'Create Employee'`, `'Update Role Permission'`
   - `test` = TC ID first: `'TC-001: Verify user can...'`
   - Comments map to TC step numbers: `// step 1:`, `// step 2:`

6. **Test structure — always Arrange / Act / Assert**
   ```
   Arrange: navigate, verify on correct page
   Act:     call page object action methods
   Assert:  call page object verify*() methods
   ```

7. **Generate in order — do not skip steps**
   - Steps 4–5 (type + factory) before Step 6 (page object)
   - Step 6 must be complete before Step 7 (register fixture)
   - Step 8 (spec) only after fixture is registered

---

## File checklist

```
src/types/{module}/{Feature}.ts                      ← new
src/data/{module}/{featurePage}.ts                   ← new
src/pages/{module}/{Feature}Page.ts                  ← new
src/fixtures/{module}/ui/app.fixture.ts              ← update (add entry)
src/tests/{module}/ui/{feature}.spec.ts              ← new
reports/EXECUTION-{feature}-{date}.md                ← after run
```
