import { createHash } from "node:crypto";
import { relevantQuestions } from "./codex-tutor-memory.mjs";
import { isWorkDiscussion, learningQuestion } from "./codex-review.mjs";
import { localRequest, readJson, respondJson, sameOriginJson } from "./study-accounts.mjs";

const importLimit = 8 * 1024 * 1024;
const identity = value => createHash("sha256").update(value).digest("hex").slice(0, 32);
const roles = new Set(["user", "assistant"]);
const keepLearning = messages => messages.flatMap(item => {
  const text = item.role === "user" && learningQuestion(item.text);
  return text ? [{ role: "user", day: item.day, text }] : [];
});
const learningTitle = title => isWorkDiscussion(title) ? "Imported learning questions" : title;
const compactTitle = value => typeof value === "string" ? value.trim().slice(0, 160) : "";
const defaultTitle = records => compactTitle(records.find(item => item.role === "user")?.text.replace(/\s+/g, " ")) || "Imported chat";

function message(role, value, timestamp) {
  if (!roles.has(role)) return null;
  const text = (typeof value === "string" ? value : Array.isArray(value) ?
    value.map(part => typeof part === "string" ? part : part?.text || "").join("\n") : value?.parts ?
    value.parts.filter(part => typeof part === "string").join("\n") : "").trim();
  if (!text) return null;
  let day = "";
  const ms = typeof timestamp === "number" ? timestamp * 1000 : Date.parse(timestamp);
  if (Number.isFinite(ms) && Math.abs(ms) < 8.64e15) day = new Date(ms).toISOString().slice(0, 10);
  return { role, text, day };
}

function visibleExport(value) {
  if (Array.isArray(value.messages)) {
    return value.messages.map(item => message(item?.role, item?.content ?? item?.text, item?.timestamp)).filter(Boolean);
  }
  if (!value.mapping || typeof value.current_node !== "string") return [];
  const chain = [];
  const seen = new Set();
  for (let cursor = value.current_node; cursor && !seen.has(cursor) && Object.hasOwn(value.mapping, cursor);) {
    seen.add(cursor);
    const node = value.mapping[cursor];
    if (!node) break;
    const row = node.message;
    if (row && !row.metadata?.is_visually_hidden_from_conversation &&
        (!row.recipient || row.recipient === "all") && (!row.channel || row.channel === "final")) {
      const item = message(row.author?.role, row.content, row.create_time);
      if (item) chain.push(item);
    }
    cursor = node.parent;
  }
  return chain.reverse();
}

function importedTranscript(input, title) {
  const text = input.trim();
  if (!text) throw new Error("Paste a transcript or choose a chat export file.");
  let json;
  try { json = JSON.parse(text); } catch {}
  if (json && typeof json === "object") {
    const all = Array.isArray(json) && json.some(item => item?.mapping || item?.messages) ? json : [json];
    const chats = all.flatMap(value => {
      if (!value || typeof value !== "object") return [];
      const messages = Array.isArray(value) ? visibleExport({ messages: value }) : visibleExport(value);
      if (!messages.length) return [];
      const id = value.conversation_id || value.id;
      return [{ messages, title: compactTitle(value.title) || (all.length === 1 && title) || defaultTitle(messages),
        key: id && typeof id === "string" ? "export:" + identity(id) : "content:" + identity(JSON.stringify(messages)) }];
    });
    if (chats.length) return chats;
  }
  const rollout = text.split(/\r?\n/).flatMap(line => {
    let event;
    try { event = JSON.parse(line); } catch { return []; }
    const row = event.payload;
    if (event.type !== "response_item" || row?.type !== "message" ||
        row.role === "assistant" && row.phase !== "final_answer") return [];
    const type = row.role === "user" ? "input_text" : "output_text";
    const content = Array.isArray(row.content) ? row.content.filter(part => part?.type === type) : [];
    const added = message(row.role, content, event.timestamp);
    if (!added || added.text.startsWith("# AGENTS.md instructions") ||
        /<(?:environment_context|permissions instructions|system-reminder)>/i.test(added.text)) return [];
    return [added];
  });
  const messages = rollout.length ? rollout : text.includes("data-message-author-role=") ? sharedMessages(text) : labelledText(text);
  if (!messages.length) throw new Error("Use a ChatGPT export, a Codex JSONL transcript, or paste text with User and Assistant labels.");
  return [{ messages, title: title || defaultTitle(messages), key: "content:" + identity(JSON.stringify(messages)) }];
}

function labelledText(text) {
  const markers = [...text.matchAll(/^(?:#{1,6}[ \t]*)?(User|You said|Assistant|ChatGPT said)(?:[ \t]*:[ \t]*|[ \t]*\r?$)/gim)];
  return markers.map((mark, index) => message(/^(user|you)/i.test(mark[1]) ? "user" : "assistant",
    text.slice(mark.index + mark[0].length, markers[index + 1]?.index ?? text.length))).filter(Boolean);
}

function htmlText(html) {
  return html.replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|button|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(?:p|div|li|pre|h[1-6])>|<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&(#(?:x[\da-f]+|\d+)|amp|quot|apos|lt|gt|nbsp);/gi, (_, key) => {
      if (key[0] !== "#") return ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " })[key.toLowerCase()];
      const number = /^#x/i.test(key) ? parseInt(key.slice(2), 16) : Number(key.slice(1));
      return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : "";
    }).trim();
}

export function sharedMessages(html) {
  const page = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const messages = [];
  const turns = /<([a-z][\w-]*)\b[^>]*\bdata-message-author-role=(["'])(user|assistant)\2[^>]*>/gi;
  for (const match of page.matchAll(turns)) {
    const tag = match[1];
    const start = match.index + match[0].length;
    const tags = new RegExp("<(/?)" + tag + "(?=[\\s>])[^>]*>", "gi");
    tags.lastIndex = start;
    let depth = 1;
    for (let edge; (edge = tags.exec(page));) {
      depth += edge[1] ? -1 : 1;
      if (!depth) {
        const entry = message(match[3].toLowerCase(), htmlText(page.slice(start, edge.index)));
        if (entry) messages.push(entry);
        break;
      }
    }
  }
  return messages;
}

function canonicalShare(raw) {
  let link;
  try { link = new URL(raw); } catch {}
  const id = /^\/share\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\/?$/i.exec(link?.pathname)?.[1];
  if (link?.origin !== "https://chatgpt.com" || link.username || link.password || !id) {
    throw new Error("Enter a ChatGPT shared conversation link.");
  }
  return "https://chatgpt.com/share/" + id.toLowerCase();
}

async function sharedSnapshot(raw, title) {
  const url = canonicalShare(raw);
  try {
    const reply = await fetch(url, { redirect: "error", headers: { Accept: "text/html" }, signal: AbortSignal.timeout(20000) });
    if (!reply.ok || !reply.headers.get("content-type")?.includes("text/html")) throw new Error();
    let size = 0;
    const buffer = [];
    for await (const chunk of reply.body) {
      size += chunk.byteLength;
      if (size > importLimit) throw new Error();
      buffer.push(Buffer.from(chunk));
    }
    const page = Buffer.concat(buffer).toString("utf8");
    const messages = sharedMessages(page);
    if (!messages.length) throw new Error();
    const heading = htmlText(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(page)?.[1] || "");
    return { title: title || compactTitle(heading) || defaultTitle(messages), messages, key: "share:" + identity(url) };
  } catch {
    throw new Error("This link did not expose readable chat turns. Open the share in your browser and paste its transcript, or import a chat export.");
  }
}

export function createChatFeed(store, codex) {
  let sql;
  function queries() {
    if (sql) return sql;
    const db = store.database();
    db.exec("CREATE TABLE IF NOT EXISTS learner_chat_feed (learner_id INTEGER, id TEXT, title TEXT, payload TEXT, updated INTEGER, PRIMARY KEY(learner_id,id))");
    sql = {
      db,
      list: db.prepare("SELECT id,title,payload FROM learner_chat_feed WHERE learner_id=? ORDER BY updated DESC"),
      put: db.prepare("INSERT INTO learner_chat_feed VALUES (?,?,?,?,?) ON CONFLICT(learner_id,id) DO UPDATE SET title=excluded.title,payload=excluded.payload,updated=excluded.updated")
    };
    return sql;
  }

  function imported(learner) {
    return queries().list.all(learner.id).map(({ id, title, payload }) => ({ id, title: learningTitle(title), messages: keepLearning(JSON.parse(payload)) })).filter(chat => chat.messages.length);
  }

  async function discussions(learner) {
    if (!learner) return { chats: 0, messages: [] };
    const live = await codex.discussions(learner);
    const stored = live.primaryOnly ? [] : imported(learner);
    return { chats: live.chats + stored.length, primaryOnly: live.primaryOnly, messages: [...live.messages, ...stored.flatMap(chat =>
      chat.messages.map(item => ({ day: item.day, question: item.text, answer: "" })))] };
  }

  async function handle(request, response) {
    if (!localRequest(request)) return respondJson(response, 403, { error: "Use the local app." });
    try {
      const learner = store.current(request);
      if (!learner) return respondJson(response, 401, { error: "Sign in to use Chat feed." });
      const live = await codex.discussions(learner);
      if (request.method === "GET") {
        const id = new URL(request.url, "http://localhost").searchParams.get("id");
        const chats = [...(live.conversations || []), ...(live.primaryOnly ? [] : imported(learner))];
        if (id) {
          const chat = chats.find(item => item.id === id);
          return chat ? respondJson(response, 200, chat) : respondJson(response, 404, { error: "Chat unavailable." });
        }
        return respondJson(response, 200, { chats: chats.map(({ id, title, messages }) => ({ id, title, count: messages.length })), ...(live.primaryOnly ? { primaryOnly: true } : {}) });
      }
      if (request.method !== "POST") return respondJson(response, 405, { error: "Unsupported action." });
      if (live.primaryOnly) return respondJson(response, 403, { error: "This feed is limited to the connected Misc transcript." });
      if (!sameOriginJson(request)) return respondJson(response, 403, { error: "Import through the local app." });
      let payload;
      try { payload = await readJson(request, importLimit); }
      catch (error) { return respondJson(response, error instanceof RangeError ? 413 : 400, { error: "The chat import must be valid and under 8 MB." }); }
      const title = compactTitle(payload?.title);
      let chats;
      try {
        if (typeof payload?.share === "string" && payload.share.trim()) chats = [await sharedSnapshot(payload.share.trim(), title)];
        else chats = importedTranscript(typeof payload?.transcript === "string" ? payload.transcript : "", title);
      } catch (error) { return respondJson(response, 422, { error: error.message }); }
      chats = chats.map(chat => ({ ...chat, title: learningTitle(chat.title), messages: keepLearning(chat.messages) })).filter(chat => chat.messages.length);
      if (!chats.length) return respondJson(response, 422, { error: "The import contains no recognized learning questions." });
      if (store.current(request)?.login !== learner.login) return respondJson(response, 409, { error: "Your account changed during import." });
      const { db, put } = queries();
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const chat of chats) put.run(learner.id, chat.key, chat.title, JSON.stringify(chat.messages), Date.now());
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
      return respondJson(response, 201, { chats: chats.length, id: chats[0].key });
    } catch { return respondJson(response, 503, { error: "The local chat feed is unavailable." }); }
  }

  async function relevant(learner, title, input) {
    return relevantQuestions((await discussions(learner)).messages, title, input);
  }

  async function status(learner) {
    const view = await discussions(learner);
    return { connected: Boolean(view.chats), questions: view.messages.length };
  }

  return { handle, discussions, relevant, status };
}
