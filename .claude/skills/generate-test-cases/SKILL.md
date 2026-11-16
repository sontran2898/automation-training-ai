---
name: generate-test-cases
description: Generate flow-based manual test cases in Product Hub case shape (title · mode · coversAcIds · steps with expected where it proves the case), with requirement traceability and risk-based depth. Use whenever the user wants test cases, test scenarios, a QC checklist, or coverage verification from any input — a Product Hub requirement id or batch id, BA requirement docs (PDF/Word), UI/UX designs (image/PDF), user stories, or Jira tickets. Trigger even if the user just pastes a feature description or says "write test cases for this". Not for automation code.
---

# Generate Test Case

Flow-based manual test cases, traceable to requirements, written straight to file in **Product Hub case shape**.
Instructions are in English; **write the output in the user's language**.

---

## Step 1 — Input & source of truth

| Input | Extract |
|---|---|
| **Product Hub requirement id** (`HR-F03-R14`) | See the block below — this is the richest source |
| **`<REQ-ID> write`** — phase two | The analysis already exists, written into `test-cases/<MODULE>/TC_<REQ-ID>.md` at Step 2 of an earlier run. **Read that file, skip Steps 1 and 2, resume at Step 3.** This argument exists because the user approved the analysis in a later turn, when this file was no longer in context — see Step 2.5. |
| **Product Hub batch id** (`B23`) | `get_dev_batch(batch)` → member requirement ids, boundary, definition of done, `touches`. **Pin one requirement id before writing anything** — a batch holds many, and they share one modal URL. `touches` names APIs this batch changes that another batch already delivered: regression targets. |
| BA doc (PDF/Word) | Functional requirements, acceptance criteria, business rules |
| UI/UX design (image/PDF) | Screens, fields, labels verbatim, default values, states |
| **Swagger / OpenAPI doc** (an `api` surface) | Endpoint list, request/response contract, status codes, auth. Fetch the raw JSON and parse it — never read the rendered `/swagger` page, which is an empty JS shell (`.claude/rules/api_rules.md` §4) |
| User story | As a / I want / So that + ACs |
| Jira ticket | Scope, ACs, linked issues |

No input → ask for at least one before proceeding. Never invent a requirement.

### Surface — settle `ui` / `api` / `both` here, never at Step 4

The surface decides **which source of truth gets opened**: a `ui` set needs every design frame, an `api` set
needs the real contract out of `swagger-json`. Settling it while writing the cases — at Step 4's `mode`
field — is too late, because the wrong source has already been read.

Two ways in, in this order:

1. **The caller said so.** `/generate-testcases-from-requirement <REQ-ID> api` (or `ui`, or `both`). Take it
   as given and infer nothing.
2. **Nobody said.** Infer it from the requirement, then **carry the inference into the Step 2.5 checkpoint
   for the user to correct.** Never decide this one in silence.

| Signal in `get_requirement_context` | Reads as |
|---|---|
| `locations[]` carries a route + breadcrumb + frames | a screen exists → **ui** |
| `buildNotes`, a scenario `do` step or `touches` names an endpoint; or the requirement belongs to a service with no screen at all | **api** |
| both of the above | **both** |

`both` is ordinary — one requirement often needs the screen proved *and* the rule underneath it proved. It
stays one file either way: `mode` is a per-case field, and the flow and AC coverage tables stay single.

**Never write the same case twice just to hold it in both modes.** Pick the surface that can actually prove
the point — the `api` case for a business rule, a validation or a permission; the `ui` case for what the
person using the app sees. `.claude/rules/automation_rules.md` §7 already settles the direction: a UI case
that asserts a UI rule by calling an API has proved nothing about the screen.

### Product Hub source (needs the product-hub MCP connection)

| Need | Call | Take |
|---|---|---|
| Requirement and ACs | `get_requirement_context(requirements: ["HR-F03-R14"])` — note the **array**, up to 10 | `intent` (why it exists, what was considered and rejected) · `buildNotes` (order, constraints, **non-goals** — deliberately out of scope, not a gap) · `acceptanceCriteria[]` — each carries an `id` like `ac-7e2dcf63-9f86-499b-bbba-59cd70134dfd`, **copied verbatim** · the open question blocking it · `extends` / `extendedBy` with the batch working each — what else this changes, i.e. regression targets · `design` · `locations` |
| Real flows | `list_scenarios(requirement: "...")` → `get_scenario(scenario, batch)` | Steps carry `do` / `see` — these **are** the Happy and Alternate flows of Step 3.1, plus `design_frames` with preview URLs. Do not invent flows while this exists. |
| Blocking questions & evidence so far | `get_requirement_verification(requirements: ["HR-F03-R14"])` — array, up to 10 | Open `blockingQuestions` (an unanswered one is an ambiguity, not a case) · recorded findings — what has already been proven or contradicted. **Do not read `uatCases[]` as input**: those are the dev's own self-test, and QC writes its own set. |
| UI detail, if `locations` is thin | `get_design_context(requirement: "...")` | `design.url` · `route` + `breadcrumb` · `components[].variants` **case-exact** · `rules[]` / `doNotUse[]` |

**QC writes its own set.** The acceptance criteria are the work list — every `ac-…` id gets its own coverage. Cases already filed by the dev are not an input and are not reused; reading them first makes you rewrite theirs instead of testing the requirement.

**An AC has two names, and they are not interchangeable.** Its `id` is a uuid (`ac-7e2dcf63-…`) — unreadable on screen, but the only value `submit_test_cases` accepts. So number the criteria `AC1 … ACn` in the order `get_requirement_context` returns them, use those labels everywhere a human reads them (analysis, headings, coverage tables), and carry the `ac-…` id in a column or field beside them. `AC1` is a label; it is never an id.

`get_design_context` often exceeds 100KB — and `get_requirement_context` can too (one requirement has come back at ~164KB). Save the response to a file and query it, never dump it into context:

```bash
node -e 'const c=require("./ctx.json").context;
  console.log(c.design.name,"|",c.design.url,"| status:",c.design.status,
              "| changedAfterApproval:",c.design.changedAfterApproval,"| superseded:",c.design.superseded);
  c.locations.forEach(l=>(l.frames||[]).forEach(f=>
    console.log(l.route,"|",l.breadcrumb,"|",f.nodeId,"|",f.previewUrl)));'
```

Three flags on `design` each mean the design is not settled — raise an ambiguity and keep the TC on business rules rather than pixels: `status: draft` (never approved) · `changedAfterApproval: true` (what you see ≠ what was approved) · `superseded: true` (you are looking at a replaced frame — stop and ask which one replaced it).

### No Product Hub requirement behind it

A screenshot, a BA doc, a user story or a Jira ticket carries no `ac-…` ids, so the AC rules above do not apply. Say so once, in the file header, and then:

- `coversAcIds:` is written as `—`, the heading reads `covers —`, and the AC coverage table is replaced by one line saying why it is not applicable
- The case is **local only**. Do not call `submit_test_cases` — the tool wants a requirement id, and filing a case with no criteria attaches it to nothing
- Name the requirement the screen *probably* belongs to if you can find one, marked **unconfirmed**. Someone can tie it up later; a guess written as fact cannot be undone
- "A case covering no AC is an orphan" still holds **whenever a requirement exists**. It is not a licence to skip `coversAcIds` on a Product Hub source

**The requirement is the source of truth.** It decides what the system *should* do. A design that disagrees with it is a design defect — raise it as design feedback and keep writing the case to the requirement. Do not stall on it, and do not ask which source wins; the requirement wins.

The running system decides something different: **what is on the screen right now**. Read it for labels, wording and locators the requirement does not state — never to settle what is correct. A build that disagrees with the requirement is a defect, which is the point of the case.

```
What SHOULD happen   →  Requirement  >  Design  >  Build
What IS on screen    →  observe the running system; never guess a label you did not see
```

**An example inside an AC is an illustration, not a specification.** `Kim Hanh Vo displays as Kim H. Vo` fixes the *formula*, not any record's data. Citing one as though it governed a particular person invents a conflict that is not there.

Record every divergence in the **Design feedback** table at Step 2. One that changes no expected result — sample data differing between two frames, say — is noted and nothing more.

**Evidence rule (whenever a design, frame or screenshot exists):** open **every** image before writing the first TC — `curl -s -o evidence/frame_<nodeId>.png "<previewUrl>"` for Product Hub frames. Anything not visible in any source — tab order, element position, button label, display format — still gets a TC, but tagged `needs-verify` with `⚠️ unverified` in the step's expected. Never state a label or default value you did not actually see.

---

## Step 2 — Pre-analysis (always, before any TC)

**Read `intent` and `rules` before the acceptance criteria, and explain both back.** The criteria say what
to prove; the intent says what the team already settled and what it threw out, and the rules carry
conditions the criteria compress or omit.

Two things only `intent` gives you:

- **A criterion the team has already taken off QA's plate.** `CMN-F04-R02`'s intent records, dated:
  *"That v1 columns inside a module's own tables are not written is **developer evidence, not a QA case**."*
  Reading only the criteria, AC3 looks like a case that is merely hard to reach. Writing one would be work
  nobody asked for.
- **The build still doing what the requirement rejected.** The same requirement rejects *"a middle initial
  or a stored full name, **as release-qa2 has them**"* — the rejected design is what is deployed. That turns
  a likely failure from "my case is wrong" into "this is the defect the criterion exists to catch", before a
  single case is written.

`Rejected` is as important as `Decided`. A rejected option still living in the build is a defect waiting to
be named.

**`fields`: read every row, list none.** It is a reference table, not analysis. Pull out only what changes a
case — a trimmed value, a default saved as `null` rather than empty, a limit, a row that renders only under
a condition, a surface the criteria do not name. Three or four lines, with what each one makes testable.

```
### Requirement Analysis
- Feature / requirement id:
- Sources: (list, including tools called and image filenames opened)
- Intent — why it exists, in your own words:
    · the problem it fixes
    · Decided: every dated decision that changes what a case must prove
    · Rejected: what was ruled out — and whether the BUILD still does the rejected thing
- Rules — all of them, grouped, each said in one line of plain language
- Acceptance criteria: ALL of them, numbered AC1..ACn with the `ac-…` id verbatim beside each, none added, none dropped. **This is a list of what must be proved, not a list of cases** — how many cases prove them is settled at §3.2, and it is routinely fewer
- Fields worth noting: only the rows that change a case
- Endpoints in scope (`api` / `both` only): method · path · auth · the outcomes the contract documents —
  read off the real OpenAPI JSON, never off the requirement's prose
- Non-goals: (from buildNotes — say them out loud so they are not read as gaps)
- Flows:
    Happy      — ...
    Alternate  — ... (list every one; this is the set most often missed)
    Exception  — ...
- Ambiguities: AMB-01 ... (question · risk · assumption taken)
- Design feedback: table below, or "None detected"
```

| # | What diverges | Requirement says | Design / build shows | Effect on the cases |
|---|---|---|---|---|

A row whose *Effect* is "none" is a note, not a blocker. A row that changes an expected result is written to
the requirement and reported with the delivery.

**Write the analysis into the file before showing it.** Every section above goes into
`test-cases/<MODULE>/TC_<REQ-ID>.md`, above the `## Test cases` heading, the moment it is written. Chat gets
a summary only. A conversation can be compacted between the analysis and the cases; a file cannot, and phase
two reads it back.

---

## Step 2.5 — Checkpoint: the user reviews the analysis

Stop here. Show the summary of the analysis and the **proposed case list, grouped by journey** — id, title,
criteria covered, risk, flow — with no steps written yet, and wait.

**The summary must carry enough to review.** The depth lives in the file, but a checkpoint the user cannot
judge from is not a checkpoint. It carries, at minimum:

| | |
|---|---|
| **Surface** | `ui` / `api` / `both`, **the signal it was read from**, and the sources that will be opened because of it — so a wrong reading is caught in one line instead of after 20 cases. Given by the caller → say so and move on |
| **Intent** | the problem it fixes, in two or three sentences |
| **Decided** | every dated decision that changes what a case must prove |
| **Rejected** | anything ruled out that the build still does |
| **Rules** | the ones the criteria compress or leave out — not all of them, the ones that move a case |
| **Fields** | only the rows that change a case |
| **Flows** | where each came from — the scenario step, or the requirement's own UI flow |
| **Ambiguities** | every one, with the assumption taken |
| **Case list** | **Grouped by journey** — one group per trip through the screen, or per chain of calls, with the cases sharing that trip listed under it. Per case: id, title, criteria covered, risk, flow. **A case covering two or more criteria says in one line why they ride the same trip; a criterion standing on its own says what set-up separates it.** No answer to that second one means it belonged in the case above |

A summary that omits intent and rules leaves nothing to approve — it was skipped on `CMN-F04-R09`
(2026-10-13) and the user had to ask for them twice.

**The grouping and that last line exist because the decision to split is never made out loud otherwise.**
Step 2 hands you a numbered list of criteria, and a case list written straight off it comes out
one-case-per-criterion without anyone choosing that — a flat list hides it, because every row reads
reasonable on its own. Grouping by journey puts the duplicates next to each other where they are visible,
and having to write *why* each case is separate is what makes §3.2 happen: the answer is a different
set-up, a different starting state, a different role or a different entity — and when there is no such
answer, those criteria belong in one case.

**This is the only cheap moment to catch it.** Step 5 item 5 and the Step 6 checklist ask the same
question, but they ask it once every case already carries its steps and its data, where undoing a wrong
split means rewriting the set and renumbering it. Here there are only titles.

Approved **in this same turn** → carry straight on to Step 3. Approved in a **later** turn, when this file is
no longer in context → **invoke `/generate-test-cases` again before writing a single case.** Steps 3, 4 and 5
all sit after this point: grouping, title shape, `coversAcIds`, step and data rules, both coverage tables and
the quality gate. A set written from the analysis alone is written from a third of this skill, and it will
miss things the analysis never had to settle.

A plain "ok" or "write them now" from the user is an invocation of this skill, not a licence to skip it.

End the checkpoint message with this line for the user to send back, written in the same language as the
rest of the checkpoint. The command string inside it never changes:

> Approved → send `/generate-test-cases <REQ-ID> write`

---

## Step 3 — Design the test cases

### 3.1 Flow coverage — Alternate is mandatory, not optional

| Flow | What it means | Typical cases |
|---|---|---|
| **Happy** | The main success path, end to end | Create → appears in list → detail matches |
| **Alternate** | A *valid* path that reaches the same goal a different way — **the most skipped group, always enumerate it** | Optional fields left empty vs filled · a different entry point (list page / detail deep link / search result) · Save-and-new vs Save-and-close · editing an existing record vs creating new · another role that holds the same right · retrying successfully after fixing a validation error · keyboard-only completion · cancel midway then resume |
| **Exception** | The path is refused or breaks | Validation failure · permission denied · conflict (409) · timeout / lost connection · missing dependency · concurrent edit |

Rule: **every Alternate flow named in Step 2 gets ≥1 TC.** An Alternate flow with no TC is a coverage hole, not a nice-to-have — list it in the flow coverage table at Step 5 either way. With a Product Hub source, the scenario's `do` / `see` steps hand you these flows directly; branches in the scenario are Alternates.

### 3.2 One case, several criteria

A case is a **flow**, not a criterion. Where two or three criteria describe the same walk through the
screen from different angles, one case proves them all — and proves them better, because it exercises
the flow once rather than re-entering it to assert the next sentence. Give that case every `ac-…` id
it covers.

Split into separate cases when the **set-up differs** — a different starting state, a different role, a
different entity — not merely because the criteria are numbered separately. And the reverse is just as
allowed: one criterion carrying two distinct behaviours can need two cases. There is no quota in either
direction; the AC coverage table at Step 5 checks that nothing is **uncovered**, never that the counts match.

### 3.3 Risk → depth

| Risk | Signals | Required coverage |
|---|---|---|
| 🔴 High | Money, permissions, personal data, deletion, cross-module integration | Happy + Alternate + Exception + Boundary |
| 🟡 Medium | Ordinary CRUD, filters, conditional display | Happy + Alternate + Exception |
| 🟢 Low | Static display, navigation | Happy |

### 3.4 Technique triggers — mandatory, not optional

| Technique | Required when | How |
|---|---|---|
| EP + BVA | Field has a min/max/format constraint | ≥1 TC per partition; boundaries at `min-1, min, max, max+1` |
| Decision Table | ≥3 conditions combine into one outcome | 1 TC per rule column; >20 combos → pairwise, and state the reduction |
| State Transition | Entity has ≥3 states | 1 TC per valid transition **and** per invalid one (verify it is blocked) |

### 3.5 Validation — grouped by form, not split per field

One form with constraints = **one validation TC**; the detail lives in the steps, one row per case:

| # | Action | Expected |
|---|---|---|
| 1 | Submit with Name empty | "Name is required", form not submitted |
| 2 | Submit with 256 chars in Name (max 255) | "Must be 255 characters or less" |

Give a field its own TC only when it is 🔴 High risk, carries its own business rule, or has a security surface (free text → XSS `<script>alert(1)</script>`, SQLi `' OR 1=1--`; upload → type and size).

### 3.6 Beyond the form — cover what applies, mark the rest "N/A"

Data table (sort · filter · search · pagination · empty state · bulk action) · CRUD lifecycle (create → list → detail → edit → delete, deleting a referenced record, duplicate unique value) · Permission (each role × each action, direct URL without rights, API 403) · Modal (X / Cancel / ESC / click outside, state on reopen) · Notification · Status flow · Double submit · Session timeout · Keyboard navigation · HTTP status codes for API TCs.

### 3.6a Every `rules` row needs a case — the criteria are narrower than the rules

The acceptance criteria are **what the team agreed to check**. `rules` are **the business rules the system
must keep**, and the two are not the same list. A requirement routinely carries more rules than criteria,
and a set written from the criteria alone silently drops the difference.

**Measured on `CMN-F04-R12` (2026-10-26): nine rules, five criteria, and four rules that no criterion
mentions at all.** The analysis had quoted all nine; the case list still missed two of them, because the
only coverage table at Step 5 was the one keyed on criteria. It proved "no criterion is uncovered" and
stopped — which is a different sentence from "no rule is uncovered".

The two that were missed show what this costs:

- *"The photo is stored once on the Person, **not per employment**"* — a criterion says the photo shows in
  every avatar for that person, which reads as satisfied by one record. The rule is about a person with
  **two** employments reading one photo, and that needs a set-up no other case has.
- *"…uploaded, replaced or removed **only** … **by someone who may edit** that person's Personal details"* —
  the criterion states who may. The rule's "only" and "by someone who may" are the refusal, and a refusal is
  never proved by the permitted path (QA Rules, Rule 12).

**So: read `rules` against the case list, not only the criteria.** For each rule, name the case and the step
that keeps it. A rule no criterion mentions still needs a case; where that case maps honestly onto a
criterion — a rule is usually the criterion's boundary or its negative half — give it that `ac-…` id so it
can be filed. Where it maps onto none, write it anyway with `covers —` and report the gap (§3.2, Step 4).

### 3.7 The `fields` table needs its own case — the criteria do not reach it

The acceptance criteria settle **what the system must do**. The `fields` table settles **what the screen
must show**, and nothing in the criteria reaches it. A set written only from the criteria therefore proves
the behaviour and never checks the display — and on a read-only panel, the display *is* the product.

**Every requirement whose brief carries a `fields` table gets at least one case that walks it row by row.**
That case asserts, for each row:

| Column of `fields` | What the case asserts |
|---|---|
| the field itself | the row is **drawn at all** — a missing row reads as "this person has no grade", not as "the screen forgot it" |
| **Values / limits** | the stated shape — a count, a format, "exactly one", "at most one", a date pattern |
| **Default** | what it holds before anyone touches it |
| **Rule** | the condition in that cell, in the state where it actually bites |
| **Example** | the separator and order it demonstrates — `POS-00311 · Senior Accountant` fixes a middle dot, number first |

**The Rule column carries business rules the criteria never state**, and each one is a checkpoint of its
own. They usually name a *condition*, so the case has to be set up in the state where the condition holds —
and that often means a **different set-up from every other case**, which is a legitimate reason to split
(§3.2). Worked example, `HR-F01-R11` (16/10):

- `Primary · "Marked only when more than one assignment is active"` — the rule's **negative half** can only
  be read on a record with **one** active assignment. Every other case ran two. Nobody had ever read it, and
  the build marks Primary on a single-assignment record.
- `Position · "shown as number · title; none in a job-based entity"` — two states, and only the
  position-based one was covered. Checking the job-based one found a defect the same day (**D292**).
- `Active assignments · "Count, one or more while the employment is active"` — the count in the panel title
  must equal the number of cards beneath it. No criterion says so.

**Check the value against its source, not against "is there text".** The same requirement's case asserted
that the Position cell contained *something*; when a cached lookup made the panel fall back to the **job**
title instead of the **position** title, the case stayed green. An assertion that cannot fail is not
coverage. Read the authoritative value back — from the service, from the record you seeded — and compare.

**A field-table case usually covers no criterion.** Write it anyway, mark it `covers —`, and say in one
line why it exists. ⚠️ `submit_test_cases` will refuse it where the requirement has criteria; keep it in
the Markdown and report the gap rather than attaching an unrelated `ac-…` id to get it filed.

**Where two requirements share one screen, each owns its own rows.** Check only the rows of the requirement
you are writing for, and say in the case which rows belong to the other and where they are covered.

### 3.8 API surface — the contract is the screen

Applies when the surface (§Step 1) is `api` or `both`. Everything above still holds: a case is still a
flow, criteria walking the same call still merge (§3.2), and `rules` still outrank the criteria (§3.6a).
What changes is **where the detail comes from** — not the design frames, but the real OpenAPI contract,
fetched as raw JSON and parsed, never read off the rendered `/swagger` page (`.claude/rules/api_rules.md`
§3 for the host, §4 for the fetch).

**The contract plays the part the `fields` table plays for a UI set.** The criteria settle what the service
must do; the contract settles what it accepts and what it must return, and no criterion reaches that. A set
written from the criteria alone proves the behaviour and never checks the payload.

Technique triggers — the API half of §3.4, equally mandatory:

| Trigger | Required when | What the case does |
|---|---|---|
| **Status matrix** | Always, per endpoint | Each documented outcome the requirement's rules imply gets a case: the success code, `400`/`422` on bad input, `401` with no or invalid token, `403` for an authenticated caller without the right, `404` for an unknown id, `409`/`422` on a conflict. Take the real success code from a real call — `POST` is not always `201` |
| **Contract / schema** | Always, on the response | Assert the fields the requirement names **by value**, read back from their source. "The response has a `data` array" is an assertion that cannot fail (§3.7) |
| **Request-field validation** | The endpoint takes a body | One grouped case per endpoint, one row per field — mirrors §3.5. Required vs optional, type, min/max, enum, and what a field left out defaults to. Concrete values on every row |
| **Auth** | Always | `401` (no credential) and `403` (credential without the right) are **two different cases**. `am-svc` answers a missing Bearer/`X-TENANT-ID` with `401` and names what is missing — read the real body, do not assume |
| **Duplicate / idempotency** | A field is unique, or the call can be repeated | Send it twice. The expected result is the documented conflict; a raw `500` is a defect, not the expectation (a Prisma unique-constraint violation surfaced as `500` once — assert what is observed and flag it) |
| **Collection endpoints** | `GET` returns a list | Pagination, sort, filter, and the empty result — the empty case is the one that gets skipped |
| **Envelope** | Always, on this product | The body's own `code` can diverge from the transport status: `POST /am-svc/v1/persons` returns a real HTTP `201` while its envelope says `code: 200`. The case asserts the **real status**; asserting the envelope's `code` is a separate, deliberate check |

**Steps name the call, concretely** — method, full path, and the payload or the id being used, exactly as
the Step 4 example does. `Call the close endpoint` is not a step; `POST /am-svc/v1/work-locations/{id}/close`
is.

**Where the contract is silent, get a real sample.** Many endpoints document only the generic envelope and
leave the real `data` shape undocumented. Ask for one real response, or make one real call, before writing
the expected result — a guessed field name produces a case that fails for the wrong reason
(`.claude/rules/api_rules.md` §4).

---

## Step 4 — Output format (Product Hub case shape)

Each case is one block. The fields map 1-to-1 onto a Product Hub UAT case, so nothing has to be restructured later.

```markdown
### TC-WL-004 · `api` · covers AC1 + AC3 · 🔴 High · Exception

**Verify that a location with active assignments cannot be closed**

coversAcIds: `ac-7e2dcf63-9f86-499b-bbba-59cd70134dfd`, `ac-91f0a2b1-4c7d-4e20-9a63-1d84ff0cb527`

| # | Action | Expected |
|---|---|---|
| 1 | Seed an `admin.work_location` with status ACTIVE | |
| 2 | Seed an active `hr.employment` row whose `work_location_id` references that location id | Row created, status ACTIVE |
| 3 | `POST /am-svc/v1/work-locations/{id}/close` | Request returns, response body captured |
| 4 | Inspect the response | `422` with `activeAssignmentCount: 1` and `activeAssignmentIds` listing the employment id |
| 5 | `GET /am-svc/v1/work-locations/{id}` | `status` is still `ACTIVE` |

Tags: `negative`, `api`
```

### The set-up is step 1, not a `Pre-condition:` line

**A case has no `Pre-condition:` field. Whatever state the case starts from is written as its first
step or steps, with an empty `Expected`.** The state still belongs in the case — it moves into the
table, it does not disappear.

**Why:** Product Hub's case shape carries `steps`. A `Pre-condition:` line written beside them is
**not shown to whoever runs the case** — they open the case on the Hub, read step 1, and the record
the case needs was never created. Hằng hit this on 2026-10-30 and asked for it changed: *"lên product
hub sẽ bị miss á"*.

How to write it:

- One line per thing that must exist, in the order someone would create them. A case needing a person
  with an employment and a reference value gets two or three set-up steps, not one crowded sentence.
- Say **how** the state is reached when it matters — `Seed … through the API`, `Call GET … and record
  it as X`, `Sign in as …`. A step that only names the end state leaves the runner guessing.
- Leave `Expected` **empty** on a set-up step unless the set-up itself proves something. A filler
  expectation there reads as coverage and is not (§Step 5).
- Say what the set-up is FOR when the reason is not obvious — "Employee detail is reached by the
  employment" explains why a bare person is not enough, and stops the next person trimming it.
- Numbering: the first real action is now step 2 (or 3). Any `b.N` reference in the coverage tables,
  any step number quoted in a note, and any `// Step N:` comment in the automation that traces back
  to this case all move with it.

**This example covers two criteria on purpose.** AC1 ("closing is refused") and AC3 ("the refusal names
the assignments that block it") describe the same walk from two angles, so one case proves both — step 3
carries both assertions. Writing them as TC-WL-004 and TC-WL-005 would seed the same row and send the same
request a second time to assert the next sentence of the same rule.

A case covering **one** criterion is equally normal — it is what you get when a criterion has a set-up of
its own. The merged shape is shown here because the one-criterion shape is the one everybody reaches for
without thinking.

### Field rules

| Field | Rule |
|---|---|
| **TC ID** | `TC-<FEATURE>-001`, sequential across the feature. **Local tracking only** — Product Hub assigns its own case id. |
| **Title** | **One clause, starting with `Verify that `, at most ~15 words, naming the TEST OBJECTIVE the case was designed around** — the single thing it sets out to prove. **A case covering several criteria still gets one title, written generally enough to cover all of them** — never a list of them, and never their AC numbers. Generalising is the test: criteria that cannot be said in one clause were not one case, and a title reaching for `and` is enumerating where it should generalise. The assertions themselves belong in the steps table; a title carrying them reads as a paragraph and is the thing reviewers send back most. No requirement id, no AC id, no case id, no tag: those are fields of their own, and `submit_test_cases` strips a lead-in like `CMN-F04-R02 / AC4:`. ✓ `Verify that a location with active assignments cannot be closed` · ✓ `Verify that a user is able to set a phone number different from the tenant default country` (one objective generalising three criteria — the default country, switching it, and a foreign number being accepted) · ✗ `Verify that closing a location with active assignments is refused and the active assignments are named` (two assertions joined by `and`; the objective is "cannot be closed") · ✗ `Verify that the Mobile field opens on the tenant default country and that changing the country changes the dial code, the grouping and which numbers are accepted` (enumerates the criteria instead of naming what they have in common) · ✗ `Closing a location with active assignments is refused` (prefix missing) · ✗ `AC1 — Verify that close is blocked @negative` |
| **mode** | Exactly one of `ui` · `ui_setup` · `api` · `job`. |
| **covers** | **One case may prove several criteria, and that is the better case** — `covers AC2+AC5`, `coversAcIds` holding both ids. Criteria that describe one flow from different angles belong in one case: splitting them re-walks the same screen to assert the next sentence of the same rule. Split only when the set-ups genuinely differ. One criterion may also need two cases; neither direction is a quota. No requirement source → `covers —` and `coversAcIds: —`; skip the rest of this row. Otherwise: two forms of one thing, both required. In the heading, the reading form — `AC1`, `AC2+AC3` — numbered as Step 2 numbered them. On its own line under the title, `coversAcIds:` with the **verbatim `ac-…` ids from `get_requirement_context`** — that is the value `submit_test_cases` takes. Never invent, shorten or renumber an id. **A case may legitimately carry no criterion** — acceptance criteria do not set out to list everything a screen must do, so UI behaviour and field validation often have none. Write it anyway, mark it `covers —` and say in one line why it exists. ⚠️ `submit_test_cases` cannot file such a case against a requirement that has criteria: it makes `coversAcIds` mandatory and accepts an empty array only when the requirement carries none. Keep it in the Markdown and report the gap. |
| **Risk / Flow** | `🔴/🟡/🟢` and `Happy` / `Alternate` / `Exception`, from Step 3. |
| **Steps** | One action per step, numbered. A case with no steps is refused outright. `Expected` goes where it carries the case's point: the step that proves what the title claims always has one, and so does any step whose outcome a later step depends on. A pure setup or navigation step — open the page, log in, seed a row — may leave it empty rather than padding it with "page loads". Every case has at least one `Expected`. **`Expected` states the expected result and nothing else** — never a batch (`pending B4`), a defect code, a build status or a measurement of what the build does today. Whoever runs the case needs to know what they should see; a note under the table carries why it may not be there yet. |
| **Data** | Concrete inside the step text, never vague: ✗ `enter a valid email` → ✓ `email: qc_login_20261005_A3F2@test.com`; ✗ `enter an over-limit value` → ✓ `256 chars into Name (max 255)`. Unique data: `<prefix>_<test>_<timestamp>_<random>`. |
| **Tags** | Lowercase, from the standard set: `smoke` · `regression` · `negative` · `performance` · `security` · `accessibility`, plus your own (`boundary`, `needs-verify`). Not `@Smoke` — capitalised or `@`-prefixed tags become separate custom tags and fall out of the smoke/regression sets. |

### How a step is worded — the action is what the user DOES, the Expected is what they SEE

**Both halves are short, concrete, and carry no reasoning.** Whoever runs the case needs to know which
keys to press and which pixels to look at. Why the check matters belongs in a note under the table,
where it does not slow down the person running it.

| | ✗ | ✓ |
|---|---|---|
| **Action names the keystrokes, with the values** | `Write down the field labels, which of them are marked required, and the order they are drawn in` | `Enter Street address 12 Harbour Way, City Southport, State North Carolina, ZIP code 28461` |
| **Expected names what is on screen** | `The fields change to the new country's labels, taken from the country's own reference data. No message asks for a pack, nothing is disabled, and nothing says a pack is needed` | `The fields change to the new country's labels. No message asks for a pack` |
| **Expected names the field and the value** | `The labels differ from the ones recorded earlier, and an extra field is present` | `State now reads Province, ZIP code reads Postal code, and a District field is present` |
| **No trailing clause that argues the point** | `The field is gone and no value comes back: it was cleared, not merely hidden` | `The field is gone and no value comes back` |
| | `The save succeeds and the request carries nothing at all — not an empty value, none` | `The save succeeds` |
| **One action per step** | `Log in, open the employee list, open that record, go to the detail tab and start the form, then write down the field labels` | three steps: log in · open the record and start the form · enter the values |

Two tells that a line needs cutting: **a dash or colon followed by an explanation** (`— not an empty
value, none`, `: it was cleared, not merely hidden`), and **a clause naming where the expectation comes
from** (`taken from the country's own reference data`, `which that format does not have`). Both are the
author reassuring themselves. Delete from the dash onward and read it again.

**Do not make the runner hold state across steps.** `compare against the order written down in step 4`
asks them to keep notes; `compare the field order with the previous country's form` asks them to
remember what they just saw. Where a comparison genuinely needs a recorded value, name that value.

### A `ui` case checks the screen — nothing else

**No browser developer tools, no network panel, no reading a request payload, no database query.** A
`ui` case is run by a person looking at the product. If an `Expected` says a value was cleared, the
check is that the value is not on screen.

A criterion whose proof is not visible there does not get smuggled in as a DevTools step — it becomes a
**named gap** in the notes under the table, and an `api` case covers it:

> A criterion with three clauses — the field is removed, its value is cleared, **and the save sends
> nothing for it**. The first two are on screen; the third is only in the request body. The `ui` case
> covers two of three and says so, because a build that hides the field while still sending an empty
> value would pass every one of its steps. That clause needs its own `api` case.

### Check an example against the reference data before building a case on it

An example inside a criterion is an illustration, not a specification (§Step 1) — and it can be **wrong
about the data**. Where a case's whole shape rests on one, read the data first: call the endpoint, open
the admin screen, query the list. One lookup is cheaper than a case nobody can run.

> A criterion named a country as its example of one that has an extra address field. The product's own
> reference data returned no such field for that country — three other countries had it. A case written
> from the criterion alone would have asked the runner to fill a field that is not drawn, and the run
> would have ended in a defect report that was not a defect.

**Write-first.** Over 20 TCs → write straight into `test-cases/<MODULE>/TC_<REQ-ID>.md` (`test-cases/HR/TC_HR-F03-R14.md`; no Product Hub id → `test-cases/<MODULE>/TC_<feature>.md`) in batches of 10–15; chat shows one progress line per batch (`✅ Batch 2/3 — Alternate flows (12 TC)`). Never print the full set into chat and save it afterwards. Over 40 TCs → split into `test-cases/<MODULE>/parts/part_NN_<slug>.md`, cutting at flow boundaries, with the main file as the index. No `test-cases/README.md` yet → create it as the index first.

### Submitting to Product Hub

The Markdown file is the working copy; `submit_test_cases` is the delivery. Field by field:

| Markdown | `submit_test_cases` |
|---|---|
| Title line (`**Verify that …**`) | `title` |
| The mode in the heading | `mode` — one of `ui` · `ui_setup` · `api` · `job` |
| `coversAcIds:` line | `coversAcIds` — the `ac-…` ids, as an array |
| Steps table | `steps` — `[{action, expected}]`, one object per row, array never empty; omit `expected` on a step that has none |
| `Tags:` line | `tags` — lowercase |
| TC ID · Risk · Flow · Priority | nothing — local metadata, stays in the file |

**Never submit unreviewed.** Show the full draft in chat — every title, mode, covered AC and step — and wait for the user to approve *the content*, not a yes/no on whether to file. Only then call `submit_test_cases`.

Changing a case that already exists: pass its `caseId`. If QA has reviewed that case, the call files a **proposal** for QA to accept or reject — it does not overwrite. The tool refuses a case with no steps: if the steps cannot be written, say so in the summary instead of filing a placeholder.

---

## Step 5 — Quality gate (run before reporting done)

- [ ] 1. TC IDs unique, format `TC-<FEATURE>-NNN`.
- [ ] 2. One action per step. The step that proves the title has an `Expected`, and the case has at least one — setup steps may leave it empty; padding is not coverage.
- [ ] 3. Data concrete everywhere — including **every row** of a validation TC. No "valid", "correct", "appropriate".
- [ ] 4. **Flow coverage table** — every flow named in Step 2 has ≥1 TC, **Alternate flows included**:

  | Flow | Type | TC IDs |
  |---|---|---|

  An Alternate row with no TC → go back and write it, or state explicitly why it is out of scope.
- [ ] 5. **AC coverage table** — every criterion has ≥1 TC:

  | AC# | `ac-…` id | Short description | TC count | TC IDs | Complete? |
  |---|---|---|---|---|---|

  Every criterion returned by `get_requirement_context` has **a row of its own** — none dropped, none folded into another row. That is about the TABLE, not about the cases: **several rows pointing at the same TC id is the good outcome, not a fault**, and a column of `1` against `TC-01, TC-02, TC-03 …` usually means §3.2 never happened. Any row at 0 TC → go back and write them, **unless the intent has declared that criterion developer evidence**, in which case the row reads `n/a — developer evidence per intent <date>` and cites the line. **Do not deliver with a 🔴 row.**
- [ ] 5b. **Depth on the 🔴 High risk AREAS** — Happy + Alternate + Exception + Boundary all present. Read this per risk area, **never per criterion**: four criteria describing one high-risk screen need those four flows across the set, not four cases each.
- [ ] 6. **`fields` coverage table** — every row of the requirement's own field table, and what proves it:

  | Field | Values / limits · Default · Rule | TC + step | Covered? |
  |---|---|---|---|

  A row at 0 TC is the same hole as an AC at 0 TC. A row the build has not reached yet (a later batch) says so and names the batch; it is not left blank.
- [ ] 6b. **`rules` coverage table** — every business rule the requirement states, and what keeps it (§3.6a):

  | Rule | Which AC states it | TC + step | Covered? |
  |---|---|---|---|

  **The middle column is the point.** A rule no criterion mentions is the one the AC coverage table cannot see, and it is where the holes are: on `CMN-F04-R12` four of nine rules had no criterion behind them. A rule at 0 TC is a hole whatever the AC table says. Where a rule splits into a permitted half and a refused half, both halves get a step — the refusal is never proved by the permitted path.
- [ ] 6c. **Endpoint & contract coverage table** — `api` / `both` surfaces only (§3.8):

  | Endpoint | Status / outcome | TC + step | Covered? |
  |---|---|---|---|

  One row per endpoint **per outcome it must answer**, not one row per endpoint. An endpoint whose only row is the success path has no `401`, no `403` and no validation case behind it. A field of the request body with no row in a validation case is the same hole as a `fields` row at 0 TC.
- [ ] 7. `intent` and `rules` both read and explained back; no case written for a criterion the intent calls developer evidence.
- [ ] 8. Every claim about layout, label, default value or display format traces to an image actually opened — otherwise tagged `needs-verify` and listed under "Unverified areas". Listing them is fine; hiding them is not.

---

## Step 6 — Closing checklist (mandatory)

Every delivery ends with this table, **printed in chat**, not only written into the file. It is the evidence
that the set came out of this skill rather than out of memory. A row that did not happen is marked ❌ or ⚠️
with one line saying why — **a checklist that is all ✅ is a checklist nobody read.**

| Step | Item | | Evidence |
|---|---|---|---|
| — | **Output written in the user's language** (the rule at the top of this file) | | which language |
| 1 | Exactly one requirement id pinned | | |
| 1 | **Surface settled before any source was opened** — given by the caller, or inferred and confirmed at the checkpoint | | `ui` / `api` / `both` + where it came from |
| 1 | **`list_scenarios` called**, and every flow traces to a scenario step or to the requirement's own UI flow — none invented | | scenario id + steps touching the requirement |
| 1 | Every frame and image opened before the first case was written | | how many |
| 2 | `intent` read and explained back — **Decided** and **Rejected**, including whether the build still does the rejected thing | | |
| 2 | **All** `rules` listed, each in one plain line | | how many |
| 2 | `fields` read; only the rows that change a case pulled out | | how many |
| 3 | **Every row of `fields` has a case** — presence, Values/limits, Default, Rule, Example (§3.7) | | which TC |
| 3 | **Every business rule in the `fields` Rule column** is a checkpoint, set up in the state where it bites — the negative half included | | how many |
| 2 | Non-goals / `outOfScope` stated | | |
| 2 | `messages` read, exact text carried verbatim into the steps | | |
| 2 | Design feedback table filled, or "None detected" | | |
| 2 | Every ambiguity recorded with the assumption taken | | |
| 2 | Analysis written into the file before any case | | |
| 2.5 | User reviewed and approved the analysis | | |
| 3 | Happy / Alternate / Exception each carry ≥1 case | | |
| 3 | Technique triggers applied or marked N/A — EP+BVA · decision table · state transition | | |
| 3 | Validation grouped per form, not split per field | | |
| 3 | Beyond the form considered — data table · CRUD lifecycle · permission · modal · status flow | | |
| 3 | **Criteria walking one screen were merged** — name every case covering ≥2 criteria, and for each case that stayed separate, the set-up that separates it | | which cases, how many criteria each |
| 3 | **API surface (`api` / `both`)** — status matrix · request-field validation · auth `401` vs `403` · duplicate · collection · envelope, each applied or marked N/A (§3.8) | | which TC |
| 4 | Titles read `Verify that …`, with no requirement id, AC id or tag in them | | |
| 4 | **Every title names one test objective in one clause of ~15 words or fewer**, and a title on a case covering several criteria generalises them rather than listing them | | longest title, in words |
| 4 | `coversAcIds` copied verbatim — none invented, shortened or renumbered | | |
| 4 | One action per step; the decisive step carries an Expected | | |
| 4 | Data concrete and traceable on **every** row | | |
| 5 | AC coverage table — no criterion at 0 cases, except one the intent gave to the developer | | |
| 5 | **`rules` coverage table — every business rule has a case**, including the rules no criterion mentions | | how many rules, how many with no AC behind them |
| 5 | Everything not actually seen tagged `needs-verify` and listed | | |
| 5 | Submit status stated per case | | |

Close with: total TCs · file paths · cases by flow type · open AMBs · `needs-verify` TCs · submit status ·
**anything skipped**.

---

## Priority

Local metadata: Product Hub has no priority field yet, so this stays in the Markdown file and is not part of the submitted case. **Priority sets run order; Risk (3.3) sets coverage depth** — keep the two apart, a Low-priority case on a 🔴 High-risk area still needs full coverage.

| Priority | Assign when |
|---|---|
| **High** | Core flows, data integrity, money, permissions |
| **Medium** | Secondary features, common error paths |
| **Low** | Cosmetics, rare edge cases |

---

## Never

- ❌ Write the output in any language but the user's — the rule is the second line of this file, and it governs the analysis file as much as the chat
- ❌ Invent a Happy or Alternate flow while `list_scenarios` has a scenario — read it first, and say so plainly for any flow that traces to no step of it
- ❌ Hand over a checkpoint summary with no intent and no rules in it — the user cannot approve what they cannot see
- ❌ Start from a batch id without pinning the exact requirement id
- ❌ Write a case while this file is no longer in context, instead of invoking the skill again — a bare "ok" or "write them now" after the checkpoint is an invocation, not an exemption
- ❌ Leave the analysis in chat only, instead of writing it into the TC file at Step 2
- ❌ Deliver without the Step 6 checklist, or hand over one with no ❌ / ⚠️ row in it after a run that skipped something
- ❌ Write the pre-analysis without reading `intent` and `rules`, or without explaining both back
- ❌ Write a case for a criterion the intent has already declared developer evidence
- ❌ Treat an example inside an AC as a specification of some record data
- ❌ Stop and ask which source wins when a design disagrees with the requirement — the requirement wins; the design gets feedback
- ❌ Put a label like `AC1` into `coversAcIds` — invent, shorten or renumber an id instead of copying the `ac-…` value from `get_requirement_context`
- ❌ Reuse the dev's `uatCases[]` as input instead of writing QC's own set
- ❌ Write a set from the acceptance criteria alone and leave the `fields` table unchecked — the criteria say what the system does, `fields` says what the screen shows, and a read-only panel IS its display (§3.7)
- ❌ Treat the AC coverage table as proof the set is complete while `rules` carries business rules no criterion mentions — nine rules against five criteria is normal, and the four with no criterion behind them are where the holes are (§3.6a)
- ❌ Skip a rule in the `fields` Rule column because no criterion repeats it, or check only the half of it the existing set-up happens to reach
- ❌ Assert that a value "has some text" where the real value can be read back from its source and compared — an assertion that cannot fail is not coverage
- ❌ Read a non-goal as a coverage gap
- ❌ Write the first TC before opening every supplied image or frame
- ❌ State a label, default value or layout with no source behind it, without `needs-verify`
- ❌ Let a divergence between requirement and design go unrecorded in the Design feedback table
- ❌ Deliver while an AC sits at 0 TC, unless the intent itself declared that criterion developer evidence — then say so and cite the line
- ❌ Call `submit_test_cases` before the user has reviewed the full draft, or overwrite a QA-reviewed case instead of passing `caseId`
- ❌ Cover Happy and Exception only, and leave the Alternate flows unwritten
- ❌ A case whose decisive step has no expected result, or a case with no expected result anywhere
- ❌ Padding a setup step with a filler expected (`page loads`, `button is visible`) just to fill the column
- ❌ Writing a batch name, a defect code, a build status or "what the build does today" into `Expected` — that column is the expected result, and the reason it may not hold yet belongs in a note under the table
- ❌ Drop the `Verify that ` prefix, or put a requirement id, AC id or tag into the title
- ❌ Write a title that enumerates the criteria a case covers instead of naming the one test objective they share — and a title reaching for `and`, or running past ~15 words, is that fault showing
- ❌ Produce one case per criterion without ever asking which criteria walk the same screen — the criteria are a list of what must be proved, never a list of cases (§3.2)
- ❌ Write an `api` case out of the criteria alone while the real contract is one `curl` away — the criteria say what the service does, the contract says what it accepts and what it must return (§3.8)
- ❌ Guess a response field name because the spec documents only the envelope — ask for a real sample instead
- ❌ Assert the envelope's own `code` in place of the real HTTP status, or leave an endpoint with only its success path covered
- ❌ Vague data, or a validation row saying "invalid value → error shown"
- ❌ Lump a 🔴 High-risk field into the shared validation TC
- ❌ ≥3 combined conditions with no decision table; a status flow with no transition table
- ❌ Test only form inputs and skip table / CRUD / permission / status flow
- ❌ Dump a >100KB `get_design_context` / `get_requirement_context` response into the conversation instead of saving and querying it
- ❌ Print the whole TC set into chat before writing the file
- ❌ Report done while an AC or an Alternate flow is still uncovered
