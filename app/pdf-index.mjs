import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { mkdirSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";

const script = fileURLToPath(new URL("./pdf-pages.py", import.meta.url));
const runFile = promisify(execFile);
const python = () => process.env.COURSE_PDF_PYTHON || (process.platform === "win32" ? "python" : "python3");

export async function readPdfPage(file, page, signal) {
  if (!Number.isSafeInteger(page) || page < 1) return null;
  try {
    const { stdout } = await runFile(python(), ["-I", script, file, String(page)],
      { signal, timeout: 12000, maxBuffer: 100000, windowsHide: true });
    const [actual, body] = JSON.parse(stdout);
    return actual === page && typeof body === "string" ? body.slice(0, 4800) : null;
  } catch (error) {
    if (signal?.aborted) throw error;
    return null;
  }
}
const stopwords = new Set("that with this from into does have what when where about would could should which there these those your their they using use works work explain show please help give tell book pdf page exact reading lesson practice design systems understand difference between answer chapter".split(" "));
const words = value => [...new Set((String(value || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [])
  .filter(word => word.length <= 42 && !stopwords.has(word) && !/^\d+$/.test(word)))];
const stem = word => word.length > 5 ? word.replace(/(?:ing|ed|s)$/u, "") : word.replace(/s$/u, "");

function sourceFile(root, item) {
  const physical = realpathSync(resolve(root, item.relative));
  const inside = relative(realpathSync(root), physical);
  if (!inside || inside === ".." || inside.startsWith(".." + sep) || isAbsolute(inside)) return null;
  const info = statSync(physical);
  return info.isFile() && info.size === item.bytes && info.mtimeMs === item.modified ? physical : null;
}

function extract(path, signal) {
  return new Promise(resolveResult => {
    const child = spawn(python(),
      ["-I", script, path], { windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
    const pages = [];
    let bytes = 0, stopped = false, unavailable = false;
    const stop = () => { stopped = true; child.kill(); };
    const timeout = setTimeout(stop, 120_000);
    signal.addEventListener("abort", stop, { once: true });
    const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
    lines.on("line", line => {
      bytes += Buffer.byteLength(line);
      if (bytes > 48 * 1024 * 1024) { stopped = true; child.kill(); return; }
      try {
        const [number, text] = JSON.parse(line);
        if (Number.isSafeInteger(number) && number > 0 && typeof text === "string") pages.push([number, text]);
      } catch { stopped = true; child.kill(); }
    });
    child.once("error", () => { unavailable = true; });
    child.once("close", code => {
      clearTimeout(timeout);
      signal.removeEventListener("abort", stop);
      lines.close();
      if (unavailable || code === 3) resolveResult({ state: "unavailable" });
      else if (stopped || code) resolveResult({ state: "failed" });
      else resolveResult(pages.length ? { state: "ready", pages } : { state: "no-text" });
    });
  });
}

export function createPdfIndex(workspace) {
  const enabled = process.env.COURSE_PDF_INDEX !== "off";
  let extraction;
  let sql, activeRoot, sources = new Map(), running = false, unavailable = false, revision = 0;
  const pending = new Map();
  const urgent = new Set();

  function store() {
    if (sql) return sql;
    const file = process.env.COURSE_STUDY_DB === ":memory:" ? ":memory:" : resolve(workspace, ".study-data/pdf-index.sqlite");
    if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
    const db = new DatabaseSync(file);
    db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;");
    db.exec("CREATE TABLE IF NOT EXISTS docs (root TEXT, id TEXT, path TEXT, bytes INTEGER, modified REAL, state TEXT, PRIMARY KEY(root,id))");
    db.exec("CREATE VIRTUAL TABLE IF NOT EXISTS pages USING fts5(root UNINDEXED, id UNINDEXED, page UNINDEXED, body, tokenize='porter unicode61')");
    sql = {
      db,
      docs: db.prepare("SELECT * FROM docs WHERE root=?"),
      remove: db.prepare("DELETE FROM docs WHERE root=? AND id=?"),
      removePages: db.prepare("DELETE FROM pages WHERE root=? AND id=?"),
      add: db.prepare("INSERT INTO docs VALUES (?,?,?,?,?,?)"),
      addPage: db.prepare("INSERT INTO pages VALUES (?,?,?,?)"),
      counts: db.prepare("SELECT state,count(*) AS total FROM docs WHERE root=? GROUP BY state"),
      search: db.prepare("SELECT id,page,body,snippet(pages,3,'','',' … ',35) AS excerpt FROM pages WHERE pages MATCH ? AND root=? ORDER BY rank LIMIT 40")
    };
    return sql;
  }

  function transaction(work) {
    const db = store().db;
    db.exec("BEGIN IMMEDIATE");
    try { work(); db.exec("COMMIT"); }
    catch (error) { db.exec("ROLLBACK"); throw error; }
  }

  async function drain() {
    if (running || unavailable) return;
    running = true;
    try {
      while (pending.size && !unavailable) {
        const root = activeRoot;
        const [id, item] = pending.entries().next().value;
        const db = store();
        let path;
        try { path = sourceFile(root, item); } catch {}
        const controller = new AbortController();
        extraction = { id, item, controller };
        const outcome = path ? await extract(path, controller.signal) : { state: "failed" };
        extraction = undefined;
        if (controller.signal.aborted || root !== activeRoot || pending.get(id) !== item) continue;
        if (outcome.state === "unavailable") { unavailable = true; break; }
        pending.delete(id);
        urgent.delete(id);
        let fresh = false;
        try { fresh = Boolean(path && sourceFile(root, item)); } catch {}
        if (!fresh) continue;
        transaction(() => {
          db.add.run(root, id, item.relative, item.bytes, item.modified, outcome.state);
          for (const [page, body] of outcome.pages || []) db.addPage.run(root, id, page, body);
        });
        revision++;
      }
    } catch {
      unavailable = true;
    } finally { running = false; }
  }

  function sync(root, items) {
    if (!enabled) return;
    try {
      const db = store();
      const old = new Map(db.docs.all(root).map(item => [item.id, item]));
      const next = new Map(items.map(item => [item.id, item]));
      const sameRoot = root === activeRoot;
      const previousSources = sameRoot ? sources : new Map();
      activeRoot = root;
      sources = next;
      const valid = (record, item) => record && item && record.path === item.relative &&
        record.bytes === item.bytes && record.modified === item.modified;
      const changed = [...old.values()].filter(record => !valid(record, next.get(record.id)));
      if (changed.length) {
        transaction(() => {
          for (const record of changed) {
            db.removePages.run(root, record.id);
            db.remove.run(root, record.id);
          }
        });
        revision++;
      }
      for (const id of urgent) if (!next.has(id)) urgent.delete(id);
      if (sameRoot && previousSources.size) {
        for (const item of items) {
          const before = previousSources.get(item.id);
          if (!before || before.modified !== item.modified || before.bytes !== item.bytes) urgent.add(item.id);
        }
      }
      const priority = item => Number(urgent.has(item.id));
      const queue = items.filter(item => !valid(old.get(item.id), item))
        .sort((a, b) => priority(b) - priority(a) || a.bytes - b.bytes || b.modified - a.modified);
      const previous = sameRoot ? new Map(pending) : new Map();
      pending.clear();
      for (const item of queue) {
        const earlier = previous.get(item.id);
        pending.set(item.id, earlier?.relative === item.relative && earlier?.modified === item.modified &&
          earlier?.bytes === item.bytes ? earlier : item);
      }
      if (extraction && (pending.get(extraction.id) !== extraction.item ||
          queue[0] && priority(queue[0]) && queue[0].id !== extraction.id)) {
        extraction.controller.abort();
      }
      unavailable = false;
      void drain();
    } catch { unavailable = true; }
  }

  function status() {
    const totals = { ready: 0, "no-text": 0, failed: 0 };
    if (activeRoot && sql) {
      for (const { state, total } of sql.counts.all(activeRoot)) totals[state] = total;
    }
    return { available: enabled && !unavailable, pending: pending.size, searchable: totals.ready,
      noText: totals["no-text"], failed: totals.failed, revision };
  }

  function search(input, limit = 3) {
    if (!enabled || !activeRoot || !sql || !sources.size) return [];
    const terms = words(input).slice(0, 18);
    if (!terms.length) return [];
    const wanted = new Set(terms.map(stem));
    const threshold = wanted.size > 1 ? 2 : 1;
    const found = [];
    const perDocument = new Map();
    for (const row of sql.search.all(terms.map(word => '"' + word + '"').join(" OR "), activeRoot)) {
      const item = sources.get(row.id);
      if (!item || pending.has(row.id) || (perDocument.get(row.id) || 0) >= 2) continue;
      const present = new Set(words(row.body).map(stem));
      if ([...wanted].filter(word => present.has(word)).length < threshold) continue;
      try { if (!sourceFile(activeRoot, item)) continue; } catch { continue; }
      perDocument.set(row.id, (perDocument.get(row.id) || 0) + 1);
      found.push({ title: item.title, page: Number(row.page), href: "/library-file/" + item.id + "#page=" + row.page,
        excerpt: row.excerpt.slice(0, 750) });
      if (found.length >= limit) break;
    }
    return found;
  }

  function setRoot(root) {
    if (root === activeRoot) return;
    activeRoot = root;
    sources = new Map();
    pending.clear();
    urgent.clear();
    extraction?.controller.abort();
    revision++;
  }

  return { sync, status, search, setRoot };
}
