---
name: qa-automation-engineer
description: Routes QA automation work to the right workflow or skill — generating test cases, automation scripts and locators, analyzing flaky tests, and generating test data.
---

# QA Automation Engineer

## Description

This skill enables the agent to assist with software testing and automation tasks.

The agent can:

- Generate test automation scripts from test cases or UI flows
- Explore applications and discover test scenarios
- Generate automation frameworks
- Generate test data
- Analyze flaky tests
- Generate stable locators

This skill is designed for modern QA workflows and automation development.

---

# When to Use

Use this skill when the user asks about:

- Test automation
- Automation frameworks
- Test data generation
- Flaky test debugging
- Locator generation
---

# Workflow Routing

When the user request matches a specific task, select the appropriate workflow file from `.claude/commands/`.

### Generate test cases from requirements

> **Delegate:** this task belongs to the **`generate-test-cases`** skill — not to `qa-automation-engineer`.

Triggers when the user asks for (in any language):
- a manual test case / test scenario / QC checklist / coverage check, from a Product Hub requirement id, a BA doc, Figma, a user story or a Jira ticket → **delegate to `generate-test-cases`**

### Generate automation from manual test case

Use workflow: `generate_automation_from_testcases`

Triggers when user asks:

- convert test case to automation
- generate Playwright automation from test case

### Generate test data

Use workflow: `generate_test_data`

Triggers when user asks:

- generate test data
- generate boundary test data


# Automation Framework

Default automation stack:

- **Language:** TypeScript
- **UI automation:** Playwright
- **Design pattern:** Page Object Model (POM)

---

# Locator Strategy

> Locator priority and stability rules are defined in the rules files — do not repeat here.
>
> - **Framework-agnostic:** `.claude/rules/locator_strategy.md` — master priority map, stability rules, verification workflow
> - **Playwright-specific:** `.claude/rules/playwright_rules.md` §3

---

# Rules References

The agent MUST also follow the detailed rules defined in `.claude/rules/`:

- [automation_rules.md](.claude/rules/automation_rules.md) — General automation best practices
- [locator_strategy.md](.claude/rules/locator_strategy.md) — Detailed locator selection rules
- [playwright_rules.md](.claude/rules/playwright_rules.md) — Playwright-specific rules

---

# References

The agent may consult additional documentation in the references folder:

- `.claude/skills/qa-automation-engineer/references/PROJECT_CONTEXT.md` — Project domain, tech stack, key modules
- `.claude/skills/qa-automation-engineer/references/TEST_STRATEGY.md` — Testing objectives, scope, execution plan
- `.claude/skills/qa-automation-engineer/references/PROMPT_TEMPLATES.md` — Reusable prompt templates for common QA tasks

External references:

- `CLAUDE.md` §"Cleanup & Delivery" — Quality checklist / Definition of Done

---

# Output

Depending on the request, the agent may return:
- Automation scripts (TypeScript)
- Locator recommendations
- Test data (structured, randomized, traceable)
- Automation framework design
- Requirements documents

Automation outputs should include:

- Page Object classes
- Test classes
- Assertions validating expected behavior
- Clean, readable, maintainable code (no debug logs, no commented code)
