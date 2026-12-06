import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import { createInterface } from "node:readline";

const ignored = new Set("about after also and are can could details did does explain for from give had has have here how into just last like more only our should show shall than that the them then there these they this those under use want was were what when where which who will with would you your".split(" "));
function terms(text) {
  return new Set((text.toLowerCase().match(/[a-z][a-z0-9_-]{2,}/g) || [])
    .map(word => word.replace(/s$/, "")).filter(word => !ignored.has(word)));
}

export function createCodexMemory(root) {
  let cached;
  let loading;

  async function refresh() {
    const settings = JSON.parse(await readFile(resolve(root, "mind-on-fire.local.json"), "utf8").then(s => s.replace(/^\uFEFF/, "")));
    const file = settings.codexTranscript;
    if (typeof file !== "string" || !isAbsolute(file) || !/[\\/]rollout-[^\\/]+\.jsonl$/i.test(file)) return null;
    const info = await stat(file);
    if (!info.isFile()) return null;
    const owner = typeof settings.codexAccount === "string" ? settings.codexAccount.trim().toLowerCase() : "";
    if (cached?.file === file && cached.size === info.size && cached.modified === info.mtimeMs && cached.owner === owner) return cached;
    const messages = [];
    const lines = createInterface({ input: createReadStream(file, { encoding: "utf8", end: Math.max(0, info.size - 1) }), crlfDelay: Infinity });
    for await (const line of lines) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      const message = event.payload;
      if (event.type !== "response_item" || message?.type !== "message") continue;
      const learner = message.role === "user";
      if (!learner && (message.role !== "assistant" || message.phase !== "final_answer")) continue;
      const type = learner ? "input_text" : "output_text";
      const content = message.content?.filter(part => part.type === type).map(part => part.text).join("\n").trim();
      if (!content || content.startsWith("# AGENTS.md instructions") ||
        /<(?:environment_context|permissions instructions|system-reminder|collaboration_message)>/i.test(content)) continue;
      const day = typeof event.timestamp === "string" ? event.timestamp.slice(0, 10) : "";
      if (learner) {
        messages.push({ day, question: content.slice(0, 2400), answer: "" });
      } else if (messages.length && !messages.at(-1).answer) {
        messages.at(-1).answer = content.slice(0, 900);
      }
    }
    cached = { file, size: info.size, modified: info.mtimeMs, messages, owner };
    return cached;
  }

  async function current() {
    loading ??= refresh().catch(() => null).finally(() => { loading = undefined; });
    return loading;
  }

  const forLearner = async learner => {
    if (!learner) return null;
    const source = await current();
    return source && (source.owner ? source.owner === learner.username : learner.id === 1) ? source : null;
  };

  return {
    async status(learner) {
      const source = await forLearner(learner);
      return { connected: Boolean(source), questions: source?.messages.length || 0 };
    },
    async relevant(learner, title, input) {
      const source = await forLearner(learner);
      if (!source) return [];
      const query = terms(title + " " + input);
      const matches = source.messages.map((entry, index) => {
        const words = terms(entry.question);
        const hits = [...query].filter(word => words.has(word)).length;
        return { entry, index, hits, score: hits / Math.sqrt(Math.max(1, words.size)) };
      }).filter(item => item.hits >= 2 || item.hits === 1 && query.size <= 3);
      return matches.sort((a, b) => b.score - a.score || b.index - a.index).slice(0, 3)
        .map(({ entry }) => ({ day: entry.day, question: entry.question.slice(0, 680), answer: entry.answer.slice(0, 540) }));
    }
  };
}
