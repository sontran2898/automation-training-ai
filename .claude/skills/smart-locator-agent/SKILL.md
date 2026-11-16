---
name: smart-locator-agent
description: Skill for generating stable, maintainable UI automation locators—supports Playwright, Selenium, and Appium.
---

# Smart Locator Agent

Purpose: Generate stable and maintainable locators for UI automation.

Applicable frameworks:

- Playwright

---

## When to Use

Use this skill when:

- Generating locators for new UI elements
- Reviewing existing locators for stability
- Migrating locators between frameworks

---

## Responsibilities

The agent must:

1. Inspect the DOM or mobile UI hierarchy (NEVER guess)
2. Identify stable attributes
3. Generate a reliable locator
4. Validate locator uniqueness
5. Provide fallback locator if primary is fragile

---

## Locator Priority

> Defined in rules files — single source of truth. Do not duplicate here.
>
> - **Generic priority:** `.claude/rules/locator_strategy.md`
> - **Playwright priority:** `.claude/rules/playwright_rules.md` §3

---

## Playwright Locators

> Priority order and examples defined in `.claude/rules/playwright_rules.md` §3.
> Read that file — do not copy the list here.

---

## Validation Rules

Before using a locator, ensure:

- [ ] It matches exactly one element
- [ ] The element is visible and interactable
- [ ] It is stable across page reloads
- [ ] It survives cosmetic DOM changes (layout, styling)
- [ ] It does NOT use dynamic class names or positional xpath

---

## Output Format

When generating locators, provide:

1. **Primary locator** — The best, most stable option
2. **Fallback locator** — Alternative if primary breaks
3. **Reasoning** — Why this locator was chosen

---

## Rules References

- `.claude/rules/locator_strategy.md` — Master locator priority map
- `.claude/rules/playwright_rules.md` — Playwright-specific locator rules