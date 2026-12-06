import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createStudyAccounts, localRequest, readJson, respondJson, sameOriginJson } from "./study-accounts.mjs";

const journalLimit = 8 * 1024 * 1024;
const object = value => value && typeof value === "object" && !Array.isArray(value);
const validState = state => state?.version === 1 && object(state.days) && object(state.topics) && object(state.preferences);
const validSession = value => typeof value?.id === "string" &&
  /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value.id) && typeof value.ended === "boolean" &&
  Number.isInteger(value.activeMs) && value.activeMs >= 0 && value.activeMs <= 16000;

export function createStudyStore(workspace) {
  let database;
  let operations;

  function open() {
    if (database) return database;
    const file = process.env.COURSE_STUDY_DB === ":memory:" ? ":memory:" :
      resolve(workspace, process.env.COURSE_STUDY_DB || ".study-data/progress.sqlite");
    if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
    const db = new DatabaseSync(file);
    try {
      db.exec("PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON;");
      db.exec("CREATE TABLE IF NOT EXISTS learners (" +
        "id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, " +
        "password_hash TEXT NOT NULL, recovery_hash TEXT NOT NULL)");
      db.exec("CREATE TABLE IF NOT EXISTS learner_logins (" +
        "token_hash TEXT PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id), expires INTEGER NOT NULL)");
      db.exec("CREATE TABLE IF NOT EXISTS learner_signins (" +
        "login TEXT PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id), started INTEGER NOT NULL, ended INTEGER)");
      db.exec("CREATE TABLE IF NOT EXISTS learner_journal (" +
        "learner_id INTEGER PRIMARY KEY REFERENCES learners(id), revision INTEGER NOT NULL, state TEXT NOT NULL)");
      db.exec("CREATE TABLE IF NOT EXISTS learner_study_sessions (" +
        "learner_id INTEGER NOT NULL REFERENCES learners(id), login TEXT NOT NULL, session_id TEXT NOT NULL," +
        "started INTEGER NOT NULL, last_seen INTEGER NOT NULL, ended INTEGER, active_ms INTEGER NOT NULL," +
        "PRIMARY KEY (learner_id, login, session_id))");
      operations = {
        read: db.prepare("SELECT revision, state FROM learner_journal WHERE learner_id=?"),
        create: db.prepare("INSERT OR IGNORE INTO learner_journal VALUES (?, 1, ?)"),
        write: db.prepare("UPDATE learner_journal SET revision=revision+1, state=? WHERE learner_id=? AND revision=?"),
        signins: db.prepare("SELECT started, ended FROM learner_signins WHERE learner_id=? ORDER BY started DESC LIMIT 31"),
        sessions: db.prepare("SELECT started, last_seen AS lastSeen, ended, active_ms AS activeMs " +
          "FROM learner_study_sessions WHERE learner_id=? ORDER BY started DESC LIMIT 31"),
        session: db.prepare("INSERT INTO learner_study_sessions VALUES (?, ?, ?, ?, ?, ?, ?) " +
          "ON CONFLICT(learner_id, login, session_id) DO UPDATE SET " +
          "last_seen=max(last_seen, excluded.last_seen), " +
          "ended=CASE WHEN excluded.last_seen >= last_seen THEN excluded.ended ELSE ended END, " +
          "active_ms=active_ms + excluded.active_ms")
      };
      database = db;
      return database;
    } catch (error) {
      db.close();
      throw error;
    }
  }

  const account = createStudyAccounts(open);

  async function journal(request, response, sessionRoute) {
    if (!localRequest(request)) return respondJson(response, 403, { error: "Use the local course." });
    const writeMethod = sessionRoute ? "POST" : "PUT";
    if (request.method !== "GET" && request.method !== writeMethod) {
      return respondJson(response, 405, { error: "Unsupported journal action." });
    }
    if (request.method === writeMethod && !sameOriginJson(request)) {
      return respondJson(response, 403, { error: "Save through the local course." });
    }
    let update;
    if (request.method === writeMethod) {
      try { update = await readJson(request, sessionRoute ? 1024 : journalLimit); }
      catch (error) { return respondJson(response, error instanceof RangeError ? 413 : 400, { error: "Invalid journal data." }); }
      if (sessionRoute ? !validSession(update) :
        !validState(update?.state) || !Number.isSafeInteger(update.revision) || update.revision < 0) {
        return respondJson(response, 400, { error: "Invalid journal state." });
      }
    }
    const learner = account.current(request);
    if (!learner) return respondJson(response, 401, { error: "Sign in to save or view your study history." });
    if (update && update.learner !== learner.username) return respondJson(response, 409, { error: "This tab belongs to a different study account. Reload it." });
    if (sessionRoute) {
      if (!update) return respondJson(response, 200, { sessions: operations.sessions.all(learner.id), signins: operations.signins.all(learner.id) });
      const now = Date.now();
      const observed = Number.isSafeInteger(update.observed) && Math.abs(now - update.observed) < 60_000 ? update.observed : now;
      operations.session.run(learner.id, learner.login, update.id, observed, observed, update.ended ? observed : null, update.activeMs);
      return respondJson(response, 200, {});
    }
    if (update) {
      const state = JSON.stringify(update.state);
      const written = update.revision === 0 ? operations.create.run(learner.id, state) :
        operations.write.run(state, learner.id, update.revision);
      if (!written.changes) return respondJson(response, 409, { error: "The journal changed. Retry against the latest revision." });
      return respondJson(response, 200, { revision: update.revision + 1 });
    }
    const row = operations.read.get(learner.id);
    return respondJson(response, 200, { learner: learner.username, revision: row?.revision || 0, state: row ? JSON.parse(row.state) : null });
  }

  return {
    current: account.current,
    database: open,
    async handle(route, request, response) {
      try {
        if (route === "api/study-account") return await account.handle(request, response);
        return await journal(request, response, route === "api/study-session");
      } catch (error) {
        console.error("Study data unavailable:", error.message);
        return respondJson(response, 503, { error: "The local study database is unavailable." });
      }
    }
  };
}
