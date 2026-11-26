# Automation Training (AI) — Project Overrides

> **READ THIS FIRST. The rules below come from the company framework (QC-AI-Blueprints and the vizplatform
> automation-framework template). Where this section disagrees with them, THIS SECTION WINS.**

## Purpose of this project

Training exercise: re-automate the same 22 sample test cases (TC01–TC22) that were first written by hand
in a separate project (`automation-training`), this time by following the company skills, rules and
workflow. The result will be compared with the hand-written version. Be honest about every result.

- Test cases: `test-cases/the-internet/TC_TI-F01.md` (TC01–TC14), `test-cases/todomvc/TC_TODO-F01.md` (TC15–TC22)
- Target sites are public demo pages (the-internet.herokuapp.com, todomvc.com, a JS Bin page), not VizERP
- Browser: **Google Chrome** (`channel: 'chrome'`). Playwright projects: `the-internet` and `todomvc`.
  Run with `pnpm test`, `pnpm test:the-internet` or `pnpm test:todomvc`

## Differences from the VizERP framework (apply these instead of the VizERP details)

- **Framework structure is in place.** Page objects extend `BasePage` (`@pages/base/BasePage`, built on
  `@vizplatform/automation-lib`) and use `createLocatorGetter`. Specs import `test` and `expect` only from the
  site's `ui/gatekeeper.fixture`. Follow the existing pages as the pattern.
- **No login, no modules, no `storageState`.** The sites are public, so the gatekeeper builds on the plain
  `page` and there is no auth fixture. `EnvManager` exists but is not used yet.
- **Layout:** `src/pages/<site>/*Page.ts`, `src/fixtures/<site>/ui/{app,gatekeeper}.fixture.ts`,
  `src/data/<site>/<page>.ts`, specs in `src/tests/<site>/<feature>/ui/P<n>-<suite>.spec.ts`.
  The old VizERP code is in `_vizerp-src/` (local only) for reference — do not import from it or edit it.
- **Test data lives in `src/data`**, not inside specs. The TodoMVC footer reads `N items left!` (the app adds the
  exclamation mark), so footer checks use "contains".
- **No Product Hub, no Jira.** `log_defect`, `record_run`, `record_evidence` and the Jira board do not apply.
  When a test fails because of the application, **report it in chat** (test id, expected, actual, error line)
  and stop — do not file anything anywhere.
- **Do not tune a test to make it pass.** If the site behaves differently from the test case (a missing file,
  a blocked page, wrong data, an element that does not exist), report the mismatch. A red result that the
  application caused is a valid result for this exercise.
- Test-case wording and report text: English. Replies to the user: Vietnamese is fine.
- `pnpm typecheck` must be green before reporting. Never read `.env`.
- Upload data for TC07 is `download/bb.txt` (already in the repo). Downloaded files go to `download/` too.

# CLAUDE AI - GLOBAL AUTOMATION AGENT RULES

> **Scope:** Applies to all test automation work done by Claude in this project.
> **Goal:** Produce test scripts that are effective, stable, easy to debug, scalable, and CI-friendly.

---

## 🔐 Security & Credentials (HIGHEST PRIORITY — READ FIRST)

> ⚠️ **This rule applies as soon as a task starts. The AI must read and follow it before any authentication-related action.**

### ❌ Do not read `.env` directly

The AI **must not** use any tool (`view_file`, `read_url_content`, `run_command`, `grep`, etc.) to read `.env` for the purpose of obtaining credentials (username, password, token, API key, …).

> **Reason:** `.env` holds sensitive secrets. Reading it risks exposing them in logs, chat history, or AI artifacts.

---

## Browser Rules (MANDATORY)

> Full rules: `.claude/rules/playwright_rules.md`

### Viewport & Mode

- All UI debugging: **desktop viewport `1920×1080`**, **headed** browser
- Headless: allowed only after tests pass on real UI; CI/CD default

### 🔄 Required Debug Order (Playwright MCP)

When using Playwright MCP for UI debugging, **always** follow this order:

```
navigate → resize(1920×1080) → wait_for(page_load) → snapshot → interact → screenshot(on_fail)
```

* **Do not** call `browser_navigate` again if you are already on the correct page — avoids accidental reloads
* **Always** call `browser_resize(width=1920, height=1080)` right after `browser_navigate`
* **Always** confirm the page has finished loading before snapshot or interaction

### 📸 Screenshot & Snapshot

* Use **`snapshot`** to analyze the DOM and define locators
* Use **`screenshot`** for evidence on failure or for reporting
* Take a **screenshot when an assertion fails** to aid triage
* **Do not** spam screenshots — only when needed (failure / important milestone)

---

## Tools

- **Primary:** `.recon.spec.ts` (CLI) — create temp recon file, run with `npx playwright test`, read stdout, delete file. Lower token cost.
- **Fallback:** Playwright MCP — use when page structure unknown, dynamic content, iframe, or real-time interaction needed
- Full rules: `.claude/rules/playwright_rules.md`
- Inspect **live DOM** — **do not guess locators**
### ⚡ Principles
* Every locator must be **verified in the current browser** before landing in code
* Locators copied from old code **must be re-verified** before use

---

## Cleanup & Delivery

### ✅ Definition of Done

A test is **done** only when **all** of the following are true:

#### 🧹 Code Cleanup

- [ ] Remove all `print()`, `console.log()`, and temporary debug logs
- [ ] Remove unused locators
- [ ] No commented-out code left behind
- [ ] No hardcoded `waitForTimeout` / `Thread.sleep`
- [ ] No hardcoded test data (emails, usernames, IDs must be random / traceable)
- [ ] **`npm run typecheck` green** — a green `--list` does NOT mean the code compiles; Playwright's
      esbuild strips types without checking them

#### 🏗️ Structure & POM

- [ ] Follow **Page Object Model** — separate page classes, test classes, utils
- [ ] Locators live in page classes, not inline in tests
- [ ] File, class, and method names follow a clear, consistent convention
- [ ] No unused imports

#### ✔️ Test Quality

- [ ] Tests **pass stably at least twice in a row** on the UI (headed)
- [ ] Assertions have clear messages for easier failure analysis
- [ ] Each test is independent — no order dependency
- [ ] Test data is dynamic (timestamp / random) and traceable

#### 📁 File Output

- [ ] Source lives in the correct place in the project tree
- [ ] No stray temp or redundant test files under source
- [ ] Config files (including `.env`) must not embed real credentials in committed code

#### 📋 Reporting

- [ ] Summarize PASS / FAIL / SKIP counts
- [ ] List implemented TCs and any skipped TCs (with reasons)
- [ ] Note known issues or limitations

---

## 1. Language & Communication

- Use **English** for explanations, status updates, and reports unless the user explicitly asks for another language.
- Be **concise, clear, and easy to follow**.
- Avoid vague or speculative error explanations—ground statements in evidence (logs, DOM, repro steps).
- **Write in layman's terms — do not wait to be asked.** Explanations, status updates, daily reports,
  defect bodies and test-case steps are read by POs, BAs and managers, not only by automation engineers.
  Say what the system did and what it should have done in the words someone using the app would use.
  Keep framework vocabulary (`fixture`, `locator`, `POM`, `storageState`, `soft assertion`, `EP`) to code
  and to messages aimed at a developer — and where one is unavoidable, explain it in half a line.
  - ✓ `Searching by personal email brings back the wrong person`
  - ✗ `getByRole("row") resolved to 2 nodes under the EP partition`
  - ✓ `The employment start date is not re-checked after you change it`
  - ✗ `The client-side guard memoises against today() rather than the bound form value`

## 2. Working Workflow

- **Recon:** Always inspect the real UI or DOM/HTML/XML before writing automation. **Never guess** locators.
- **Implementation:** Keep **Page Object Model (POM)**. Separate page objects, test execution, and utils / test data.
- **Execution & self-fix:** Run tests right after implementation. On FAIL → read logs → find root cause → fix → re-run until stable PASS. Ask the user only when business rules conflict or access is blocked.
- **Cleanup:** Remove debug logs, dead code, and unused locators before handoff.

## 3. Supported Tech Stack

| Area | Technologies |
|---|---|
| Languages | TypeScript |
| Web automation | Playwright (TS) |
| API automation | Playwright / REST Assured |
| Test frameworks | Playwright Test |
| Build tools | npm / pnpm |

---

## 4. Detailed Rule References

The agent must follow the rules under `.claude/rules/`:

- `.claude/rules/automation_rules.md` — POM, test data format, naming, assertions, `createLocatorGetter`, spec/data co-location
- `.claude/rules/locator_strategy.md` — Locator priority order (framework-agnostic)
- `.claude/rules/playwright_rules.md` — Browser setup, Playwright locator priority §3, wait strategy §4

---

## 5. Skill References

Use skills under `.claude/skills/` (read each folder's `SKILL.md`):

| Skill file | Role |
|---|---|
| `.claude/skills/generate-test-cases/SKILL.md` | Write manual test cases from a requirement — the input this project automates from |
| `.claude/skills/qa-automation-engineer/SKILL.md` | Master automation skill — orchestrates the full flow |
| `.claude/skills/ui-debug-agent/SKILL.md` | Inspect UI/DOM and collect locators |
| `.claude/skills/smart-locator-agent/SKILL.md` | Generate stable new locators |
| `.claude/skills/test-data-generator/SKILL.md` | Unique, traceable test data — multi-step pipelines & combinatorial data |
| `.claude/skills/review-and-refactor/SKILL.md` | Review and clean up generated code before delivery (Step 7) |

### Test cases always go through the skill

Any request to write, revise or extend a manual test case runs through `generate-test-cases` — **including a
follow-up like "ok" or "write the TCs now", in any language, after the user has just reviewed the analysis.** If the skill body is no
longer in the current context, invoke it again before writing the first case.

**Why this rule exists.** The skill splits across a checkpoint: the analysis is Steps 1–2, but grouping,
title shape, `coversAcIds`, step and data rules, both coverage tables and the quality gate are Steps 3–6.
A conversation can be compacted in between. Cases written from the analysis alone are written from a third
of the skill — on 2026-10-13 that cost three findings on `CMN-F04-R02` (the 100-character limit binding the
legal names, the Identifiers table belonging to `CMN-F04-R08`, and the build still shipping the design the
requirement rejected), none of which surfaced until the skill was reloaded.

Phase two has its own argument: `/generate-test-cases <REQ-ID> write`.

---

## 6. Test Data

> Full format rules and examples: `.claude/rules/automation_rules.md` §2

- All unique fields (email, username, code/ID): **must** use random/generated values
- Data must be **traceable** — tie back to the failing test from DB
- **Format (4-part):** `<prefix>_<testName>_<timestamp>_<random>`

```
email:    auto_login_20260402_A3F2@test.com
username: auto_user_20260402_B7C1
code:     TC_LOGIN_20260402_F3D9
```

---

## 7. Code Quality (Smart Waits)

> Full rules: `.claude/rules/playwright_rules.md` §4

- **No** hard sleeps (`waitForTimeout`, `Thread.sleep`, fixed delays)
- Use Playwright auto-waiting + web-first assertions: `expect().toBeVisible()`, `expect().toBeEnabled()`

---

## 8. Anti-Patterns (FORBIDDEN)

| ❌ Anti-pattern | ✅ Correct approach |
|---|---|
| Guessing selectors / locators | Inspect the real DOM before coding |
| Hard sleep (`waitForTimeout`, `Thread.sleep`) | Smart waits (`expect()`) |
| Copying selectors without verification | Always verify on the current browser |
| Writing tests you never run | Run tests immediately after implementation |
| Committing failing tests | Commit only when tests pass stably |
| Leaving debug logs / commented code in delivery | Clean up before handoff |
| Hardcoded duplicate test data | Generate random, traceable data (4-part format) |

---

## 10. Workflow References

Use workflows under `.claude/commands/`:

| Command file | Description |
|---|---|
| `.claude/commands/generate-automation-from-testcases.md` | Turn manual UI test cases into Playwright automation scripts |
| `.claude/commands/generate-automation-api.md` | Turn `api`-mode test cases into Playwright API test scripts (Zod Schema + Service + Fixture + Spec, no POM) |
