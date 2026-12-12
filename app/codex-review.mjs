import { createHash } from "node:crypto";
const ignored = new Set("about after also and are can could details did does explain for from give had has have here how into just last like more only our should show shall than that the them then there these those under use want was were what when where which who will with would you your".split(" "));
export function studyTerms(text) {
  return new Set((text.toLowerCase().match(/[a-z][a-z0-9_-]{2,}/g) || [])
    .map(word => word.replace(/s$/, "")).filter(word => !ignored.has(word)));
}


const subjects = [
  ["sqlite-internals.html#wal", "SQLite internals", /\bsqlite\b[\s\S]*\b(?:work|checkpoint|rollback|wal|pager|btree|internal|snapshot)\w*\b/i],
  ["functional-analysis.html#functional-analysis-lecture-14", "Operator norms", /\boperator[- ]norms?\b/i],
  ["functional-analysis.html#operator-space-completeness", "Functional Analysis · completeness", /\b(?:banach|cauchy|operator[- ]norm|bounded linear (?:maps?|transformations?)|completeness)\b/i],
  ["functional-analysis.html#infimum-to-supremum", "Functional Analysis · norms and quotients", /\b(?:quotient (?:space|norm)|isomorphism theorem|infimum|supremum|normed (?:linear|vector) space)\b/i],
  ["functional-analysis.html#kernel-and-closedness", "Functional Analysis · continuity and kernel", /\b(?:functional analysis|kernel of|zero polynomial|linear transformation|continuity)\b/i],
  ["quantum-griffiths.html#griffiths-wave-function", "Quantum mechanics · wave function", /\b(?:quantum|wave function|schr[oö]dinger|griffiths|shankar)\b/i],
  ["database-engines.html#bloom-filter", "Bloom filters", /\b(?:bloom filters?|false positives?)\b/i],
  ["database-engines.html#segments", "Storage engines and compaction", /\b(?:ssta?bles?|lsm[- ]?trees?|memtables?|compaction|storage engine|segment files?)\b/i],
  ["tree-fundamentals.html", "Search trees", /\b(?:avl|b\+?[- ]tree|red[- ]black|splay tree|2[–-]3 tree|radix tree|segment tree|call stack)\b/i],
  ["sse-websocket.html#replay", "SSE reconnect and replay", /\blast[- ]event[- ]id\b|\bSSE\b[\s\S]*\b(?:replay|reconnect|failover|crash)\b/i],
  ["sse-websocket.html#websocket", "WebSocket", /\bweb\s*sockets?\b/i],
  ["sse-websocket.html#sse-framing", "Server-Sent Events", /\bSSE\b|server[- ]sent events|eventsource|text\/event-stream/i],
  ["runtime-networking.html#tcp", "HTTP, TCP, and TLS", /\b(?:https?|tls|tcp|keep[- ]alive|multiplexing)\b/i],
  ["production-design.html#capacity", "Load balancing and backpressure", /\b(?:load balanc\w+|backpressure|reverse prox\w+|rate limit\w+|circuit breaker)\b/i],
  ["kafka-05-section-1", "Kafka and offsets", /\b(?:kafka|consumer group|event streaming|offset commit)\b/i],
  ["redis-02-section-1", "Redis and caching", /\b(?:redis|memcached|cache.aside|cache invalidation)\b/i],
  ["technology-choices.html#work", "Message delivery and queues", /\b(?:rabbitmq|jms|message brokers?|message queues?|pub[ /-]?sub|redelivery)\b/i],
  ["data-consistency.html#isolation", "Transactions and isolation", /\b(?:isolation levels?|write skew|snapshot isolation|deadlocks?|serializab\w+)\b/i],
  ["data-consistency.html#acid", "ACID and transactions", /\b(?:acid|atomicity|transaction durability)\b/i],
  ["data-consistency.html#base", "Distributed consistency", /\b(?:cap theorem|consensus|linearizab\w+|eventual consistency|quorums?|raft|paxos)\b/i],
  ["database-engines.html#vector", "Vector databases", /\b(?:vector databases?|vector dbs?|hnsw)\b/i],
  ["database-engines.html#relational", "Relational databases", /\b(?:sqlite|postgresql|mysql|sql|database indexes?|btree)\b/i],
  ["database-engines.html#mongodb", "Document databases", /\b(?:mongodb|document databases?)\b/i],
  ["database-engines.html#cassandra", "Cassandra and partitioning", /\b(?:cassandra|wide.column databases?)\b/i],
  ["frameworks-persistence.html#frameworks", "Spring and application frameworks", /\b(?:spring(?: boot| mvc| framework)?|struts|hibernate|jpa|ejb|jakarta)\b/i],
  ["runtime-networking.html#nonblocking", "Non-blocking I/O", /\b(?:epoll|netty|java nio|non.blocking)\b/i],
  ["compilers-and-graphs.html#front-end", "Compilers and languages", /\b(?:compiler|parser|tokenizer|dsl|ast)\b/i],
  ["compilers-and-graphs.html#traversal", "Graph algorithms", /\b(?:graph traversal|graph algorithms?|dijkstra|topological sort|bfs|dfs)\b/i],
  ["ai-production-lab.html#attention", "Transformers and attention", /\b(?:transformers?|causal attention|self.attention|attention mask)\b/i],
  ["ai-production-lab.html#retrieval", "Retrieval and RAG", /\b(?:rag|semantic search|retrieval.augmented|embeddings?|vector search)\b/i],
  ["ai-production-lab.html#resume", "Agent reliability", /\b(?:agent reliability|agent workflow|tool calling|agent checkpoints?|durable execution)\b/i],
  ["ai-production-lab.html#routing", "LLM inference routing", /\b(?:llms?|quantization|speculative decoding|inference routing|model cascades?)\b/i],
  ["engineering-math.html#statistics", "Statistics and measurement", /\b(?:statistics|confidence intervals?|hypothesis testing|p.values?|bayesian)\b/i],
  ["engineering-math.html#linear-algebra", "Linear algebra", /\b(?:linear algebra|eigenvalues?|eigenvectors?|matrix multiplication|singular value)\b/i],
  ["engineering-math.html#queueing", "Queueing and latency", /\b(?:queueing theory|little.s law|utilization|tail latency)\b/i]
];

const requests = /(?:\b(?:how|why|what|when|where|which|whether|difference|explain|compare|understand|teach|show me|prove|derive)\b|\?|(?:\bright|\bcorrect)[.?\s]*$)/i;
const administration = /\b(?:mindfire|mind on fire|rescan|study journal|study plan|report card|chat feed|github project|push to github|please delete|my password|my token|all materials you used)\b/i;
const work = /\b(?:oracle(?:cloud)?|epm|epbcs|pbcs|essbase|smart view|askoracle|wrike|confluence|jira|customer|tenant|internal (?:repo|service|tool|ticket)|work project|our (?:team|company|client|production)|release\d{4}|api key|bearer token|credential|password|recovery code)\b|https?:\/\/|[a-z]:[\\/]|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;

export const isWorkDiscussion = text => typeof text === "string" && work.test(text);

export function learningQuestion(raw) {
  if (typeof raw !== "string" || raw.length > 1400 || work.test(raw) || administration.test(raw)) return "";
  const question = raw.replace(/\s+/g, " ").trim();
  return question.length >= 15 && question.length <= 1200 && requests.test(question) &&
    subjects.some(([, , pattern]) => pattern.test(question)) ? question : "";
}

export function codexReviewTopics(messages, registry) {
  const result = new Map();
  const lessons = [...registry.contexts.values()].filter(item => item.id.includes(".html#") && item.references[0]);
  for (const { question: raw, day } of messages) {
    const question = learningQuestion(raw);
    if (!question) continue;
    const clue = subjects.find(([id, , pattern]) => pattern.test(question) && registry.contexts.has(id));
    const tokens = studyTerms(question);
    const match = clue ? registry.contexts.get(clue[0]) : lessons.map(lesson => ({
      lesson, hits: [...studyTerms(lesson.title)].filter(term => tokens.has(term)).length
    })).sort((a, b) => b.hits - a.hits).find(entry => entry.hits >= 3)?.lesson;
    const ref = match?.references[0];
    if (!ref) continue;
    const label = clue?.[1] || match.title;
    const id = "codex:" + createHash("sha256").update(match.id + "\n" +
      question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()).digest("hex").slice(0, 24);
    if (!result.has(id)) result.set(id, {
      id, context: match.id, label, day, question, lesson: ref.lesson.href,
      references: [ref.lesson, ...ref.pdfs.map(pdf => ({ href: pdf.href, title: pdf.title + " · PDF p. " + pdf.page }))]
    });
  }
  return [...result.values()];
}
