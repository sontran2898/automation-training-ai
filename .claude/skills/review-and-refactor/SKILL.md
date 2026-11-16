---
name: review-and-refactor
description: Review and refactor Playwright automation code after it passes locally,
  before merging. Enforces this project's rules — POM and assertion placement, naming
  and test titles, traceable data, locator patterns, and the API spec conventions.
  Use when the user says "review and refactor", "clean up the test", "prepare to
  merge", "finalize the test code", or runs the final step of
  /generate-automation-from-testcases or /generate-automation-api.
---

# Review & Refactor

Final gate before merge. The test has **PASSED** locally — now review it against
`.claude/rules/automation_rules.md` and `.claude/rules/api_rules.md`, and return a
clean, commit-ready version.

Run this **after** the test passes. Do not refactor a failing test — fix it first.

## 0. Does it actually compile

- [ ] **`npm run typecheck` is green.**

This is first because it is the one check nothing else catches. Playwright transpiles
with esbuild, which strips types without checking them: a call to a method that does
not exist still compiles, and `--list` still prints every test. Only `tsc --noEmit`
sees it. **A green `--list` is not evidence the code compiles.**

> On 2026-10-13 `EmployeeDetailPage` was overwritten and the seven methods
> `addEmployee.spec.ts` called went with it. `TC-AE-001` and `TC-AE-010` broke at
> runtime and nobody noticed for three days.

## 1. Remove debug artifacts

- [ ] No `console.log` left from debugging
- [ ] No commented-out code — keep comments that explain, delete code that is parked
- [ ] No unused variables, locators or imports
- [ ] No `.recon.spec.ts` file left in `src/` — recon files are deleted after use

## 2. Architecture & POM

- [ ] Locators and UI actions in the page class; test logic in the spec
- [ ] **No `expect` anywhere in a page class.** A `verifyXxx()` holding an `expect`
      is the anti-pattern — rename it `isXxx()` / `getXxx()` and move the `expect`
      into the spec
- [ ] What the page hands back follows the three priorities:
      **1** a `Locator` whenever the assertion is about something on screen ·
      **2** a computed value only when it must be worked out first ·
      **3** a `boolean` only for a logical state.
      If a Locator can be returned, return the Locator — `expect(locator)` retries,
      normalises whitespace and prints the real text on failure
- [ ] A pure wait is named `waitForXxx()`, and decides nothing about pass or fail
- [ ] Locators use `(page: Page) => page.locator(...)` for `createLocatorGetter`;
      never `() => this.page.locator(...)`
- [ ] **A page object another spec imports was extended, not replaced.** Before
      writing to an existing path under `src/pages/`, `grep -rn "<PageName>" src/tests
      src/fixtures` — if anything uses it, keep every existing method signature
- [ ] Tests sharing a page object live in the same spec file, as separate
      `test.describe` blocks
- [ ] `test.describe.configure({ mode: "serial" })` is the **first line inside** the
      describe callback, never above it — above it silently serialises the whole file
      and reports later tests as "did not run"

## 3. Test data

- [ ] Every unique field is generated: `<prefix>_<testName>_<timestamp>_<random>`
- [ ] **Environment-dependent values are not randomised.** A dropdown value that must
      already exist on the environment — Office, Level, Employee Type, Country — is
      read from JSON through `getEnvValue()`. Randomising it picks a value the
      environment does not have and the test fails for the wrong reason
- [ ] Data factories live in the `src/data/` file that serves that page, and take
      `overrides?: Partial<T>` last
- [ ] Dates come from `daysFromToday()`, not hardcoded

## 4. Stability and assertions

- [ ] No `waitForTimeout`, no `setTimeout`, no fixed delay anywhere
- [ ] Every test ends with an assertion, and every assertion carries a message
      saying what it is proving
- [ ] Each test is independent — no order dependency, no shared mutable state
- [ ] A pre-condition may be seeded through the API; **a step the case names is
      performed the way the case says**, through the surface under test

## 5. Naming and test titles

- [ ] Page class `PascalCase + Page`, spec `kebab-case.spec.ts`, locators
      `lowerCamelCase`
- [ ] **Test title carries the right identifier for where the case came from:**

| Case from | Title |
|---|---|
| Product Hub | `{REQ-ID} / AC{n} / {caseId}: {behavior}` |
| Jira / Xray | `{xrayID}: {behavior}` |

  `AC{n}` is the reading label and is **dropped** when the case maps to no single
  criterion — never guess one. `{caseId}` is the `uc-…` id once the case is on the
  Hub, otherwise the local `TC-…` id. The `Verify that ` prefix belongs to the Hub
  title field only, not to the code title.

- [ ] No invented placeholder ids

## 6. API specs only

- [ ] No Page Object layer — Schema · Service · Fixture · Spec, nothing else
- [ ] The spec imports `test` from the module's `app.fixture`, never from
      `@playwright/test`
- [ ] **Every test asserts the real status code**, not only the schema:
      `expect(result.httpStatus, "<why>").toBe(201)` on the success path.
      The envelope's own `code` field is the app's self-report and can diverge from
      the transport status — it is never a substitute
- [ ] Error path checks the status, not just the message:
      `const error = await svc.method(...).catch(e => e)` then
      `expect((error as ApiError).status).toBe(422)`
- [ ] No service host hardcoded in a Service or fixture — resolved through `EnvManager`

## 7. Documentation

- [ ] Comments explain **why**, where the reason is not obvious from the code
- [ ] A step that had to go through the API because the screen is unbuilt says so
      in a comment, naming what is missing

---

Return the final, polished version, ready to commit. If any box above cannot be
ticked, say which one and why rather than ticking it.
