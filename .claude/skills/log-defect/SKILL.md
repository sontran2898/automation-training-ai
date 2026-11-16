---
name: log-defect
description: Write a Product Hub defect in this project's house shape — title as WHAT IS WRONG, description as elaboration, and steps carrying STEPS TO REPRODUCE / OBSERVED RESULT / EXPECTED RESULT together. Use whenever logging a new defect (log_defect), rewriting an existing one (update_task), or preparing a draft for the user to approve. Also covers change/scope items, which take no steps, and the checks to run before and after writing.
---

# Log a defect

The Product Hub form has five fields. Write to the field the form asks for, not to a shape of your own.

| Field on the form | Tool parameter | What goes in it |
|---|---|---|
| **WHAT IS WRONG** | `title` | One line naming the fault |
| **SEVERITY** | `severity` | `blocker` · `major` · `minor` |
| **SURFACE** | `surface` | `api` · `ui` · `data` |
| **BUILD SEEN ON** | `buildRef` | Environment + build + the date you saw it |
| **DESCRIPTION** | `description` | Elaboration — context the title cannot carry |
| **STEPS TO REPRODUCE** | `steps` | Numbered steps, then `OBSERVED RESULT`, then `EXPECTED RESULT` |
| PHOTOS | — | Attached by a person; name the evidence file in chat |

## The title already summarises

`WHAT IS WRONG` is the summary. **Do not open the description with a SUMMARY block that restates it** — that is duplication, and it was asked for and removed on 2026-10-13.

The description is where you put what the title has no room for: the rule or frame the build contradicts, the decision that changed, a second surface showing the same fault, why the reader should not dismiss it. If there is nothing to add, leave the description short or empty rather than padding it.

**Three lines, maximum.** The description adds ONE thing the title cannot carry — usually the rule being broken, or the single insight into what the build got wrong. Then stop.

Cut on sight:
- the history of how the code reached this state ("the constraint used to sit on X, it was moved to Y…")
- more than one quotation, or a quotation longer than the clause that settles it
- anything a developer would skip to reach the steps

Checkable test: if the description has more than one paragraph, or more than one quoted source, it is too long.

```
title        Ending an employment does not close its assignments — validTo stays null
description  The closing mechanism exists but only on the supersede path: creating an
             assignment closes the one before it. Ending the employment does not.
```

## Everything that proves it goes in one box

`STEPS TO REPRODUCE` holds the whole reproduction, in this order and with these headers in capitals:

```
1. <first step>
2. <second step>
3. <third step>

OBSERVED RESULT
<what happened, keyed to the step numbers>

EXPECTED RESULT
<what should have happened>
```

Do not write a `STEPS TO REPRODUCE` heading inside the field — the form draws that label itself.

A reader should never have to move between description and steps to follow the reproduction. Keep the request body and the response verbatim for an API defect; keep the rendered text verbatim for a UI one.

## OBSERVED RESULT is observation only

Only what was seen, at the place the fault is. Cut:

- analysis of the mechanism (*"the guard reads 'has an endDate' as ended, while status reads…"*)
- values that behaved correctly and are not part of the fault
- consequences you reasoned to but did not watch happen

A second record showing the same fault **is** an observation — keep it, in one line.

## EXPECTED RESULT names its source

State the correct behaviour, then where it comes from: the acceptance criterion, the field spec, the Figma frame and node, or the dated decision. One line each.

```
EXPECTED RESULT
Service date reads the new start date — 10/09/2026 — per AC6: "its service date
is the new start date…"
```

## No consequence clause anywhere

The recurring fault in drafts: a second clause explaining why it matters. Before sending any field, delete from `so`, `which means`, `because` or a trailing comma-clause onward. The reader is a developer who already knows why it matters.

## Change and scope items take no steps

`kind: change` carries a decision in `changeRef`; `kind: scope` carries `addsAcIds`. Neither is a reproduction, so neither gets STEPS / OBSERVED / EXPECTED. Reformatting one into that shape is wrong — leave it as prose.

Only `kind: defect` uses the shape above.

## Before writing

1. **Search for an existing item first.** `list_tasks {requirement}` covers every kind; `list_defects` sees only `kind: defect`. A fault already filed gets a line added, not a new code.
2. **Re-test on today's build.** Content goes stale within days — on 2026-10-13 three defects in one session described behaviour that had already changed. Never edit an old defect's wording without re-running its steps.
3. **Vary one input at a time** before naming a cause. See `feedback_isolate_before_drafting`.
4. **Show the user the full draft** and wait. Every Product Hub write needs their approval, and `log_defect` needs the whole body reviewed, not a yes/no.

## After writing

**Read the item back** with `list_tasks` before saying it is done. `update_task` has returned `ok: true` with the full object echoed and the Hub still showing the old content — three times in one session. The echo is what you sent, not what was stored.

## Evidence

Save screenshots under `evidence/` named for the defect: `D256-employment-step-summary-only.png`. Prove an **absence** with a full-page shot — a cropped one cannot show that something is missing elsewhere. Prove a **presence** with a shot cropped to the element, so the text is legible. Name the files in chat; the user attaches them.

## Related

- `.claude/rules/automation_rules.md` — naming and traceable data
- `feedback_defect_description_length` — the length rules and their history
- `reference_product_hub_tasks_vs_defects` — which tool reaches which item
