import { readdir, stat } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { libraryManifest, organizedCategory, pathKey, readLibraryPaths } from "./library-paths.mjs";
import { temporaryUploadPrefix } from "./material-writes.mjs";

const categories = [
  ["mathematics", "Mathematics"],
  ["statistics", "Statistics and probability"],
  ["physics", "Physics"],
  ["chemistry", "Chemistry"],
  ["biology", "Biology"],
  ["general-science", "Earth and general science"],
  ["cs", "Computer Science"],
  ["software", "Software Engineering"],
  ["ml", "Machine learning", "Artificial Intelligence"],
  ["dl", "Deep learning", "Artificial Intelligence"],
  ["data-science", "Data science", "Artificial Intelligence"],
  ["rl", "Reinforcement learning", "Artificial Intelligence"],
  ["language-ai", "Natural language processing, LLMs, and agents", "Artificial Intelligence"],
  ["ai-systems", "ML systems and optimization", "Artificial Intelligence"],
  ["ai-general", "General AI and mixed coursework", "Artificial Intelligence"],
  ["cricket", "Cricket"],
  ["unsorted", "Unclassified"]
];
const categoryIds = new Set(categories.map(([id]) => id));
const explicitRoots = new Map(categories.filter(([, , group]) => !group).map(([id, label]) => [label.toLowerCase(), id]));
explicitRoots.set("software engineering", "software");
explicitRoots.set("statistics", "statistics");
const readingOverrides = new Map([
  ["safari/2201.00650v2.pdf", ["dl", "Deep Learning Interviews"]],
  ...[
    ["101", "general-science", "Entering the World of Secondary Science"],
    ["102", "biology", "The Cell"],
    ["103", "biology", "Tissues in Action"],
    ["104", "physics", "Describing Motion Around Us"],
    ["105", "chemistry", "Exploring Mixtures and their Separation"],
    ["106", "physics", "How Forces Affect Motion"],
    ["107", "physics", "Work, Energy, and Simple Machines"],
    ["108", "chemistry", "Journey Inside the Atom"],
    ["109", "chemistry", "Atomic Foundations of Matter"],
    ["110", "physics", "Sound Waves and Their Applications"],
    ["111", "biology", "Reproduction and the Continuity of Life"],
    ["112", "biology", "Biodiversity and Adaptation"],
    ["113", "general-science", "Earth as a System"],
    ["1ps", "general-science", "Grade 9 Science Textbook Front Matter"]
  ].map(([suffix, category, title]) => ["cbse/iesc1dd/iesc1dd/iesc" + suffix + ".pdf", [category, title]])
]);
const studyExtensions = new Set("pdf epub mobi djvu doc docx rtf ppt pptx odt odp md tex ipynb mp4 webm mkv srt".split(" "));
const privateTree = /^(?:\.git|\.svn|\.hg|node_modules|__pycache__|\.venv|\.cache|\.vscode)$/i;
const extension = name => extname(name).slice(1).toLowerCase();
const titleFor = name => basename(name, extname(name)).replace(/[_]+/g, " ");
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function categoryFor(parts) {
  const roots = parts.slice(0, -1);
  const original = [...roots, titleFor(parts.at(-1))].join(" / ").toLowerCase();
  const text = original.replace(/[_-]+/g, " ");
  if (explicitRoots.has(roots[0]?.toLowerCase())) return explicitRoots.get(roots[0].toLowerCase());
  if (/\b(?:reimbursements?|expense claim|fee receipt|admit card|grade sheet|hall ticket|internship letter|financial aid)\b/.test(text)) return "archive";
  if (/\b(?:cricket|ipl|wicketkeeping|fast bowling)\b/.test(text)) return "cricket";
  if (/\b(?:chemistry|chemical kinetics|organic reactions|electrochemistry|stoichiometry)\b/.test(text)) return "chemistry";
  if (/\b(?:relativity|quantum mechanics|astrophysics|particle physics|thermodynamics|electromagnetism|classical mechanics|physics)\b/.test(text)) return "physics";
  if (/\b(?:reinforcement learning|bandit algorithms|markov decision processes)\b/.test(text) || roots.some(dir => /^rl$/i.test(dir))) return "rl";
  if (/\b(?:natural language|nlp|llms?|large language|conversational ai|language model|langchain|ai agents?|agenticai|prompt engineering|tokenization|rag)\b/.test(text)) return "language-ai";
  if (/\b(?:ml system optimization|ml systems|mlops|ai software systems|model serving|ml deployment|inference optimization|llmops)\b/.test(text)) return "ai-systems";
  if (/\b(?:statistics|statistical methods|statistical inference|probability theory|probability and statistics|hypothesis testing|time series)\b/.test(text)) return "statistics";
  if (/\b(?:pure mathematics|mathematical foundations|mathematics for|real analysis|measure theory|functional analysis|differential geometry|linear algebra|abstract algebra|number theory|point set topology|calculus|geometry)\b/.test(text)) return "mathematics";
  if (/\b(?:deep learning|deeplearning\d*|deep neural|neural networks?|graph neural|deep generative|computer vision|neural signal|gnn)\b/.test(text)) return "dl";
  if (/\b(?:data science|data analytics|data mining|predictive analytics|big data systems|data visualization|bds)\b/.test(text) ||
    roots.some(dir => /^mtech dse$/i.test(dir))) return "data-science";
  if (/\b(?:machine learning|probabilistic graphical models|scikit|supervised learning|clustering|classification algorithms)\b/.test(text)) return "ml";
  if (/\b(?:system design|software engineering|software systems|observability|systems performance|database|kafka|redis|rabbitmq|websocket|servlet|spring framework|network engineering|microservices|site reliability|harness engineering|visual regression|regression testing|sql|java ee)\b/.test(text)) return "software";
  if (/\b(?:computer science|compilers?|algorithms?|alogorithm2|operating systems|computer architecture|computer networks|programming|data structures|discrete computation)\b/.test(text)) return "cs";
  if (/\b(?:aiml|ai papers|aipapers|artificial intelligence|computational intelligence|ai)\b/.test(text) ||
    roots.some(dir => /^codex originals$/i.test(dir))) return "ai-general";
  return "unsorted";
}

export function classifyMaterial(name) {
  return readingOverrides.get(pathKey(name))?.[0] || categoryFor(name.split("/"));
}

async function scan(root) {
  const entries = [];
  const paths = readLibraryPaths(root);
  const directories = [[root, []]];
  const folders = new Map([["", ""]]);
  const children = new Map();
  for (const [folder, parents] of directories) {
    let items;
    try { items = await readdir(folder, { withFileTypes: true }); }
    catch (error) { if (error.code === "ENOENT") continue; else throw error; }
    const found = await Promise.all(items.map(async item => {
      if (item.name === libraryManifest || item.name.startsWith(temporaryUploadPrefix)) return null;
      const path = join(folder, item.name);
      const parts = [...parents, item.name];
      if (item.isDirectory()) {
        directories.push([path, parts]);
        const location = parts.join("/");
        const parent = pathKey(parents.join("/"));
        if (parents.length && !folders.has(parent) || item.name.startsWith(".") || privateTree.test(item.name) ||
            organizedCategory(location + "/") === "archive" || classifyMaterial(location + "/folder") === "archive") return null;
        folders.set(pathKey(location), location);
        if (!children.has(parent)) children.set(parent, []);
        children.get(parent).push({ label: item.name, path: location });
        return null;
      }
      if (!item.isFile()) return null;
      const ext = extension(item.name);
      const privateFile = parts.some(segment => privateTree.test(segment) || /^(?:\.env(?:\..*)?|credentials(?:\..*)?|desktop\.ini|thumbs\.db)$/i.test(segment) || /\.(?:pfx|p12|key|pem)$/i.test(segment));
      const rootParts = parts.findIndex(segment => privateTree.test(segment));
      const relative = parts.join("/");
      const original = paths.byLocation.get(pathKey(relative)) || relative;
      const [inferredCategory, title] = readingOverrides.get(pathKey(original)) ||
        [categoryFor(rootParts > 0 ? parts.slice(0, rootParts) : parts), titleFor(item.name)];
      const category = organizedCategory(relative) || inferredCategory;
      const kind = privateFile ? "support" : studyExtensions.has(ext) ? "study" : "support";
      let info;
      try { info = await stat(path); }
      catch (error) { if (error.code === "ENOENT") return null; else throw error; }
      return {
        id: Buffer.from(original, "utf8").toString("base64url"), relative, title,
        category, kind, ext, bytes: info.size, modified: info.mtimeMs, privateFile, search: (relative + " " + original + " " + title).toLowerCase()
      };
    }));
    for (const item of found) if (item) entries.push(item);
  }
  entries.sort((a, b) => collator.compare(a.title, b.title) || collator.compare(a.relative, b.relative));
  for (const group of children.values()) group.sort((a, b) => collator.compare(a.label, b.label));
  return { entries, folders, children, byId: new Map(entries.map(item => [item.id, item])) };
}

export function createMaterialLibrary(onScan = () => {}) {
  let cached;
  function load(root, refresh = false) {
    if (cached?.root === root && !refresh && (cached.loading || Date.now() - cached.timestamp <= 300_000)) {
      return cached.promise;
    }
    const item = { root, timestamp: Date.now(), loading: true };
    item.promise = scan(root).then(result => {
      if (cached === item) onScan(root, result.entries.filter(entry => entry.ext === "pdf" && !entry.privateFile && permitted(entry)));
      return result;
    }).catch(error => {
      if (cached === item) cached = undefined;
      throw error;
    }).finally(() => { item.loading = false; });
    cached = item;
    return item.promise;
  }
  const permitted = item => item.category !== "archive";
  return {
    refresh: root => load(root, true),
    invalidate: () => { cached = undefined; },
    async list(root, query) {
      const { entries, folders, children } = await load(root, query.get("refresh") === "1");
      const folder = folders.get(pathKey(query.get("folder") || "")) || "";
      const folderPrefix = folder ? pathKey(folder) + "/" : "";
      const parent = folder.slice(0, Math.max(0, folder.lastIndexOf("/")));
      const selected = categoryIds.has(query.get("category")) ? query.get("category") : "";
      const kind = ["study", "support", "all"].includes(query.get("kind")) ? query.get("kind") : "study";
      const words = (query.get("q") || "").trim().toLowerCase().slice(0, 180).split(/\s+/).filter(Boolean);
      const matches = [];
      const counts = new Map();
      let fileCount = 0, fileBytes = 0, readingCount = 0;
      for (const item of entries) {
        if (!permitted(item)) continue;
        fileCount++;
        fileBytes += item.bytes;
        if (item.kind === "study") readingCount++;
        if (folderPrefix && !pathKey(item.relative).startsWith(folderPrefix) ||
            kind !== "all" && item.kind !== kind || words.some(word => !item.search.includes(word))) continue;
        counts.set(item.category, (counts.get(item.category) || 0) + 1);
        if (!selected || item.category === selected) matches.push(item);
      }
      if (query.get("order") === "recent") matches.sort((a, b) => b.modified - a.modified);
      const pageSize = 60;
      const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
      const page = Math.min(pageCount, Math.max(1, Number.parseInt(query.get("page"), 10) || 1));
      return {
        root, folder, parent, folders: children.get(pathKey(folder)) || [],
        fileCount, fileBytes, readingCount, matchCount: matches.length, page, pageCount,
        categories: categories.map(([id, label, group]) => ({
          id, label, group, count: counts.get(id) || 0
        })),
        items: matches.slice((page - 1) * pageSize, page * pageSize).map(({ id, title, relative, category, ext, bytes, privateFile }) => ({
          id: privateFile ? null : id, title, relative, category, ext, bytes
        }))
      };
    },
    async get(root, id) {
      const item = (await load(root)).byId.get(id);
      return item && !item.privateFile && permitted(item) ? item : null;
    }
  };
}
