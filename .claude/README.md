# `.claude/` — the QA agent's method 🧭

This folder is how a QA automation team works, written down so an agent can follow it — and so a
new tester can learn the job by reading rather than by being corrected.

Drop it into the root of a test repository and [Claude Code](https://claude.com/claude-code) picks
it up on its own: the rules bind every piece of work, the commands become slash commands, and the
skills load themselves when the work calls for them.

> Framework setup — install, environment, project layout, how to add a test — is in the
> [root README](../README.md). Day-to-day command usage is in
> [`docs/qa-workflows.md`](../docs/qa-workflows.md). **This page is the method and the learning path.**

---

## 📂 What is inside

```
.claude/
├── settings.json          project settings Claude Code reads on open
│
├── rules/                 WHAT IS ALLOWED  ·  4 files, binding always
│   ├── automation_rules.md
│   ├── playwright_rules.md
│   ├── locator_strategy.md
│   └── api_rules.md
│
├── commands/              WHAT DO I TYPE  ·  3 slash commands, the whole job
│   ├── generate-testcases-from-requirement.md
│   ├── generate-automation-from-testcases.md
│   └── generate-automation-api.md
│
└── skills/                HOW IS IT DONE PROPERLY  ·  12 method documents
    ├── my-task/                      plan-new-batch/
    ├── generate-test-cases/          requirement-coverage-audit/
    ├── qa-automation-engineer/       generate-code-for-api/
    ├── ui-debug-agent/               smart-locator-agent/
    ├── test-data-generator/          review-and-refactor/
    └── log-defect/                   skill-creator/
```

**3 folders, 3 different questions.** Confusing them is the most common early mistake.

| Folder | Answers | You |
|---|---|---|
| [`rules/`](rules) | **What is allowed?** | Read once. You never invoke a rule — you are judged against it |
| [`commands/`](commands) | **What do I type?** | These are the job |
| [`skills/`](skills) | **How is it done properly?** | A command loads what it needs; you learn them to tell when one was skipped |

---

## 🔁 The pipeline

Three commands, and they are the whole job. The order is not optional — code is generated from test
cases, never straight from acceptance criteria.

```
  a requirement  (HR-F01-R15)
         │
         ▼
  /generate-testcases-from-requirement     ──▶  manual test cases, reviewed and filed
         │
         ├── cases marked  mode: ui   ──▶  /generate-automation-from-testcases  ──▶  Page Object + spec
         │
         └── cases marked  mode: api  ──▶  /generate-automation-api             ──▶  Schema + Service + spec
```

| You have | You want | Command |
|---|---|---|
| A requirement id and nothing else | Manual test cases | [`/generate-testcases-from-requirement`](commands/generate-testcases-from-requirement.md) |
| A test-case file with `mode: ui` cases | Playwright UI automation | [`/generate-automation-from-testcases`](commands/generate-automation-from-testcases.md) |
| A test-case file with `mode: api` cases, or a Swagger URL | Playwright API automation | [`/generate-automation-api`](commands/generate-automation-api.md) |
| Cases somebody else wrote, and you need to know what they cover | A coverage audit, not new cases | the `requirement-coverage-audit` skill |

Jump to an automation command with no test-case file and it sends you back to the first one.

---

## ✳️ Using it in Claude Code

### Option 1 — the terminal

```bash
git clone <this-repo> && cd <this-repo>
npm install
claude                      # Claude Code reads .claude/ on open
```

Then type `/` to see the three commands.

### Option 2 — VS Code

Install the **Claude Code** extension, open this repository as the workspace folder, and the same
three commands appear. Nothing else to configure — `.claude/settings.json` travels with the repo.

### 🔌 Playwright MCP

The UI work needs a real browser to read a real DOM. [`.mcp.json`](../.mcp.json) at the repository
root already declares it:

```json
{ "mcpServers": { "playwright": {
    "command": "npx",
    "args": ["@playwright/mcp@latest", "--isolated", "--viewport-size=1920,1080"] } } }
```

The viewport is pinned at 1920×1080 on purpose: every locator in this project is verified at that
size, and a locator found at another width is not the same locator.

> **Before the first run:** copy `.env.example` to `.env` and fill in your environment. The agent
> will never read `.env` for you — see the rules below.

---

## 🧠 `skills/` — 12 method documents

Each table says what the skill gives you and, just as importantly, **what it refuses to do**. The
refusals are where most of the method lives.

### A · Deciding what to work on

| Skill | What it gives you | What it will not do |
|---|---|---|
| [`my-task`](skills/my-task/SKILL.md) | Your morning pick list — what developers handed back for you to verify, questions the PO answered, changes coming your way. Read-only | Never starts an item by itself. It lists; you choose |
| [`plan-new-batch`](skills/plan-new-batch/SKILL.md) | Given a batch code, reads the whole batch and proposes a QA plan: what it builds, its risks, requirements grouped into screens and ordered by set-up cost | Writes the plan and stops. No cases, no code, and it never comes back to tick boxes |

### B · Writing and checking test cases

| Skill | What it gives you | What it will not do |
|---|---|---|
| [`generate-test-cases`](skills/generate-test-cases/SKILL.md) | **The biggest skill here, and the one to learn properly.** A requirement becomes manual test cases: flow coverage, risk-based depth, every acceptance criterion accounted for, 4 coverage tables before delivery | Will not skip the checkpoint. It stops after the analysis and waits for you to approve the case list before writing a single step |
| [`requirement-coverage-audit`](skills/requirement-coverage-audit/SKILL.md) | The opposite job: a set of cases **already exists** — what does it actually cover? Maps criterion to case, types each gap, reads the evidence trail for findings that contradict each other | Not for designing a new set |

> **Know which of these 2 you are in.** They are deliberately blind to each other:
> `generate-test-cases` does not read the existing cases, because reading them first makes you
> rewrite somebody else's set instead of testing the requirement.

### C · Turning cases into code

| Skill | What it gives you | What it will not do |
|---|---|---|
| [`qa-automation-engineer`](skills/qa-automation-engineer/SKILL.md) | The router. Takes "automate this" and sends it to the right workflow | Holds no method of its own; it chooses |
| [`generate-code-for-api`](skills/generate-code-for-api/SKILL.md) | API automation in 4 layers: Zod schema, Service, fixture, spec. **No Page Object.** Reads the real Swagger document and resolves the real API host | Will not read the rendered `/swagger` page — that is an empty shell. It fetches the raw JSON and parses it |
| [`ui-debug-agent`](skills/ui-debug-agent/SKILL.md) | Opens the real browser, reads the real DOM, collects the locators a Page Object will use | Will not let a locator be guessed or copied from old code unverified |
| [`smart-locator-agent`](skills/smart-locator-agent/SKILL.md) | Turns what the browser showed into stable locators — test id first, then role, label, placeholder, text, CSS only as a fallback | No hashed classes, no `nth-child` when something better exists, no positional XPath |
| [`test-data-generator`](skills/test-data-generator/SKILL.md) | Unique, traceable data in the 4-part shape, plus positive, negative, boundary and edge sets | Will not randomise a field whose value must already exist on the environment — a country, an office, an employee type is read from a file, never invented |
| [`review-and-refactor`](skills/review-and-refactor/SKILL.md) | The gate before merge: debug logs out, dead locators out, naming checked, assertions checked, data checked, type-check green | Will not refactor a failing test. Make it pass first |

### D · Reporting what you found

| Skill | What it gives you | What it will not do |
|---|---|---|
| [`log-defect`](skills/log-defect/SKILL.md) | A defect in a fixed shape: the title names the fault, the description adds the one thing the title cannot carry, and the whole reproduction lives in one box — steps, then OBSERVED RESULT, then EXPECTED RESULT, with EXPECTED naming its source | No consequence clause anywhere. No analysis in OBSERVED. Nothing is filed until the full draft has been read |

### E · Maintaining the toolkit

| Skill | What it gives you | What it will not do |
|---|---|---|
| [`skill-creator`](skills/skill-creator/SKILL.md) | Writes a new skill, improves an existing one, and measures whether a skill actually triggers when it should | Not a day-one skill. Reach for it once you have felt a gap yourself |

---

## 📏 `rules/` — binding whether or not anybody mentions them

| File | Covers |
|---|---|
| [`automation_rules.md`](rules/automation_rules.md) | Page Object Model, where assertions live, naming, traceable test data, test independence, file layout |
| [`playwright_rules.md`](rules/playwright_rules.md) | Browser setup, locator priority, wait strategy, test structure |
| [`locator_strategy.md`](rules/locator_strategy.md) | Locator stability, framework-agnostic — what to prefer and what never to use |
| [`api_rules.md`](rules/api_rules.md) | The 4-layer API architecture, host resolution, response envelope, auth, assertions |

---

## 🎓 Learning path

5 stages. Each ends at a point where somebody else can check your work — that is what makes it a
stage rather than a reading list. A stage takes as long as it takes.

| # | Stage | Learn | Gate — you are through when |
|---|---|---|---|
| 1 | Ground rules and the daily rhythm | `CLAUDE.md`, the 4 rules files, `my-task` | You can say, without looking it up, what a requirement id looks like and why a batch code is not one |
| 2 | Writing test cases | `generate-test-cases` | You write a set for a real requirement, it survives review, and it is filed |
| 3 | Reporting what you find | `log-defect`, `requirement-coverage-audit` | A developer reproduces your defect from your steps alone, without asking you a question |
| 4 | API automation | `generate-code-for-api`, `test-data-generator` | Your spec passes twice in a row, every test asserts an explicit status code, type-check green |
| 5 | UI automation | `ui-debug-agent`, `smart-locator-agent`, `review-and-refactor` | A UI spec of yours passes twice in a row and clears the refactor checklist |

**Stage 1.** Learn what the project refuses before you learn what it does. Then run `/my-task` each
morning for a week and read what comes back, even when none of it is yours — it teaches the
vocabulary faster than any document.

**Stage 2.** Learn it in 2 halves, because the command stops in the middle: the analysis comes
first and you approve it, then the cases are written. A reviewer will look for every acceptance
criterion either covered or explained, every alternate flow with at least one case, steps holding
an action rather than an argument, and all 4 coverage tables filled in — including the rules table,
which is the one everybody forgets.

**Stage 3.** A finding badly written is a finding ignored. Isolate the cause by varying one input
at a time, check whether the defect already exists, and re-test on today's build — content goes
stale within days.

**Stage 4.** Start here, not with the UI: API tests are faster, steadier, and they teach the
architecture without a browser in the way. 2 things cost everyone a day the first time — the API
host is usually not the UI host, and the status code inside the response body can disagree with the
real HTTP status.

**Stage 5.** Last, because it is slowest to get right. Page Object Model is not optional,
assertions live in the spec and never in a page class, and every locator is verified in a real
browser before it lands in code.

> **2 skills sit outside the path on purpose.** `plan-new-batch` matters once you own a batch
> rather than a requirement, and `skill-creator` once you have hit a gap in the toolkit yourself.
> Both are easier to learn late and wasted early.

---

## ⚠️ 5 rules you are held to from day one

- **Never read `.env` for credentials.** Not with an editor, not with a shell command, not "just to
  check". Secrets leak into logs and chat history.
- **Never guess a locator.** Open the real page, read the real DOM. A locator copied from old code
  is re-verified before it is reused.
- **Never file anything without an approved draft.** Not a yes-or-no on whether to file — the whole
  body, read and approved.
- **No hard sleeps.** No `waitForTimeout`, no fixed delays. Web-first assertions retry by
  themselves; a sleep is a flaky test waiting to happen.
- **Test data is random and traceable.** `prefix_test_timestamp_random`, so a row in the database
  names the run that made it. 2 tests seeding in the same millisecond have collided here before.

One more that is not a rule but behaves like one: **test-case bodies are written in English** —
title, action, expected, notes. They are read by developers, the product owner and a QA team that
is not all Vietnamese-speaking. Discussion around them follows whatever language the people in the
room use.

---

## 🤔 Why learn the skills at all, if commands load them automatically?

Because the agent can get it wrong, and a skill is the standard you hold it to.

When a test case arrives with a 4-sentence essay as step 1, you know `generate-test-cases` forbids
that. When a locator appears that nobody verified in a browser, you know `ui-debug-agent` was
skipped. Without the skills you can only say "this feels off". With them you can say which rule was
broken.

---

## 🧳 Taking this to another project

Most of it is portable. These are not, and need swapping for your own setup:

| What | Why it does not travel |
|---|---|
| The requirements system | `my-task`, `plan-new-batch`, `generate-test-cases` and `log-defect` read and write through Product Hub. Replace those calls with your tracker's |
| The `src/` layout | Assumed by `automation_rules.md` and `generate-code-for-api` |
| The defect shape | `log-defect` matches one particular form's 5 fields |
| `CLAUDE.md` | The rules assume one exists at the repository root, naming your stack, your source layout and your definition of done |
