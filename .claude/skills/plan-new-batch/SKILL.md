---
name: plan-new-batch
description: Read a whole dev batch from Product Hub and propose a QA plan for it — what the batch actually builds, its risks, its requirements grouped into screens and ordered by priority and by set-up cost, and what falls outside UI test cases. Use when given a batch code (B1.1, B23, B4) and asked to plan, scope, survey or start it, or whenever a new batch arrives and nobody has decided what to test first. Produces the plan file only; it writes no test cases, no code, and never tracks progress afterwards.
---

# Plan a new batch

One batch, one plan file under `plan/`, written once and then **owned by the user**. This skill stops
when the plan is approved. It does not write test cases (`/generate-testcases-from-requirement`), it does
not write automation (`/generate-automation-from-testcases`), and it never comes back to tick boxes —
progress is the user's to update.

The reference output is [`plan/B1.1-person-foundation.md`](../../../plan/B1.1-person-foundation.md).
Read it before planning a new batch: the shape below is an abstraction of that file, and the file carries
worked examples of every section.

---

## ⚠️ Execution principles

- **Language split.** The plan file and the chat are written in the language the request came in.
  Requirement ids, screen names, field names and quoted brief text stay verbatim in English.
- **No code, no test cases, nothing mutating.** This skill reads Product Hub and writes one Markdown file.
- **Fact vs inference, labelled.** Read straight out of the batch brief or a requirement = fact. Concluded
  by you = inference, marked as such.
- **The plan is a proposal.** It ends at a checkpoint. Nothing is filed to Product Hub.

---

## Step 0: Pin the batch

Confirm the batch code back to the user. A requirement id is not a batch; if given one, ask which batch
it belongs to, or read `heldBy.batch` from its context.

Check `plan/README.md` — if a file for this batch already exists, **stop and say so**. An existing plan is
updated by the user, not replaced by this skill.

---

## Step 1: Read the batch

| Need | Call |
|---|---|
| Goal, build sequence, boundary, definition of done, `requirementIds`, `buildStatus` per requirement, `touches` | `get_dev_batch(<BATCH>)` |
| Every requirement's intent, UI section, `fields`, rules, `outOfScope`, ACs, `locations` | `get_requirement_context` — **batched, up to 10 ids per call** |
| Defects and blocking questions already on them | `get_requirement_verification` — same batching |
| What QA already has in scope, and which cases exist | `get_qa_queue`, then `get_qa_scope {item}` for this batch's item |
| Real end-to-end flows across the batch | `list_scenarios(batch)` → `get_scenario` |

A response over ~100KB is saved to a file and queried with `node -e`, never dumped into the conversation.

**Do not open Figma frames at this stage.** Planning needs the requirement text, not pixels, and the Figma
quota is small — spend it when writing cases, not when surveying.

---

## Step 2: Work out what the batch actually builds

This is the judgement the plan exists to make, and it drives everything downstream.

**Separate three kinds of requirement.** Only the first is genuinely risky:

| Kind | How to spot it | Weight |
|---|---|---|
| **New in this batch** | The batch brief names it as new work; the requirement has no `As built (v1)` to speak of, or its spec was written for this batch | 🔴 **Highest** — nobody has ever exercised it |
| **UI over an API that already shipped** | The requirement's behaviour was proved in an earlier batch; this batch draws the screen | 🟡 Medium — the rule holds, the screen may not |
| **Already covered elsewhere** | Another requirement owns the screen and its cases already assert this one's criteria | ⬜ None — link, do not rewrite |

> ⚠️ **The third kind is the one that gets missed.** On 2026-10-24 both `CMN-F04-R03` and `HR-F01-R09`
> looked like they had no UI coverage; both already had it, filed under `HR-F01-R19` and `HR-F01-R05`,
> because **the requirement that owns the screen owns the case**. Before writing a requirement into the
> plan as "not started", read its `outOfScope` — it names the requirement holding the screen — and check
> that requirement's cases. The fix for a case that already exists is a `coversAcIds` tag, not a new case.

Also read, and say out loud:

- **Definition of done**, quoted. The plan is judged against it.
- **`touches`** — what this batch changes that an earlier batch already delivered. Those are regression targets.
- **`buildStatus` per requirement.** A requirement still `in_progress` cannot be tested; planning cases for
  it produces false failures. Defer it and say why.

---

## Step 3: Group the requirements into screens

**One group = one screen = one spec file** (`automation_rules.md` §9). Not one group per requirement:
several requirements routinely share a screen, and splitting them means two specs fighting over one page
object.

Find the screen from each requirement's `ui` section and its `locations` breadcrumb. Two requirements whose
`locations` resolve to the same route belong in one group.

The group table carries exactly these columns:

| Column | What it holds | Why it earns its place |
|---|---|---|
| Group | A number, used as the reference everywhere else | |
| Screen | The screen, which is also the spec file | One spec per screen |
| RQs | Every requirement id in the group | |
| New in this batch | ✅ and what is new | The single highest weight on priority |
| Defects | How many are open on the group's requirements | Code with defects is code being changed |
| Dependencies | Which group must run first | A hire has to exist before a detail screen can be read |
| Priority | P0–P3, by the table below | **Importance** |
| ~TC | A range is fine | |
| Status | ⬜ 🟡 ✅ ⛔ | The only column the user maintains |

### Priority — importance, not order

| Level | Criterion |
|---|---|
| **P0** | Blocks other groups — nothing else can be tested until this works |
| **P1** | Touches the definition of done directly, **or** is new code that already has defects |
| **P2** | Configuration or read-only screens; breaking it does not block the main flow |
| **P3** | Display only |

---

## Step 4: Say what is NOT in scope for UI test cases

A plan that lists only what will be done reads as if the rest was forgotten. One table, one row per
requirement left out, each with where it goes instead:

| Reason | Goes to |
|---|---|
| Pure rule, cheaper and steadier through the API | `/generate-automation-api` |
| Needs volume no one can click (bulk numbering, range warnings) | `/generate-automation-api` |
| Still `in_progress` | Deferred, with the date it was checked |
| No `locations` in the IA but the text sounds like a screen | ⚠️ **needs verification** — never guess the mode |

---

## Step 5: Propose a build order — which is not the priority

**Priority is importance. Order is what you do first. They are different, and the plan says so.**

The thing that decides order is **set-up cost, not case count**. A group of 3 cases that each need a hired
employee, a legal entity and a work location is slower than a group of 8 cases on a settings screen that
needs no data at all.

Order by, in this sequence:

1. **Groups that need no data** — settings and configuration screens. They pay for the page-object pattern
   and the navigation plumbing before anything expensive depends on it.
2. **The group that creates the data everything else reads** — usually a create flow. It becomes the
   fixture for the rest, so it is worth doing early even when it is expensive.
3. **Groups that reuse what was just built** — same screen, same page object, same preconditions. Momentum
   is real: a group sharing a page object with the one just finished costs a fraction of a cold start.
4. **Everything else**, by priority.
5. **Regression on `touches`**, last.

State for each entry **why it sits where it does**, in one line. An order with no reasoning cannot be
argued with, so it will not be corrected when it turns out wrong.

---

## Step 6: Risks

Anything that would make work done now have to be thrown away, or make a case fail for a reason that is
not the product. One table, each row with its effect on the plan — not just the observation.

Worth checking every time:

- An open UI-vs-design review with a large finding count → cases pinned to labels and layout are written
  to be discarded. Write business-rule cases first.
- Requirements still `in_progress`.
- A batch spanning several modules with deep tab nesting → navigation plumbing may not exist yet.
- `touches` pointing at a batch that is `on_hold`.
- Environment limits: data that cannot be created, a tenant shape that cannot be reproduced, accounts that
  do not exist.

---

## Step 7: Write the file, then stop

Write to `plan/<BATCH>-<slug>.md`, add a row to `plan/README.md`, and show the user a summary in chat:
the group table, the proposed order with its reasoning, and every risk.

The file's skeleton:

```
# <BATCH> — <name> · Kế hoạch TC & automation
   header block: batch · Product Hub id · batch status · QA item · last updated · what is blocking

1. What this batch is          goal, definition of done quoted, what is genuinely new
2. Known risks                 table, each with its effect
3. RQ groups                   the table from Step 3 + the priority logic
4. Not in UI TC scope          table, each with where it goes
5. Build order                 the sequence from Step 5, each with its reason
6. Technical debt it touches   only what this batch actually runs into
7. Questions for the PO        anything the brief does not decide
8. Progress log                an empty table with its header — the user fills it
```

Then **stop**. Say in one line that progress is the user's to update, and that the next step is
`/generate-testcases-from-requirement <first requirement>` once they approve the order.

**Never** carry on into the first group's test cases, even if the plan is approved in the same turn.

---

## Related

- `plan/B1.1-person-foundation.md` — the reference output
- `.claude/commands/generate-testcases-from-requirement.md` — what runs after this
- `.claude/rules/automation_rules.md` §9 — one spec file per screen, the reason groups are screens
