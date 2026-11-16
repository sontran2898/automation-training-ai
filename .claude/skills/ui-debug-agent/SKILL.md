---
name: ui-debug-agent
description: Skill for inspecting web/mobile applications with browser tools, analyzing DOM elements, finding stable locators, debugging UI automation failures, and supporting Page Object generation.
---

# UI Debug Agent

## Description

Specialized skill that helps the agent inspect web/mobile applications in a real browser, analyze the DOM, collect stable locators, and debug UI automation issues.

Agent can:

- Open a real browser and navigate to any URL
- Inspect DOM elements—identify attributes, hierarchy, and state
- Collect stable locators for Playwright
- Debug automation failures (element not found, click intercepted, timeout)
- Capture UI state (snapshot, screenshot) for analysis
- Analyze dynamic content, iframes, shadow DOM, and SPA navigation

---

## When to Use

Use this skill when you need to:

- **Explore the UI** of a new web page or module
- **Find a locator** for a specific element
- **Debug** automation failures caused by UI changes
- **Verify** that a locator works against the real DOM
- **Analyze the DOM** to understand UI structure (forms, tables, modals)
- **Capture evidence** (screenshots) for test reports

Trigger keywords: "inspect UI", "find locator", "debug element", "open browser and check", "inspect DOM"

---

## MCP Command Sequence (MANDATORY)

When using Playwright MCP to debug UI, **always** follow this order:

```
1. browser_navigate(url)           → Open page
2. browser_resize(1920, 1080)      → Desktop viewport
3. browser_wait_for(text/time)     → Wait for page load
4. browser_snapshot()              → Collect DOM (for analysis + locator discovery)
5. browser_click/type/hover(ref)   → Interact (if needed)
6. browser_take_screenshot()       → Capture image (evidence on failure or at milestones)
```

### Important rules:

| Rule | Details |
|---|---|
| **Do NOT navigate again** if already on the correct page | Avoid accidental reloads |
| **Always resize** right after navigate | `browser_resize(1920, 1080)` — ensure desktop viewport |
| **Always wait** before snapshot | Wait until the page has finished loading |
| **Use snapshot for analysis** | Snapshot returns the accessibility tree—fast, accurate, includes `ref` for interaction |
| **Use screenshot for reporting** | Screenshot is an image—use when visual evidence is needed |

---

## Snapshot vs Screenshot

| | `browser_snapshot` | `browser_take_screenshot` |
|---|---|---|
| **Returns** | Accessibility tree (text + ref IDs) | Image (PNG/JPEG) |
| **Purpose** | Analyze DOM, find locators, identify elements | Visual evidence, reports, layout debugging |
| **When to use** | ⭐ Always before interaction | Only on failure or important milestones |
| **Has ref for interaction** | ✅ Yes—use ref for click/type/hover | ❌ No—image only |
| **Speed** | Fast | Slower |

**Rule:** Prefer `snapshot` for analysis; use `screenshot` for evidence.

---

## UI Inspection Workflow

### 1. Open & prepare the page

```
browser_navigate → target URL
browser_resize → 1920 × 1080
browser_wait_for → wait for a page-loaded indicator (text or time)
```

If the page requires login:

- Ask the user for credentials **or** use an existing project fixture
- **Do NOT read `.env` directly** (security rule)

### 2. Collect DOM structure

```
browser_snapshot → accessibility tree
```

From the snapshot, identify:

- **Main elements:** buttons, inputs, links, headings, tables, dropdown
- **Important attributes:** role, name, label, placeholder, testid, data-testid
- **Hierarchy:** parent → child relationships
- **State:** visible, enabled, disabled, checked, expanded

### 3. Determine locators

For each element that needs a locator, apply the **priority order** from `.claude/rules/playwright_rules.md` §3.

> Follow `.claude/rules/playwright_rules.md` §3 for full priority order and examples.


### 4. Verify locator

After choosing a locator, **you must verify** on the real DOM:

```
browser_snapshot → find element by ref
browser_click/type(ref) → try interaction
browser_snapshot → confirm outcome
```

**A locator is acceptable when:**

- [ ] Unique on the page (matches exactly one element)
- [ ] Stable across reloads
- [ ] Does not rely on dynamic classes (`css-xxx`, `sc-xxx`, `MuiXxx-root`)
- [ ] Does not use positional XPath (`//div[3]/button[2]`)
- [ ] Does not depend on auto-generated attributes

---

## Special situations

### Page requires login

- Use an existing project login fixture or ask the user for credentials
- **Do NOT read `.env` directly**
- After login, navigate to the page to inspect

### Modal / dialog / popup

- Modals are usually overlays on the main page
- `browser_snapshot` will show modal content in the accessibility tree
- Interact with modal elements using refs from the snapshot
- Wait for modal animation to finish before interacting

### Iframe

- `browser_snapshot` may not show iframe content
- Use `browser_evaluate` to read inside the iframe, e.g.:
  ```javascript
  () => document.querySelector('iframe').contentDocument.body.innerHTML
  ```
- Or use Playwright frame locators: `page.frameLocator('#iframe-id')`

### Shadow DOM

- Playwright `locator()` pierces shadow DOM automatically
- `browser_snapshot` may or may not show shadow content depending on MCP version

### Dynamic content (SPA / AJAX)

- Wait for content with `browser_wait_for(text)` before snapshot
- If content loads lazily → scroll down first, then snapshot
- If content changes over time → take multiple snapshots

### Tables / lists (repeated elements)

- Define a locator pattern for row/cell
- Use `nth()` or `filter()` to target a specific element
- Playwright example: `page.getByRole('row').filter({hasText: 'John'}).getByRole('button', {name: 'Edit'})`

### Covered elements (overlay / toast)

- Check z-index, opacity, visibility in the DOM
- Wait for overlay to disappear: `browser_wait_for(textGone: 'Loading...')`
- If a toast covers a button → wait for the toast to dismiss

---

## Anti-patterns (FORBIDDEN)

| ❌ Wrong | ✅ Right | Reason |
|---|---|---|
| Guess locator from feature name | Inspect real DOM, then pick locator | Locators stay accurate |
| Use screenshot to pick locator | Use snapshot (accessibility tree) | Snapshot has refs; screenshot does not |
| Copy locator from old code without verify | Always verify on the current browser | DOM may have changed |
| Use dynamic class `.css-1abc` | Use role / label / testid | Dynamic classes change per build |
| Use positional XPath `//div[3]` | Use relative XPath or CSS | Positional XPath breaks easily |
| Take screenshots continuously | Screenshot only on failure or milestone | Wastes resources, slower |
| Navigate again when already on the right page | Navigate only when changing URL | Avoid unnecessary reloads |

---

## Output

This skill may produce:

- **Locator recommendations** — primary + fallback table per element
- **DOM analysis** — element structure, attributes, state, hierarchy
- **Page Object suggestions** — class structure suited to the inspected page
- **Screenshots** — visual evidence at milestones
- **Debug findings** — root cause of element not found / click failure + fix

---

## Rules references

The agent **must** follow the detailed rules in:

- `.claude/rules/locator_strategy.md` — Master locator priority map
- `.claude/rules/playwright_rules.md` — Playwright browser setup and locator rules
- `.claude/rules/automation_rules.md` — General automation best practices
