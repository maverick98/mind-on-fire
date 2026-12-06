import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const digest = value => createHash("sha256").update(value).digest("hex");
const maxAge = 30 * 24 * 60 * 60;
const cookieName = "mof_session";
const token = () => randomBytes(32).toString("base64url");
const newRecoveryCode = () => randomBytes(24).toString("base64url");
const usernamePattern = /^[a-z0-9][a-z0-9_-]{2,31}$/;

const cookie = (value, ttl = maxAge) => cookieName + "=" + value +
  "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + ttl;
const usernameFrom = value => typeof value === "string" ? value.trim().toLowerCase() : "";
const validPassword = value => typeof value === "string" && value.length >= 12 && value.length <= 128;

export const localRequest = request =>
  /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/.test(request.headers.host || "") &&
  request.headers["sec-fetch-site"] !== "cross-site";
export const sameOriginJson = request =>
  request.headers.origin === "http://" + request.headers.host &&
  /^application\/json(?:\s*;|$)/i.test(request.headers["content-type"] || "");

export function respondJson(response, status, data, headers = {}) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
  response.end(JSON.stringify(data));
}

export async function readJson(request, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) {
      request.resume();
      throw new RangeError("Request too large.");
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function cookieToken(request) {
  return (request.headers.cookie || "").split(/;\s*/).find(entry => entry.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1) || "";
}

async function hashedPassword(value, salt) {
  return derive(value, salt, 64);
}

export function createStudyAccounts(getDatabase) {
  let operations;
  let inProgress = 0;

  function statements() {
    if (operations) return operations;
    const db = getDatabase();
    operations = {
      byName: db.prepare("SELECT * FROM learners WHERE username=?"),
      add: db.prepare("INSERT OR IGNORE INTO learners (username, salt, password_hash, recovery_hash) VALUES (?, ?, ?, ?)"),
      update: db.prepare("UPDATE learners SET salt=?, password_hash=?, recovery_hash=? WHERE id=? AND recovery_hash=?"),
      authorized: db.prepare(`SELECT learners.id, learners.username, learner_logins.token_hash AS login
        FROM learner_logins JOIN learners ON learners.id=learner_logins.learner_id
        WHERE token_hash=? AND expires>?`),
      addLogin: db.prepare("INSERT INTO learner_logins VALUES (?, ?, ?)"),
      addSignin: db.prepare("INSERT INTO learner_signins VALUES (?, ?, ?, NULL)"),
      endSignin: db.prepare("UPDATE learner_signins SET ended=? WHERE login=? AND ended IS NULL"),
      endSignins: db.prepare("UPDATE learner_signins SET ended=? WHERE learner_id=? AND ended IS NULL"),
      expireSignins: db.prepare("UPDATE learner_signins SET ended=started+? WHERE ended IS NULL AND started<=?"),
      deleteLogin: db.prepare("DELETE FROM learner_logins WHERE token_hash=?"),
      deleteLogins: db.prepare("DELETE FROM learner_logins WHERE learner_id=?"),
      deleteExpired: db.prepare("DELETE FROM learner_logins WHERE expires<=?"),
      closeSession: db.prepare("UPDATE learner_study_sessions SET ended=? WHERE learner_id=? AND login=? AND ended IS NULL"),
      closeSessions: db.prepare("UPDATE learner_study_sessions SET ended=? WHERE learner_id=? AND ended IS NULL"),
      db
    };
    return operations;
  }

  function current(request) {
    const value = cookieToken(request);
    if (!/^[A-Za-z0-9_-]{43}$/.test(value) || !localRequest(request)) return null;
    return statements().authorized.get(digest(value), Date.now()) || null;
  }

  function transaction(db, work) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  function signIn(op, response, account, recoveryCode) {
    const session = token();
    const now = Date.now();
    const hash = digest(session);
    transaction(op.db, () => {
      op.expireSignins.run(maxAge * 1000, now - maxAge * 1000);
      op.deleteExpired.run(now);
      op.addLogin.run(hash, account.id, now + maxAge * 1000);
      op.addSignin.run(hash, account.id, now);
    });
    return respondJson(response, 200, { username: account.username, recoveryCode }, { "Set-Cookie": cookie(session) });
  }

  async function handle(request, response) {
    if (!localRequest(request)) return respondJson(response, 403, { error: "Open the local course." });
    if (request.method === "GET") return respondJson(response, 200, { username: current(request)?.username || "" });
    if (request.method !== "POST") return respondJson(response, 405, { error: "Unsupported account action." });
    if (!sameOriginJson(request)) return respondJson(response, 403, { error: "Use the local account page." });
    let body;
    try { body = await readJson(request, 4096); }
    catch { return respondJson(response, 400, { error: "Invalid account request." }); }
    const action = body?.action;
    const op = statements();
    const account = current(request);
    if (action === "logout") {
      if (account) transaction(op.db, () => {
        const now = Date.now();
        op.closeSession.run(now, account.id, account.login);
        op.endSignin.run(now, account.login);
        op.deleteLogin.run(account.login);
      });
      return respondJson(response, 200, {}, { "Set-Cookie": cookie("", 0) });
    }
    if (!["register", "login", "reset"].includes(action)) return respondJson(response, 400, { error: "Choose an account action." });
    if (account && action !== "reset") return respondJson(response, 409, { error: "Sign out before switching accounts." });
    const username = usernameFrom(body.username);
    if (!usernamePattern.test(username) || !validPassword(body.password)) {
      return respondJson(response, 400, { error: "Enter a valid username and a password of 12 to 128 characters." });
    }
    if (inProgress >= 2) return respondJson(response, 429, { error: "The local account service is busy. Try again shortly." });
    inProgress++;
    try {
      const found = op.byName.get(username);
      if (action === "login") {
        const hash = await hashedPassword(body.password, found?.salt || "missing-local-user");
        if (!found || !timingSafeEqual(hash, Buffer.from(found.password_hash, "hex")) ||
            op.byName.get(username)?.password_hash !== found.password_hash) {
          return respondJson(response, 401, { error: "The username or password is incorrect." });
        }
        return signIn(op, response, found);
      }
      const recoveryCode = newRecoveryCode();
      const recoveryHash = digest(recoveryCode);
      const salt = token();
      if (action === "register") {
        const hash = (await hashedPassword(body.password, salt)).toString("hex");
        const result = op.add.run(username, salt, hash, recoveryHash);
        if (!result.changes) return respondJson(response, 409, { error: "That username is already registered." });
        return signIn(op, response, { id: result.lastInsertRowid, username }, recoveryCode);
      }
      const code = typeof body.recoveryCode === "string" ? body.recoveryCode.trim() : "";
      if (!/^[A-Za-z0-9_-]{32}$/.test(code) || !found ||
          !timingSafeEqual(Buffer.from(digest(code), "hex"), Buffer.from(found.recovery_hash, "hex"))) {
        return respondJson(response, 401, { error: "The username or recovery code is incorrect." });
      }
      const hash = (await hashedPassword(body.password, salt)).toString("hex");
      const reset = transaction(op.db, () => {
        const result = op.update.run(salt, hash, recoveryHash, found.id, found.recovery_hash);
        if (!result.changes) return false;
        const now = Date.now();
        op.closeSessions.run(now, found.id);
        op.endSignins.run(now, found.id);
        op.deleteLogins.run(found.id);
        if (account && account.id !== found.id) {
          op.closeSession.run(now, account.id, account.login);
          op.endSignin.run(now, account.login);
          op.deleteLogin.run(account.login);
        }
        return true;
      });
      if (!reset) return respondJson(response, 409, { error: "The recovery code has already been replaced." });
      return signIn(op, response, found, recoveryCode);
    } finally {
      inProgress--;
    }
  }

  return { current, handle };
}
