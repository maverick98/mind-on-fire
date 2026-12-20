"use strict";

const main = document.querySelector("main");
const lessons = modules.flatMap((module) => module.lessons.map((item) => ({ ...item, module: module.title })));
const storageKey = "system-design-lecture-series-v1";
let browserKey = storageKey;
let storageAvailable = true;
let progress = {};

function save() {
  try {
    localStorage.setItem(browserKey, JSON.stringify(progress));
  } catch {
    storageAvailable = false;
    document.querySelector("#storage-status").textContent = "Progress is available for this session. Export it before closing.";
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const e = escapeHtml;
const idOf = (item) => lessons.findIndex((candidate) => candidate.title === item.title) + 1;
const linkOf = (id) => "#lesson-" + String(id).padStart(2, "0");
const chapterLink = (id) => "#chapter-" + String(id).padStart(2, "0");
const traceLink = (id) => linkOf(id) + "-trace";
const chapterVisuals = {
  2: ["engineering-math.html#queue-budget", "Explore queue buildup"],
  3: ["database-engines.html#storage-walkthrough", "Animate SSTable writes and compaction"],
  6: ["#kafka-01-flow", "Animate a record through Kafka"],
  7: ["sse-websocket.html#load-balancer-crash", "Animate an SSE crash and reconnect"]
};
function chapterVisual(id, chapter) {
  const lessonId = chapter.relatedLessons[0];
  return chapterVisuals[id] ?? [traceLink(lessonId), "Animate " + lessons[lessonId - 1].title];
}
const record = (id) => progress[id] ?? {};
const ready = (id) => {
  const item = record(id);
  return Boolean(item.concept && item.numeric && item.transfer && item.reviewed && (item.draft || "").trim());
};

function home() {
  const signedIn = Boolean(window.StudyJournal?.signedIn);
  const completed = textbook.filter((_, i) => progress["chapter-" + (i + 1)]).length;
  main.innerHTML = `<section class="mindfire-hero" aria-labelledby="mindfire-title">
    <div>
      <h1 id="mindfire-title">Mind on <span>Fire</span></h1>
      <div class="mindfire-hero-actions">
        ${signedIn ? '<a class="button mindfire-action" href="#study-next" data-focus-continue>Continue studying</a>' : '<a class="button mindfire-action" href="#learning-paths">Explore learning paths</a>'}
      </div>
    </div>
    </section>
    ${document.getElementById("focus-plan-template").innerHTML}
    ${document.getElementById("learning-paths-template").innerHTML}
    ${signedIn ? `<details class="home-drawer" id="study-tools">
      <summary>Study tools and progress</summary>
      ${document.getElementById("study-workspace-template").innerHTML}
      ${document.getElementById("study-next-template").innerHTML}
      ${document.getElementById("study-teacher-template").innerHTML}
    </details>` : ""}
    <details class="home-drawer" id="course-details">
      <summary>Software curriculum and textbook</summary>
      ${document.getElementById("master-curriculum").innerHTML}
      <section class="panel"><h2>All textbook chapters</h2>
      ${signedIn ? `<p>Chapters read · ${completed} / ${textbook.length}</p>` : ""}
      <ol class="lesson-list textbook-list">${textbook.map((chapter, i) => {
      const [visualHref, visualLabel] = chapterVisual(i + 1, chapter);
      return `<li><a href="${chapterLink(i + 1)}">${e(chapter.title)}</a><p>${e(chapter.summary)}</p>
        <p><a href="${e(visualHref)}">${e(visualLabel)}</a></p></li>`;
    }).join("")}</ol></section>
    </details>`;
  if (signedIn) document.getElementById("focus-plan").hidden = false;
}

function caseStudies() {
  const finished = lessons.filter((_, i) => ready(i + 1)).length;
  const next = lessons.findIndex((_, i) => !ready(i + 1)) + 1;
  main.innerHTML = `
    <section class="hero">
      <div>
        <h1>System Design Case Studies</h1>
        <p>Trace a real request, build a capacity model, then test the design against failure. The course moves from everyday web systems to distributed data, live delivery, and money movement.</p>
        <a class="button" href="${linkOf(next || 1)}">${next > 1 ? "Continue with lecture " + next : "Start with lecture 1"}</a>
      </div>
      <aside class="progress-card">
        <strong>${finished} / ${lessons.length}</strong>
        <span>Lectures complete</span>
        <progress aria-label="Lectures complete" value="${finished}" max="${lessons.length}"></progress>
      </aside>
    </section>
    ${modules.map((module, i) => `
      <section class="module">
        <h2>${i + 1}. ${e(module.title)}</h2>
        <ol class="lesson-list" start="${idOf(module.lessons[0])}">
          ${module.lessons.map((item) => {
            const id = idOf(item);
            return `<li><a href="${linkOf(id)}">${e(item.title)}</a>${ready(id) ? "<small>Complete</small>" : ""}
              · <a href="${traceLink(id)}" aria-label="Animation: ${e(item.title)}">Animation</a></li>`;
          }).join("")}
        </ol>
      </section>`).join("")}`;
}

function renderReadings(refs) {
  return refs.map((ref) => readingItem(reading(ref))).join("");
}

function readingItem({ source, page, topic, url }) {
  return `<li><a href="${e(url)}" target="_blank" rel="noopener">${e(topic)} · PDF page ${page}</a>
    <span>${e(source.title)}</span></li>`;
}

function showChapter(id) {
  const chapter = textbook[id - 1];
  const key = "chapter-" + id;
  const sectionLink = (index) => chapterLink(id) + "-section-" + (index + 1);
  const [visualHref, visualLabel] = chapterVisual(id, chapter);
  const references = textbookReferences[id - 1];
  const notebook = textbookNotebooks[id - 1];
  const codexCases = {
    1: [[11, "Trace one Codex request"]],
    2: [[33, "Calculate a GPU serving bottleneck"]],
    3: [[37, "Use an index in a retrieval pipeline"]],
    5: [[43, "Trace flush, replay, and resume"]],
    7: [[41, "Follow streaming and backpressure through a client and server"]],
    10: [[44, "Trace latency and critical paths"], [49, "Deploy and measure an agent system"]],
    11: [[32, "Prefill, decoding, and KV cache"], [37, "RAG end to end"], [45, "Evaluation statistics"]],
    12: [[50, "Defend the full Codex system"]]
  }[id];
  main.innerHTML = `<div class="breadcrumbs"><a href="#home">All textbook chapters</a><a href="#cases">Case studies</a></div>
    <article class="textbook-chapter"><header class="lesson-heading"><p class="lesson-number">Chapter ${id} of ${textbook.length}</p>
    <h1>${e(chapter.title)}</h1><p>${e(chapter.summary)}</p>
    <p><a href="${e(visualHref)}">${e(visualLabel)}</a></p></header>
    ${id === 3 ? '<p><a href="database-engines.html#segments">Follow match 80 through segment files, Linux I/O, and SSTables</a></p>' : ""}
    <nav class="panel" aria-label="In this chapter"><h2>In this chapter</h2><ol>${chapter.sections.map((entry, index) =>
      `<li><a href="${sectionLink(index)}">${e(entry.title)}</a></li>`).join("")}</ol></nav>
    ${chapter.sections.map((entry, index) => {
      const refs = references.filter(([sectionNumber]) => sectionNumber === index + 1);
      return `<section class="panel chapter-section" id="${sectionLink(index).slice(1)}"><h2>${e(entry.title)}</h2>
        ${entry.paragraphs.map((paragraph) => "<p>" + e(paragraph) + "</p>").join("")}
        ${refs.length ? `<details class="chapter-references"><summary>Deep dive in the books</summary><ul class="readings">
        ${refs.map(([, source, page, topic]) => readingItem(pdfReading(source, page, topic))).join("")}</ul></details>` : ""}</section>`;
    }).join("")}
    <section class="panel chapter-notebook"><h2>${e(notebook.title)}</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="${e(notebook.title)}">
      <table><thead><tr>${notebook.columns.map((column) => `<th scope="col">${e(column)}</th>`).join("")}</tr></thead>
        <tbody>${notebook.rows.map((row) => `<tr>${row.map((cell) => `<td>${e(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      </div><p>${e(notebook.analysis)}</p></section>
    <section class="panel"><h2>Work it out</h2><p>${e(chapter.exercise)}</p>
      <details><summary>Check the answer</summary><p>${e(chapter.solution)}</p></details>
      <label class="choice"><input id="chapter-read" type="checkbox" ${progress[key] ? "checked" : ""}> Mark this chapter as read</label>
      <p id="storage-status" role="status"></p></section>
    ${[6, 7].includes(id) ? '<section class="panel"><h2>Kafka and Redis</h2><p>Continue with <a href="#kafka">Kafka</a> and <a href="#redis">Redis</a> to put these delivery and recovery guarantees into practice.</p></section>' : ""}
    ${codexCases ? `<section class="panel"><h2>Codex Internals case study</h2><ul>${codexCases.map(([day, title]) =>
      `<li><a href="codex-internals/learn/day-${String(day).padStart(2, "0")}/lesson.html">Lesson ${day} · ${e(title)}</a></li>`).join("")}</ul></section>` : ""}
    <section class="panel"><h2>Practice with a case study</h2><ul>${chapter.relatedLessons.map((lessonId) =>
      `<li><a href="${linkOf(lessonId)}">${e(lessons[lessonId - 1].title)}</a></li>`).join("")}</ul></section>
    <section class="panel"><h2>More references by book chapter</h2><ul class="readings">${renderReadings(chapter.references)}</ul></section>
    <nav class="lesson-nav" aria-label="Textbook order">
      <a href="${id > 1 ? chapterLink(id - 1) : "#home"}">${id > 1 ? "← Previous chapter" : "All chapters"}</a>
      <a href="${id < textbook.length ? chapterLink(id + 1) : "#assessment"}">${id < textbook.length ? "Next chapter →" : "Assessment →"}</a>
    </nav></article>`;
  document.querySelector("#chapter-read").addEventListener("change", (event) => {
    progress[key] = event.target.checked;
    save();
  });
}

function topicGuide() {
  main.innerHTML = `<section class="intro"><h1>System design topic guide</h1>
    <p>Use these explanations to review foundations that recur across several case studies. The linked lectures work through them in a specific system.</p></section>
    <nav class="panel" aria-label="Topics"><ol>${topics.map((topic, i) =>
      `<li><a href="#topic-${i + 1}">${e(topic.title)}</a></li>`).join("")}</ol></nav>
    ${topics.map((topic, i) => `<section class="panel" id="topic-${i + 1}"><h2>${e(topic.title)}</h2>
      ${topic.paragraphs.map((paragraph) => `<p>${e(paragraph)}</p>`).join("")}
      <p>Related lectures</p><ul>${topic.lessons.map((id) =>
        `<li><a href="${linkOf(id)}">${e(lessons[id - 1].title)}</a></li>`).join("")}</ul></section>`).join("")}`;
}

function readingLibrary() {
  const entries = Object.entries(sources);
  const sectionReadings = [...new Map(textbookReferences.flat().map(([, key, page, title]) => {
    return [key + ":" + page + ":" + title, { key, page, title }];
  })).values()];
  main.innerHTML = `<section class="intro"><h1>Reading library</h1>
    <p>Open the original PDFs at the cited page. Page numbers are PDF viewer positions, which can differ from printed page numbers.</p>
    <p><a href="codex-internals/materials.html">Codex Internals reading library</a></p>
    <p><a href="material-library.html">Browse the full local Study Materials collection by subject</a></p>
    <p><a href="study-deep-dives.html">Study Materials deep dives by topic and PDF page</a></p>
    <label for="filter">Filter by book, topic, or PDF page</label><input id="filter" type="search" autocomplete="off"></section>
    <div id="readings"></div>`;
  const update = () => {
    const term = document.querySelector("#filter").value.trim().toLowerCase();
    document.querySelector("#readings").innerHTML = entries.map(([key, source]) => {
      const matches = (title, page) => (source.title + " " + title + " " + page).toLowerCase().includes(term);
      const refs = source.chapters.flatMap(([page, topic], i) =>
        matches(topic, page) ? [key + ":" + (i + (firstChapter[key] ?? 1))] : []);
      const selected = sectionReadings.filter((ref) => ref.key === key && matches(ref.title, ref.page));
      if (!refs.length && !selected.length) return "";
      return `<section class="panel"><h2>${e(source.title)}</h2>
        ${refs.length ? `<h3>Book chapters</h3><ul class="readings">${renderReadings(refs)}</ul>` : ""}
        ${selected.length ? `<h3>Textbook deep dives</h3><ul class="readings">
          ${selected.map(({ page, title }) => readingItem(pdfReading(key, page, title))).join("")}</ul>` : ""}</section>`;
    }).join("") || "<p>No matching readings.</p>";
  };
  document.querySelector("#filter").addEventListener("input", update);
  update();
}

const rubric = courseRubric;

function assessments() {
  main.innerHTML = `<section class="intro"><h1>Assessment</h1>
    <p>Write your answers before opening the rubric. The course saves drafts in this browser and leaves written evaluation to you.</p>
    <p><a href="codex-internals/learn/assessments.html">Codex Internals quizzes and final exam</a></p></section>
    <div class="assessments">${modules.map((module, i) => {
      const key = "module-" + (i + 1);
      const crossover = [module.lessons[0], module.lessons.at(-1)];
      return `<section class="panel"><h2>${i + 1}. ${e(module.title)}</h2>
        <p>Trace both scenarios, then explain how a failure in the first design would affect the second if they shared infrastructure.</p>
        <ol>${crossover.map((item) => `<li><a href="${linkOf(idOf(item))}">${e(item.title)}</a><p>${e(item.written)}</p></li>`).join("")}</ol>
        <label for="${key}">Your response</label>
        <textarea id="${key}" rows="4">${e(progress[key] || "")}</textarea>
        <button class="tutor-review-button" type="button" data-tutor-context="assessment-${i + 1}" data-tutor-answer="${key}">Review with tutor</button>
        <details><summary>Review criteria</summary><ul>${rubric.map((criterion) => "<li>" + e(criterion) + "</li>").join("")}</ul></details>
      </section>`;
    }).join("")}</div>
    <section class="panel"><h2>Final design defense</h2>
    <p>Use the <a href="${linkOf(lessons.length)}">live dispatch capstone</a>. Take five minutes for requirements, five for the capacity estimate, fifteen for the architecture and failure timeline, and ten to defend tradeoffs. Score each criterion from 0 (missing) to 2 (specific and justified).</p>
    <ol>${rubric.map((criterion) => "<li>" + e(criterion) + "</li>").join("")}</ol>
    <button id="export" type="button">Export study record</button>
    <p id="storage-status" role="status">${storageAvailable ? "This browser stores your lesson progress and drafts." : "Progress is available for this session. Export it before closing."}</p></section>`;
  document.querySelectorAll(".assessments textarea").forEach((box) => {
    box.addEventListener("input", () => {
      progress[box.id] = box.value;
      save();
    });
  });
  document.querySelector("#export").addEventListener("click", () => {
    const exportData = { course: storageKey, progress };
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "system-design-study-record.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function showLesson(id) {
  const item = lessons[id - 1];
  const { model, quiz } = item;
  const worked = workedDesigns.get(id);
  const state = progress[id] ??= {};
  const sameTopic = modules.find((module) => module.title === item.module).lessons[0];
  const options = id % 2 ? [[quiz.wrong, "wrong"], [quiz.correct, "correct"]] :
    [[quiz.correct, "correct"], [quiz.wrong, "wrong"]];
  const transfer = model.start + model.step <= model.max ? model.start + model.step : model.start - model.step;

  main.innerHTML = `
    <div class="breadcrumbs"><a href="#cases">All case studies</a><span>${e(item.module)}</span></div>
    <article>
      <header class="lesson-heading">
        <p class="lesson-number">Lecture ${id} of ${lessons.length}</p>
        <h1>${e(item.title)}</h1><p>${e(item.observation)}</p>
      </header>
      <section class="panel"><h2>From the request to the mechanism</h2>
        <p>${e(item.mechanism)}</p><p>${e(item.failure)}</p><p>${e(item.design)}</p>
      </section>
      <section class="panel model-panel" id="lesson-trace"><h2>Trace the design</h2>
        <ol class="stages">
          ${item.stages.map((stage, i) => `<li><span>${i + 1}</span>${e(stage)}</li>`).join("")}
        </ol>
        <div class="stage-controls">
          <button id="stage-back" type="button">Previous step</button>
          <button id="stage-next" type="button">Next step</button>
          <label><input id="flat-view" type="checkbox"> Flat view</label>
        </div>
        <p id="stage-status" role="status"></p>
      </section>
      <section class="panel worked-design"><h2>${e(worked.title)}</h2>
        ${worked.sections.map(([heading, body]) => `<h3>${e(heading)}</h3><p>${e(body)}</p>`).join("")}
        <aside class="design-conclusion"><strong>What to remember</strong><p>${e(worked.conclusion)}</p></aside>
      </section>
      <section class="panel model-panel"><h2>Change the inputs</h2>
        <p>${e(model.derivation)}</p>
        <div class="model-grid">
          <div><label for="model-range">${e(model.variable)}</label>
          <input id="model-range" type="range" min="${model.min}" max="${model.max}" step="${model.step}" value="${model.start}">
          <p>${e(model.factorLabel)} = ${e(formatValue(model.factor))}</p>
          <output for="model-range" id="model-result"></output></div>
          <svg id="chart" viewBox="0 0 340 116" role="img" aria-label="Model output across the input range"></svg>
        </div>
      </section>
      <section class="panel"><h2>Lab</h2><p>${e(item.lab)}</p>
        <p>Record your prediction, the result, and the first assumption you would test in a production system.</p>
        ${id === 3 ? '<p>Continue with the <a href="#load-balancing">Load Balancing course</a> and its proxy lab.</p>' : ""}
        ${id === 15 ? '<p><a href="sse-websocket.html">Open the full SSE and WebSocket lecture with wire examples and the Java lab</a>.</p><p><a href="#realtime-interview">Adaptive SSE and WebSocket interview practice</a> · <a href="#realtime-interview-design">Design interviews</a></p><p>Compare <a href="#load-balancing-05">load balancer handling</a>, the <a href="#kafka-10">Kafka-backed SSE capstone</a> and <a href="#redis-09">Redis Pub/Sub and Streams</a>.</p>' : ""}
        <details class="lab-answer"><summary>Check a worked solution</summary><p>${e(labAnswers[id - 1])}</p></details>
      </section>
      <section class="panel"><h2>Check understanding</h2>
        <form id="daily"><fieldset><legend>${e(quiz.question)}</legend>
          ${options.map(([label, value]) => `<label class="choice"><input required type="radio" name="concept" value="${value}"> ${e(label)}</label>`).join("")}
        </fieldset>
        <label for="numeric">Calculate ${e(model.result)} at ${e(model.variable)} = ${e(formatValue(model.start))}</label>
        <input id="numeric" type="number" step="any" required>
        <button type="submit">Check answers</button></form>
        <p id="daily-feedback" class="feedback" role="status"></p>
        <div id="transfer" hidden>
          <form id="fresh"><label for="transfer-number">Now change only ${e(model.variable)} to ${e(formatValue(transfer))}. What is the new result?</label>
          <input type="number" step="any" id="transfer-number" required>
          <button type="submit">Check transfer</button></form>
          <p class="feedback" role="status" id="fresh-feedback"></p>
        </div>
        <label for="draft">Explain your design. ${e(item.written)}</label>
        <textarea id="draft" rows="5">${e(state.draft || "")}</textarea>
        <button class="tutor-review-button" type="button" data-tutor-context="${linkOf(id).slice(1)}" data-tutor-answer="draft">Review with tutor</button>
        <details><summary>Self-review criteria</summary><p>Name the assumption you changed, explain the outcome, and identify one case where your rule would fail.</p></details>
        <label class="choice"><input id="reviewed" type="checkbox" ${state.reviewed ? "checked" : ""}> I reviewed my written answer against the criteria.</label>
        <p id="completion" role="status"></p>
        <p id="storage-status" role="status"></p>
      </section>
      <section class="panel"><h2>Further reading</h2><p>Use these sources when you want more examples or a different treatment of the design.</p><ul class="readings">${renderReadings(item.refs)}</ul></section>
      <section class="panel"><h2>Textbook chapters</h2><ul>${textbook.flatMap((chapter, i) => chapter.relatedLessons.includes(id) ?
        [`<li><a href="${chapterLink(i + 1)}">${e(chapter.title)}</a></li>`] : []).join("")}</ul></section>
      <nav class="lesson-nav" aria-label="Lesson order">
        ${id > 1 ? `<a href="${linkOf(id - 1)}">← Previous lecture</a>` : '<a href="#cases">All case studies</a>'}
        ${id < lessons.length ? `<a href="${linkOf(id + 1)}">Next lecture →</a>` : '<a href="#assessment">Final assessment →</a>'}
      </nav>
    </article>`;

  const get = (selector) => document.querySelector(selector);
  let active = 0;
  function stage() {
    const nodes = document.querySelectorAll(".stages li");
    nodes.forEach((node, i) => {
      if (active === i) node.setAttribute("aria-current", "step");
      else node.removeAttribute("aria-current");
    });
    get("#stage-back").disabled = active === 0;
    get("#stage-next").disabled = active === item.stages.length - 1;
    get("#stage-status").textContent = "Step " + (active + 1) + " of " + item.stages.length + " · " + item.stages[active];
  }
  get("#stage-back").onclick = () => { active--; stage(); };
  get("#stage-next").onclick = () => { active++; stage(); };
  get("#flat-view").onchange = (event) => get(".stages").classList.toggle("flat", event.target.checked);
  stage();

  function plot() {
    const slider = get("#model-range");
    const x = Number(slider.value);
    const y = modelValue(model, x);
    get("#model-result").textContent = modelFormula(model, x) + " = " + formatValue(y) + " " + model.result;
    slider.setAttribute("aria-valuetext", formatValue(x) + " " + model.variable);

    const values = Array.from({ length: Math.round((model.max - model.min) / model.step) + 1 },
      (_, i) => modelValue(model, model.min + i * model.step));
    const low = Math.min(0, ...values);
    const span = Math.max(...values) - low || 1;
    const chartY = (value) => 93 - (value - low) * 72 / span;
    const points = values.map((value, i) => (16 + i * 308 / (values.length - 1)) + "," + chartY(value)).join(" ");
    const chartX = 16 + (x - model.min) * 308 / (model.max - model.min);
    get("#chart").innerHTML = `<path d="M16 12 V93 H324" fill="none" stroke="#a9b5c0"/>
      <polyline points="${points}" fill="none" stroke="#2058a7" stroke-width="3"/>
      <circle cx="${chartX}" cy="${chartY(y)}" r="5" fill="#bc4c2c"/>
      <text x="16" y="109">${e(formatValue(model.min))}</text>
      <text x="324" y="109" text-anchor="end">${e(formatValue(model.max))}</text>`;
  }
  get("#model-range").addEventListener("input", plot);
  plot();

  const equal = (a, b) => Math.abs(a - b) <= Math.max(0.00005, Math.abs(b) * 0.00000001);
  function status() {
    get("#transfer").hidden = !(state.concept && state.numeric);
    get("#completion").textContent = ready(id) ? "Lecture complete." :
      "Complete the concept, calculation, transfer, and written self-review to record completion.";
    if (!storageAvailable) get("#storage-status").textContent =
      "Progress is available for this session. Export it from Assessment before closing.";
  }

  const recordPractice = (part, correct, question, detail) => {
    const references = [...main.querySelectorAll(".readings a")].map(link => ({ href: link.href, title: link.textContent }));
    window.StudyJournal?.recordAttempt({ id: "lesson:" + id + ":" + part, label: item.title + " · " + part,
      lesson: "index.html" + linkOf(id), references, outcome: correct ? "correct" : "miss", question, detail });
  };

  if (state.concept && state.numeric) get("#daily-feedback").textContent = "Concept and calculation previously passed.";
  if (state.transfer) get("#fresh-feedback").textContent = "Transfer previously passed.";

  get("#daily").addEventListener("submit", (event) => {
    event.preventDefault();
    const choice = new FormData(event.currentTarget).get("concept");
    const concept = choice === "correct";
    const numeric = equal(get("#numeric").valueAsNumber, modelValue(model, model.start));
    state.concept ||= concept;
    state.numeric ||= numeric;
    recordPractice("Concept", concept, quiz.question, concept ? "" : quiz.repair);
    recordPractice("Calculation", numeric, model.variable, numeric ? "" : model.derivation);
    get("#daily-feedback").innerHTML = `<strong>${concept ? "Concept correct." : e(quiz.repair)}</strong> ` +
      (numeric ? "Calculation correct." : e("Revisit " + modelFormula(model, model.start) + ". " + model.derivation)) +
      (!concept && idOf(sameTopic) !== id ? ` <a href="${linkOf(idOf(sameTopic))}">Review the module’s opening lesson</a>.` : "");
    save();
    status();
  });
  get("#fresh").addEventListener("submit", (event) => {
    event.preventDefault();
    const correct = equal(get("#transfer-number").valueAsNumber, modelValue(model, transfer));
    state.transfer ||= correct;
    recordPractice("Transfer", correct, model.variable, correct ? "" : model.derivation);
    get("#fresh-feedback").textContent = correct ? "Transfer correct." :
      "Use the same rule with the new input. Set the slider to " + transfer + " to study the substitution.";
    save();
    status();
  });
  get("#draft").addEventListener("input", (event) => {
    state.draft = event.target.value;
    state.reviewed = false;
    get("#reviewed").checked = false;
    save();
    status();
  });
  get("#reviewed").addEventListener("change", (event) => {
    state.reviewed = event.target.checked;
    save();
    status();
  });
  status();
}

function route() {
  const hash = location.hash.slice(1);
  if (hash === "main") return;
  const topic = /^topic-\d+$/.test(hash);
  const match = /^lesson-(\d+)(-trace)?$/.exec(hash);
  const id = match ? Number(match[1]) : 0;
  const chapterMatch = /^(chapter-(\d+))(?:-section-(\d+))?$/.exec(hash);
  const chapterId = chapterMatch ? Number(chapterMatch[2]) : 0;
  const directSection = Boolean(chapterMatch?.[3]) || ["focus-plan", "study-next", "study-tools", "study-workspace", "learning-paths", "course-details", "curriculum", "teacher-quiz", "teacher-materials", "learning-report"].includes(hash);
  const trackMatch = /^(kafka|redis|load-balancing|rabbitmq|jms|mdb|memcached)(?:-(\d+)(?:-(section-\d+|lab|flow|architecture|offset|coordinator-failover|resize|cutover))?)?$/.exec(hash);
  const interviewRoute = /^([a-z-]+)-interview(-design)?$/.exec(hash);
  const interview = interviewRoute && Object.hasOwn(interviews, interviewRoute[1]) ? interviewRoute : null;
  const guideInterview = interview && interviews[interview[1]].skills[0]?.lessonHref;

  if (id > 0 && id <= lessons.length) showLesson(id);
  else if (trackMatch) showTrack(trackMatch[1], Number(trackMatch[2]));
  else if (interview) {
    if (interview[2]) showDesignInterviews(interview[1]);
    else showInterview(interview[1]);
  }
  else if (hash === "data-tracks") showTrackIndex();
  else if (hash === "systems-tracks") showSystemsTrackIndex();
  else if (chapterId > 0 && chapterId <= textbook.length) {
    if (!main.querySelector("#" + chapterMatch[1] + "-section-1")) showChapter(chapterId);
  }
  else if (hash === "topics" || topic) {
    if (!main.querySelector("#topic-1")) topicGuide();
  }
  else if (hash === "materials") readingLibrary();
  else if (hash === "assessment") assessments();
  else if (hash === "cases") caseStudies();
  else home();

  document.body.classList.toggle("mindfire-home", Boolean(main.querySelector(".mindfire-hero")));
  const heading = main.querySelector("h1").textContent;
  document.title = heading === "Mind on Fire" ? heading : heading + " · Mind on Fire";
  const current = (trackMatch ?? interview)?.[1] === "load-balancing" ? "load-balancing" :
    systemsTrackKeys.includes((trackMatch ?? interview)?.[1]) ? "systems-tracks" :
    /^lesson-/.test(hash) || interview?.[1] === "realtime" ? "cases" :
    guideInterview ? "home" :
    trackMatch || interview ? "data-tracks" : chapterMatch || !hash ? "home" : topic ? "topics" : hash;
  document.querySelectorAll(".masthead nav a").forEach((link) => {
    if (link.getAttribute("href") === "#" + current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (match?.[2]) {
    document.getElementById("lesson-trace")?.scrollIntoView();
  } else if (trackMatch?.[3]) {
    document.getElementById("track-" + trackMatch[3])?.scrollIntoView();
  } else if (topic || directSection) {
    const target = document.getElementById(hash);
    const drawer = target?.closest(".home-drawer");
    if (drawer) drawer.open = true;
    target?.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
  main.focus({ preventScroll: true });
  window.dispatchEvent(new Event("study-page-ready"));
}

void (window.StudyJournal?.ready || Promise.resolve()).then(() => {
  browserKey = window.StudyJournal?.storageKey(storageKey) || storageKey;
  try {
    progress = JSON.parse(localStorage.getItem(browserKey) || "{}") || {};
  } catch {
    storageAvailable = false;
  }
  window.addEventListener("hashchange", route);
  if (location.hash === "#main") history.replaceState(null, "", "#home");
  route();
});
