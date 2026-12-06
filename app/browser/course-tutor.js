"use strict";

(() => {
  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "tutor-launch";
  launch.textContent = "Tutor";
  launch.setAttribute("aria-expanded", "false");
  launch.setAttribute("aria-controls", "course-tutor");

  const panel = document.createElement("aside");
  panel.id = "course-tutor";
  panel.className = "tutor-panel";
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", "course-tutor-title");
  panel.innerHTML = `
    <div class="tutor-heading"><h2 id="course-tutor-title">Course tutor</h2><button type="button" id="tutor-close" aria-label="Close tutor">Close</button></div>
    <p id="tutor-status" role="status"></p>
    <form id="tutor-form">
      <label for="tutor-context">Lesson or exercise</label>
      <select id="tutor-context" required></select>
      <label for="tutor-action">Action</label>
      <select id="tutor-action">
        <option value="ask">Ask a doubt</option>
        <option value="review">Review my written answer</option>
        <option value="recap">Recap this topic</option>
        <option value="followup">Test me with a new question</option>
        <option value="practice" hidden>Check my practice answer</option>
      </select>
      <details id="tutor-rubric" hidden><summary>Exercise and rubric</summary><p></p><ol></ol></details>
      <label for="tutor-input" id="tutor-input-label">Your question</label>
      <textarea id="tutor-input" rows="4" maxlength="5000"></textarea>
      <p id="tutor-practice-question" hidden></p>
      <p id="tutor-reasoning-option" hidden><label><input id="tutor-deep-reasoning" type="checkbox"> Deeper reasoning (slower)</label></p>
      <p id="tutor-memory" class="tutor-helper"></p>
      <p class="tutor-helper"><a href="/study-journal.html">Study journal and reviews</a> · <a href="/study-account.html">Study account</a></p>
      <button type="submit" id="tutor-submit" disabled>Send to tutor</button>
    </form>
    <div id="tutor-output" hidden tabindex="-1" aria-label="Tutor response"></div>`;
  document.body.append(launch, panel);

  const get = id => document.getElementById(id);
  const context = get("tutor-context"), action = get("tutor-action"), input = get("tutor-input");
  const output = get("tutor-output"), send = get("tutor-submit"), status = get("tutor-status");
  const rubric = get("tutor-rubric");
  const form = get("tutor-form");
  let controller;
  let revision = 0;
  let selected = [];
  let learner = "";
  let available = false;
  let busy = false;
  let returnFocus;
  let last = { id: "", input: "" };
  let practice = { context: "", question: "" };
  const queryParameters = new URLSearchParams(location.search);
  let requestedTopic = queryParameters.get("revise") || "";
  let requestedLabel = "";
  let openingTopic;

  function update() {
    const choice = selected.find(entry => entry.id === context.value);
    const review = action.value === "review";
    rubric.hidden = !review || !choice?.rubric;
    if (!rubric.hidden) {
      rubric.querySelector("p").textContent = choice.prompt;
      rubric.querySelector("ol").replaceChildren(...choice.rubric.map(criterion => element("li", criterion)));
    }
    const practicing = action.value === "practice";
    const canPractice = practice.context === context.value && Boolean(practice.question);
    action.querySelector('option[value="practice"]').hidden = !canPractice;
    if (practicing && !canPractice) action.value = "followup";
    const practiceQuestion = get("tutor-practice-question");
    practiceQuestion.hidden = !practicing || !canPractice;
    practiceQuestion.textContent = canPractice ? practice.question : "";
    get("tutor-input-label").textContent = review || practicing ? "Your written answer" :
      action.value === "followup" || action.value === "recap" ? "Topic or concept to focus on (optional)" : "Your question";
    send.disabled = busy || !available || !choice || (review && !choice.rubric);
    if (available && !busy && review && !choice?.rubric) {
      status.textContent = "Choose a written exercise to use its rubric.";
    }
  }

  function element(tag, value) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    return node;
  }

  function link(label, href, newTab = false) {
    const url = new URL(href, location.origin);
    const externalReading = newTab && url.protocol === "https:" && url.pathname.endsWith(".pdf");
    if (!externalReading && (url.origin !== location.origin || !["http:", "https:"].includes(url.protocol))) return element("span", label);
    const node = element("a", label);
    node.href = url.href;
    if (newTab) {
      node.target = "_blank";
      node.rel = "noopener";
    }
    return node;
  }

  function readingEntries(references) {
    return references.flatMap(ref => [ref.lesson,
      ...ref.pdfs.map(pdf => ({ href: pdf.href, title: pdf.title + " · PDF p. " + pdf.page }))]);
  }

  async function open(writtenId, draft, trigger, resume = false, career) {
    if (panel.hidden) returnFocus = trigger || launch;
    panel.hidden = false;
    launch.hidden = true;
    launch.setAttribute("aria-expanded", "true");
    controller?.abort();
    const current = ++revision;
    controller = new AbortController();
    busy = false;
    context.disabled = action.disabled = false;
    available = false;
    output.hidden = true;
    status.textContent = "Loading lesson context…";
    if (writtenId) {
      action.value = "review";
      input.value = draft;
    }
    update();
    const file = location.pathname.split("/").at(-1) || "index.html";
    const query = new URLSearchParams({ file, anchor: location.hash });
    const explicit = writtenId || career?.context || (resume ? openingTopic.context : "");
    if (explicit) query.set("context", explicit);
    try {
      const response = await fetch("/api/tutor/context?" + query, { signal: controller.signal });
      if (!response.ok) throw new Error("The course tutor could not load this lesson.");
      const data = await response.json();
      if (current !== revision) return;
      selected = data.contexts;
      context.replaceChildren(...selected.map(entry => new Option(entry.title, entry.id)));
      const restored = explicit;
      if (restored && selected.some(entry => entry.id === restored)) context.value = restored;
      else if (action.value === "review") selectExercise();
      if (resume) {
        const codexQuiz = openingTopic.source === "codex" && queryParameters.get("quiz") === "1";
        action.value = codexQuiz ? "followup" : "recap";
        input.value = codexQuiz ? openingTopic.discussions?.[0]?.question || "" : "";
      }
      if (career && context.value === career.context) {
        requestedTopic = "career:" + career.id;
        requestedLabel = career.title;
        practice = { context: career.context, question: career.diagnostic };
        action.value = "practice";
        input.value = "";
      }
      get("tutor-memory").textContent = data.codex?.connected ?
        "Chat context connected · " + data.codex.questions + " questions. The local model can use relevant chat and journal entries." :
        "The local model can use relevant study-journal entries.";
      get("tutor-reasoning-option").hidden = !data.deepReasoning;
      if (!data.deepReasoning) get("tutor-deep-reasoning").checked = false;
      available = data.available;
      learner = data.learner || "";
      status.textContent = !learner ? "Sign in or register to use the tutor." : available
        ? "Local model · " + data.model
        : "The local tutor model is unavailable on this computer.";
      update();
      input.focus();
    } catch (error) {
      if (current !== revision || error.name === "AbortError") return;
      status.textContent = location.protocol === "file:"
        ? "Open the course through Start-Course.ps1 to use the tutor."
        : error.message;
    }
  }

  function close() {
    revision++;
    controller?.abort();
    panel.hidden = true;
    launch.hidden = false;
    launch.setAttribute("aria-expanded", "false");
    (returnFocus?.isConnected ? returnFocus : launch).focus();
  }

  function selectExercise() {
    if (selected.find(entry => entry.id === context.value)?.rubric) return;
    const exercise = selected.find(entry => entry.rubric);
    if (exercise) context.value = exercise.id;
  }

  function renderResponse(result, mode) {
    const label = mode === "review" ? "Provisional rubric review" : mode === "followup" ?
      result.authored ? "Course practice question" : "Follow-up question" : mode === "recap" ?
      "Topic recap" : mode === "practice" ? "Provisional practice review" : "Tutor explanation";
    const answer = element("p", result.answer);
    answer.className = "tutor-answer";
    output.replaceChildren(element("h3", label), answer);
    if (result.criteria.length) {
      const list = element("ol");
      const labels = { met: "Met", partial: "Partly met", missing: "Missing", uncertain: "Uncertain" };
      for (const criterion of result.criteria) {
        const item = element("li");
        item.append(element("strong", labels[criterion.status] + " · " + criterion.criterion));
        if (criterion.evidence) item.append(element("blockquote", criterion.evidence));
        item.append(element("p", criterion.feedback));
        list.append(item);
      }
      output.append(list);
    }
    const readings = element("ul");
    for (const reference of result.references) {
      const item = element("li");
      item.append(link(reference.lesson.title, reference.lesson.href));
      const pdfs = element("ul");
      for (const pdf of reference.pdfs) {
        const entry = element("li");
        entry.append(link(pdf.title + " · PDF p. " + pdf.page, pdf.href, true));
        pdfs.append(entry);
      }
      item.append(pdfs);
      readings.append(item);
    }
    output.append(element("h3", "Study links"), readings);
    if (result.libraryReadings?.length) {
      const library = element("ul");
      for (const pdf of result.libraryReadings) {
        const item = element("li");
        item.append(link(pdf.title + " · PDF p. " + pdf.page, pdf.href, true));
        if (pdf.cited) item.append(document.createTextNode(" · Cited by tutor"));
        library.append(item);
      }
      output.append(element("h3", "Library PDF pages"), library);
    }
    output.hidden = false;
    output.focus();
  }

  launch.addEventListener("click", () => open());
  get("tutor-close").addEventListener("click", close);
  panel.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  window.addEventListener("hashchange", () => { if (!panel.hidden) void open(); });
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-tutor-context][data-tutor-answer]");
    if (!trigger) return;
    void open(trigger.dataset.tutorContext, get(trigger.dataset.tutorAnswer)?.value || "", trigger);
  });
  context.addEventListener("change", () => {
    requestedTopic = "";
    requestedLabel = "";
    update();
  });
  action.addEventListener("change", () => {
    if (action.value === "review") selectExercise();
    if (action.value === "followup" && last.id === context.value && input.value.trim() === last.input) input.value = "";
    if (available) status.textContent = "Ready to respond.";
    update();
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (send.disabled) return;
    const mode = action.value, submission = input.value.trim(), currentContext = context.value;
    if (!submission && !["followup", "recap"].includes(mode)) {
      status.textContent = "Enter a question or written answer.";
      input.focus();
      return;
    }
    const current = ++revision;
    controller?.abort();
    controller = new AbortController();
    busy = true;
    output.hidden = true;
    context.disabled = action.disabled = true;
    status.textContent = "The local model is working. The first request may take longer.";
    update();
    try {
      await window.StudyJournal?.ready;
      if (current !== revision) return;
      const lesson = selected.find(entry => entry.id === currentContext);
      const profile = window.StudyJournal?.profileFor(currentContext, lesson?.references, requestedTopic, learner);
      const discussionId = mode === "ask" ? crypto.randomUUID() : undefined;
      const topic = {
        id: requestedTopic || "tutor:" + currentContext, context: currentContext, learner,
        label: requestedLabel || window.StudyJournal?.topic(requestedTopic)?.label || lesson.title
      };
      if (discussionId) window.StudyJournal?.recordAttempt({
        ...topic, discussionId, outcome: "discussed", question: submission,
        lesson: lesson.references[0]?.lesson.href, references: readingEntries(lesson.references)
      });
      const response = await fetch("/api/tutor/respond", {
        method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learner, action: mode, context: currentContext, input: submission,
          deepReasoning: get("tutor-deep-reasoning").checked,
          previous: mode === "practice" || mode === "followup" && practice.context === currentContext ? practice.question :
            mode === "followup" && last.id === currentContext ? last.input.slice(0, 1200) : "",
          profile
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Tutor request failed.");
      if (current !== revision) return;
      if (submission && mode === "ask") last = { id: currentContext, input: submission };
      topic.lesson = result.references[0]?.lesson.href;
      topic.references = [...readingEntries(result.references), ...(result.libraryReadings || []).filter(page => page.cited)];
      const gaps = result.criteria.filter(item => item.status !== "met");
      if (mode === "ask") window.StudyJournal?.recordAttempt({
        ...topic, discussionId, outcome: "discussed", question: submission, detail: result.answer
      });
      if (["review", "practice"].includes(mode)) {
        if (gaps.length) window.StudyJournal?.recordAttempt({
          ...topic, outcome: "review-gap", question: mode === "practice" ? practice.question : lesson.prompt,
          detail: gaps.map(gap => gap.criterion + " " + gap.feedback).join(" ")
        });
        else window.StudyJournal?.recordAttempt({
          ...topic, outcome: "correct", question: mode === "practice" ? practice.question : lesson.prompt, detail: result.answer
        });
      }
      status.textContent = result.codexMatches ? "Response ready · " + result.codexMatches + " relevant chat entries in context." : "Response ready.";
      renderResponse(result, mode);
      if (mode === "followup") {
        practice = { context: currentContext, question: result.answer };
        action.value = "practice";
        input.value = "";
      }
      if (mode === "recap") {
        const next = element("button", "Test me on this topic");
        next.type = "button";
        next.onclick = () => {
          action.value = "followup";
          update();
          form.requestSubmit();
        };
        output.append(next);
      }
      if (mode === "ask") {
        const stuck = element("button", "I’m still stuck on this");
        stuck.type = "button";
        stuck.onclick = () => {
          window.StudyJournal?.recordAttempt({ ...topic, outcome: "stuck", question: submission, detail: submission });
          stuck.disabled = true;
          status.textContent = "Added to the review queue.";
        };
        output.append(stuck);
      }
    } catch (error) {
      if (current === revision && error.name !== "AbortError") status.textContent = error.message;
    } finally {
      if (current === revision) {
        busy = false;
        context.disabled = action.disabled = false;
        update();
      }
    }
  });
  if (requestedTopic) void window.StudyJournal?.ready.then(() => {
    openingTopic = window.StudyJournal.topic(requestedTopic);
    if (openingTopic) void open(undefined, undefined, launch, true);
    else requestedTopic = "";
  });
  else if (queryParameters.has("coach")) void fetch("/api/career-profile?plan=1").then(async response => {
    if (!response.ok) return;
    const data = await response.json();
    const skill = data.plan.find(item => item.id === queryParameters.get("coach"));
    if (skill) void open(undefined, undefined, launch, false, skill);
  }).catch(() => {});
})();
