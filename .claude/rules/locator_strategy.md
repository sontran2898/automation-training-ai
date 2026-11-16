# Locator Selection Strategy (All Frameworks)

> Locator stability and readability largely determine how healthy an automation framework is.
> Core principle: **Never** target elements using DOM structure tied to styling. Prefer attributes with clear meaning.

## 1. Master Priority Map

Priority order (highest to lowest):

1. **Dedicated test attributes** (`data-testid`, `data-test`, `data-qa`) — when the application offers
   one, it is the locator. It is there for this purpose and survives copy and layout changes.
2. Accessibility / ARIA attributes (semantic, screen-reader friendly)
3. Strong identifiers (`id`, `resource-id`, `name`)
4. Framework-specific semantic APIs (Playwright: `getByRole`, `getByLabel`, …)
5. CSS selector
6. XPath (last resort)

> Settled 2026-10-06. This file and `playwright_rules.md` §3 used to rank `data-testid` differently —
> second here, fifth there. They now agree: a test id first, a semantic locator where none is offered.

## 2. Stability Rules

Every locator must:

- Match **exactly one** element in scope (unique in scope).
- Survive UI refactors—not break when layout changes (extra wrapper divs, flex changes).

**Strictly avoid:**

- Dynamic / hashed CSS classes (e.g. `css-1n2xyz-btn`)
- `nth-child` / `nth-of-type` when a better option exists
- Auto-generated IDs from the framework
- Positional absolute XPath (e.g. `//div[3]/div[2]/form/button`)

## 3. Locator Verification Workflow

Before committing a locator to code, verify:

1. Does it match **exactly one** element in the DOM?
2. Is that element the one users actually interact with? (not a shadow overlay)
3. After reload / re-navigation, does it still resolve correctly?
4. Across page states (loading, loaded, with data, empty)—does it stay stable?

## 4. Framework-Specific Locators
- Playwright: `.claude/rules/playwright_rules.md` (Section 3)
