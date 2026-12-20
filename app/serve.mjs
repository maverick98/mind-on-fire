import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, extname, relative, resolve, sep } from "node:path";
import { createTutorHandler, createLocalProvider } from "./course-tutor-server.mjs";
import { createCodexMemory } from "./codex-tutor-memory.mjs";
import { codexReviewTopics } from "./codex-review.mjs";
import { createChatFeed } from "./chat-feed.mjs";
import { buildTutorContexts } from "./tutor-contexts.mjs";
import { createCareerProfile } from "./career-profile.mjs";
import { createStudyStore } from "./study-journal-server.mjs";
import { createPdfIndex, readPdfPage } from "./pdf-index.mjs";
import { createFocusTutor } from "./focus-tutor.mjs";
import { createMaterialLibrary } from "./material-library.mjs";
import { localRequest, readJson, respondJson, sameOriginJson } from "./study-accounts.mjs";
import { pathKey, readLibraryPaths } from "./library-paths.mjs";
import { createLibraryFolder, LibraryInputError, uploadLibraryFile } from "./material-writes.mjs";

const appDirectory = fileURLToPath(new URL("./", import.meta.url));
const workspace = resolve(appDirectory, "..");
const directory = resolve(workspace, "content");
const browserDirectory = resolve(appDirectory, "browser");
const browserFiles = new Set([
  "app.js", "career-plan.html", "career-plan.js", "codex-progress.js", "course-tutor.js", "course.css", "mindfire-eclipse.jpg",
  "interview.js", "material-library.html", "material-library.js", "study-account.html", "study-account.js",
  "study-journal.html", "study-journal.js", "daily-journal.html", "daily-journal.js", "study-coach.js", "study-focus.js", "focus-plan-model.js", "focus-plan-paths.js", "focus-plan-outlines.js", "focus-plan-starts.js", "chat-feed.html", "chat-feed.js"
]);
const courseFiles = [
  "index.html", "mindfire-technical-design.html", "mindfire-architecture.js", "sse-websocket.html", "tls-handshake.html", "technology-choices.html", "catalog.js", "foundations.js",
  "models.js", "delivery.js", "media.js", "location.js", "transactions.js", "operations.js",
  "design-foundations.js", "design-services.js", "design-delivery.js", "design-media-location.js",
  "design-money-operations.js", "lab-answers.js", "topic-guide.js", "textbook-foundations.js",
  "textbook-distributed.js", "textbook-case-patterns.js", "textbook-production.js", "textbook-references.js",
  "textbook-notebooks.js", "tracks.js", "track-kafka.js", "kafka-intro-view.js", "track-redis.js", "redis-intro-view.js", "redis-radix-view.js", "track-labs.js",
  "kafka-interview-questions.js", "kafka-interview-advanced.js",
  "redis-interview-questions.js", "redis-interview-advanced.js", "interview-catalog.js",
  "realtime-interview.js", "realtime-interview-advanced.js", "track-load-balancing.js",
  "load-balancing-interview.js", "load-balancing-interview-advanced.js",
  "data-consistency.html", "java-enterprise.html", "track-rabbitmq-jms.js", "track-mdb-memcached.js",
  "runtime-networking.html", "frameworks-persistence.html", "database-engines.html", "sqlite-internals.html", "examples/sqlite/match80.py", "storage-engine.js", "tree-fundamentals.html", "tree-fundamentals.js", "two-three-java-stack.html", "production-design.html",
  "engineering-math.html", "functional-analysis.html", "number-theory.html", "assets/number-theory/modular-dial.jpg",
  "assets/number-theory/counting-trays.jpg",
  "assets/functional-analysis/orthogonal-projection.png",
  "assets/reinforcement-learning/cricket-decisions.jpg",
  "assets/quantum-mechanics/double-slit.jpg", "assets/quantum-mechanics/basis-components.jpg",
  "physical-limits.html", "engineering-models.js", "quantum-mechanics.html",
  "quantum-physics.html", "quantum-griffiths.html", "quantum-practice.js", "reinforcement-learning.html",
  "codex-study-path.html",
  "performance-diagnosis.html", "compilers-and-graphs.html", "ai-production-lab.html", "study-deep-dives.html",
  "practice-labs.js", "systems-practice-interview.js", "ai-clock-practice-interview.js",
  "rabbitmq-interview.js", "jms-interview.js", "mdb-interview.js", "memcached-interview.js",
  "examples/tree-java/TwoThreeTree.java", "examples/tree-java/BTree.java", "examples/tree-java/BPlusTree.java",
  "examples/java-systems/pom.xml",
  ...["RabbitDemo", "JmsDemo", "DataConsistencyDemo", "MemcachedDemo"].map(name =>
    "examples/java-systems/src/main/java/course/labs/" + name + ".java"),
  ...["InvoiceMdb", "MdbLabTest"].map(name =>
    "examples/java-systems/src/test/java/course/labs/" + name + ".java"),
  "examples/load-balancer/demo.mjs",
  "examples/kafka-java/pom.xml", "examples/kafka-java/src/main/java/KafkaDemo.java"
];
const books = [
  "System Design Interview by Alex Xu.pdf", "System Design Vol 2 - Alex Xu.pdf",
  "Designing Data Intensive Applications by Martin Kleppmann.pdf",
  "Principles of Computer System Design An Introduction (Jerome H. Saltzer, M. Frans Kaashoek) (z-lib.org).pdf",
  "Principles of Computer System Design An Introduction Part II (MIT 6.004) (it-ebooks) (z-lib.org).pdf",
  "Site Reliability Engineering.pdf",
  "Streaming Systems The What, Where, When, and How of Large-Scale Data Processing. (Akidau, Tyler Chernyak, Slava Lax, Reuven) (z-lib.org).pdf",
  "Grokking the System Design Interview.pdf",
  "_OceanofPDF.com_AI_Engineering_Building_Applications_-_Chip_Huyen.pdf"
];
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".pdf": "application/pdf",
  ".java": "text/plain; charset=utf-8", ".py": "text/plain; charset=utf-8", ".xml": "text/plain; charset=utf-8",
  ".mjs": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".rs": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".zip": "application/zip", ".woff": "font/woff", ".woff2": "font/woff2",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};
const codexRoot = resolve(directory, "codex-internals");
const adjacentLibrary = resolve(workspace, "StudyMaterials");
const localConfig = resolve(workspace, "mind-on-fire.local.json");
let studyRoot;
const studyPdfs = new Map(Object.entries(JSON.parse(readFileSync(resolve(directory, "study-pdfs.json"), "utf8"))));
const codexOriginals = new Map(JSON.parse(readFileSync(resolve(codexRoot, "materials/catalog.json"), "utf8"))
  .files.map(entry => [decodeURIComponent(entry.href), entry.bytes]));
let relocatedMaterials;

function refreshStudyRoot() {
  let configured = process.env.MIND_ON_FIRE_MATERIALS || process.env.CURIOVERSE_MATERIALS || process.env.SYSTEM_DESIGN_MATERIALS;
  if (!configured && existsSync(localConfig)) {
    const config = JSON.parse(readFileSync(localConfig, "utf8").replace(/^\uFEFF/, ""));
    if (config?.materialsRoot !== undefined && (typeof config.materialsRoot !== "string" || !config.materialsRoot.trim())) {
      throw new Error("Set materialsRoot in mind-on-fire.local.json.");
    }
    configured = config.materialsRoot?.trim();
  }
  const legacy = "C:/personal/StudyMaterials";
  const fallback = !existsSync(adjacentLibrary) && process.platform === "win32" && existsSync(legacy)
    ? legacy : adjacentLibrary;
  const root = resolve(workspace, configured || fallback);
  if (root !== studyRoot) {
    studyRoot = root;
    pdfIndex.setRoot(root);
    relocatedMaterials = undefined;
  }
}

function fileUnder(root, name) {
  const realRoot = realpathSync(root);
  const file = resolve(realRoot, name);
  if (!file.startsWith(realRoot + sep)) return null;
  const realFile = realpathSync(file);
  return realFile.startsWith(realRoot + sep) ? realFile : null;
}

function firstExisting(roots, name) {
  for (const root of roots) {
    try {
      const file = fileUnder(root, name);
      if (file && statSync(file).isFile()) return file;
    } catch {}
  }
  return null;
}

function studyFile(name) {
  const mapped = readLibraryPaths(studyRoot).byOriginal.get(pathKey(name));
  return firstExisting([studyRoot], mapped || name);
}

function relocatedMaterial(name, bytes) {
  if (!relocatedMaterials) {
    const wanted = new Set([...codexOriginals.keys()].map(path => basename(path).toLowerCase()));
    relocatedMaterials = new Map();
    const pending = [studyRoot];
    while (pending.length) {
      const parent = pending.pop();
      let entries;
      try { entries = readdirSync(parent, { withFileTypes: true }); }
      catch { continue; }
      for (const entry of entries) {
        const path = resolve(parent, entry.name);
        if (entry.isDirectory()) {
          pending.push(path);
        } else if (entry.isFile() && wanted.has(entry.name.toLowerCase())) {
          try {
            const key = entry.name.toLowerCase() + ":" + statSync(path).size;
            const matches = relocatedMaterials.get(key) ?? [];
            matches.push(relative(studyRoot, path));
            relocatedMaterials.set(key, matches);
          } catch {}
        }
      }
    }
  }
  const matches = relocatedMaterials.get(basename(name).toLowerCase() + ":" + bytes);
  return matches?.length === 1 ? firstExisting([studyRoot], matches[0]) : null;
}

function codexAsset(name) {
  const relative = name.slice("codex-internals/".length);
  if (relative.includes("\\") || relative.split("/").some(part => part.startsWith("."))) return null;
  if (codexOriginals.has(relative)) {
    const material = relative.slice("my_resources/".length);
    const file = studyFile("my_resources/" + material) ?? studyFile("Codex Originals/" + material) ?? studyFile(material)
      ?? relocatedMaterial(material, codexOriginals.get(relative))
      ?? firstExisting([resolve(codexRoot, "my_resources"),
        resolve(directory, "..", "..", "codex-internals-course", "my_resources")], material);
    return file ? { file, original: true } : null;
  }
  if (relative.startsWith("my_resources/")) return null;
  if (relative.includes("/") && !/^(learn|shared|materials|sources|archive|examples|validation)\//.test(relative)) return null;
  const file = fileUnder(codexRoot, relative === "" || relative.endsWith("/") ? relative + "index.html" : relative);
  return file ? { file, original: false } : null;
}

const port = Number(process.argv[2] || 8792);
const studyStore = createStudyStore(workspace);
const pdfIndex = createPdfIndex(workspace);
const library = createMaterialLibrary((root, entries) => {
  if (root === studyRoot) pdfIndex.sync(root, entries);
});
const provider = createLocalProvider(directory);
const career = createCareerProfile({ workspace, directory, studyPdfs, store: studyStore, provider, pdfIndex });
const codex = createCodexMemory(workspace);
const chatFeed = createChatFeed(studyStore, codex);
let codexLessons;
async function focusReading(requested, lesson, firstPage, signal) {
  refreshStudyRoot();
  let href = requested?.pathname || "";
  const alias = /^\/study-pdf\/([a-z0-9-]+)\.pdf$/.exec(href)?.[1];
  const id = /^\/library-file\/([A-Za-z0-9_-]+)$/.exec(href)?.[1];
  let file;
  if (alias && studyPdfs.has(alias)) file = studyFile(studyPdfs.get(alias));
  else if (id) {
    const entry = await library.get(studyRoot, id);
    if (entry?.ext === "pdf") file = firstExisting([studyRoot], entry.relative);
  }
  if (!file) {
    const lecture = /^\/functional-analysis\.html#(?:lecture-|functional-analysis-lecture-)(\d+)(?:-|$)/.exec(lesson)?.[1];
    if (lecture) {
      const folders = ["Mathematics/Pure Mathematics/Functional Analysis/NPTEL-AKHILESH PRASAD",
        "Mathematics/nptel/Functional Analysis"];
      const title = new RegExp("(?:^|/)(?:Lec0*" + Number(lecture) + "|Lecture 0*" + Number(lecture) + ")(?![0-9]).*\\.pdf$", "i");
      for (const folder of folders) {
        const query = new URLSearchParams({ folder, q: ".pdf" });
        let listing = await library.list(studyRoot, query);
        if (listing.folder !== folder) continue;
        for (let index = 1; index <= listing.pageCount; index++) {
          if (index > 1) {
            query.set("page", String(index));
            listing = await library.list(studyRoot, query);
          }
          const entry = listing.items.find(item => item.id && title.test(item.relative));
          if (!entry) continue;
          file = firstExisting([studyRoot], entry.relative);
          if (file) { href = "/library-file/" + entry.id; break; }
        }
        if (file) break;
      }
    }
  }
  if (!file) return null;
  const hinted = /^#page=([1-9]\d*)$/.exec(requested?.hash || "")?.[1];
  const page = Number.isSafeInteger(firstPage) && firstPage > 0 ? firstPage : Number(hinted || 1);
  const excerpt = await readPdfPage(file, page, signal);
  return excerpt === null ? null : { href: href + "#page=" + page, page, excerpt };
}

const focusTutor = createFocusTutor({
  directory, snapshot: studyStore.snapshot, extractReading: focusReading, provider
});
const tutorApi = createTutorHandler(directory, studyPdfs, studyStore.current, provider, career.tutorContext, pdfIndex, chatFeed, focusTutor);

createServer(async (request, response) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  const fail = (status) => { response.writeHead(status); response.end(); };
  let name;
  try { name = decodeURIComponent(request.url.split("?")[0]).slice(1); }
  catch { return fail(400); }
  if (["api/study-account", "api/study-session", "api/study-journal"].includes(name)) return void studyStore.handle(name, request, response);
  if (name === "api/career-profile") return void career.handle(request, response);
  if (name.startsWith("api/tutor/")) return void tutorApi(name, request, response);
  if (name === "api/chat-feed") return void chatFeed.handle(request, response);
  if (name === "api/codex-activity") {
    if (!localRequest(request)) return fail(403);
    if (request.method !== "GET") return fail(405);
    try {
      const learner = studyStore.current(request);
      if (!learner) return fail(401);
      const params = new URL(request.url, "http://localhost").searchParams;
      const today = Number(params.get("today"));
      const week = Number(params.get("week"));
      const now = Date.now();
      if (![today, week].every(Number.isSafeInteger) || week < now - 8 * 86_400_000 ||
          today < week || today > now) return fail(400);
      return respondJson(response, 200, await codex.activity(learner, { today, week, now }));
    } catch { return fail(503); }
  }
  if (name === "api/codex-review") {
    if (!localRequest(request)) return fail(403);
    if (request.method !== "GET") return fail(405);
    try {
      const learner = studyStore.current(request);
      if (!learner) return fail(401);
      const { chats, messages, primaryOnly } = await chatFeed.discussions(learner);
      if (!chats) return respondJson(response, 200, { chats: 0, topics: [] });
      codexLessons ??= buildTutorContexts(directory, studyPdfs);
      return respondJson(response, 200, { chats, topics: codexReviewTopics(messages, codexLessons), ...(primaryOnly ? { primaryOnly: true } : {}) });
    } catch { return fail(503); }
  }
  if (name === "api/material-library/index") {
    if (!localRequest(request)) return fail(403);
    if (request.method !== "GET") return fail(405);
    try {
      if (!studyStore.current(request)) return fail(401);
      return respondJson(response, 200, pdfIndex.status());
    } catch { return fail(503); }
  }
  if (name === "api/material-library") {
    if (!localRequest(request)) return fail(403);
    if (request.method !== "GET") return fail(405);
    try {
      const learner = studyStore.current(request);
      if (!learner) return respondJson(response, 401, { error: "Sign in to browse the local library." });
      refreshStudyRoot();
      const { searchParams } = new URL(request.url, "http://localhost");
      const data = await library.list(studyRoot, searchParams);
      return respondJson(response, 200, { ...data, pdfIndex: pdfIndex.status() });
    } catch {
      return respondJson(response, 503, { error: "The local study materials folder is unavailable." });
    }
  }
  if (["api/material-library/folder", "api/material-library/upload"].includes(name)) {
    if (!localRequest(request) || request.headers.origin !== "http://" + request.headers.host) return fail(403);
    if (request.method !== "POST") return fail(405);
    try {
      if (!studyStore.current(request)) return respondJson(response, 401, { error: "Sign in to add materials." });
      refreshStudyRoot();
      let path;
      if (name.endsWith("/folder")) {
        if (!sameOriginJson(request)) return fail(415);
        let fields;
        try { fields = await readJson(request, 4000); }
        catch { return respondJson(response, 400, { error: "Invalid folder request." }); }
        if (typeof fields?.subfolder !== "string") return respondJson(response, 400, { error: "Enter a valid folder name." });
        path = await createLibraryFolder(studyRoot, fields.category, fields.subfolder);
      } else {
        if (request.headers["content-type"] !== "application/octet-stream") return fail(415);
        const { searchParams } = new URL(request.url, "http://localhost");
        path = await uploadLibraryFile(studyRoot, request, {
          category: searchParams.get("category"),
          subfolder: searchParams.get("subfolder") || "",
          name: searchParams.get("name")
        });
      }
      library.invalidate();
      if (name.endsWith("/upload") && extname(path).toLowerCase() === ".pdf") {
        void library.refresh(studyRoot).catch(() => {});
      }
      return respondJson(response, 201, { path });
    } catch (error) {
      if (response.destroyed) return;
      if (error instanceof LibraryInputError) return respondJson(response, error.status, { error: error.message });
      return respondJson(response, 503, { error: "The active library is unavailable or cannot be written." });
    }
  }
  if (!["GET", "HEAD"].includes(request.method)) return fail(405);

  if (name === "__course_health") {
    response.writeHead(200, { "Content-Type": "application/json" });
    return response.end(JSON.stringify({ course: "mind-on-fire" }));
  }
  if (name === "favicon.ico") return fail(204);
  if (!name) name = "index.html";
  if (name === "index.html") {
    try {
      response.setHeader("Cache-Control", "no-store");
      if (!studyStore.current(request)) {
        response.writeHead(302, { Location: "/study-account.html?start=1" });
        return response.end();
      }
    } catch { return fail(503); }
  }
  const isBook = books.includes(name);
  const studyPdfId = /^study-pdf\/([a-z0-9-]+)\.pdf$/.exec(name)?.[1];
  const studyPdf = studyPdfs.get(studyPdfId);
  const isCodex = name.startsWith("codex-internals/");
  const libraryId = /^library-file\/([A-Za-z0-9_-]+)$/.exec(name)?.[1];
  let file, size, original = false;
  try {
    if (isBook || studyPdf || libraryId || name.startsWith("codex-internals/my_resources/")) refreshStudyRoot();
    if (libraryId) {
      if (!localRequest(request)) return fail(403);
      const learner = studyStore.current(request);
      if (!learner) return fail(401);
      const root = studyRoot;
      const entry = await library.get(root, libraryId);
      if (!entry) return fail(404);
      file = firstExisting([root], entry.relative);
    } else if (isCodex) {
      const asset = codexAsset(name);
      if (!asset) return fail(404);
      ({ file, original } = asset);
    } else if (studyPdf) {
      if (studyPdfId.startsWith("nptel-functional-analysis-")) {
        if (!localRequest(request)) return fail(403);
        if (!studyStore.current(request)) return fail(401);
      }
      file = studyFile(studyPdf);
    } else {
      if (!isBook && !courseFiles.includes(name) && !browserFiles.has(name)) return fail(404);
      file = isBook
        ? studyFile("system design books/" + name) ?? studyFile(name) ?? firstExisting([workspace], name)
        : resolve(browserFiles.has(name) ? browserDirectory : directory, name);
    }
    if (!file) return fail(404);
    const info = statSync(file);
    if (!info.isFile()) return fail(404);
    size = info.size;
  } catch { return fail(404); }
  const extension = extname(file).toLowerCase();
  const headers = { "Content-Type": types[extension] || "application/octet-stream", "Content-Length": size };
  if (libraryId) {
    const filename = encodeURIComponent(basename(file)).replace(/[\x27()*]/g, char => "%" + char.charCodeAt(0).toString(16));
    headers["Cache-Control"] = "private, no-store";
    if (extension !== ".pdf") headers["Content-Type"] = "application/octet-stream";
    headers["Content-Disposition"] = (extension === ".pdf" ? "inline" : "attachment") + "; filename*=UTF-8\x27\x27" + filename;
  } else if (original && ![".pdf", ".png", ".jpg", ".jpeg", ".gif", ".txt"].includes(extension)) {
    headers["Content-Type"] = "application/octet-stream";
    headers["Content-Disposition"] = "attachment";
  }
  let range;
  if (isBook || studyPdf || isCodex || libraryId) {
    headers["Accept-Ranges"] = "bytes";
    if (request.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
      if (match && (match[1] || match[2])) {
        const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
        const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
        if (start >= 0 && start <= end && end < size) range = { start, end };
      }
      if (!range) {
        response.setHeader("Content-Range", "bytes */" + size);
        return fail(416);
      }
      headers["Content-Range"] = "bytes " + range.start + "-" + range.end + "/" + size;
      headers["Content-Length"] = range.end - range.start + 1;
    }
  }
  response.writeHead(range ? 206 : 200, headers);
  if (request.method === "HEAD") return response.end();
  const stream = createReadStream(file, range);
  stream.on("error", () => response.destroy());
  response.on("close", () => stream.destroy());
  stream.pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log("Mind on Fire at http://127.0.0.1:" + port);
  try { refreshStudyRoot(); void library.refresh(studyRoot).catch(() => {}); }
  catch {}
});
