import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createContext, runInContext } from "node:vm";

export function buildTutorContexts(directory, studyPdfs) {
  const read = name => readFileSync(resolve(directory, name), "utf8");
  const catalog = createContext({});
  for (const [, name] of read("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)) {
    if (["app.js", "course-tutor.js", "study-journal.js", "study-coach.js", "interview.js"].includes(name)) continue;
    runInContext(read(name), catalog, { filename: name, timeout: 1000 });
  }
  const data = runInContext("({textbook, textbookReferences, modules, courseRubric, sources, reading, pdfReading, tracks: distributedTracks(), interviews})", catalog);
  const contexts = new Map();
  const indexRoutes = new Map();
  const guideRoutes = new Map();
  const rootBookNames = new Set(Object.values(data.sources).map(source => source.file));

  const book = ({ source, page, topic, url }) => ({
    title: source.title + " · " + topic,
    page,
    href: "/" + url.replace(/^\.\.\//, "")
  });
  const page = (key, number, label) => book(data.pdfReading(key, number, label));
  const pair = (title, href, pdfs) => ({ lesson: { title, href }, pdfs: pdfs.slice(0, 3) });
  const hash = id => "/index.html#" + id;
  const collection = (map, key, id) => {
    const entries = map.get(key) || [];
    entries.push(id);
    map.set(key, entries);
  };

  function add(id, title, notes, references, route, assessment) {
    const valid = references.filter(ref => ref.pdfs.length);
    if (!valid.length) return;
    const [routes, key] = route;
    collection(routes, key, id);
    contexts.set(id, { id, title, notes: notes.slice(0, 5000), references: valid.slice(0, 4), assessment });
  }

  const chapterEntries = data.textbook.map((chapter, chapterIndex) => {
    const prefix = "chapter-" + String(chapterIndex + 1).padStart(2, "0");
    const refs = data.textbookReferences[chapterIndex];
    const entries = chapter.sections.map((section, sectionIndex) => {
      const index = sectionIndex + 1;
      const matching = refs.filter(([number]) => number === index);
      const pdfs = (matching.length ? matching.map(([, key, viewerPage, label]) => page(key, viewerPage, label)) :
        chapter.references.slice(0, 2).map(ref => book(data.reading(ref))));
      const id = prefix + "-section-" + index;
      const reference = pair(section.title, hash(id), pdfs);
      add(id, chapter.title + " · " + section.title, section.paragraphs.join("\n"), [reference], [indexRoutes, prefix]);
      return reference;
    });
    add(prefix + "-written", chapter.title + " · Worked problem", chapter.summary, entries, [indexRoutes, prefix], {
      prompt: chapter.exercise, rubric: data.courseRubric, solution: chapter.solution
    });
    return entries;
  });

  const lessons = data.modules.flatMap(module => module.lessons);
  lessons.forEach((lesson, index) => {
    const id = "lesson-" + String(index + 1).padStart(2, "0");
    const ref = pair(lesson.title, hash(id), lesson.refs.map(ref => book(data.reading(ref))));
    add(id, lesson.title, [lesson.observation, lesson.mechanism, lesson.failure, lesson.design].join("\n"),
      [ref], [indexRoutes, id], { prompt: lesson.written, rubric: data.courseRubric });
  });
  let lessonIndex = 0;
  data.modules.forEach((module, index) => {
    const first = lessons[lessonIndex], firstId = "lesson-" + String(lessonIndex + 1).padStart(2, "0");
    lessonIndex += module.lessons.length;
    const last = lessons[lessonIndex - 1], lastId = "lesson-" + String(lessonIndex).padStart(2, "0");
    add("assessment-" + (index + 1), module.title + " · Written assessment", [first.design, last.design].join("\n"),
      [pair(first.title, hash(firstId), first.refs.map(ref => book(data.reading(ref)))),
        pair(last.title, hash(lastId), last.refs.map(ref => book(data.reading(ref))))],
      [indexRoutes, "assessment"], {
        prompt: "Trace both scenarios and explain how a failure in the first would affect the second if they shared infrastructure. " + first.written + " " + last.written,
        rubric: data.courseRubric
      });
  });

  for (const [key, track] of Object.entries(data.tracks)) {
    const units = track.intro ? [track.intro, ...track.units] : track.units;
    const first = track.intro ? 0 : 1;
    units.forEach((unit, unitIndex) => {
      const root = key + "-" + String(unitIndex + first).padStart(2, "0");
      const pdfs = unit.references.map(ref => book(data.reading(ref)));
      const refs = unit.sections.map((section, sectionIndex) => {
        const id = root + "-section-" + (sectionIndex + 1);
        const ref = pair(section.title, hash(id), pdfs);
        add(id, unit.title + " · " + section.title, section.paragraphs.join("\n"), [ref], [indexRoutes, root]);
        return ref;
      });
      add(root + "-written", unit.title + " · Worked problem", unit.summary, refs, [indexRoutes, root], {
        prompt: unit.exercise, rubric: data.courseRubric, solution: unit.answer
      });
    });
  }

  const guides = {
    "performance-diagnosis.html": chapterEntries[9][1].pdfs,
    "compilers-and-graphs.html": [page("d", 49, "Data models and query languages")],
    "ai-production-lab.html": chapterEntries[10][0].pdfs,
    "physical-limits.html": [page("p2", 31, "Networking")],
    "engineering-math.html": [page("p", 316, "Performance and queueing")],
    "quantum-physics.html": [],
    "quantum-griffiths.html": [],
    "reinforcement-learning.html": [{ title: "Sutton & Barto · The reinforcement learning problem", page: 15, href: "/study-pdf/sutton-barto-rl.pdf#page=15" }],
    "quantum-mechanics.html": [{ title: "Shankar · quantum postulates, print p. 115", page: 127, href: "/study-pdf/shankar-quantum.pdf#page=127" }],
    "runtime-networking.html": [page("p2", 31, "Networking"), page("p", 166, "Clients and services")],
    "frameworks-persistence.html": [page("d", 243, "Transactions")],
    "java-enterprise.html": [page("d", 243, "Transactions"), page("2", 97, "Distributed message queues")],
    "data-consistency.html": [page("d", 243, "Transactions"), page("d", 343, "Consistency and consensus")],
    "two-three-java-stack.html": [page("d", 102, "B-tree page indexes")],
    "tree-fundamentals.html": [page("d", 102, "B-tree page indexes")],
    "database-engines.html": [page("d", 49, "Data models and query languages")],
    "sqlite-internals.html": [page("d", 102, "B-tree page indexes")],
    "technology-choices.html": [page("2", 97, "Distributed message queues"), page("d", 468, "Redelivery and ordering")],
    "production-design.html": [page("s", 82, "Monitoring distributed systems")],
    "tls-handshake.html": [page("p2", 363, "Information security")],
    "sse-websocket.html": [page("1", 183, "WebSocket in chat"), page("d", 468, "Delivery and ordering background")]
  };

  const functionalAnalysis = [
    ["operator-space-completeness", "Operator-space completeness", 16, 3, "Fix x and take the output limit in the complete target space. The operator-norm Cauchy condition supplies one cutoff for every unit-ball input, allowing the limit map to be bounded and the difference controlled in operator norm."],
    ["infimum-to-supremum", "Quotient norms and rescaling", 15, 4, "The quotient norm is the infimum over representative norms. A unit coset may have no representative of norm at most one. Choose a representative below one plus epsilon and divide by one plus epsilon to compare the suprema."],
    ["kernel-and-closedness", "Linearity, continuity, and kernels", 15, 2, "The kernel is closed under linear combinations. If the map is continuous, taking the limit of a sequence of kernel elements preserves output zero. For the derivative-at-one example the polynomial can converge uniformly while its slope stays fixed."],
    ["functional-analysis-lecture-14", "Operator norm and equivalent formulas", 14, 2, "For a bounded linear map the operator norm is the supremum of relative stretch. Normalizing nonzero inputs reduces this to unit inputs. The least uniform bound equals that supremum."]
  ];
  for (const [anchor, title, lecture, pdfPage, notes] of functionalAnalysis) {
    const file = "functional-analysis.html";
    const pdfs = [{ title: "NPTEL Functional Analysis · lecture " + lecture, page: pdfPage,
      href: "/study-pdf/functional-analysis-" + lecture + ".pdf#page=" + pdfPage }];
    add(file + "#" + anchor, title, notes, [pair(title, "/" + file + "#" + anchor, pdfs)], [guideRoutes, file]);
  }

  function plain(html) {
    return html.replace(/<annotation\b[^>]*>[^]*?<\/annotation>/g, "")
      .replace(/<\/(p|h[1-6]|li|pre|tr)>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, code) => {
        if (code[0] !== "#") return ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " })[code] || entity;
        const value = /^#x/i.test(code) ? Number.parseInt(code.slice(2), 16) : Number(code.slice(1));
        return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : entity;
      }).replace(/\s+/g, " ").trim();
  }

  function externalPdf(href) {
    if (!href) return false;
    try {
      const url = new URL(href);
      return url.protocol === "https:" && !url.port && !url.username && !url.password &&
        url.pathname.endsWith(".pdf") && ["ocw.mit.edu", "davidtong.org", "www.southampton.ac.uk"].includes(url.hostname);
    } catch { return false; }
  }

  function coursePdfs(html) {
    return [...html.matchAll(/<a href="([^"#]+)#page=([1-9]\d*)"[^>]*>([^]*?)<\/a>/g)].flatMap(([, href, number, title]) => {
      const viewerPage = Number(number);
      const alias = /^study-pdf\/([a-z\d-]+)\.pdf$/.exec(href)?.[1];
      const original = href.startsWith("../") && rootBookNames.has(decodeURIComponent(href.slice(3)));
      const external = externalPdf(href);
      return (alias && studyPdfs.has(alias)) || original || external ?
        [{ href: (external ? href : "/" + href.replace(/^\.\.\//, "")) + "#page=" + viewerPage, page: viewerPage,
          title: plain(title).replace(/ · PDF p\. \d+|, PDF p\. \d+/g, "") }] : [];
    });
  }

  for (const [file, fallback] of Object.entries(guides)) {
    for (const [, id, block] of read(file).matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*>([^]*?)<\/section>/g)) {
      const heading = /<h2[^>]*>([^]*?)<\/h2>/.exec(block)?.[1];
      if (!heading || ["practice", "lab"].includes(id)) continue;
      const title = plain(heading);
      const route = "/" + file + "#" + id;
      const pdfs = coursePdfs(block);
      const readings = pdfs.length ? pdfs : fallback.map(ref => ({ ...ref, title: "Background · " + ref.title }));
      const prompt = /<p\b[^>]*\bdata-guide-prompt\b[^>]*>([^]*?)<\/p>/.exec(block)?.[1];
      const rubric = [...block.matchAll(/<li\b[^>]*\bdata-guide-criterion\b[^>]*>([^]*?)<\/li>/g)]
        .map(([, criterion]) => plain(criterion));
      const assessment = prompt && rubric.length ? { prompt: plain(prompt), rubric } : undefined;
      add(file + "#" + id, title, plain(block), [pair(title, route, readings)], [guideRoutes, file], assessment);
    }
  }

  function interviewReference(key, skill) {
    if (skill.lessonHref) {
      const known = contexts.get(skill.lessonHref);
      if (!known || (!studyPdfs.has(skill.pdfFile) && !externalPdf(skill.pdfHref))) return null;
      return pair(skill.lessonTitle, "/" + skill.lessonHref, [{
        title: skill.pdfTitle, page: skill.pdfPage,
        href: skill.pdfHref || "/study-pdf/" + skill.pdfFile + ".pdf#page=" + skill.pdfPage
      }]);
    }
    const root = key + "-" + String(skill.lesson).padStart(2, "0");
    const known = key === "realtime" ? contexts.get("sse-websocket.html#" + skill.section) :
      contexts.get(root + "-section-" + skill.section);
    return known ? pair(known.references[0].lesson.title, known.references[0].lesson.href, [book(data.reading(skill.pdf))]) : null;
  }
  for (const [key, track] of Object.entries(data.interviews)) {
    const route = key + "-interview-design";
    const practice = new Map();
    for (const skill of track.skills) {
      const choices = skill.questions.flatMap(question => {
        const reference = interviewReference(key, { ...skill, ...question.study });
        return reference && question.prompt.endsWith("?") ? [{ question: question.prompt, title: question.title, reference }] : [];
      });
      practice.set(skill.id, choices);
      for (const item of choices) {
        const href = item.reference.lesson.href;
        const id = href.startsWith("/index.html#") ? href.split("#")[1] : href.slice(1);
        const context = contexts.get(id);
        if (context) (context.followups ??= []).push(item);
      }
    }
    for (const design of track.designs) {
      const refs = design.skills.map(id => interviewReference(key, track.skills.find(skill => skill.id === id))).filter(Boolean);
      if (!refs.length) continue;
      const notes = refs.map(ref => {
        const href = ref.lesson.href;
        const id = href.startsWith("/index.html#") ? href.split("#")[1] : href.slice(1);
        return contexts.get(id)?.notes.slice(0, 1400) || ref.lesson.title;
      }).join("\n");
      add("design-" + key + "-" + design.id, design.title, notes, refs, [indexRoutes, route], {
        prompt: design.prompt, rubric: design.rubric, coverage: design.coverage
      });
      const guide = track.back?.split("#")[0];
      if (guideRoutes.has(guide)) collection(guideRoutes, guide, "design-" + key + "-" + design.id);
      contexts.get("design-" + key + "-" + design.id).followups = design.skills.flatMap(id => practice.get(id) || []);
    }
  }

  return {
    contexts,
    list(file, anchor) {
      const hashPart = anchor.replace(/^#/, "");
      if (file !== "index.html") {
        const ids = guideRoutes.get(file) || [];
        const active = file + "#" + hashPart;
        return ids.includes(active) ? [active, ...ids.filter(id => id !== active)] : ids;
      }
      const chapterSection = /^(chapter-\d+)-section-\d+$/.exec(hashPart)?.[1];
      const trackSection = /^([a-z-]+-\d+)(?:-section-\d+|-lab|-flow|-architecture|-offset|-coordinator-failover|-resize|-cutover)$/.exec(hashPart)?.[1];
      const key = chapterSection || trackSection || hashPart;
      const direct = indexRoutes.get(key);
      const inPractice = /^([a-z-]+)-interview$/.exec(key)?.[1];
      const ids = direct || (inPractice ? indexRoutes.get(inPractice + "-interview-design") : null)
        || indexRoutes.get(key + "-00") || indexRoutes.get(key + "-01") || indexRoutes.get("chapter-01");
      return ids.includes(hashPart) ? [hashPart, ...ids.filter(id => id !== hashPart)] : ids;
    }
  };
}
