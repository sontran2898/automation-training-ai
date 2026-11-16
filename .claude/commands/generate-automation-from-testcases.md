---
description: Convert manual UI test cases into Playwright automation scripts autonomously — from parsing the test-case file through to a spec that passes twice in a row. API-mode cases are out of scope and go to /generate-automation-api.
skills:
  - qa-automation-engineer
  - ui-debug-agent
  - smart-locator-agent
  - test-data-generator
  - review-and-refactor
---

# Workflow: Generate Automation Scripts from Manual Test Cases

> **MANDATORY — Read each file fully before starting:**
>
> | Role in workflow | File to read |
> |---|---|
> | Master orchestrator — POM rules, naming, assertions, overall flow | `.claude/skills/qa-automation-engineer/SKILL.md` |
> | Browser recon — DOM inspection, snapshot, screenshot | `.claude/skills/ui-debug-agent/SKILL.md` |
> | Locator generation & validation — primary + fallback | `.claude/skills/smart-locator-agent/SKILL.md` |
> | Unique, traceable test data — positive/negative/boundary/edge | `.claude/skills/test-data-generator/SKILL.md` |
>
> **Rules files (read once, apply throughout):**
> - `.claude/rules/playwright_rules.md` — Browser setup, locator priority, wait strategy *(source of truth for Playwright)*
> - `.claude/rules/automation_rules.md` — POM, naming, `createLocatorGetter` pattern, spec/data file co-location
> - `.claude/rules/locator_strategy.md` — Framework-agnostic locator stability rules

---

## ⚠️ Execution principles

- **Role:** Act as a Senior Automation Engineer — follow Clean Code + POM
- **All output in English**
- **NEVER guess locators** — inspect real DOM via MCP or Playwright CLI
- **Desktop viewport 1920×1080** for all UI debugging
- ⚠️ **Rule E3 (CRITICAL):** Test FAIL → read logs → analyze → fix → re-run. **DO NOT ask user while fixing.** Ask only when business rules conflict or after 5 auto-heal rounds
- **Artifact `task.md`** — MUST be created to track progress across all steps

---

## Inputs to collect

| Input | How to obtain | Priority |
|---|---|---|
| **Test case file** | Default: output of the `generate-test-cases` skill at `test-cases/<MODULE>/TC_<REQ-ID>.md`. Otherwise the user gives a path or URL (MD / Excel / JSON / CSV) | ⭐ Required |
| **Application URL** | User provides or embedded in TC | ⭐ Required |
| **Credentials** (if login needed) | User provides or use existing fixture | Optional |
| **Tech stack** | User specifies or detect from project | Optional |

If user has not provided enough → ask before starting.

---

## Steps

### Step 1: Initialize, Analyze & Plan (Context & Analysis)

> **Skills used:**
> - `.claude/skills/qa-automation-engineer/SKILL.md` — overall workflow routing + POM rules

1. **Read the test case file:**

   | Source | How |
   |---|---|
   | Default — `generate-test-cases` output | `test-cases/<MODULE>/TC_<REQ-ID>.md`. Over 40 TCs that file is an index — read every `test-cases/<MODULE>/parts/part_NN_*.md` it points to |
   | Other local file (MD / Excel / JSON / CSV) | `Read` |
   | URL (Confluence, Google Sheets…) | `WebFetch` |

2. **Parse each case.** `generate-test-cases` writes one block per case:

   ```
   ### TC-WL-004 · `ui` · covers AC1 · 🔴 High · Exception
   **Verify that closing a location with active assignments is refused…**
   coversAcIds: `ac-7e2dcf63-…`
   | # | Action | Expected |
   Tags: negative, ui
   ```

   Extract per case:

   | Field | Where it is | What it drives |
   |---|---|---|
   | TC ID | heading | `task.md` tracking, spec test title |
   | **mode** | heading, backticked — `ui` · `ui_setup` · `api` · `job` | **routing — item 3 below** |
   | covers + `coversAcIds` | heading, and the `coversAcIds:` line | traceability to the requirement; required if a defect is filed |
   | Risk 🔴/🟡/🟢 · Flow Happy/Alternate/Exception | heading | defect severity, run order |
   | Title | the `**Verify that …**` line | spec test title |
   | Steps | the table — `Action` on every row, `Expected` only where the author put one | script body and its assertions (Step 5) |
   | **Set-up steps** | the leading step(s) with an empty `Expected` — seeding a record, obtaining a token, probing a reference value | **`beforeEach`, not the test body.** They are steps so the Hub shows them to a human runner; in code they stay preconditions |
   | Tags | `Tags:` line | `needs-verify` changes how a failure is handled (Step 6 §3) |

   **There is no `Pre-condition:` field.** A case's starting state is written as its first step(s),
   because Product Hub shows `steps` and would drop a separate line (`generate-test-cases` §Step 4).
   So the first real action is usually step 2 or 3 — keep the TC's own numbers in the `// Step N:`
   comments, and let `beforeEach` carry what the set-up steps describe.

   An older file carrying a `Pre-condition:` line, or a flat table (one row per TC: ID / Summary / Pre-condition / Action / Expected / Priority / Tag), is still accepted — fold its pre-condition in as step 1 and map the rest onto the same fields, treating every case as `ui` unless it clearly calls an API.

3. **Route by `mode` — this workflow automates UI only:**

   | mode | What to do |
   |---|---|
   | `ui` · `ui_setup` | Automate here |
   | `api` | **Out of scope — never open a browser for it.** Collect these TCs and hand them to `/generate-automation-api` (skill `generate-code-for-api`) |
   | `job` | **Out of scope.** Collect them and ask the user how they should be driven |

   Announce the split before Step 2 — e.g. *"12 TC: 9 ui, 3 api → the 3 api TCs go to the API workflow"* — and carry only the UI ones forward.

4. **Collect the file's open items:** every `AMB-xx` row (an assumption the PO has not confirmed) and every TC tagged `needs-verify` (a label, default value or layout nobody actually saw). Both are automated as written, but list them now — if one of them fails later it is a question for the user, not an app defect.

5. **Determine tech stack** (if unclear):

   | Framework | Language | Runner | When |
   |---|---|---|---|
   | Playwright | TypeScript | Playwright Test | Default for web |

6. **Create artifact `task.md`** for progress tracking:
   ```markdown
   # Automation Generation Progress
   - [x] Step 1: Analyze test cases
   - [ ] Step 2: UI recon
   - [ ] Step 3: POM design (type + page + fixture)
   - [ ] Step 3.5: Match the house pattern
   - [ ] Step 4: Test data prep
   - [ ] Step 5: Generate automation scripts
   - [ ] Step 6: Run tests + Auto-heal
   - [ ] Step 7: Cleanup & Delivery (incl. the `Expected` → assertion table)

   ## Test Cases to Automate — ui / ui_setup only
   | TC ID | mode | covers | Risk | Title | Pages | Status |
   |---|---|---|---|---|---|---|
   | TC-WL-001 | ui | AC1 | 🔴 | Verify that a work location is created | WorkLocationPage | ⏳ |

   ## Handed to another workflow
   | TC ID | mode | Where it went |
   |---|---|---|

   ## Open items from the TC file
   | Item | TC | What is unconfirmed |
   |---|---|---|
   ```

---

### Step 2: Autonomous UI Recon

> **Skills used:**
> - `.claude/skills/ui-debug-agent/SKILL.md` — DOM inspection, locator discovery protocol
> - `.claude/skills/smart-locator-agent/SKILL.md` — generate primary + fallback locators

**Recon approach — CLI first, MCP fallback:**

#### Primary: `.recon.spec.ts` (CLI — lower token cost)

Create a temporary recon file, run it, read output, then delete:

```typescript
// src/tests/<module>/<page>.recon.spec.ts
import { test } from '@playwright/test';

test('recon: <page name>', async ({ page }) => {
  await page.goto('<url>');
  await page.setViewportSize({ width: 1920, height: 1080 });

  // Query specific elements — print attributes to stdout
  const elements = await page.locator('<selector>').all();
  for (const el of elements) {
    console.log({
      text:        await el.textContent(),
      role:        await el.getAttribute('role'),
      ariaLabel:   await el.getAttribute('aria-label'),
      placeholder: await el.getAttribute('placeholder'),
      testId:      await el.getAttribute('data-testid'),
      id:          await el.getAttribute('id'),
    });
  }
});
```

```bash
npx playwright test <page>.recon.spec.ts --project=<project> --headed
# Read stdout output → extract locators → delete recon file
```

> `--project` is required: `playwright.config.ts` gives each project its own `testDir` and `storageState`.

> **Delete recon file immediately after** — do not commit to source.

##### ⚠️ A conclusion about the screen needs a picture of the screen

**Before writing any statement about what a screen shows — in the report, in a comment, in a defect
draft — screenshot the element you are measuring and look at it.** `element.screenshot({ path:
'evidence/<REQ-ID>/<state>.png' })`. Attach the file path to the report beside the claim.

A number read from a page that is still painting is not evidence, and an empty string is not an
absence:

| What the recon returned | What it does **not** mean |
|---|---|
| `locator.count()` is 1 | there is one row — the second may still be arriving |
| `innerText()` is `""` | the element is empty — it can hold text `innerText` does not expose |
| a probe failed 3 times | the service is down — it may recover in minutes |
| a Hub field is empty | nothing exists — it may mean nobody tagged it |

When the claim rests on a count, settle it on **two consecutive reads that agree**, and read the
**text** as well: text shows the shape — a continuation row, a missing value, the wrong group —
that a number hides.

> On 2026-10-28 this cost five recon rounds, three reversed conclusions and a defect draft for a
> bug that did not exist. Each was settled afterwards in one step by looking: a screenshot of the
> record header, and a single API call that returned the real error id. Neither took two minutes.

#### Fallback: Playwright MCP

Use MCP only when CLI recon cannot handle the scenario:

| Scenario | Use MCP |
|---|---|
| Unknown page structure — don't know what to query | ✅ |
| Dynamic content / SPA — elements appear after interaction | ✅ |
| iframe / shadow DOM inspection | ✅ |
| Real-time interaction needed to reveal elements | ✅ |
| Known elements — just need to verify a locator | ❌ use CLI |

**MCP sequence** (when used — defined in `.claude/skills/ui-debug-agent/SKILL.md` §MCP Command Sequence):
```
browser_navigate(url)
browser_resize(width=1920, height=1080)
browser_wait_for(page_load)
browser_snapshot()
```

> ⚠️ MCP `browser_snapshot` returns the full accessibility tree — expensive. Use targeted CLI recon first.

**Per-element locator priority** — follow `.claude/rules/playwright_rules.md` §3.

For each page in the test cases:
- `browser_snapshot` → read accessibility tree
- Identify all elements to interact with (inputs, buttons, links, dropdowns, drawers, modals)
- Collect best locator per element — primary + fallback
- Verify by attempting interaction (`browser_click`, `browser_type`)

**Record in Locator Collection table:**

| Page | Element | Action | Primary Locator | Fallback Locator | Verified |
|---|---|---|---|---|---|
| LoginPage | Email input | Type | `getByLabel('Email')` | `#email` | ✅ |
| LoginPage | Submit button | Click | `getByRole('button', {name: 'Login'})` | `button[type=submit]` | ✅ |

**Handle situations:**

| Situation | Action |
|---|---|
| URL blocked / VPN needed | Notify user |
| Login required | Use existing fixture or ask user for credentials |
| Element not found | Snapshot again → try another locator → notify user if DOM changed |
| CAPTCHA / 2FA | Notify user — cannot automate |
| Dynamic content / SPA | `browser_wait_for` specific text before snapshot |

**NEVER guess selectors** — every locator verified on real DOM before Step 3.

---

### Step 3: POM Design

> **Skills used:**
> - `.claude/skills/qa-automation-engineer/SKILL.md` — POM architecture, `createLocatorGetter` pattern, spec/data file co-location rules

> 🚫 **The API code already in this repo is off limits.** Never edit, rename or move anything under `src/api/`, `src/tests/**/api/`, `src/fixtures/**/api/`, or the existing data files the API specs import (`src/data/am/legalEntity.ts`, `orgStructure.ts`, `person.ts`, `workLocation.ts`, `src/data/hr/employment.ts`). UI work adds files beside them; it does not touch them.

A UI test case is **six files, not one**. Create them in this order, at exactly these paths:

```
src/types/<module>/<Entity>.ts                    interface — imported by the factory AND the page
src/data/<module>/json/<name>.json                static data (fixed reference values)
src/data/<module>/<name>Data.ts                   faker factory — note the Data suffix
src/pages/<module>/<Name>Page.ts                  extends BaseTable (table screen) or BasePage
src/fixtures/<module>/ui/app.fixture.ts           register the page object here
src/fixtures/<module>/ui/gatekeeper.fixture.ts    auth + app → exports test, expect
src/tests/<module>/<feature>/ui/<name>Page.spec.ts
```

Two details the existing tree does **not** show, because only API code lives there today — follow the layout above, not what you see next to it:

- the spec sits under a **`<feature>` folder** (`src/tests/am/employees/ui/…`), not flat in `src/tests/am/ui/`
- the data factory carries the **`Data` suffix** (`employeesData.ts`), and static values live beside it in `json/`

**Give the module a Playwright project if it has none.** `playwright.config.ts` drives every run through `--project`, so a module with no project cannot be executed at all. Check `projects[]` for one whose `testDir` covers the spec you are about to write; if there is none, add it beside the others:

```ts
{
  name: "<module>",                       // e.g. admin-management
  testDir: "./src/tests/<module>",
  testMatch: "**/ui/**/*.spec.ts",        // keeps api specs out of this project
  use: {
    ...devices["Desktop Chrome"],
    baseURL: <the module's UI origin, from EnvManager>,
    viewport: null,
    deviceScaleFactor: undefined,
    storageState: `${AUTH_DIR}/erp-admin.json`,
  },
  dependencies: ["erp-setup"],            // so the login runs first
},
```

**Confirm the origin against the running app — do not trust the helper's shape.** `EnvManager.getBaseUrl({ module })` builds `https://{module}.{tenant}.{stage}.{domain}`, but on `dev2` the module is a PATH segment: `https://tenant1.dev2.vizerp.vn/am/account-management`. `EnvManager.getTenantUrl()` returns that tenant origin; the page object then navigates to `/{module}/{route}`. Open the real URL once before wiring the config.

**Add the path aliases** for the module you are creating to `tsconfig.json` — `@pages/<module>/*`, `@data/<module>/*`, `@types/<module>/*`, `@fixtures/<module>/*`, `@components/<module>/*` — following the entries already there. Adding aliases touches no API file.

1. **Type first.** Declare the entity's interface in `src/types/<module>/<Entity>.ts`. The data factory and the page object both import it — never an inline object literal in two places.

2. **List Page classes** to create — one class per page/screen. A screen already owned by another module is **reused, not copied** (`.claude/rules/automation_rules.md` §9).

   **Before writing to a page-object path that already exists, grep who imports it** —
   `grep -rn "<PageName>" src/tests src/fixtures`. If another spec uses it, extend that class and keep
   every existing method signature. Replacing it breaks the other spec **silently**: esbuild does not
   type-check, so the broken spec still lists and still starts.

3. **Generate Page Object classes** (`Write`):

   - `extends BaseTable` for a page with a data table, otherwise `extends BasePage`. **Do not hand-roll what the base already gives you** — this is the real inventory, verified 2026-10-05:

     | From | Methods |
     |---|---|
     | `CommonPage` (`@vizplatform/automation-lib`) | `createLocatorGetter` · `clickWithLog` · `fillWithLog` · `expectVisible` · `navigateTo` · `uploadFile` · `pause` |
     | `BasePage` | `goto(endpoint)` · `getSuccessToast()` · `selectDropdownOption()` · `importFile()` · `listboxOptions` |
     | `BaseTable` | `searchRecord()` · `getRowIndexByUniqueValue()` · `getValuesByColumnAndRow()` · `table` · `searchField` · `recordCount` |

     ⚠️ There is **no `navigateToMenuItem` and no `expectOnPage`** in this project. In ERP 8 those are written per page class on top of `SidebarMenu` / `Header`; the copies of those two components sitting in `src/components/` here were written for the old subdomain-per-module UI and **do not match the current one** (`.ctn-navbar-desktop`, `.ctn-navbar__title` and `.cmp-sidebar__toggle-icon` all resolve to zero elements on `dev2`, and `Header.isTheModuleVisible` tests the hostname for a module that now lives in the path). Until someone rewrites them against the real sidebar, **a page object navigates by URL** — `await this.goto("/am/account-management?tab=INTERNAL")` — and the spec asserts on the breadcrumb instead of a navbar title
   - Locators grouped per surface (page / form / detail / modal), declared with the `createLocatorGetter` pattern — `.claude/rules/automation_rules.md` §8
   - Action methods named after user behaviour, not DOM: `inputEmployeeForm()`, `searchEmployee()` — never `clickAddButton()`
   - **No `expect` anywhere in the page class.** Hand the spec a `Locator` whenever the assertion is about something on screen; return a computed value only when it has to be worked out first; return `boolean` only for a logical state — `.claude/rules/automation_rules.md` §1 has the three priorities

4. **Register the page object in the fixture** — `src/fixtures/<module>/ui/app.fixture.ts`: add it to the `AppFixtures` type and to `appFixtures`, constructing it from `authedPage`. The fixture **only constructs** it; it does not navigate. The spec then imports `test` from `src/fixtures/<module>/ui/gatekeeper.fixture` and destructures the page object. **Never `new XxxPage(page)` inside a spec.**

5. **Spec file organization** (`.claude/rules/automation_rules.md` §9):
   - Tests sharing the same Page Object → same `*.spec.ts` file, separate `test.describe` blocks
   - Do NOT create a new spec file per feature if the entry point is an existing page

6. **Check project structure** — place files correctly, no duplicates.

---

### Step 3.5: Match the house pattern

**There is no finished UI spec in this repo yet** — the UI suite was removed; this workflow writes the first one. So the pattern lives in this document, not in a file to copy, and the first spec written under it becomes the reference for the next.

The reference being reproduced is the **ERP 8** project's UI suite (`D:\54. Automation ERP 8\vizerp-automation-test`): spec titled `<id>: <behaviour>`, every TC step kept as a `// Step N:` comment, assertions marked `// Assertion:`, page objects injected by the fixture, preconditions in `beforeEach`, verification by reading the record back out of the table. Its one rule we deliberately invert is assertion placement — ERP 8 puts `expect` inside `verifyXxx()` page methods; here `expect` lives in the spec (`.claude/rules/automation_rules.md` §1).

The one UI page still in the repo, `src/pages/identity/LoginPage.ts`, is worth reading for **structure only** — grouped locators, `createLocatorGetter`, `fillWithLog` / `clickWithLog`, `isSensitive` on a password field. Do **not** copy its `expectLoggedIn()`: a page method holding `expect` is the old style this workflow replaces.

Self-check before moving on:

- [ ] Type file created and imported by both factory and page
- [ ] Page extends `BaseTable` / `BasePage`, uses the inherited helpers
- [ ] No `expect` in the page class; checks are `isXxx()`, reads are `getXxx()`
- [ ] Page object registered in `app.fixture.ts`; spec imports `test` from `gatekeeper.fixture`
- [ ] Fixture does not navigate — the spec calls `navigateToMenuItem(...)` + `expectOnPage(...)`

---

### Step 4: Test Data Preparation

> **Skills used:**
> - `.claude/skills/test-data-generator/SKILL.md` — generate unique, traceable data for positive/negative/boundary/edge cases

1. **Analyze test data** from test cases — three kinds, handled differently:

   | Kind | Example | How |
   |---|---|---|
   | Must be unique per run | email, username, code | random + traceable (4-part format below) |
   | **Must already exist on the environment** | Office, Level, Employee Type, Country, any dropdown option | read from `src/data/<module>/json/*.json` through `getEnvValue()` (`src/utils/dataUtils.ts`) — **never randomise**, or the test picks a value the environment does not have |
   | Fixed config | URL, tenant | env / config |
   | Data-driven sets | several rows | external JSON/YAML |

   Generators take `overrides?: Partial<T>` last, so a dependent entity inherits its parent's values.

2. **Generate test data utilities** — format defined in `.claude/rules/automation_rules.md` §2 (4-part, supports parallel runs):
   ```
   <prefix>_<testName>_<timestamp>_<random>
   Examples:
   - Email:    auto_login_20260402_A3F2@test.com
   - Username: auto_user_20260402_B7C1
   - Code:     TC_REG_20260402_F3D9
   ```

3. **Data layout** (`.claude/rules/automation_rules.md` §10):
   - Faker factory: `src/data/<module>/<name>Data.ts` — one per spec, **`Data` suffix required**
   - Static reference values: `src/data/<module>/json/<name>.json`, read through `getEnvValue()` from `@utils/dataUtils`. A value that differs per environment is written as a map keyed by env (`{ "tenant1": "New Hire", "allshareUatMlmc": "..." }`); a value that is the same everywhere is written as a plain string and passes through unchanged
   - Do not rename or reshape the existing API data files sitting in the same folders

4. **Sensitive data** (credentials):
   - Read from env variables or fixture files
   - **DO NOT hardcode** in test code
   - **DO NOT read `.env` directly** (security rule — CLAUDE.md)

---

### Step 5: Generate Automation Scripts

> **Skills used:**
> - `.claude/skills/qa-automation-engineer/SKILL.md` — test structure, assertion patterns, independence rules

1. **Create test classes** — related TCs on the same page → one spec file.

   **Spec skeleton:**
   ```typescript
   import { test, expect } from "src/fixtures/<module>/ui/gatekeeper.fixture";

   test.describe("<group>", { tag: ["@smoke"] }, () => {
     let createdData: EntityType;                 // describe scope, so afterEach can see it

     test.beforeEach(async ({ xxxPage }) => {     // preconditions live here, not in the test body
       ...
     });

     test.afterEach(async ({ xxxPage }) => {
       if (!isEmpty(createdData)) await xxxPage.deleteXxx(createdData);   // guard is mandatory
     });

     test("<title per automation_rules §5>", async ({ xxxPage }) => {
       // Step 1: <the TC's step text, verbatim>
       await xxxPage.navigateToMenuItem([MENU.X]);
       await xxxPage.expectOnPage(MENU.X);
       ...
     });
   });
   ```

   **Rules that make the output match the house pattern:**

   - **Keep the TC's steps as comments.** Every step from the test-case file becomes a `// Step N: <text>` comment above the code that performs it; assertions are introduced by `// Assertion: <what it proves>`. Several TC steps may collapse into one page-object call — the comments stay anyway, that is what keeps the spec traceable to the TC
   - **Preconditions go in `beforeEach`**, or in a named helper function at module scope when shared across describes — never inline at the top of the test body. Hold the created data in a `let` at describe scope
   - **`afterEach` cleanup must be guarded** (`if (!isEmpty(x))`); an unguarded delete throws on data that was never created and hides the real failure
   - Page objects come from the fixture; **no `new XxxPage()`, no inline locators** in the spec
   - Navigation is the spec's job, through a page-object method — `await xxxPage.open()`, which wraps `goto("/<module>/<route>")` and waits for the screen's first real element. The spec then asserts on the breadcrumb. Do not reach for `navigateToMenuItem` / `expectOnPage`: they do not exist here (Step 3)

2. **Assertions — driven by the TC's own `Expected` column:**
   - A step **with** an `Expected` → one assertion whose message names that step: `expect(…, "Step 3: location status stays ACTIVE")`
   - A step **without** an `Expected` → action only, no assertion. Do not invent one ("page loads", "button visible") — the TC author left it out deliberately, and a filler assertion is a false signal, not coverage
   - Every TC still ends with ≥1 assertion, and the step that proves the title is always asserted
   - **`expect` is written in the spec, never in the page class**, and always with a message. Prefer the Locator form, which retries: `await expect(p.getSuccessToast(), "toast confirms the record was added").toHaveText("...")`. Use the value form when the data had to be computed: `expect(await p.getEmployeeData(email), "employee row shows what was entered").toMatchObject({...})`
   - **Prove it by reading the record back, not by trusting the toast.** A success toast is a secondary assertion; the real one is: search by the unique field → read the row's named columns (`getValuesByColumnAndRow`) → `toMatchObject` against the data that was entered. Searching also bypasses pagination
   - Use soft assertions when one step checks several points
   - After create/archive/publish: click tab or reload before asserting (list may not auto-refresh)
   - After create: fill Search field to verify new item — bypass pagination

3. **Code principles** (from `.claude/rules/playwright_rules.md` §4 + `.claude/rules/automation_rules.md` §3):
   - No `waitForTimeout()` / `Thread.sleep()` — smart waits only
   - No inline locators in tests — locators live in Page classes
   - Clean imports — no unused imports
   - Tests independent — no order dependency
   - Cleanup/teardown if test creates data

### Step 6: Execution & Auto-Heal (Rule E3)

> **Skills used:**
> - `.claude/skills/ui-debug-agent/SKILL.md` — reopen browser when locator fails, re-snapshot, replace locator
> - `.claude/skills/smart-locator-agent/SKILL.md` — generate replacement locator when old one breaks

1. **Type-check first, then run tests.** `npm run typecheck` is not optional — esbuild strips types
   without checking them, so a missing method reaches runtime as a green `--list`. Then name the
   project and narrow to the new cases with `--grep` rather than re-running every old case in the file:
   ```bash
   npm run typecheck
   npx playwright test <test_file> --project=<admin-management|identity|…> --grep "TC-WL-004" --headed
   ```
   > `playwright.config.ts` gives each project its own `testDir` and `storageState` — a run without `--project` picks up the wrong auth state or no spec at all.

2. **Track results:**

   **If PASS:**
   - Run once more to confirm stability
   - Update `task.md`: TC status → ✅ PASS
   - Remove debug logs, commented code

    **If FAIL → Classify error type immediately (round 1):**

   | Error type | Cause | Action |
   |---|---|---|
   | **Assertion mismatch** (`toMatchObject`, `toHaveText`, `toEqual`, `toContain`) | App returns wrong data/UI | → **Jira bug flow** (see §4 below) |
   | Element not found | Automation — locator broken | `.claude/skills/ui-debug-agent/SKILL.md`: snapshot → `.claude/skills/smart-locator-agent/SKILL.md`: new locator |
   | Click intercepted | Automation — overlay timing | Wait for overlay → retry |
   | Timeout | Automation — slow load | Increase timeout or add wait condition |
   | Navigation error | Automation — URL/redirect | Check URL, page load |
   | Test data conflict | Automation — duplicate data | `.claude/skills/test-data-generator/SKILL.md`: new unique data |
   | Import/compile error | Automation — code error | Fix imports, class names |

   **Auto-heal loop for technical failures (max 5 rounds):**
   ```
   WHILE technical failure AND round ≤ 5:
     1. Fix code
     2. Re-run test
     3. Log to task.md: "Round N: Fixed [what] → [result]"
   If still fail after round 5 → Jira bug flow (§4)
   ```

3. **Defect flow — Product Hub only:**

   > Defects go to Product Hub via `log_defect`. The project has a Jira board (VA2) but it is **not** used for automated test failures right now — do not open Jira tickets from this workflow.

   **Trigger conditions:**
   - Assertion mismatch still present after a round-2 re-run with **no code change** → an app defect, not flakiness
   - Any failure still present after 5 auto-heal rounds

   **Two failures that are NOT defects — stop and ask the user instead of filing:**
   - A TC tagged `needs-verify` — its expected value was never confirmed against a design or a running system, so the TC may simply be wrong
   - A TC resting on an open `AMB-xx` — the assumption behind it has not been settled

   **Draft first, file second.** This is the one place Rule E3 does not apply: show the user the complete draft and wait for them to approve *the wording*, not just the decision to file.

   ```
   requirement: <REQ-ID, e.g. HR-F03-R14>
   title:       <one line: what is wrong>
   severity:    blocker | major | minor   (🔴 TC → blocker or major · 🟡 → major · 🟢 → minor)
   surface:     ui
   caseId:      <the Product Hub case id, if this TC was submitted there — otherwise omit>
   steps:       1. <pre-condition>
                2. <action steps from the TC>
   description: Expected <the step's Expected from the TC> — got <actual from the test output>.
                <the exact assertion error, one or two lines>
   buildRef:    <commit / deploy under test>
   ```

   Keep `description` to observed vs expected plus the error — no root-cause narrative.

   Only after the user approves → call `log_defect`. Then update `task.md`: TC status → ❌ FAIL (defect `rd-xxxx`).

   **Run results and evidence** — `record_run` files one pass/fail per Product Hub case id, `record_evidence` files the failing observation itself. Both are write-backs: offer them, never call them unasked.

4. **⚠️ Rule E3 — DO NOT ask the user while fixing a technical failure.** Ask when:
   - Server / app inaccessible
   - A defect draft is ready to file — always (§3)
   - A `needs-verify` or `AMB`-dependent TC fails
   - The TC's business rule conflicts with what the app actually does

5. **Verify stability** — test must PASS **twice in a row**:
   ```bash
   npx playwright test <test_file> --project=<project> --grep "<TC IDs>" --repeat-each=2 --retries=0
   ```

---

### Step 7: Cleanup & Delivery

> **Skills used:**
> - `.claude/skills/review-and-refactor/SKILL.md` — run it over the generated code before reporting; it enforces `automation_rules.md` (POM, naming, test data, assertions, independence)
> - `.claude/skills/qa-automation-engineer/SKILL.md` — Definition of Done checklist (CLAUDE.md §"Cleanup & Delivery")

1. **Code cleanup** (mandatory before delivery):
   - [ ] Remove `console.log()` / `print()` / temporary debug logs
   - [ ] Remove unused locators
   - [ ] Remove commented-out code
   - [ ] No `waitForTimeout()` / `Thread.sleep()`
   - [ ] No hardcoded test data (email, password, IDs)
   - [ ] Clean imports — no unused imports

2. **Update `task.md`** with final results:
   ```markdown
   ## Results
   | TC ID | covers | Title | Status | Stability | Notes |
   |---|---|---|---|---|---|
   | TC-WL-001 | AC1 | Verify that a work location is created | ✅ PASS | 2/2 stable | — |
   | TC-WL-002 | AC2 | Verify that a duplicate code is refused | ❌ FAIL | — | defect `rd-9bf697be` |
   | TC-WL-003 | AC3 | Verify that the close button reads "Close" | ⚠️ ASK | — | `needs-verify` — not filed |

   ## Files Created
   - src/pages/login.page.ts
   - src/pages/dashboard.page.ts
   - src/data/login.data.ts
   - src/tests/login.spec.ts
   ```

3. **`Expected` → assertion table — mandatory, one row per `Expected` in every TC automated:**

   | TC | Step | `Expected` from the TC | Asserted by | |
   |---|---|---|---|---|
   | TC-EMP-004 | 4 | `ORG_UNIT · WORK_LOCATION_A · Since {START_DATE}` | `toContainText(orgUnit)`, `toContainText(workLocation)`, `toContainText("Since …")` | ✅ |
   | TC-EMP-004 | 5 | the line carries `WORK_LOCATION_A`, not `WORK_LOCATION_B` | `toContain(workLocation)` + `not.toContain(secondState)` | ✅ |
   | TC-WL-003 | 2 | the close button reads "Close" | — | ⚠️ **gap**: the control is not built; `needs-verify`, not filed |

   **Every `Expected` becomes an assertion, or becomes a row marked ⚠️ gap with the reason.** A
   check the requirement names is never quietly narrowed, and never explained away in a code
   comment — the comment is invisible to the person reading the report, so the coverage looks whole
   when it is not.

   Before writing that something **cannot be built**, check both and name both checks in the row:
   - **the service layer** — does the payload already take the field? (`grep` the service class)
   - **the environment** — does the data already exist? (call the list endpoint)

   > "No helper exists in this repo" is a fact about the repo, not about the system. On 2026-10-28
   > TC-EMP-004 dropped its org-unit assertion on exactly that reasoning; `createAssignment` already
   > accepted `orgUnitId`, `OrgStructureService.createUnit()` existed, and the tenant held 1210 org
   > units. The omission reached the report only as a code comment.

   An assertion that **cannot fail** is a gap too: `not.toContainText(X)` against an element that is
   empty passes whatever the build does. Pair every negative check with the positive one that makes
   it meaningful.

4. **Report** to user:
   - Totals: X PASS / Y FAIL / Z SKIP, plus the TCs handed to another workflow and the ones left as open questions
   - **The `Expected` → assertion table above**, gaps first
   - **Every screenshot the recon took**, by path, beside the claim it settles — a statement about a screen with no picture behind it is an inference, and says so
   - List of files created/modified
   - Defects filed (Product Hub ids), and TCs still waiting on an answer
   - Known issues / limitations
   - Locator Collection table (reference)

5. **Delete `task.md`** after the report is delivered:
   ```bash
   rm task.md
   ```
   > `task.md` is a temporary progress artifact — it must not be committed to source. Remove it as the final action of every run.

---

## Output

- **Page Object classes** — one file per page, locators verified from DOM
- **Test classes** — complete automation scripts, stably PASS twice
- **Test data utilities** — generators for unique + traceable data (4-part format)
- **Locator Collection table** — all elements + primary/fallback locators
- **Results report** — PASS/FAIL/SKIP summary, with each TC traced back to its `covers` AC
- **Handoff list** — `api` / `job` TCs this workflow did not automate
- *(No `task.md` — deleted after delivery)*
