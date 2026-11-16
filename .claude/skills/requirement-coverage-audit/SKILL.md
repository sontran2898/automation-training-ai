---
name: requirement-coverage-audit
description: Audit an EXISTING set of test cases against a requirement's acceptance criteria — map AC ↔ case, type each gap (a case exists but was never run, vs no case covers it at all), and read the evidence trail for findings that contradict each other. Works for ui and api cases alike. Use when cases already sit in Product Hub — filed by a developer, inherited from an earlier round, or written before a requirement changed — and you need to know what they actually cover before running them, re-running them, or taking them over. NOT for designing a new set: that is generate-test-cases.
---

# Skill: Requirement Coverage Audit

Answers one question: **a set of cases already exists — what does it actually cover?**

This is the opposite job from `generate-test-cases`. That skill designs a fresh set and deliberately does
*not* read the existing cases, because reading them first makes you rewrite somebody else's set instead of
testing the requirement. This skill starts from them.

**Pick the right one:**

| Situation | Skill |
|---|---|
| No cases yet, or QC writes its own set | `generate-test-cases` |
| Cases exist and you need their coverage, before running or taking them over | **this one** |
| A requirement changed and the old cases may no longer match it | **this one**, then `generate-test-cases` for what is missing |

Instructions are in English; **write the output in the user's language**.

---

## Step 0 — Confirm the exact requirement

A batch code or a Product Hub board URL is **not** enough — every requirement in a batch shares the same
modal URL. Pin exactly one requirement id and say it back before fetching anything. `get_dev_batch(batch)`
lists the members if only the batch is known.

## Step 1 — List every criterion

`get_requirement_context(requirements: ["<REQ-ID>"])` — note the array, up to 10.

List every entry of `acceptanceCriteria[]`: exact count, none added, none dropped, none loosely
paraphrased. Number them `AC1 … ACn` in the order the call returns them, and carry each `ac-…` id verbatim
beside its number. **`AC1` is a reading label; the uuid is the id.** They are not interchangeable.

Read `intent` for one thing only: a criterion the team has already declared **developer evidence**. Such a
criterion is not a QA gap and must not be reported as one — cite the dated line. The full intent / rules /
fields analysis belongs to `generate-test-cases`; do not repeat it here.

## Step 2 — Map AC ↔ existing case

`get_requirement_verification(requirements: ["<REQ-ID>"])` → read `uatCases[]` (`title`, `mode`, `steps`).

Work out, **from each case's steps**, which criteria it actually exercises — not from its title, which
routinely promises more than the steps do. Present it as its own table, in its own message, never buried
inside other narration:

| AC# | `ac-…` id | What it demands | Case (position no. + full title) | Mode | Mapping | Confidence |
|---|---|---|---|---|---|---|

- **Reference a case by its position number and full title.** The `uc-…` id is invisible in the Product Hub
  UI the reader is looking at, so it belongs in a secondary column, never in the headline.
- **Mapping** is `Direct` (the steps prove the criterion), `Indirect` (they touch it in passing), or `None`.
- **Confidence** is not optional. Anything not actually read out of the steps is written
  `needs verification — <what to check>`. Never guess a mapping to fill the cell.

## Step 3 — Type every gap

A criterion with no case is not automatically a hole, and the Product Hub UI cannot tell you which kind it
is — it marks a criterion uncovered simply because nobody recorded a result:

| Type | Meaning | What to do |
|---|---|---|
| **A — recording gap** | A case exists and would cover it; nobody ran it or recorded a result | Run it and record, not write a new one |
| **B — real gap** | No case's steps exercise this criterion at all | Hand to `generate-test-cases` to design the missing case |
| **C — blocked** | The case cannot exist yet: a dependency is not built, or data cannot be set up | Say so plainly and name the blocker. Offer to record an `Unassessed` finding (`record_evidence` with `assessment: "none"`) — ask first, every Product Hub write needs an explicit yes |
| **D — stale** | A case exists but tests behaviour the requirement has since changed | Name the case and the decision that overtook it; it needs rewriting, not running |

Report the type on every gap. "AC4 uncovered" with no type attached sends someone to write a case that is
already written.

## Step 4 — Read the evidence trail

From the same response, read `evidenceTrail[]`: source (`agent_api` / `agent_code` / `code_scan` /
`manual`), who recorded it, the date, the assessment (`met` / `met_partial` / `contradicts` / `none`), and
the content.

Where a `contradicts` finding exists, compare it against the nearest `met` one: **which is newer, and which
names a concrete `buildRef`.** An overall `unproven` state does not mean nothing has been done — it usually
means evidence exists and nobody has re-checked it against a live build to close the older finding.

## Step 5 — Hand over

Close with:

- The AC ↔ case table
- Gaps, each with its type (A / B / C / D)
- Evidence-trail conflicts, newest first
- One line per case that is **mis-moded** (an `api` case asserting a screen rule, or the reverse — see
  `.claude/rules/automation_rules.md` §7)
- What to do next: run (Type A) · design (Type B, via `generate-test-cases`) · unblock (C) · rewrite (D)

Then **stop and let the user weigh in** before anything is run, written or filed. Nothing goes to Product
Hub without an explicit yes on the content.

---

## Never

- ❌ Design a new case here — that is `generate-test-cases`; this skill reports what is missing, it does not fill it
- ❌ Map a criterion to a case from the case's **title** instead of its steps
- ❌ Report a gap with no type — Type A and Type B lead to opposite actions
- ❌ Report a criterion the intent declared developer evidence as a QA gap
- ❌ Lead with the `uc-…` id instead of the case's position number and title
- ❌ Write a mapping or a confidence you did not actually check — write `needs verification` and what to check
- ❌ Record a finding, a run or a case without asking first

## References

- `.claude/skills/generate-test-cases/SKILL.md` — designs the cases this skill finds missing
- `.claude/rules/automation_rules.md` §7 — which surface may prove what
- `.claude/rules/api_rules.md` §8 — how a confirmed AC↔case mapping reaches a test title
