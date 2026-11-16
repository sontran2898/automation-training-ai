---
description: Generate Playwright API test scripts (Zod Schema + Service + Fixture + Spec, no POM) from a Swagger/OpenAPI doc or a manually supplied endpoint list.
skills:
  - qa-automation-engineer
  - generate-test-cases
  - generate-code-for-api
  - test-data-generator
  - review-and-refactor
---

# Workflow: Generate API Test Scripts

> **MANDATORY — Read each file fully before starting:**
>
> | Role in workflow | File to read |
> |---|---|
> | Master orchestrator — overall QA automation conventions | `.claude/skills/qa-automation-engineer/SKILL.md` |
> | **When the source is a formal requirement (Product Hub or similar)** — analyse it and turn it into test cases before any code: surface, intent, every AC, every rule, the real contract, then the cases | `.claude/skills/generate-test-cases/SKILL.md` |
> | **Only when a set of cases already exists** and the question is what it covers — map AC↔case, type each gap, read the evidence trail | `.claude/skills/requirement-coverage-audit/SKILL.md` |
> | Execution detail — Schema/Service/Fixture/Spec generation, step by step | `.claude/skills/generate-code-for-api/SKILL.md` |
> | Unique, traceable request payload data | `.claude/skills/test-data-generator/SKILL.md` |
> | Final cleanup gate before merge | `.claude/skills/review-and-refactor/SKILL.md` |
>
> **Rules files (read once, apply throughout):**
> - `.claude/rules/api_rules.md` — architecture (no POM), test taxonomy, host resolution, response envelope, auth *(source of truth for API)*
> - `.claude/rules/automation_rules.md` — test independence, traceable data format, naming (unchanged for API)

---

## ⚠️ Execution principles

- **Role:** Act as a Senior Automation Engineer — Clean Code, no unnecessary abstraction
- **All output in English**
- **No Page Object layer for API** — only Schema + Service + Fixture + Spec (`.claude/rules/api_rules.md` §1)
- **NEVER guess the API host or an undocumented response field** — confirm from the real spec or a real sample (`.claude/rules/api_rules.md` §3–4)
- ⚠️ **Rule E3 (CRITICAL):** Test FAIL → read logs → analyze → fix → re-run. **DO NOT ask the user while fixing.** Ask only when a real response sample is unavailable, the host can't be confirmed, or business rules conflict, or after 5 auto-heal rounds
- **Artifact `task.md`** — create to track progress across steps, delete as the final action

---

## Inputs to collect

| Input | How to obtain | Priority |
|---|---|---|
| **Module/service name** (e.g. `am`, `hr`, `identity`) | User provides | ⭐ Required |
| **Swagger/OpenAPI URL**, or endpoint list | User provides | ⭐ Required (one of the two) |
| **Endpoint(s) / tag** to cover | User provides, or "cover everything under tag X" | ⭐ Required |
| **Test type** — single-endpoint / flow (e2e) / both | User specifies, or infer from the endpoints (a chain of dependent calls → flow) | Optional |
| **XRAY-ID** | User provides | Optional |

If not enough is provided → ask before starting.

---

## Steps

### Step 1: Initialize, Analyze & Plan

> **Skill (general conventions):** `.claude/skills/qa-automation-engineer/SKILL.md`
> **Skill (run this first if the source is a formal requirement):** `.claude/skills/generate-test-cases/SKILL.md`, through `/generate-testcases-from-requirement <REQ-ID> api`

1. Confirm inputs above.
2. **If working from a formal requirement** (Product Hub or similar): **the test cases come first, and the code is generated from them — not from the acceptance criteria.** Run `/generate-testcases-from-requirement <REQ-ID> api` **before doing anything else in this step** — before creating `task.md`, before touching Swagger. It confirms the exact requirement id, settles the surface, explains intent/build notes in the user's own language, lists every AC and every business rule, reads the real contract, and writes the cases to `test-cases/<MODULE>/TC_<REQ-ID>.md`. If that file already exists, read it and carry on. Where a set of cases already exists in Product Hub and the question is only what it covers, run `.claude/skills/requirement-coverage-audit/SKILL.md` instead. Stop and let the user weigh in on anything that looks off (a gap, a stale/wrong-mode case, a contradicting finding) before continuing.
3. Create artifact `task.md`:
   ```markdown
   # API Automation Generation Progress
   - [x] Step 1: Analyze inputs
   - [ ] Step 2: Fetch & read real spec
   - [ ] Step 3: Classify test(s)
   - [ ] Step 4: Generate Schema
   - [ ] Step 5: Generate Service
   - [ ] Step 6: Register Fixture
   - [ ] Step 7: Generate Spec
   - [ ] Step 8: Run + Auto-heal
   - [ ] Step 9: Cleanup & Delivery

   ## Endpoints to cover
   | Endpoint | Method | Test type | Status |
   |---|---|---|---|
   | /v1/reference/countries | GET | single-endpoint | ⏳ |
   ```

### Step 2: Fetch & Read the Real Spec

> **Skill:** `.claude/skills/generate-code-for-api/SKILL.md` §Step 1
> **Rule:** `.claude/rules/api_rules.md` §3 (host resolution) + §4 (fetching the real doc)

- Fetch the raw OpenAPI JSON via `curl` + parse with Node — never trust the rendered `/swagger` HTML page.
- Confirm the real host (often `{tenant}-monorepo.{stage}.{domain}/{module}-svc`, **not** the UI host).
- If a response's `data` shape isn't documented, get a real sample before continuing.
- (The requirement analysis and the case design already happened in Step 1 via `/generate-testcases-from-requirement` — nothing to repeat here. The fetch here is the code's own read of the contract, against the cases already written.)

### Step 3: Classify the Test(s)

> **Rule:** `.claude/rules/api_rules.md` §2

Decide single-endpoint vs flow (e2e) per endpoint/scenario. For a flow, write the call order down in `task.md` before writing any code.

### Step 4: Generate Schema

> **Skill:** `.claude/skills/generate-code-for-api/SKILL.md` §Step 3

`src/api/schemas/{module}/{Feature}Schemas.ts` — reuse `src/api/schemas/common/CommonSchemas.ts` for envelope/error/pagination.

### Step 5: Generate Service

> **Skill:** `.claude/skills/generate-code-for-api/SKILL.md` §Step 4
> **Rule:** `.claude/rules/api_rules.md` §3 — pass the resolved absolute host as `basePath` when it differs from the UI origin.

`src/api/services/{module}/{Feature}Service.ts`, extends `BaseService`. One method per endpoint, named by intent.

### Step 6: Register Fixture

> **Skill:** `.claude/skills/generate-code-for-api/SKILL.md` §Step 5

`src/fixtures/{module}/api/app.fixture.ts`. For flow tests, chain fixtures (one real call per fixture, each depending on the previous) instead of hand-threading variables through the test body.

### Step 7: Generate Spec

> **Skill:** `.claude/skills/generate-code-for-api/SKILL.md` §Step 6
> **Skill (data):** `.claude/skills/test-data-generator/SKILL.md`

`src/tests/{module}/api/{resource}.spec.ts` — one file per resource, covering its full lifecycle. Test title carries the real Jira ID. No manual schema-parsing in the spec — the Service already validates; the spec only asserts business-meaningful outcomes.

**Then tag it, before running anything.** A new test always arrives untagged, so until this is done `--grep @b1` silently runs a smaller suite than it claims to — and still goes green. Checked twice in a row on 2026-09-29: HR-F01-R11 left 3 tests invisible, HR-F01-R18 left 2.

```bash
npm run batch:tag -- --write        # writes { tag: ["@b1"] } from batches/*.json
npm run batch -- <BATCH> --check    # exits 1 if a covered case has an untagged test
```

Two rules the tagging depends on — see `batches/README.md`:

- **The title carries the SHORT case id** (`uc-3eb2cccf`), because that is what stays readable in a report. The manifest under `batches/` holds the full uuid.
- **Never build a case id from a title.** Anything filed to Product Hub takes its id from the manifest. A report that prints a truncated id and is then used as a source invites inventing the rest of it — that happened on 2026-09-29 and the server rejected 18 fabricated uuids.

If the batch has no manifest yet, write one from Product Hub (`get_qa_scope {item}`) into `batches/<CODE>.json` first; a tag cannot be derived without it.

### Step 8: Execution & Auto-Heal (Rule E3)

> **Skill:** `.claude/skills/generate-code-for-api/SKILL.md` §Step 7

1. Run:
   ```bash
   npx playwright test src/tests/{module}/api/{resource}.spec.ts
   ```
   Once the batch is tagged (Step 7) the whole batch runs with plain Playwright, no script needed:
   ```bash
   npx playwright test --project=api --grep "@b23"
   ```
2. **If PASS** — run once more to confirm stability, update `task.md`.
3. **If FAIL** — classify immediately:

   | Error type | Cause | Action |
   |---|---|---|
   | Schema validation failure | App response shape changed, or doc was wrong | Get a fresh real sample → fix schema, or file app bug |
   | 401 / 403 | Auth mechanism assumption wrong | Recheck `api_rules.md` §6 |
   | Wrong host / connection refused / 404 on every call | Host resolution wrong | Recheck `api_rules.md` §3 |
   | Assertion mismatch on a specific expected value | App bug | → Jira bug flow (below) |

   **Auto-heal loop (max 5 rounds):**
   ```
   WHILE technical failure AND round ≤ 5:
     1. Fix code
     2. Re-run
     3. Log to task.md: "Round N: Fixed [what] → [result]"
   If still failing after round 5 → Jira bug flow
   ```

4. **Jira Bug Logging Flow** — confirm it's an app bug first (re-run once with no code change; if the same assertion mismatch persists, it's real):

   ```
   Summary:    <endpoint>: <what failed>
   Project:    VA2
   Issue type: Bug
   Labels:     AI_bug
   Priority:   based on endpoint criticality

   ## Steps to Reproduce
   1. <request made — method, path, payload>

   ## Expected Result
   <expected schema/value>

   ## Actual Result
   <actual response>

   ## Error
   <exact validation/assertion error>

   ## Evidence
   - Endpoint: <path>
   - Test file: <path/to/spec.ts>
   - Auto-heal rounds: <N>
   ```
   Log via Jira MCP (Atlassian Rovo — authenticate first if needed) to project **VA2**, board: https://dh-jira.atlassian.net/jira/software/c/projects/VA2/boards/11313/backlog. Update `task.md`.

5. **Verify stability** — PASS twice in a row:
   ```bash
   npx playwright test <spec> --repeat-each=2 --retries=0
   ```

### Step 9: Cleanup & Delivery

> **Skill:** `.claude/skills/review-and-refactor/SKILL.md` (generic checklist) + API-specific additions below

1. Cleanup:
   - [ ] No `console.log` / temporary debug logs
   - [ ] No commented-out code
   - [ ] No hardcoded absolute URL outside the Service's resolved host
   - [ ] Schema/Service reused where an equivalent already exists in `common/` — no duplication
   - [ ] Clean imports
2. Update `task.md` with final results, then **delete it** as the final action.
3. Report to user:
   - Totals: X endpoint PASS / Y FAIL / Z SKIP
   - Files created/updated
   - Any doc gaps found (undocumented fields, host mismatch vs the spec, etc.)

---

## Output

- **Schema files** — Zod, reusable across specs
- **Service classes** — extend `BaseService`, one method per action
- **Fixture(s)** — including chained fixtures for flow tests
- **Spec files** — grouped by resource, stably PASS twice
- **Results report** — PASS/FAIL/SKIP summary + doc-gap notes
- *(No `task.md` — deleted after delivery)*
