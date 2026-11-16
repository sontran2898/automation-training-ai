# Playwright-Specific Rules

> Use when setting up and running automation with Playwright (TypeScript).

## 1. Browser Setup (MANDATORY)

- **Debug viewport:** All UI debugging **must** use a desktop viewport: **`1920×1080`**.
- **Playwright MCP — resize is mandatory:** When using Playwright MCP for UI debugging, **always** call `browser_resize(width=1920, height=1080)` **immediately after** opening the browser (after the first `browser_navigate`). Do not skip this step.
  ```
  Required order:
  1. browser_navigate(url) → open page
  2. browser_resize(width=1920, height=1080) → set viewport
  3. browser_snapshot() or browser_take_screenshot() → start inspection
  ```
- **Headed mode:** Use a visible browser (headed) while setting up and debugging tests.
- **Headless mode:** Allowed only when:
  - Tests have passed 100% in headed mode, or
  - Running in the default CI/CD pipeline

## 2. Development Workflow & Finding Elements

- Prefer **Playwright MCP** to open the browser and interact with the target page.
- **Inspect the real DOM:** Verify and capture selectors from the live browser DOM.
- **Never:**
  - Guess locators
  - Copy locators from old code without verifying
  - Rely on URLs or docs without confirming on the real UI

## 3. Playwright Locator Priority

**A `data-testid` wins when one exists.** It was put there by a developer for exactly this purpose, it
survives copy changes and re-layouts, and it does not care whether the control is an `<input>` or a
`<div>`. Reach for a semantic locator only where no test id is offered.

1. `getByTestId()` — whenever the element carries `data-testid`
2. `getByRole()` — semantic elements (button, link, heading, combobox …), with the accessible name
3. `getByLabel()` — labeled form fields with no test id
4. `getByPlaceholder()` — when placeholder text is the main cue
5. `getByText()` — unique text content
6. `locator("css")` — fallback when nothing better applies

Why the test id goes first here, from the Add employee screen (2026-10-06):

- `Gender` and `Identifier Type` are rendered as `<div>`, not `<input>`, so **`getByLabel` cannot reach
  them at all** — there is no label-to-control relationship to follow.
- The labels carry their required marker in the text (`"Legal first name *"`), so a label lookup has to
  match loosely, and a loose match collides as soon as a screen repeats a field name in two sections.
- The ids are screen-scoped and descriptive (`add-employee-first-name-field`,
  `add-employee-continue-button`), not generated hashes.

The one control on that screen with **no** test id is the phone country selector; it is reached by
`getByRole("combobox", { name: "Country or region" })` — rule 2, which both rule files already agreed on.

Examples:
```typescript
// Good — semantic locators
page.getByRole('button', { name: 'Sign in' })
page.getByLabel('Email')
page.getByPlaceholder('Enter password')

// Bad — raw XPath/CSS when a semantic option exists
page.locator('//button[@class="btn-login"]')
page.locator('.form-input:nth-child(2)')
```

## 4. Wait Strategy

**Forbidden:**
- `page.waitForTimeout()` — hard sleep
- `await new Promise(r => setTimeout(r, N))` — ad-hoc delays
- Any fixed-time wait

**Use instead:**
- Playwright’s built-in auto-waiting
- Web-first assertions:
  ```typescript
  await expect(locator).toBeVisible();
  await expect(locator).toBeEnabled();
  await expect(locator).toHaveText('Success');
  await expect(page).toHaveURL(/dashboard/);
  ```
- Use `waitForSelector()` (or locator `waitFor`) only when `expect()` cannot cover an unusual case

## 5. Test Structure

```typescript
test.describe('Module name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: navigate, login...
  });

  test('LMSBIZ-1234: describes the behavior under test', async ({ page }) => {
    // Arrange: page objects, data
    // Act: user actions
    // Assert: outcomes
  });
});
```

- Every test block must include a **clear assertion**
- Use `test.describe` to group tests by module
- Use `beforeEach` / `afterEach` for setup and teardown
