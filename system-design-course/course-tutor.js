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
        <option value="followup">Give me a follow-up</option>
      </select>
      <details id="tutor-rubric" hidden><summary>Exercise and rubric</summary><p></p><ol></ol></details>
      <label for="tutor-input" id="tutor-input-label">Your question</label>
      <textarea id="tutor-input" rows="4" maxlength="5000"></textarea>
      <p class="tutor-helper">Only what you submit and the selected lesson context are sent to the local model.</p>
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
  let available = false;
  let busy = false;
  let returnFocus;
  let last = { id: "", input: "" };

  function update() {
    const choice = selected.find(entry => entry.id === context.value);
    const review = action.value === "review";
    rubric.hidden = !review || !choice?.rubric;
    if (!rubric.hidden) {
      rubric.querySelector("p").textContent = choice.prompt;
      rubric.querySelector("ol").replaceChildren(...choice.rubric.map(criterion => element("li", criterion)));
    }
    get("tutor-input-label").textContent = review ? "Your written answer" :
      action.value === "followup" ? "Topic or assumption to test (optional)" : "Your question";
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
    if (url.origin !== location.origin || !["http:", "https:"].includes(url.protocol)) return element("span", label);
    const node = element("a", label);
    node.href = url.href;
    if (newTab) {
      node.target = "_blank";
      node.rel = "noopener";
    }
    return node;
  }

  async function open(writtenId, draft, trigger) {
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
    if (writtenId) query.set("context", writtenId);
    try {
      const response = await fetch("/api/tutor/context?" + query, { signal: controller.signal });
      if (!response.ok) throw new Error("The course tutor could not load this lesson.");
      const data = await response.json();
      if (current !== revision) return;
      selected = data.contexts;
      context.replaceChildren(...selected.map(entry => new Option(entry.title, entry.id)));
      if (writtenId && selected.some(entry => entry.id === writtenId)) context.value = writtenId;
      else if (action.value === "review") selectExercise();
      available = data.available;
      status.textContent = available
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
      result.authored ? "Course practice question" : "Follow-up question" : "Tutor explanation";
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
  context.addEventListener("change", update);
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
    if (!submission && mode !== "followup") {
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
      const response = await fetch("/api/tutor/respond", {
        method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode, context: currentContext, input: submission,
          previous: mode === "followup" && last.id === currentContext ? last.input.slice(0, 1200) : ""
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Tutor request failed.");
      if (current !== revision) return;
      if (submission && mode !== "followup") last = { id: currentContext, input: submission };
      status.textContent = "Response ready.";
      renderResponse(result, mode);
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
})();
