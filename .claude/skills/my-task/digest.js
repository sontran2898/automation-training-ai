// Digest the Product Hub results saved by the my-task skill into the QA's daily pick list.
// Usage:
//   node digest.js --me <email> --tasks <list_tasks file> --batch <get_dev_batch file> [--batch ...]
//                  --state <state.json> --out <list.md> [--notes <notes.json>] [--verified <file>]
//                  [--sessions <dir>] [--lang en|vi] [--save-state]
//   node digest.js --me <email> --state <state.json> --out <list.md> --reuse [--record <CODE>=<result>:<note>]...
// --tasks    list_tasks with no filter (every open task in the product, ready for review included).
// --batch    get_dev_batch {include:["questions"], fields:["questions","waitingOnYou","qa"]}, one per batch.
// --notes    what the agent read in the developers' notes, keyed by task code or question id (prefix allowed):
//              { "D324": { "group": "A"|"B", "line": "..." },
//                "D278": { "group": "E", "requirement", "title", "by", "at", "status", "line" },
//                "oq-39bb4cbc": { "impact": "..." },
//                "oq-2dbd9626": { "question": { "requirement", "title", "answeredBy", "answeredAt", "answer" } } }
// --verified list_defects {status:"verified", since:"7d"}: defects the Hub already shows verified, by anyone.
// --sessions the Claude Code project folder (~/.claude/projects/<project>): finds the session that worked on each
//            item, from a pin line "📌 <code> · goal | step | waiting on" or "/my-task <code>".
// --save-state moves lastRun and remembers this pull's files (lastPull), so --reuse can redraw the list later
//            from any session without pulling the Hub again.
// --record   saves a verification result the user approved and the Hub now shows: D324=verified:"note" or
//            D324=reopened:"note". It stays in the list that day and under "Done" for 7 days.
// Each input file may be raw JSON or the [{type:"text", text:"<json>"}] wrapper the harness saves.
const fs = require("fs");
const path = require("path");

const args = { batch: [], record: [] };
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i].replace(/^--/, "");
  if (k === "save-state" || k === "reuse") { args[k] = true; continue; }
  const v = process.argv[++i];
  if (k === "batch" || k === "record") args[k].push(v);
  else args[k] = v;
}
if (!args.me || !args.state || !args.out) {
  console.error("usage: node digest.js --me <email> --state <file> --out <file> (--tasks <file> --batch <file>... | --reuse) [--notes <file>] [--verified <file>] [--sessions <dir>] [--lang en|vi] [--record CODE=verified|reopened:note]... [--save-state]");
  process.exit(2);
}

const WINDOW_DAYS = 14;
const DONE_DAYS = 7;
const HUB = "https://po.datahouse.asia/product/vizerp/context";
const CODE_RE = /\b(?:UI|D|C|S)\d+\b|\boq-[0-9a-f]{8}/g;
const SEVERITY = { blocker: 0, major: 1, minor: 2 };
const PRIORITY = { urgent: 0, high: 1, normal: 2, low: 3 };

// Read the state first: --reuse takes the last pull's files and language from it.
const state = fs.existsSync(args.state) ? JSON.parse(fs.readFileSync(args.state, "utf8")) : {};
// --reuse: the files of the last pull, so a session that just verified an item can redraw the list in a second.
if (args.reuse) {
  const p = state.lastPull;
  if (!p) { console.error("--reuse: state has no lastPull; run a full pull with --save-state first"); process.exit(2); }
  args.tasks ??= p.tasks; if (!args.batch.length) args.batch = p.batches;
  args.notes ??= p.notes; args.verified ??= p.verified; args.sessions ??= p.sessions; args.lang ??= p.lang;
}
const L = {
  en: {
    title: "My tasks", last: "Last run", now: "This run", firstRun: "first run", newMark: "NEW", redrawn: "redrawn from the last pull",
    A: "A. Verify now", B: "B. Fixed, waiting for deploy to dev2", C: "C. Questions answered → update the TC",
    D: "D. Coming to verify — update the TC first", E: "E. Developers or PO ask you something, or closed without a fix",
    done: `Done (last ${DONE_DAYS} days)`,
    status: "Status", none: "none", older: "Answered earlier, not marked done",
    withDev: "My defects still with the developers", waitingPo: "My questions waiting on the PO",
    qa: "QA status", pick: "Pick", pickHelp: "Reply with the ids, e.g. \"A1, C2\". Mark done: \"done C3\" or \"done C-older\".",
    sessionHelp: "Session links open in VS Code from this file only (Ctrl+Click, or Ctrl+Shift+V then click): `open` reopens the item's session, `new` starts one with `/my-task <code>` typed in.",
    cols: {
      A: "| # | Code | RQ | Kind | Severity | What | Dev | Waiting | Status | Note | Session |",
      D: "| # | Code | RQ | What | Dev | From question | Status | Session |",
      C: "| # | RQ | Question | Answered by · when | Answer | What it means (inference) |",
      E: "| # | Code | RQ | Closed by · when | Status | Note |",
      done: "| Code | RQ | What | Result | When | By | Note |",
    },
    st: { waitVerify: "Waiting to verify", notStarted: "Not started", verified: "✅ Verified", reopened: "❌ Reopened", hubOnly: "Hub" },
    days: (n) => `${n}d`, unconfirmed: "(asked by me? unconfirmed)", open: "open", new: "new", olderTag: "older",
  },
  vi: {
    title: "Việc của tôi", last: "Lần trước", now: "Lần này", firstRun: "lần chạy đầu", newMark: "MỚI", redrawn: "vẽ lại từ lần kéo gần nhất",
    A: "A. Verify ngay", B: "B. Đã fix, chờ deploy lên dev2", C: "C. PO trả lời → sửa TC",
    D: "D. Sắp verify — sửa TC trước", E: "E. Dev/PO nhờ việc, hoặc đóng không fix",
    done: `Đã xong (${DONE_DAYS} ngày)`,
    status: "Tình trạng", none: "không có", older: "Trả lời trước đó, chưa đánh dấu xong",
    withDev: "Bug của tôi còn ở dev", waitingPo: "Câu hỏi của tôi còn chờ PO",
    qa: "Tình trạng QA", pick: "Chọn việc", pickHelp: "Trả lời bằng mã dòng, ví dụ \"A1, C2\". Đánh dấu xong: \"done C3\" hoặc \"done C-cũ\".",
    sessionHelp: "Link session chỉ mở được từ file này (Ctrl+Click, hoặc Ctrl+Shift+V rồi click): `mở` mở lại session của việc đó, `mới` mở tab mới gõ sẵn `/my-task <code>`.",
    cols: {
      A: "| # | Mã | RQ | Loại | Severity | Nội dung | Dev | Chờ | Trạng thái | Ghi chú | Session |",
      D: "| # | Mã | RQ | Nội dung | Dev | Từ câu hỏi | Trạng thái | Session |",
      C: "| # | RQ | Câu hỏi | Trả lời bởi · lúc | Trả lời | Ảnh hưởng (suy luận) |",
      E: "| # | Mã | RQ | Đóng bởi · lúc | Status | Ghi chú |",
      done: "| Mã | RQ | Nội dung | Kết quả | Lúc | Bởi | Ghi chú |",
    },
    st: { waitVerify: "Chờ verify", notStarted: "Chưa làm", verified: "✅ Verified", reopened: "❌ Reopen", hubOnly: "Hub" },
    days: (n) => `${n} ngày`, unconfirmed: "(của tôi? chưa xác nhận)", open: "mở", new: "mới", olderTag: "cũ",
  },
}[args.lang === "vi" ? "vi" : "en"];

function load(file) {
  let d = JSON.parse(fs.readFileSync(file, "utf8"));
  if (Array.isArray(d) && d[0] && typeof d[0].text === "string") d = JSON.parse(d[0].text);
  return d;
}
const toDate = (s) => (s ? new Date(String(s).replace(" ", "T").replace(/\+00(:00)?$/, "Z")) : null);
const localDay = (d) => (d && !isNaN(d) ? d.toLocaleDateString("sv-SE") : "");
const short = (s) => (s || "-").replace(/@.*/, "");
const mmdd = (s) => localDay(s instanceof Date ? s : toDate(s)).slice(5) || "-";
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const firstSentence = (s) => { const t = cell(s); return t.length <= 300 ? t : (t.match(/^.*?[.!?](\s|$)/) || [t.slice(0, 300) + "…"])[0].trim(); };
const hubUrl = (requirement, code) => `${HUB}/${encodeURIComponent(requirement || "")}${code ? `?d=${encodeURIComponent(code)}` : ""}`;

const me = args.me.toLowerCase();
const now = new Date();
const today = localDay(now);
const windowStart = new Date(now - WINDOW_DAYS * 864e5);
const doneStart = new Date(now - DONE_DAYS * 864e5);
const lastRun = state.lastRun ? new Date(state.lastRun) : null;
const handled = { questions: new Set(state.handled?.questions ?? []), defects: new Set(state.handled?.defects ?? []) };
const results = state.results || {};

if (!args.tasks || !args.batch.length) { console.error("--tasks and --batch are required (or --reuse)"); process.exit(2); }
for (const f of [args.tasks, ...args.batch]) if (!fs.existsSync(f)) { console.error(`missing pull file: ${f} — pull the Hub again`); process.exit(2); }

const notes = args.notes && fs.existsSync(args.notes) ? JSON.parse(fs.readFileSync(args.notes, "utf8")) : {};
const noteFor = (id) => notes[id] || notes[Object.keys(notes).find((k) => id.startsWith(k))] || {};
const isNew = (at) => !lastRun || (at && at > lastRun);

const tasks = load(args.tasks).tasks || [];
const byCode = Object.fromEntries(tasks.map((t) => [t.code, t]));
const batches = args.batch.map(load);
let hubVerified = [];
if (args.verified && fs.existsSync(args.verified)) {
  const v = load(args.verified);
  hubVerified = (Array.isArray(v) ? v : v.defects || []).filter(
    (d) => d.verifiedAt && toDate(d.verifiedAt) >= doneStart &&
      [d.reportedBy, d.verifiedBy].some((x) => (x || "").toLowerCase() === me));
}
const hubByCode = Object.fromEntries(hubVerified.map((d) => [d.code, d]));

const waiting = (batches.find((b) => b.waitingOnYou && (b.waitingOnYou.items || []).length) || {}).waitingOnYou?.items || [];
const waitingCodes = new Map(waiting.filter((x) => x.kind === "verify").map((w) => [(w.what.match(CODE_RE) || [])[0], w]));
const warnings = [];

// ---- --record: a result the user approved and the Hub write that carried it.
for (const spec of args.record) {
  const m = spec.match(/^([^=]+)=(verified|reopened)(?::(.*))?$/s);
  if (!m) { warnings.push(`!! --record ${spec} ignored: use CODE=verified:note or CODE=reopened:note`); continue; }
  const [, code, result, note] = m;
  const t = byCode[code] || (results[code] || {});
  if (!byCode[code] && !results[code]) warnings.push(`!! ${code} is not in the last pull: recorded without its title — pull again to fill it in`);
  results[code] = {
    result, note: (note || "").trim(), at: now.toISOString(), by: me,
    requirement: t.requirement || t.requirementId, title: t.title, kind: t.kind, severity: t.severity, assignedTo: t.assignedTo,
  };
}

// ---- Sessions: the newest Claude Code session that worked on each item.
const sessions = {}; // code -> { id, at, pin }
if (args.sessions && fs.existsSync(args.sessions)) {
  const PIN = [Buffer.from("📌"), Buffer.from("\\ud83d\\udccc")];
  const CMD = Buffer.from("<command-name>/my-task</command-name>");
  const PIN_RE = /^\u{1F4CC}\s*([^·\n]+?)\s*·([^\n]*)$/gmu;
  const note = (code, id, ts, pin) => {
    const at = Date.parse(ts) || 0;
    const cur = sessions[code];
    if (!cur || cur.at < at) sessions[code] = { id, at, pin: pin || (cur && cur.id === id ? cur.pin : null) };
  };
  for (const f of fs.readdirSync(args.sessions).filter((f) => f.endsWith(".jsonl"))) {
    const id = f.replace(/\.jsonl$/, "");
    const buf = fs.readFileSync(path.join(args.sessions, f));
    if (/"entrypoint":"sdk-/.test(buf.toString("utf8", 0, Math.min(buf.length, 262144)))) continue;
    const lineAt = (i) => {
      const start = buf.lastIndexOf(10, i) + 1;
      const end = buf.indexOf(10, i);
      try { return JSON.parse(buf.toString("utf8", start, end === -1 ? buf.length : end)); } catch { return null; }
    };
    const seen = new Set();
    for (const mark of [...PIN, CMD])
      for (let i = buf.indexOf(mark); i !== -1; i = buf.indexOf(mark, i + mark.length)) {
        const o = lineAt(i);
        if (!o || seen.has(o.uuid)) continue;
        seen.add(o.uuid);
        const c = o.message && o.message.content;
        if (o.type === "user" && typeof c === "string" && c.includes("/my-task</command-name>")) {
          const m = c.match(/<command-args>\s*([^<]*)<\/command-args>/);
          for (const code of (m ? m[1] : "").match(CODE_RE) || []) note(code, id, o.timestamp);
        }
        if (o.type === "assistant" && Array.isArray(c))
          for (const part of c)
            if (part.type === "text")
              for (const m of part.text.matchAll(PIN_RE))
                for (const code of m[1].match(CODE_RE) || []) note(code, id, o.timestamp, `${m[1].trim()} ·${m[2]}`);
      }
  }
}
const sessionCell = (code) => {
  const s = sessions[code];
  if (!s) return `[${L.new}](vscode://anthropic.claude-code/open?prompt=${encodeURIComponent(`/my-task ${code}`)})`;
  return `[${L.open}](vscode://anthropic.claude-code/open?session=${s.id}) · ${mmdd(new Date(s.at))}`;
};
// Status: a recorded result, then the Hub's own verified mark, then the session's last pin line, then the default.
const statusCell = (code, fallback) => {
  const r = results[code];
  if (r) return `${r.result === "verified" ? L.st.verified : L.st.reopened} ${mmdd(r.at)}${r.note ? ` · ${cell(r.note)}` : ""}`;
  const h = hubByCode[code];
  if (h) return `${L.st.verified} ${mmdd(h.verifiedAt)} · ${short(h.verifiedBy)} (${L.st.hubOnly})`;
  const s = sessions[code];
  if (s && s.pin) {
    const parts = s.pin.split("|").map((x) => x.trim());
    const wait = parts[2] || "";
    return cell(wait.includes("✅") ? wait : `⏳ ${parts[1] || ""}${wait ? ` · ${wait.replace(/^⏳\s*/, "")}` : ""}`);
  }
  return fallback;
};
const doneToday = (code) => (results[code] && localDay(new Date(results[code].at)) === today) || (hubByCode[code] && localDay(toDate(hubByCode[code].verifiedAt)) === today);

// ---- A / B: the Hub's own list of what waits on me (waitingOnYou, kind verify) — defects, changes and new scope —
// plus what I finished today, so a verified row stays in place with its ✅ until tomorrow.
const verify = [];
for (const [code, w] of waitingCodes) {
  const t = byCode[code];
  if (!t) warnings.push(`!! ${code} waits on you but is not in the list_tasks result: read it with list_tasks {requirement} before verifying`);
  const n = noteFor(code);
  verify.push({ code, t: t || { title: w.detail }, days: w.waitingDays, group: n.group === "B" ? "B" : "A", line: n.line || "" });
  if (results[code] && !args.reuse && localDay(new Date(results[code].at)) !== today)
    warnings.push(`!! ${code} was recorded ${results[code].result} on ${mmdd(results[code].at)} but the Hub still waits on you: check its status`);
}
for (const code of new Set([...Object.keys(results), ...Object.keys(hubByCode)]))
  if (doneToday(code) && !waitingCodes.has(code)) {
    const r = results[code] || {};
    const h = hubByCode[code] || {};
    verify.push({ code, t: { requirement: r.requirement || h.requirementId, title: r.title || h.title, kind: r.kind || "defect", severity: r.severity || h.severity, assignedTo: r.assignedTo || h.fixedBy }, days: null, group: "A", line: noteFor(code).line || "" });
  }
for (const [code, n] of Object.entries(notes))
  if (n.group === "B" && !waitingCodes.has(code))
    warnings.push(`!! notes move ${code} to B, but it is not waiting on you for verification`);
verify.sort((a, b) => Number(doneToday(a.code)) - Number(doneToday(b.code)) || (SEVERITY[a.t.severity] ?? 3) - (SEVERITY[b.t.severity] ?? 3) || (b.days ?? 0) - (a.days ?? 0) || a.code.localeCompare(b.code));

// ---- Done: results and the Hub's verified marks older than today, inside the last DONE_DAYS days.
const done = [];
for (const code of new Set([...Object.keys(results), ...Object.keys(hubByCode)])) {
  if (doneToday(code)) continue;
  const r = results[code];
  const h = hubByCode[code];
  const at = r ? new Date(r.at) : toDate(h.verifiedAt);
  if (at < doneStart) continue;
  done.push({
    code, at, requirement: (r && r.requirement) || (h && h.requirementId), title: (r && r.title) || (h && h.title),
    result: r ? (r.result === "verified" ? L.st.verified : L.st.reopened) : `${L.st.verified} (${L.st.hubOnly})`,
    by: r ? short(r.by) : short(h.verifiedBy), note: (r && r.note) || "",
  });
}
done.sort((a, b) => b.at - a.at);

// ---- D: open changes and new scope I review — the PO moved the requirement; the TC changes before the build lands.
const upcoming = tasks
  .filter((t) => (t.reviewer || "").toLowerCase() === me && ["change", "scope"].includes(t.kind) && !["fixed", "ready_for_review"].includes(t.status) && !handled.defects.has(t.code))
  .sort((a, b) => (PRIORITY[a.priority] ?? 9) - (PRIORITY[b.priority] ?? 9) || (a.raisedAt || "").localeCompare(b.raisedAt || ""));
const withDev = tasks.filter((t) => (t.reviewer || "").toLowerCase() === me && t.kind === "defect" && !["fixed", "ready_for_review"].includes(t.status));

// ---- C: questions I asked, answered by someone else (batches carry askedBy; requirement-only ones come from notes).
const answered = [];
const askedOpen = [];
const seenQ = new Set();
for (const b of batches)
  for (const g of b.questions || [])
    for (const r of g.requirements || [])
      for (const q of r.questions || []) {
        if ((q.askedBy || "").toLowerCase() !== me || seenQ.has(q.id)) continue;
        seenQ.add(q.id);
        if (q.status === "open") { askedOpen.push({ ...q, requirement: r.id }); continue; }
        const at = toDate(q.answeredAt);
        if ((q.answeredBy || "").toLowerCase() === me || handled.questions.has(q.id) || !at || at < windowStart) continue;
        answered.push({ ...q, requirement: r.id, at });
      }
for (const [id, n] of Object.entries(notes)) {
  if (!n.question || seenQ.has(id) || handled.questions.has(id)) continue;
  const at = toDate(n.question.answeredAt);
  if (!at || at < windowStart) continue;
  answered.push({ id, ...n.question, at, unconfirmed: true });
}
answered.sort((a, b) => b.at - a.at);

// ---- E: from the notes the agent wrote after reading the declined defects and the developers' asks.
const asks = Object.entries(notes)
  .filter(([code, n]) => n.group === "E" && !handled.defects.has(code))
  .map(([code, n]) => ({ code, ...n }));

// ---- QA status per batch.
const qaLines = batches.filter((b) => b.qa).map((b) => {
  const t = b.qa.currentTally;
  const r = b.qa.lastRun;
  const d = b.qa.defects;
  return [
    `\`${b.code}\``,
    t ? `pass ${t.pass}/${t.total} · fail ${t.fail} · blocked ${t.blocked} · pending ${t.pending}` : "no tally",
    r ? `last run ${mmdd(r.at)} ${short(r.by)} (${r.tally.pass}/${r.tally.total} pass)` : "",
    d ? `defects open ${d.open} · fixed ${d.fixed}` : "",
  ].filter(Boolean).join(" · ");
});

// ---- Write the list.
const md = [];
const stamp = (d) => d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
const pulledAt = args.reuse && state.lastPull ? new Date(state.lastPull.at) : now;
md.push(
  `# ${L.title} — ${today}`, "",
  `${L.last}: ${lastRun ? stamp(lastRun) : L.firstRun} · ${L.now}: ${stamp(pulledAt)}${args.reuse ? ` (${L.redrawn}, ${stamp(now)})` : ""}`, "",
  L.sessionHelp, "",
);
const sep = (h) => h.replace(/[^|]+/g, "---");
const verifyRows = (group, letter) => {
  const rows = verify.filter((v) => v.group === group);
  md.push(`## ${L[group]}  (${rows.length})`, "");
  if (!rows.length) return md.push(L.none, "");
  md.push(L.cols.A, sep(L.cols.A));
  rows.forEach((v, i) =>
    md.push(`| ${letter}${i + 1} | [**${v.code}**](${hubUrl(v.t.requirement, v.code)}) | \`${v.t.requirement || "-"}\` | ${v.t.kind || "-"} | ${v.t.severity || "-"} | ${cell(v.t.title)} | ${short(v.t.assignedTo)} | ${v.days == null ? "-" : L.days(v.days)} | ${statusCell(v.code, L.st.waitVerify)} | ${cell(v.line)} | ${sessionCell(v.code)} |`));
  md.push("");
};
verifyRows("A", "A");
verifyRows("B", "B");

const fresh = answered.filter((q) => isNew(q.at) || noteFor(q.id).impact);
const older = answered.filter((q) => !fresh.includes(q));
md.push(`## ${L.C}  (${answered.length} · ${answered.filter((q) => isNew(q.at)).length} ${L.newMark})`, "");
if (!fresh.length) md.push(L.none, "");
else {
  md.push(L.cols.C, sep(L.cols.C));
  fresh.forEach((q, i) =>
    md.push(`| C${i + 1} | [\`${q.requirement}\`](${hubUrl(q.requirement)})${isNew(q.at) ? ` **${L.newMark}**` : ""} | ${q.id.slice(0, 11)} · ${cell(q.title)}${q.unconfirmed ? ` ${L.unconfirmed}` : ""} | ${short(q.answeredBy)} · ${mmdd(q.answeredAt)} | ${firstSentence(q.answer)} | ${cell(noteFor(q.id).impact) || "—"} |`));
  md.push("");
}
if (older.length) md.push(`**C-${L.olderTag}** — ${L.older} (${older.length}): ${older.map((q) => `\`${q.requirement}\` ${q.id.slice(0, 11)}${q.unconfirmed ? ` ${L.unconfirmed}` : ""}`).join(" · ")}`, "");

md.push(`## ${L.D}  (${upcoming.length})`, "");
if (!upcoming.length) md.push(L.none, "");
else {
  md.push(L.cols.D, sep(L.cols.D));
  upcoming.forEach((t, i) =>
    md.push(`| D${i + 1} | [**${t.code}**](${hubUrl(t.requirement, t.code)}) | \`${t.requirement}\` | ${cell(t.title)} | ${short(t.assignedTo)} | ${t.changeRef?.questionId ? t.changeRef.questionId.slice(0, 11) : "-"} | ${statusCell(t.code, L.st.notStarted)} | ${sessionCell(t.code)} |`));
  md.push("");
}

md.push(`## ${L.E}  (${asks.length})`, "");
if (!asks.length) md.push(L.none, "");
else {
  md.push(L.cols.E, sep(L.cols.E));
  asks.forEach((a, i) =>
    md.push(`| E${i + 1} | [**${a.code}**](${hubUrl(a.requirement, a.code)}) | \`${a.requirement || "-"}\` | ${short(a.by)} · ${mmdd(a.at)} | ${a.status || "-"} | ${cell(a.line)} |`));
  md.push("");
}

md.push(`## ${L.done}  (${done.length})`, "");
if (!done.length) md.push(L.none, "");
else {
  md.push(L.cols.done, sep(L.cols.done));
  for (const d of done)
    md.push(`| [**${d.code}**](${hubUrl(d.requirement, d.code)}) | \`${d.requirement || "-"}\` | ${cell(d.title)} | ${d.result} | ${mmdd(d.at)} | ${d.by} | ${cell(d.note)} |`);
  md.push("");
}

const byDev = {};
for (const t of withDev) byDev[short(t.assignedTo)] = (byDev[short(t.assignedTo)] || 0) + 1;
md.push(`## ${L.status}`, "");
md.push(`- ${L.withDev}: ${withDev.length}${withDev.length ? ` (${Object.entries(byDev).map(([k, v]) => `${k} ${v}`).join(", ")})` : ""}`);
md.push(`- ${L.waitingPo}: ${askedOpen.length ? askedOpen.map((q) => `\`${q.requirement}\` ${q.id.slice(0, 11)} — ${cell(q.title)}`).join(" · ") : L.none}`);
for (const l of qaLines) md.push(`- ${L.qa}: ${l}`);
md.push("", `## ${L.pick}`, L.pickHelp, "");

fs.mkdirSync(path.dirname(args.out), { recursive: true });
fs.writeFileSync(args.out, md.join("\n"));

// ---- State: results always persist (pruned to DONE_DAYS); lastRun and lastPull move only with --save-state.
if (args["save-state"] || args.record.length) {
  const kept = Object.fromEntries(Object.entries(results).filter(([, r]) => new Date(r.at) >= doneStart));
  const next = { ...state, handled: { questions: [...handled.questions], defects: [...handled.defects] }, results: kept };
  if (args["save-state"] && !args.reuse) {
    next.lastRun = now.toISOString();
    const abs = (f) => (f ? path.resolve(f) : undefined);
    next.lastPull = {
      at: now.toISOString(), tasks: abs(args.tasks), batches: args.batch.map(abs), notes: abs(args.notes),
      verified: abs(args.verified), sessions: abs(args.sessions), lang: args.lang,
    };
  }
  fs.writeFileSync(args.state, JSON.stringify(next, null, 2) + "\n");
}

// ---- Print what the chat answer needs.
const out = (s) => console.log(s);
out(`== MY-TASK ${stamp(now)}${args.reuse ? ` | redrawn from the pull of ${stamp(pulledAt)}` : ""} | last run ${lastRun ? stamp(lastRun) : "none"} | written ${args.out}${args["save-state"] || args.record.length ? " | state saved" : ""}`);
for (const w of warnings) out(w);
for (const g of ["A", "B"]) {
  const rows = verify.filter((v) => v.group === g);
  out(`\n== ${g} (${rows.length})`);
  rows.forEach((v, i) => out(`${g}${i + 1} ${v.code} | ${v.t.kind || "-"} | ${v.t.severity || "-"} | ${v.t.requirement || "-"} | ${short(v.t.assignedTo)} | ${v.days == null ? "-" : `${v.days}d`} | ${statusCell(v.code, "waiting")} | ${v.t.title}${sessions[v.code] ? ` | session ${sessions[v.code].id.slice(0, 8)}` : ""} | ${hubUrl(v.t.requirement, v.code)}`));
}
out(`\n== C (${answered.length}, ${answered.filter((q) => isNew(q.at)).length} new; full rows ${fresh.length}, older ${older.length})`);
fresh.forEach((q, i) => out(`C${i + 1} ${isNew(q.at) ? "NEW " : ""}${q.requirement} ${q.id.slice(0, 11)} | ${short(q.answeredBy)} ${mmdd(q.answeredAt)} | ${q.title}${noteFor(q.id).impact ? "" : " | !! no impact note"}`));
out(`\n== D (${upcoming.length})`);
upcoming.forEach((t, i) => out(`D${i + 1} ${t.code} | ${t.requirement} | ${short(t.assignedTo)} | ${statusCell(t.code, "not started")} | ${t.title}`));
out(`\n== E (${asks.length})`);
asks.forEach((a, i) => out(`E${i + 1} ${a.code} | ${a.requirement || "-"} | ${short(a.by)} | ${a.line}`));
out(`\n== DONE (${done.length})`);
done.forEach((d) => out(`${d.code} | ${d.requirement || "-"} | ${d.result} ${mmdd(d.at)} by ${d.by}${d.note ? ` | ${d.note}` : ""}`));
out(`\n== STATUS | with dev ${withDev.length} | waiting on PO ${askedOpen.length} | sessions found for ${Object.keys(sessions).length} code(s)`);
qaLines.forEach((l) => out(`qa ${l.replace(/`/g, "")}`));
