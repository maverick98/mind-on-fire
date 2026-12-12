import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import { createInterface } from "node:readline";

import { learningQuestion, studyTerms } from "./codex-review.mjs";

export function relevantQuestions(messages, title, input) {
  const query = studyTerms(title + " " + input);
  return messages.map((item, index) => {
    const terms = studyTerms(item.question.slice(0, 2400));
    const hits = [...query].filter(word => terms.has(word)).length;
    return { item, index, hits, score: hits / Math.sqrt(Math.max(1, terms.size)) };
  }).filter(item => item.hits >= 2 || item.hits === 1 && query.size <= 3)
    .sort((a, b) => b.score - a.score || b.item.day.localeCompare(a.item.day) || b.index - a.index).slice(0, 3)
    .map(({ item }) => ({ day: item.day, question: item.question.slice(0, 680), answer: item.answer.slice(0, 540) }));
}

const chatIdleLimit = 5 * 60_000;

export function summarizeCodexActivity(chats, { today, week, now }) {
  const intervals = [];
  const todayPrompts = new Set();
  const weekPrompts = new Set();
  for (const { timeline } of chats) {
    let previous;
    const turns = timeline.filter(turn => turn.at <= now).sort((a,b) => a.at-b.at);
    for (const turn of turns) {
      if (turn.role === "excluded") { previous = undefined; continue; }
      if (turn.role === "user" && turn.at >= week) {
        weekPrompts.add(turn.at);
        if (turn.at >= today) todayPrompts.add(turn.at);
        if (previous !== undefined && turn.at - previous <= chatIdleLimit && turn.at > previous) {
          intervals.push([Math.max(previous, week), turn.at]);
        }
      }
      previous = turn.at;
    }
  }
  intervals.sort(([a], [b]) => a-b);
  let weekMs = 0, todayMs = 0, cursor = week;
  for (const [start, end] of intervals) {
    const uncovered = Math.max(start, cursor);
    if (uncovered >= end) continue;
    weekMs += end - uncovered;
    todayMs += Math.max(0, end - Math.max(uncovered, today));
    cursor = end;
  }
  return { chats: chats.length, todayMs, weekMs, todayPrompts: todayPrompts.size, weekPrompts: weekPrompts.size };
}

export function createCodexMemory(root) {
  const cached = new Map();
  const loading = new Map();

  async function readChat(file) {
    const info = await stat(file);
    if (!info.isFile()) return null;
    const previous = cached.get(file);
    if (previous?.size === info.size && previous.modified === info.mtimeMs) return previous;
    const messages = [];
    const timeline = [];
    let learningTurn = false;
    if (info.size) {
      const lines = createInterface({
        input: createReadStream(file, { encoding: "utf8", end: info.size - 1 }), crlfDelay: Infinity
      });
      for await (const line of lines) {
        let event;
        try { event = JSON.parse(line); } catch { continue; }
        const message = event.payload;
        if (event.type !== "response_item" || message?.type !== "message") continue;
        const at = Date.parse(event.timestamp);
        if (message.role === "assistant" && message.phase === "final_answer") {
          if (learningTurn && Number.isFinite(at)) timeline.push({ at, role: "assistant" });
          continue;
        }
        if (message.role !== "user") continue;
        const content = Array.isArray(message.content) ? message.content
          .filter(part => part?.type === "input_text" && typeof part.text === "string").map(part => part.text).join("\n").trim() : "";
        if (content.startsWith("# AGENTS.md instructions") ||
            /<(?:environment_context|permissions instructions|system-reminder|collaboration_message)>/i.test(content)) continue;
        const question = learningQuestion(content);
        learningTurn = Boolean(question);
        if (Number.isFinite(at)) timeline.push({ at, role: learningTurn ? "user" : "excluded" });
        if (question) messages.push({ day: Number.isFinite(at) ? new Date(at).toISOString().slice(0,10) : "", question, answer: "" });
      }
    }
    const result = { size: info.size, modified: info.mtimeMs, messages, timeline,
      id: "codex:" + createHash("sha256").update(file).digest("hex").slice(0, 32) };
    cached.set(file, result);
    return result;
  }

  async function accessibleChats(learner) {
    if (!learner) return { sources: [], primaryOnly: false };
    try {
      const config = process.env.MIND_ON_FIRE_CODEX_CONFIG || resolve(root, "mind-on-fire.local.json");
      const settings = JSON.parse((await readFile(config, "utf8")).replace(/^\uFEFF/, ""));
      const owner = typeof settings.codexAccount === "string" ? settings.codexAccount.trim().toLowerCase() : "";
      if (owner ? owner !== learner.username : learner.id !== 1) return { sources: [], primaryOnly: false };
      const primaryOnly = settings.codexPrimaryOnly === true;
      const extra = !primaryOnly && Array.isArray(settings.codexTranscripts) ? settings.codexTranscripts : [];
      const files = [...new Set([settings.codexTranscript, ...extra].filter(file =>
        typeof file === "string" && isAbsolute(file) && /[\\/]rollout-[^\\/]+\.jsonl$/i.test(file)))];
      const sources = (await Promise.all(files.map(file => {
        if (!loading.has(file)) loading.set(file, readChat(file).catch(() => null).finally(() => loading.delete(file)));
        return loading.get(file);
      }))).filter(Boolean);
      return { sources, primaryOnly };
    } catch { return { sources: [], primaryOnly: false }; }
  }

  async function discussions(learner) {
    const { sources, primaryOnly } = await accessibleChats(learner);
    return { chats: sources.length, primaryOnly, messages: sources.flatMap(source => source.messages),
      conversations: sources.map((source, i) => ({ id: source.id,
        title: primaryOnly ? "Misc · learning questions" : "Connected Codex chat " + (i + 1),
        messages: source.messages.map(({ day, question }) => ({ day, role: "user", text: question })) })) };
  }

  return { discussions, activity: async (learner, window) => summarizeCodexActivity((await accessibleChats(learner)).sources, window) };
}
