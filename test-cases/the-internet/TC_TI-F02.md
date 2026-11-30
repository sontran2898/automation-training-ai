# TI-F02 — The Internet (Herokuapp) screenshots, frames and JavaScript dialogs

> **Surface:** `ui`. Source: Hang's sample test-case list (TC23–TC28). Numbering, wording and data are kept exactly as in the source list.
> The source list has no acceptance criteria, so `covers` is `n/a` and risk/flow are set uniformly (Medium / Happy).
> TC23 names no page and no browser step. Decision by the owner: it runs on TodoMVC (https://todomvc.com/examples/react/dist/),
> and steps 5-6 are followed as written (a test that really fails, a screenshot on failure, then the check).

---

### TC23 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Screenshot utilities**
| # | Action | Expected |
|---|---|---|
| 1 | Take a full-page screenshot and save as screenshot.png | |
| 2 | Verify screenshot.png exists on disk and includes below-fold content (not just viewport) | screenshot.png exists on disk and includes below-fold content, not just the viewport |
| 3 | Take an element-only screenshot of any <h1> and save as element.png | |
| 4 | Verify element.png exists on disk and contains only that element | element.png exists on disk and contains only that element |
| 5 | Write a test that fails intentionally, and capture a screenshot named failure-<test-title>.png on failure | |
| 6 | Verify the failure screenshot file is created AND the test still reports as failed (not silently passed) | The failure screenshot file is created and the test still reports as failed, not silently passed |

Tags: ui

### TC24 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that Frame - Nested frames**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/nested_frames | |
| 3 | Verify frame-left displays text "LEFT" | frame-left displays text "LEFT" |
| 4 | Verify frame-middle displays text "MIDDLE" | frame-middle displays text "MIDDLE" |
| 5 | Verify frame-right displays text "RIGHT" | frame-right displays text "RIGHT" |
| 6 | Verify frame-bottom displays text "BOTTOM" | frame-bottom displays text "BOTTOM" |

Tags: ui

### TC25 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that JavaScript Alert - Accept alert**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/javascript_alerts | |
| 3 | Click on "Click for JS Alert" button | |
| 4 | Verify alert message is "I am a JS Alert" | Alert message is "I am a JS Alert" |
| 5 | Accept the alert | |
| 6 | Verify result text "You successfully clicked an alert" is visible | Result text "You successfully clicked an alert" is visible |

Tags: ui

### TC26 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that JavaScript Confirm - Cancel**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/javascript_alerts | |
| 3 | Click on "Click for JS Confirm" button | |
| 4 | Verify confirm message is "I am a JS Confirm" | Confirm message is "I am a JS Confirm" |
| 5 | Dismiss (Cancel) the confirm | |
| 6 | Verify result text "You clicked: Cancel" is visible | Result text "You clicked: Cancel" is visible |

Tags: ui

### TC27 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that JavaScript Confirm - OK**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/javascript_alerts | |
| 3 | Click on "Click for JS Confirm" button | |
| 4 | Verify confirm message is "I am a JS Confirm" | Confirm message is "I am a JS Confirm" |
| 5 | Accept (OK) the confirm | |
| 6 | Verify result text "You clicked: Ok" is visible | Result text "You clicked: Ok" is visible (the page writes "Ok"; the source list said "OK", changed to follow the page) |

Tags: ui

### TC28 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that JavaScript Prompt - Enter text**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://the-internet.herokuapp.com/javascript_alerts | |
| 3 | Click on "Click for JS Prompt" button | |
| 4 | Verify prompt message is "I am a JS prompt" | Prompt message is "I am a JS prompt" |
| 5 | Enter text "Hello World" and accept the prompt | |
| 6 | Verify result text "You entered: Hello World" is visible | Result text "You entered: Hello World" is visible |

Tags: ui
