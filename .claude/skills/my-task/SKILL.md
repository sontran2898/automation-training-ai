---
name: my-task
description: The QA's daily pick list from Product Hub — what developers handed back for verification (defects, changes and new scope the user reviews), questions the PO or BA answered, changes coming to verify, and what developers asked of the user — each linked to its Hub page and to the Claude Code session that worked on it. Use when the user says "my task", "my tasks", "việc hôm nay", "list task của tôi", or runs /my-task, usually each morning. With a code (/my-task D324) it opens that one item instead. Read-only on Product Hub.
---

# My task — the QA's daily pick list

Collect what has come back to the user and is now theirs to act on, write it to one file, and **stop**. The
user reads the list and says which items to take. This skill never starts an item by itself.

Adapted from the developers' `my-tasks` skill. The difference that matters: a developer's work is what is
**assigned** to them; a QA's work is what they **review**. On Product Hub the QA is the task's `reviewer`,
and the Hub keeps its own list of what waits on that person: `waitingOnYou` in `get_dev_batch`.

---

## ⚠️ Execution principles

- **Run straight away.** No plan, no confirmation first.
- **Read-only on Product Hub.** No `set_task_status`, `write_open_question`, `record_run`. Every write happens
  later, inside the item the user picks, under that item's own skill and confirmation rules.
- **Never `list_defects` alone for verification.** It sees `kind: defect` only; a change (C…) or new scope
  item waiting for review is invisible to it. On 2026-10-28 it showed 2 of the 7 items waiting on the user
  (C6, C7, C8, C9 and D333 missed).
- **Language.** The list file and the chat are in the language the user wrote in (`--lang vi` or `en`).
  Codes, requirement ids, question titles and quoted answers stay verbatim.
- **Who "me" is.** The email from the session context (`userEmail`). Never hard-code a person.
- **Large results are never read by the model.** `list_tasks` and `get_dev_batch` answer 65–200K characters;
  the harness saves them to files and `digest.js` reads them. Write an inline result to the scratchpad
  first if the digest needs it.
- **No guessing.** A source that failed or came back empty says so; an empty section reads "none".

---

## With a code: `/my-task <code>`

`/my-task D324` (or an `oq-…` id) skips the list and goes straight to **When the user picks an item** for
that code. This is what a `new` session link in the list types in.

---

## Step 1 — Pull (one message, all in parallel)

| Call | For |
|---|---|
| `get_build_activity {actor: <me>, q: "open question", since: "30d", limit: 200}` | which batches hold my questions (`batchId`s); entries with no batch → their `requirement` |
| `list_tasks {}` — no filter | every open task in the product, `reviewer` included → saved to a file |
| `list_defects {status: "fixed"}` | the developer's fix note (`lastChange.note`) for defects waiting on me |
| `list_defects {status: "wont_fix", since: "14d"}` and the same for `not_needed` | defects closed without a fix |
| `list_defects {status: "verified", since: "7d"}` | defects the Hub already shows verified — by me in any session, or by someone else → saved to a file (~200K) |

The product id comes from `list_products` (VizERP: `p-msr99xf8-s00sn`).

## Step 2 — Batches (one message, in parallel)

For every batch from Step 1:
`get_dev_batch {batch: <batchId>, include: ["questions"], fields: ["questions", "waitingOnYou", "qa"]}`.
`waitingOnYou` is per person, so any batch carries the whole list; `qa` gives the batch's tally.

Requirements with no batch, whose latest activity is inside the last 14 days only:
`get_requirement_context {requirements, include: ["questions"]}` → `settledQuestions` answered inside the
window by someone else. That shape has no `askedBy`; they go into the notes as `question` entries and the list
tags them *(asked by me? unconfirmed)*.

## Step 3 — Notes (what only reading can tell)

Write `<scratchpad>/my-task-notes.json`. Keep every line short — one phrase, the user reads the Hub for detail.
Refer to other items by **code** (D310, C8), never by row number (A1): rows renumber whenever an item leaves
the list — on 2026-10-28 D333 left A between two runs and every "(A5)" in the notes pointed at the wrong row.

| Key | When | Entry |
|---|---|---|
| defect waiting on me | its fix note says the fix is **not on dev2 yet** ("once develop is deployed") | `{ "group": "B", "line": "..." }` |
| defect waiting on me | its fix note changes what the retest must check (a newer text, no UAT case covers it, an evidence id) | `{ "line": "..." }` |
| defect closed without a fix | `reportedBy` = me and `lastChange.by` ≠ me | `{ "group": "E", "requirement", "title", "by", "at", "status", "line" }` — `line` quotes any ask aimed at me ("please add it to D209's steps") |
| answered question, NEW | always | `{ "impact": "..." }`, labelled inference: the TC that changes (name it when `test-cases/` has the file), a defect it confirms or voids, or "info only" |
| question from Step 2's requirement read | answered inside the window | `{ "question": { "requirement", "title", "answeredBy", "answeredAt", "answer" } }` |

Keys may be a question id prefix (`oq-39bb4cbc`). A change (C…) has no fix note anywhere the tools reach;
leave it without a line.

## Step 4 — Digest

```bash
node .claude/skills/my-task/digest.js --me <me> --lang vi \
  --tasks <list_tasks file> --batch <get_dev_batch file> [--batch <file> …] \
  --notes <scratchpad>/my-task-notes.json --verified <list_defects verified file> \
  --state reports/my-tasks/state.json --out reports/my-tasks/<YYYY-MM-DD>.md \
  --sessions "$HOME/.claude/projects/<this project's folder>" --save-state
```

It writes the list, prints a compact copy for the chat, and with `--save-state` remembers this pull's files
(`lastPull`) so the list can be redrawn later without the Hub. Groups, in the order the user works them:

| Group | What | Source |
|---|---|---|
| **A. Verify now** | waits on me for verification, fix on dev2 | `waitingOnYou` kind `verify` |
| **B. Waiting for deploy** | fixed on develop, not on dev2 yet | A, moved by a note |
| **C. Answered → update the TC** | my questions, answered by someone else in the last 14 days | batch questions `askedBy` = me |
| **D. Coming to verify** | open change / new scope I review: the PO moved the requirement, the TC changes before the build lands | `list_tasks` `reviewer` = me |
| **E. Asked of me / closed without a fix** | the developer or PO closed my defect, or asked me to do something | notes |
| **Done (7 days)** | verified or reopened before today | `state.json` `results`, Hub `verified` |
| Status | my defects still with developers (count per dev), my questions still open, each batch's QA tally | `list_tasks`, batch `qa` |

**The Status column** (A, B, D) shows, first match wins: a recorded result (`✅ Verified 10-28 · note`,
`❌ Reopen 10-28 · note`) → the Hub's own verified mark (`✅ Verified 10-28 · <who> (Hub)`, defects only) → the
item session's last pin line (`⏳ <step> · <who it waits on>`) → the default (`Chờ verify` / `Chưa làm`).
An item finished today stays in its row with its ✅ or ❌; from tomorrow it moves to **Done**.

`!!` lines need a look before answering: an item waiting on me that `list_tasks` did not return, a note moving
something that is not waiting on me, a NEW answer with no impact note (add it, rerun), an item recorded as
verified on an earlier day that the Hub still lists as waiting on me.

To try a change to the script, point `--out` and `--state` at the scratchpad and drop `--save-state`.

### State — `reports/my-tasks/state.json`

```json
{
  "lastRun": "2026-10-28T02:00:00Z",
  "handled": { "questions": ["oq-…"], "defects": ["C13"] },
  "results": { "D324": { "result": "verified", "note": "3 texts match", "at": "…", "by": "…", "requirement": "…", "title": "…" } },
  "lastPull": { "at": "…", "tasks": "<file>", "batches": ["<file>"], "notes": "<file>", "verified": "<file>", "sessions": "<dir>", "lang": "vi" }
}
```

- `lastRun` only decides what is **NEW**; `--save-state` moves it and `lastPull`.
- `handled` hides C, D and E items the user said are done. A and B never hide: they leave when the Hub moves
  the item to verified, and the Done section takes over.
- `results` holds what `--record` saved, pruned after 7 days.

---

## Step 5 — Hand back, and stop

The chat, in this order:

1. Three lines: how many items and how many can be done now; the main thing today, in words; `Cần chị: …`
   (or "Không cần chị quyết gì").
2. One table per non-empty group, code first, the code linked to its Hub page (the URL the digest printed:
   `https://po.datahouse.asia/product/vizerp/context/<RQ>?d=<code>`). One row per item, a plain phrase
   each. Groups A, B and D carry a **Trạng thái** column copied from the digest's status (`✅ Verified 10-28`,
   `❌ Reopen 10-28`, `⏳ …`, `Chờ verify`) — the chat table is what the user reads first, so a verified item
   must say so there, not only in the file. Groups C-older, Done and the status lines as one line each.
3. One line pointing to the list file for the session links: `vscode:` links do not open from the chat.
4. Ask which items to take. End the turn.

---

## When the user picks an item

**Pin the item.** Every reply while working on it ends with one line, at the start of a line:

```
📌 <code> · <goal in a few words> | <step now> | ⏳ <who it waits on> (or ✅ done)
```

e.g. `📌 D324 · verify the three refusal texts | re-running TC-SEQ-002 | ⏳ Claude`. The digest reads the last
pin line to link this session to the item and to show where it stands; one session per item, start to end.

Then route it — do not improvise a new workflow:

| Item | Do |
|---|---|
| A — verify | Read the item (`list_defects {requirement}` for a defect's fix note and evidence `ve-…`; `list_tasks {requirement}` for a change), re-run the cases that cover it with `--grep`, report pass/fail. Moving it to `verified` or back to `open` is a Hub write — ask first. |
| B — waiting for deploy | Say what it waits on; check again on the next run. |
| C — answered question | Re-read the requirement, change the TC through `generate-test-cases`, then the automation through its own workflow. |
| D — coming to verify | Update the TC to the new expectation now, through `generate-test-cases`; verify when it reaches A. |
| E — asked / declined | Show the developer's note beside the requirement line it agrees or disagrees with; the user decides. |

### Record the result — the list updates on the spot

After the user approved the Hub write for an A item (`verified`, or back to `open`) **and a read-back shows the
Hub took it** (`list_tasks {requirement}` / `list_defects {requirement}`), record it and redraw today's list from
the last pull — no Hub calls, about a second, from any session:

```bash
node .claude/skills/my-task/digest.js --me <me> --state reports/my-tasks/state.json \
  --out reports/my-tasks/<YYYY-MM-DD>.md --reuse --record "D324=verified:<one phrase: what passed>"
#                                             or --record "C6=reopened:<one phrase: what failed>"
```

Tell the user the row now reads ✅ / ❌. Record only what the Hub shows — never a result the user has not
approved. If `--reuse` says a pull file is missing, the list is from a session whose files are gone: run the
full `/my-task` instead.

### Mark done

Add an item to `handled` **only when the user says it is done** ("done C3", "done C-older"). Store the code or
question id, never the row number — the numbers change every day.
