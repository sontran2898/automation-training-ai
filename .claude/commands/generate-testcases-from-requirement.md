---
description: Write manual test cases from a Product Hub requirement (or BA doc / design / user story) into test-cases/<MODULE>/TC_<REQ-ID>.md, then file them to Product Hub after the user reviews them. Not automation code.
argument-hint: <REQ-ID> [ui|api|both] [write]
skills:
  - generate-test-cases
  - test-data-generator
  - log-defect
---

# Workflow: Generate Manual Test Cases from a Requirement

> **MANDATORY — Read each file fully before starting:**
>
> | Role in workflow | File to read |
> |---|---|
> | The method itself — source of truth, pre-analysis, checkpoint, case shape, quality gate, closing checklist | `.claude/skills/generate-test-cases/SKILL.md` |
> | Concrete, traceable data inside every step | `.claude/skills/test-data-generator/SKILL.md` |
> | Only when the analysis turns up a real build defect | `.claude/skills/log-defect/SKILL.md` |
>
> **Rules files (read once, apply throughout):**
> - `.claude/rules/automation_rules.md` §2 — the 4-part data format. These exact values get automated later, so they follow the automation format from the start.
>
> **Precedence:** the skill owns the *method*; this file owns the *project wiring* — where the output goes, which MCP tool to call, and the overrides marked ⚠️ below.

---

## ⚠️ Execution principles

- **Role:** QC analyst, not an automation engineer. This workflow produces **no code** — automation is `/generate-automation-from-testcases` (UI) or `/generate-automation-api` (API).
- **Language split, both halves binding.** Every **TC body** — title, Action, Expected, tags, notes under the table — is **English, always**: the case is filed to Product Hub verbatim and read there by the developers, the PO and a QC team that is not all Vietnamese-speaking. The **analysis, chat and checkpoint** are written in the language the request came in — they are the runner's own working document. Do not assume either language; this project has readers in both.
- **Two phases, one hard stop.** Phase one ends at the checkpoint (Step 3). Phase two is `<REQ-ID> write`.
- **Hard stop after the context fetch.** After `get_requirement_context` / `get_requirement_verification`, the next action is the analysis message — **no tool call in between**, not even a file read.
- **Nothing reaches Product Hub without an explicit yes** on the full draft — not a yes/no on whether to file.
- **No guessing.** A mapping or label nobody checked is written `needs verification — check X`, never as a confident Direct/Indirect.

---

## Inputs to collect

| Input | How to obtain | Priority |
|---|---|---|
| **Requirement id** (`HR-F01-R15`) | User provides. A batch code alone is **not** an input — pin exactly one id (`get_dev_batch` lists them) | ⭐ Required |
| **Surface** — `ui` · `api` · `both` | Argument. Left out, the skill infers it from the requirement and puts the inference in the checkpoint for the user to correct (skill §Step 1 → *Surface*) | Optional |
| **Phase** — empty = analysis, `write` = write the cases | Argument | Optional |
| **Batch code** (`B1`, `B23`) | User provides — decides which worklist memory is updated at the end | Optional |
| **Non-Product-Hub source** (BA doc, design, user story, Jira) | User provides path/URL | Required only when there is no requirement id |

No requirement id and no document → ask. Never invent a requirement.

---

## Steps

### Step 0: Pin the id

> **Skill:** `.claude/skills/generate-test-cases/SKILL.md` §Step 1

Confirm the exact requirement id back to the user before any fetch (`B1 / HR-F01-R15` → the id is `HR-F01-R15`).

**Read the surface off the arguments at the same time** — `ui`, `api` or `both`, in any position after the id (`HR-F01-R15 api`, `HR-F01-R15 api write`). Given → take it, infer nothing. Not given → the skill infers it at Step 1 and the inference goes into the checkpoint. It decides which source Step 1 opens, so it cannot wait until the cases are written.

**Phase two (`<REQ-ID> write`):** the analysis already sits in `test-cases/<MODULE>/TC_<REQ-ID>.md`. Read that file, skip Steps 1–3, resume at Step 4 — and re-invoke the skill first if its body is no longer in context. A bare "ok" is an invocation, not an exemption.

### Step 1: Fetch the source of truth

> **Skill:** §Step 1 → *Product Hub source*

| Need | Call |
|---|---|
| Requirement, intent, buildNotes, every `ac-…` id verbatim | `get_requirement_context(requirements: ["<REQ-ID>"])` |
| Real flows — Happy/Alternate come from here, never invented | `list_scenarios(requirement)` → `get_scenario(scenario, batch)` |
| Blocking questions + what is already proven or contradicted | `get_requirement_verification(requirements: ["<REQ-ID>"])` |
| Route, components, variants — only if `locations` is thin | `get_design_context(requirement)` |

A response over ~100KB goes to `.claude/tmp/<REQ-ID>.ctx.json` and is queried with `node -e`, never dumped into the conversation.

> **⚠️ Project override — Figma frames.** The skill says to `curl` a frame's `previewUrl`. **Do not.** That URL serves a stale cached image; it produced two wrong readings on 2026-10-17. Open frames through the **Figma MCP** (`get_screenshot` with file key + node id; `evidence/<feature>/_frames.tsv` already holds the links). The skill's evidence rule still binds — every frame opened before the first case, anything unseen tagged `needs-verify`.

Then **stop and write the analysis**. No other tool call first.

### Step 2: Pre-analysis, written into the file before it is shown

> **Skill:** §Step 2 — the full `### Requirement Analysis` block

The whole analysis goes into `test-cases/<MODULE>/TC_<REQ-ID>.md` above the `## Test cases` heading **before** anything is shown in chat. Chat gets a summary; the file is what phase two reads back.

Two things this project adds on top of the skill's block:

1. **Every acceptance criterion is listed in full, as its own section** — `AC1 … ACn`, each with its `ac-…` id verbatim beside it and its text quoted, none added, none dropped.

   A list, not a mapping table: this workflow **designs a fresh set**, so there is no existing case to map against, and a crosscheck table here reads as coverage when it is only a survey of somebody else's cases. Mapping against an existing set belongs to `requirement-coverage-audit`, not here.
2. **Label fact vs inference.** Read straight out of `intent` / `rules` / a frame = fact. Concluded = inference, marked.

### Step 3: Checkpoint, then STOP

> **Skill:** §Step 2.5

Show, in this order: **the surface** (`ui` / `api` / `both`, where it came from — the caller's argument or which signal it was inferred from — and the sources opened because of it) · intent · Decided · Rejected (and whether the build still does the rejected thing) · the rules that move a case · the `fields` rows that move a case · every flow and where it came from · every ambiguity with the assumption taken · the proposed case list **grouped by journey** — one group per trip through the screen (or per chain of calls), each case carrying id, title, criteria, risk, flow; a case covering two or more criteria says why they ride the same trip, a criterion standing alone says what set-up separates it — **no steps written yet**.

**Every criterion appears in the AC coverage table, with no exceptions.** A criterion has a case, or it has a
row saying **how far this surface can prove it and why the rest cannot**. What it must never have is a quiet
reassignment — writing `⬜ API` beside a criterion and moving on is the same omission as dropping it, because
nobody reading the table can tell whether the surface was asked the question or never asked.

Before writing `⬜` against any criterion, answer this out loud in the row: **what can this surface actually
observe of it?** A storage claim is usually observable from a screen at one remove — reopen the saved record
and each part lands back in its own field; a stored code shows as the code rather than the label. A criterion
with two halves gets 🟡 and names the half that is covered.

> On 2026-10-28, `CMN-F01-R06`'s AC7 — *"every address is stored as its parts … and an export carries the
> parts"* — was marked `⬜ API` because "stored" sounded like a database claim. Its first half is plainly
> visible on screen, and it folded into an existing case at no cost. The second half genuinely is not, and
> that is what the row should have said from the start.

End with the hand-back line, written in the same language as the rest of the checkpoint. The command string inside it never changes:

> Approved → send `/generate-testcases-from-requirement <REQ-ID> write`

This line **overrides** the one in the skill (`SKILL.md` §Step 2.5), which names the skill itself rather than this command. Then stop. Approved in the same turn → carry on to Step 4.

### Step 4: Write the cases

> **Skill:** §Step 3 (design) + §Step 4 (case shape) · **Data:** `.claude/skills/test-data-generator/SKILL.md`

Straight into `test-cases/<MODULE>/TC_<REQ-ID>.md`, batches of 10–15, one progress line per batch. Never print the whole set into chat first. Over 40 cases → `test-cases/<MODULE>/parts/part_NN_<slug>.md`, main file as index.

- Title reads `Verify that …` — no requirement id, no AC id, no tag.
- `coversAcIds` holds the `ac-…` values verbatim; `AC1` is a label and never an id.
- Steps hold **steps only** — no "NOT RUNNABLE" essay as step 1. A case blocked by a logged defect keeps its step and is tagged; the reason lives in a note under the table, never in `Expected`.
- Data concrete on every row: `<prefix>_<test>_<timestamp>_<random>`.
- A step the build has not reached yet (later batch) is commented out; a step blocked by a defect stays and is expected to fail.

### Step 5: Quality gate

> **Skill:** §Step 5 — all 8 items, and **four** coverage tables, every one of them written out:
> **flow · AC · `fields` · `rules`**

Do not deliver with an AC at 0 cases or an Alternate flow at 0 cases.

**The `rules` table is the fourth, and it is the one that gets forgotten.** A requirement's `rules` block
carries invariants the criteria never restate, so a set that satisfies every AC can still leave a rule with
no step behind it. Write one row per rule, naming **the exact case and step number** that proves it — a row
saying "TC-ADR-003" without a step number is not a check, it is a hope.

> Added 2026-10-29. `CMN-F01-R06` was delivered with all three other tables green while **r2 had no step at
> all** — and r2 was the requirement's *newest* decision (`oq-9dd1d576`, three days old), the one most likely
> to be unbuilt. Two more rules were half-covered: r5's "re-validate on country change" and r12's "can be
> edited". None of it surfaced until the user asked "Rule 12 này có TC cover chưa?". Four patches followed.

**Check both halves of a two-clause rule separately.** `"can be edited but not removed"` is two assertions,
and a case proving only the refusals **cannot fail** — an endpoint that rejected every write would pass it.
Whenever a rule or criterion reads *X but not Y*, *only when*, *never unless*, write the positive step and
the negative step, and say in the note which is which.

**Ask what each surface can see of a rule, not just the owning one.** r12 was covered by an API case, which
looked complete. A screen offering a Remove control contradicts the same rule and no API case can observe it,
because a dead button never calls anything. The dangerous build is usually the **permutation** of a two-clause
rule, not its plain negation.

An AC at 0 cases **because another surface owns it** is only acceptable when its row says what this surface
could observe and why that is not enough — the rule set at Step 3. Re-read every `⬜` row here before
delivering: a criterion nobody asked the surface about reads exactly like one the surface cannot reach.

### Step 6: File to Product Hub — ask first, every time

> **Skill:** §Step 4 → *Submitting to Product Hub*

1. Show the **full draft** in chat — every title, mode, covered AC and step — and wait for approval of the content.
2. Call `submit_test_cases` only then.
3. **Changing an existing case: pass `caseId`, not `id`.** `id` silently creates a duplicate and still answers `ok: true`.
4. A case QA has already reviewed (only `get_qa_scope` exposes `reviewed`) becomes a **proposal**, not an overwrite.
5. A refused batch still files its valid cases — list what landed before resending, or duplicates follow.
6. A case covering no AC is fine **with a category tag**, but cannot be filed against a requirement that has criteria — keep it in the Markdown and report the gap.

### Step 7: Side outputs, then close

| Found during the work | Where it goes |
|---|---|
| Design disagrees with the requirement | `add_design_feedback` — the case is still written to the requirement; the requirement wins |
| The requirement itself is ambiguous | `write_open_question` — ~5 sentences, grounded in the requirement only, no investigation narrative |
| The build does something the requirement rejected | `.claude/skills/log-defect/SKILL.md` → `log_defect` after the draft is reviewed. `record_evidence` alone is invisible in the Defects list |

Close with the skill's **Step 6 closing checklist printed in chat** — one that is all ✅ is one nobody read — plus total TCs · file paths · cases by flow · **coverage counts for all four tables (flow · AC · `fields` · `rules`)** · open AMBs · `needs-verify` cases · submit status per case · **anything skipped**. If a batch code was given, update that batch's worklist memory (Done + findings) and stop; do not auto-continue to the next requirement.

---

## Output

- `test-cases/<MODULE>/TC_<REQ-ID>.md` — analysis + every case in Product Hub case shape
- Cases filed to Product Hub after review, submit status stated per case
- Design feedback / open questions / defects raised, each named
- The closing checklist, in chat
