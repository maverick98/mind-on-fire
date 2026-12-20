import { paths } from "./focus-plan-paths.js";
import { courseOutline, outlineTasks, scopeModes } from "./focus-plan-outlines.js";
import { scopeFromStart, studySignals, suggestStart } from "./focus-plan-starts.js";
import { addDays, checkpointState, clockMinutes, daysBetween, forecast, localDay, modes, planFrom, recommend, recordFocusResult } from "./focus-plan-model.js";

const journal = window.StudyJournal;
const authored = new Map(paths.map(path => [path.id, path]));
const pathNames = new Map(paths.map(path => [path.label.toLowerCase(), path.id]));
const dropType = "application/x-mindfire-focus-subject";
const dateLabel = day => new Date(day + "T12:00:00").toLocaleDateString(undefined,
  { weekday: "short", day: "numeric", month: "short", year: "numeric" });

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(label, callback, className) {
  const element = node("button", label, className);
  element.type = "button";
  element.addEventListener("click", callback);
  return element;
}

function link(label, href) {
  const anchor = node("a", label);
  anchor.href = href;
  return anchor;
}

async function library(folder = "", page = 1, q = "") {
  const params = new URLSearchParams({ folder, page, q });
  const response = await fetch("/api/material-library?" + params);
  if (!response.ok) throw new Error("The Library could not be loaded. Sign in or rescan it, then try again.");
  return response.json();
}

function folderSource(folder) {
  const known = pathNames.get(folder.label.toLowerCase());
  return known ? { id: known, label: authored.get(known).label } :
    { id: "folder:" + folder.path, label: folder.label, folder: folder.path };
}

function fileSource(item) {
  return { id: "file:" + item.id, label: item.title, href: "/library-file/" + encodeURIComponent(item.id),
    pdf: item.ext === "pdf" };
}

async function tasksFrom(sources) {
  const groups = await Promise.all(sources.map(async source => {
    if (authored.has(source.id)) return outlineTasks(source, await courseOutline(source.id));
    let readings = [source];
    if (source.folder) {
      const data = await library(source.folder);
      const items = [...data.items];
      for (let page = 2; page <= data.pageCount; page++) items.push(...(await library(source.folder, page)).items);
      readings = items.filter(item => item.id).map(fileSource);
      if (!readings.length) throw new Error("No readable materials in " + source.label + ". Open a subfolder or select a specific file.");
    }
    return readings.map(reading => ({
      id: source.id + ":reading:" + reading.id, subject: source.id, label: reading.label,
      href: reading.href, pdf: reading.pdf ? reading.href + "#page=1" : "",
      requires: [], minutes: 8, studyMinutes: 45, checks: null
    }));
  }));
  const all = groups.flat();
  if (!all.length) throw new Error("Include at least one chapter or choose an already-read chapter to review.");
  const ids = new Set(all.map(task => task.id));
  return all.map(task => ({
    ...task, requires: [...task.requires, ...(task.id === "qm-basis" ? ["fa-inner"] : [])].filter(id => ids.has(id))
  }));
}

function showForecast(plan, today, compact = false) {
  const box = node("div", "", "focus-forecast");
  const estimate = forecast(plan, today);
  if (estimate.byDeadline) {
    box.append(node("strong", estimate.byDeadline + " study units or practice checks unlikely to fit by the deadline.", "focus-shortfall"));
    box.append(node("p", (estimate.finish ? "The earliest projected finish is " + dateLabel(estimate.finish) + ". " : "") +
      "Move the deadline, shrink the scope, or allow more study time."));
  } else {
    box.append(node("strong", estimate.finish ? "Projected finish · " + dateLabel(estimate.finish) : "The selected checkpoints fit."));
  }
  const units = plan.tasks.filter(task => task.courseUnit).length;
  box.append(node("p", units + " course units in scope · about " + Math.ceil(estimate.studyLeft / 60) + " hours of study and recall remaining, plus later application checks."));
  box.append(node("p", "Estimates assume first-attempt passes. The report distinguishes self-review from an authored quiz."));
  if (plan.sources.some(source => Object.values(source.scope ?? {}).includes("skip"))) {
    box.append(node("p", "Skipped units stay outside this plan. Check their prerequisites if you are starting in the middle of a course."));
  }
  if (plan.sources.some(source => !authored.has(source.id))) {
    box.append(node("p", "Library folders contribute all indexed study files in that folder and its subfolders. Budget estimates are per file; you grade your own checks."));
  }
  if (estimate.rows.length) {
    const details = node("details");
    details.open = !compact;
    details.append(node("summary", "See the projected schedule"));
    const list = node("ol", "", "focus-schedule");
    for (const { day, placements } of estimate.rows.slice(0, 21)) {
      const row = node("li");
      row.append(node("strong", dateLabel(day)));
      const daily = node("ul");
      for (const { item } of placements) {
        const entry = node("li");
        const phase = item.phase === "apply" ? "Apply" : item.phase === "preview" ? "Preview" : item.phase === "read" ? "Read" : "Recall";
        entry.append(document.createTextNode(item.time + " · " + item.minutes + " min · " + phase + " · "),
          link(item.task.label, sessionHref(item)), item.pages ? document.createTextNode(" · PDF pp. " + item.pages.join("–")) : "");
        daily.append(entry);
      }
      row.append(daily);
      list.append(row);
    }
    details.append(list);
    if (estimate.rows.length > 21) details.append(node("p", "Showing the next 21 scheduled days. The workload and finish estimate include the entire selected scope."));
    box.append(details);
  }
  return box;
}

function sessionHref(item) {
  return item.pages && item.task.pdf ? item.task.pdf.split("#")[0] + "#page=" + item.pages[0] : item.task.href;
}

function createPlanner(root) {
  const find = name => root.querySelector("[data-focus-" + name + "]");
  const form = find("form");
  const agenda = find("agenda");
  const live = find("live");
  const setupStatus = find("setup-status");
  const selected = new Map();
  const available = new Map();
  const deadline = form.elements.deadline;
  const search = find("search");
  let start = "";
  let folder = "";
  let q = "";
  let request = 0;
  let startRequest = 0;
  let startsLoading = false;
  let startChoices = new Map();
  let preview;
  let busy = false;
  let signature = "";

  function discardPreview() {
    preview = undefined;
    find("preview").replaceChildren();
    find("save").hidden = true;
  }

  function renderStarts() {
    const box = find("starts");
    box.replaceChildren();
    const pending = [...startChoices.values()].filter(choice => !choice.confirmed);
    find("generate").disabled = busy || startsLoading || pending.length > 0;
    if (!startChoices.size) return;
    const list = node("div", "", "focus-start-grid");
    for (const choice of startChoices.values()) {
      const card = node("article", "", "focus-start-card");
      card.append(node("h4", choice.source.label));
      if (choice.confirmed) {
        card.append(node("p", choice.confirmed));
        list.append(card);
        continue;
      }
      const { evidence, kind } = choice.suggestion;
      if (evidence) {
        const reason = kind === "advance" ? "Both checks were recorded for " :
          kind === "review" ? "The plan already recorded both checks for " : evidence.reason + " for ";
        const note = node("p");
        note.append(document.createTextNode(reason), link(evidence.unit.title, evidence.href),
          document.createTextNode(" · " + dateLabel(evidence.date) + "."));
        card.append(note);
      } else {
        card.append(node("p", "No specific chapter matched the journal. The outline’s first unit is a starting suggestion."));
      }
      const field = node("label", "Suggested first unit");
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Starting unit for " + choice.source.label);
      for (const unit of choice.units) select.add(new Option(unit.title, unit.id));
      select.value = choice.unit;
      select.addEventListener("change", () => { choice.unit = select.value; });
      const action = node("div", "", "focus-actions");
      action.append(button("Confirm start", () => {
        choice.source.scope = scopeFromStart(choice.source.scope, choice.units, choice.unit);
        choice.confirmed = "Start at " + choice.units.find(unit => unit.id === choice.unit).title + ".";
        discardPreview();
        renderSelected();
        renderStarts();
      }, "focus-subtle"), button("Keep my chapter choices", () => {
        choice.confirmed = "Kept your existing chapter choices.";
        renderStarts();
      }, "focus-subtle"));
      field.append(select);
      card.append(field, action);
      list.append(card);
    }
    box.append(node("p", pending.length ?
      "Confirm or change each starting point before previewing the plan. Earlier units stay outside this target unless you chose to review them." :
      "Starting points confirmed. Preview the plan when your deadline and study times are set."), list);
  }

  async function suggestStarts() {
    if (busy || startsLoading) return;
    const trigger = find("suggest-starts");
    trigger.disabled = true;
    startsLoading = true;
    find("generate").disabled = true;
    const version = ++startRequest;
    setupStatus.textContent = "Checking your local journal for starting points…";
    try {
      await journal.refreshSnapshot();
      const state = journal.snapshot();
      const signals = studySignals(state);
      let courses = [...selected.values()].filter(source => authored.has(source.id));
      if (!selected.size) {
        const versions = await Promise.all(["qm", "shankar"].map(async id => {
          const suggestion = suggestStart(await courseOutline(id), state, signals);
          return { id, evidence: suggestion.evidence };
        }));
        versions.sort((a, b) => Number((b.evidence?.tier ?? 0) > 1) - Number((a.evidence?.tier ?? 0) > 1) ||
          (b.evidence?.date ?? "").localeCompare(a.evidence?.date ?? ""));
        courses = ["rl", "nt", versions[0].id, "fa"].map(id => ({ id, label: authored.get(id).label }));
      }
      if (!courses.length) {
        setupStatus.textContent = "Choose a guided course to get a chapter suggestion from your journal.";
        return;
      }
      const choices = await Promise.all(courses.map(async source => {
        const units = await courseOutline(source.id);
        const suggestion = suggestStart(units, state, signals);
        return { source, units, suggestion, unit: suggestion.unit.id };
      }));
      if (form.hidden || version !== startRequest) return;
      if (!selected.size) for (const source of courses) selected.set(source.id, source);
      startChoices = new Map(choices.filter(choice => selected.has(choice.source.id)).map(choice => [choice.source.id, choice]));
      discardPreview();
      setupStatus.textContent = "";
      renderSelected();
      renderStarts();
    } catch (error) {
      if (version === startRequest) setupStatus.textContent = error.message;
    } finally {
      startsLoading = false;
      trigger.disabled = false;
      renderStarts();
      if (!form.hidden && version === startRequest) find("starts").querySelector("select")?.focus();
    }
  }

  function renderScope(source, details) {
    const body = node("div", "", "focus-scope");
    details.append(body);
    let loaded = false;
    details.addEventListener("toggle", async () => {
      if (!details.open || loaded) return;
      loaded = true;
      body.textContent = "Loading the full outline…";
      try {
        const units = await courseOutline(source.id);
        const scopes = source.scope ?? {};
        const selects = new Map();
        const count = node("p", "", "focus-scope-count");
        const refreshCount = () => {
          const included = units.filter(unit => ["study", "review"].includes(scopes[unit.id] ?? "study")).length;
          const prior = units.filter(unit => ["review", "read"].includes(scopes[unit.id])).length;
          count.textContent = included + " of " + units.length + " scheduled · " + prior + " marked already read";
        };
        const through = document.createElement("select");
        through.setAttribute("aria-label", "Last chapter or lecture already read in " + source.label);
        through.add(new Option("Choose the last unit already read", ""));
        for (const unit of units) through.add(new Option(unit.title, unit.id));
        const bulk = node("div", "", "focus-actions focus-scope-bulk");
        const set = (unit, mode) => {
          scopes[unit.id] = mode;
          selects.get(unit.id).value = mode;
        };
        const changed = () => { source.scope = scopes; discardPreview(); refreshCount(); };
        bulk.append(through, button("Start after this unit", () => {
          const cutoff = units.findIndex(unit => unit.id === through.value);
          if (cutoff < 0) return;
          for (const unit of units.slice(0, cutoff + 1)) set(unit, "read");
          changed();
        }, "focus-subtle"), button("Include all units", () => {
          for (const unit of units) set(unit, ["read", "review"].includes(scopes[unit.id]) ? "review" : "study");
          changed();
        }, "focus-subtle"));
        body.replaceChildren(count, bulk, node("p", "Include the whole course, choose a group, or set each unit separately. Already-read units can be skipped or checked without scheduling the reading again."));
        const groups = new Map();
        for (const unit of units) {
          if (!groups.has(unit.group)) groups.set(unit.group, []);
          groups.get(unit.group).push(unit);
        }
        for (const [group, members] of groups) {
          const module = node("details", "", "focus-scope-group");
          module.append(node("summary", group + " · " + members.length + " units"));
          const controls = node("div", "", "focus-actions");
          controls.append(button("Include this group", () => {
            for (const unit of members) set(unit, ["read", "review"].includes(scopes[unit.id]) ? "review" : "study");
            changed();
          }, "focus-subtle"), button("Leave out this group", () => {
            for (const unit of members) set(unit, ["read", "review"].includes(scopes[unit.id]) ? "read" : "skip");
            changed();
          }, "focus-subtle"), button("Only this group", () => {
            const ids = new Set(members.map(unit => unit.id));
            for (const unit of units) {
              const status = scopes[unit.id] ?? "study";
              set(unit, ids.has(unit.id) ? (status === "skip" ? "study" : status) :
                (status === "read" || status === "review" ? "read" : "skip"));
            }
            changed();
          }, "focus-subtle"));
          module.append(controls);
          const rows = node("ul", "", "focus-scope-units");
          for (const unit of members) {
            const row = node("li");
            const label = node("label", unit.title);
            const select = document.createElement("select");
            for (const [id, text] of Object.entries(scopeModes)) select.add(new Option(text, id));
            select.value = scopes[unit.id] ?? "study";
            select.addEventListener("change", () => { scopes[unit.id] = select.value; changed(); });
            selects.set(unit.id, select);
            label.append(select);
            row.append(label);
            rows.append(row);
          }
          module.append(rows);
          body.append(module);
        }
        refreshCount();
      } catch (error) {
        body.textContent = error.message;
        loaded = false;
      }
    });
  }

  function renderSelected() {
    const chips = [...selected.values()].map(source => {
      const item = node("li");
      const row = node("div", "", "focus-selected-heading");
      row.append(node("strong", source.label), button("Remove", () => {
        selected.delete(source.id);
        startRequest++;
        startChoices.delete(source.id);
        discardPreview();
        renderSelected();
        renderStarts();
      }, "focus-subtle"));
      row.lastChild.setAttribute("aria-label", "Remove " + source.label);
      item.append(row);
      if (authored.has(source.id)) {
        const details = node("details", "", "focus-course-scope");
        details.append(node("summary", "Choose chapters or mark prior reading"));
        renderScope(source, details);
        item.append(details);
      }
      return item;
    });
    find("selected").replaceChildren(...chips);
    find("empty").hidden = chips.length > 0;
  }

  function add(source) {
    if (!source || selected.has(source.id)) return;
    selected.set(source.id, source);
    startRequest++;
    setupStatus.textContent = "Added " + source.label + ".";
    discardPreview();
    renderSelected();
  }

  function sourceRow(source, description, browse) {
    available.set(source.id, source);
    const row = node("li", "", "focus-source");
    row.draggable = true;
    row.addEventListener("dragstart", event => {
      event.dataTransfer.setData(dropType, source.id);
      event.dataTransfer.effectAllowed = "copy";
    });
    const name = node("div");
    name.append(node("strong", source.label), node("small", description));
    row.append(name);
    if (browse) row.append(button("Open", browse, "focus-subtle"));
    const addButton = button("Add", () => add(source), "focus-subtle");
    addButton.setAttribute("aria-label", "Add " + source.label + " to the plan");
    row.append(addButton);
    return row;
  }

  function renderCourses() {
    available.clear();
    find("courses").replaceChildren(...paths.map(({ id, label, hint }) => sourceRow({ id, label }, hint)));
  }

  async function browse(path = "", page = 1) {
    folder = path;
    const call = ++request;
    const shelf = find("library");
    find("library-status").textContent = "Loading Library subjects…";
    shelf.replaceChildren();
    try {
      const data = await library(path, page, q);
      if (call !== request) return;
      folder = data.folder;
      find("library-status").textContent = data.folder || "Library folders";
      const rows = data.folders.filter(entry => !q || entry.label.toLowerCase().includes(q.toLowerCase()))
        .map(entry => sourceRow(folderSource(entry), "Subject folder", () => { q = ""; search.value = ""; void browse(entry.path); }));
      if (data.folder || q) rows.push(...data.items.filter(item => item.id).map(item => sourceRow(fileSource(item), item.ext.toUpperCase())));
      shelf.replaceChildren(...rows);
      if (!rows.length) shelf.append(node("li", "No study resources in this view."));
      const navigation = find("navigation");
      navigation.replaceChildren();
      if (data.folder) navigation.append(button("Up a folder", () => { q = ""; search.value = ""; void browse(data.parent); }, "focus-subtle"));
      if ((data.folder || q) && data.page > 1) navigation.append(button("Previous results", () => void browse(folder, data.page - 1), "focus-subtle"));
      if ((data.folder || q) && data.page < data.pageCount) navigation.append(button("More results", () => void browse(folder, data.page + 1), "focus-subtle"));
    } catch (error) {
      if (call === request) find("library-status").textContent = error.message;
    }
  }

  function edit() {
    const plan = journal.snapshot().focusPlan;
    const today = localDay();
    const continuing = plan && plan.end >= today;
    start = continuing ? plan.start : today;
    deadline.min = today;
    deadline.value = continuing ? plan.end : "";
    form.elements.minutes.value = plan?.minutes ?? 35;
    form.elements.studyTime.value = plan?.studyTime ?? "09:00";
    form.elements.reviewTime.value = plan?.reviewTime ?? "18:00";
    selected.clear();
    startChoices.clear();
    startRequest++;
    renderStarts();
    for (const source of plan?.sources ?? []) selected.set(source.id, source);
    discardPreview();
    setupStatus.textContent = "";
    renderSelected();
    renderCourses();
    q = "";
    search.value = "";
    void browse();
    form.hidden = false;
    deadline.focus();
  }

  find("edit").addEventListener("click", edit);
  find("suggest-starts").addEventListener("click", () => void suggestStarts());
  find("cancel").addEventListener("click", () => { form.hidden = true; find("edit").focus(); });
  find("suggest").addEventListener("click", () => { deadline.value = addDays(localDay(), 14); discardPreview(); });
  find("search-button").addEventListener("click", () => { q = search.value.trim(); void browse(folder); });
  search.addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); q = search.value.trim(); void browse(folder); }
  });
  for (const input of [deadline, form.elements.minutes, form.elements.studyTime, form.elements.reviewTime]) {
    input.addEventListener("input", discardPreview);
  }
  const drop = find("drop");
  drop.addEventListener("dragover", event => {
    if (!event.dataTransfer.types.includes(dropType)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    drop.classList.add("focus-drop-active");
  });
  drop.addEventListener("dragleave", event => {
    if (!drop.contains(event.relatedTarget)) drop.classList.remove("focus-drop-active");
  });
  drop.addEventListener("drop", event => {
    event.preventDefault();
    drop.classList.remove("focus-drop-active");
    add(available.get(event.dataTransfer.getData(dropType)));
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || startsLoading || [...startChoices.values()].some(choice => !choice.confirmed) || !form.reportValidity()) return;
    const config = { start, end: deadline.value, minutes: form.elements.minutes.valueAsNumber,
      studyTime: form.elements.studyTime.value, reviewTime: form.elements.reviewTime.value, sources: structuredClone([...selected.values()]) };
    if (!config.sources.length) { setupStatus.textContent = "Add at least one subject or reading."; return; }
    if (clockMinutes(config.studyTime) + config.minutes - 8 > clockMinutes(config.reviewTime) ||
        clockMinutes(config.reviewTime) + 8 > 1440) {
      setupStatus.textContent = "Leave room for the study block before the recall slot, and eight minutes before midnight for recall.";
      return;
    }
    busy = true;
    const submit = find("generate");
    submit.disabled = true;
    discardPreview();
    setupStatus.textContent = "Checking prerequisites and available days…";
    try {
      const tasks = await tasksFrom(config.sources);
      if (JSON.stringify(config.sources) !== JSON.stringify([...selected.values()]) || deadline.value !== config.end ||
          form.elements.minutes.valueAsNumber !== config.minutes || form.elements.studyTime.value !== config.studyTime ||
          form.elements.reviewTime.value !== config.reviewTime || form.hidden) {
        setupStatus.textContent = "The setup changed. Build the preview again.";
        return;
      }
      preview = { config, tasks };
      const plan = planFrom(config, tasks, journal.snapshot().focusPlan);
      find("preview").replaceChildren(showForecast(plan, localDay()));
      setupStatus.textContent = tasks.length + " study units and practice checks · " + (daysBetween(localDay(), config.end) + 1) + " study days available.";
      find("save").hidden = false;
    } catch (error) {
      setupStatus.textContent = error.message;
    } finally {
      busy = false;
      renderStarts();
    }
  });

  find("save").addEventListener("click", async event => {
    if (!preview || busy) return;
    const { config, tasks } = preview;
    busy = true;
    event.currentTarget.disabled = true;
    const saved = await journal.updateFocusPlan(current => planFrom(config, tasks, current));
    busy = false;
    find("save").disabled = false;
    if (!saved) { setupStatus.textContent = "Could not save. Check your local study account and try again."; return; }
    form.hidden = true;
    live.textContent = "Focus plan saved. Your first task is below.";
    render();
  });

  function addFocusTutor(card, item, slot) {
    const panel = node("section", "", "focus-local-tutor");
    const status = node("p", "", "focus-tutor-status");
    status.setAttribute("role", "status");
    const body = node("div");
    let pending = false;
    const start = button("Start today’s session", async () => {
      if (pending) return;
      pending = true;
      start.disabled = true;
      body.replaceChildren();
      status.textContent = "The local tutor is preparing your first step. The model may take a moment to load.";
      try {
        const session = await journal.requestFocusTutor({ action: "start", slot, task: item.task.id, phase: item.phase });
        status.textContent = session.model + " · Local session ready.";
        renderSession(session);
      } catch (error) { status.textContent = error.message; }
      finally { pending = false; start.disabled = false; }
    });

    function renderSession(session) {
      let index = 0;
      const references = node("p", "", "focus-tutor-sources");
      if (session.lesson) references.append(link("Open lesson", session.lesson));
      if (session.pdf) {
        if (references.firstChild) references.append(document.createTextNode(" · "));
        references.append(link("PDF viewer page " + session.pdf.page, session.pdf.href));
        if (!session.pdf.grounded) references.append(document.createTextNode(" · text unavailable on this page"));
      } else {
        if (references.firstChild) references.append(document.createTextNode(" · "));
        references.append(document.createTextNode("No local PDF page was linked to this session."));
      }
      if (session.usedMistake) references.append(document.createTextNode(" · Uses a relevant past correction."));
      const step = node("p", "", "focus-tutor-step");
      step.setAttribute("aria-live", "polite");
      const actions = node("div", "", "focus-actions");
      const prev = button("Previous", () => { index--; show(); }, "focus-subtle");
      const next = button("Next step", () => { index++; show(); });
      actions.append(prev, next);

      const quiz = node("form", "", "focus-tutor-quiz");
      const question = node("p", session.question, "focus-tutor-question");
      const label = node("label", "Your written answer");
      const answer = document.createElement("textarea");
      answer.name = "answer";
      answer.rows = 4;
      answer.required = true;
      answer.maxLength = 5000;
      label.append(answer);
      const check = node("button", "Review my answer");
      check.type = "submit";
      const feedback = node("div", "", "focus-tutor-feedback");
      feedback.setAttribute("aria-live", "polite");
      quiz.append(question, label, check, feedback);
      quiz.addEventListener("submit", async event => {
        event.preventDefault();
        if (pending || !answer.value.trim()) return;
        pending = true;
        check.disabled = true;
        start.disabled = true;
        feedback.textContent = "The local tutor is checking your answer against the session rubric…";
        try {
          const review = await journal.requestFocusTutor({ action: "review", session: session.id, answer: answer.value.trim() });
          const verdict = { met: "Looks correct", needs_work: "Needs another pass", uncertain: "Tutor is uncertain" }[review.status];
          feedback.replaceChildren(node("strong", verdict + " · provisional feedback"), node("p", review.feedback));
          if (review.evidence) feedback.append(node("p", "From your answer: “" + review.evidence + "”"));
          if (review.correction !== review.feedback) feedback.append(node("p", review.correction));
          feedback.append(node("p", "Think next: " + review.nextQuestion));
          if (review.pdf?.grounded) feedback.append(link("Revisit PDF viewer page " + review.pdf.page, review.pdf.href));
          else if (review.lesson) feedback.append(link("Revisit the lesson", review.lesson));
          const saved = await journal.saveFocusCoaching(review, session.question);
          feedback.append(node("p", saved ? "Saved as tutor feedback in your local journal." : "This feedback could not be saved."));
        } catch (error) { feedback.textContent = error.message; }
        finally { pending = false; check.disabled = false; start.disabled = false; }
      });

      function show() {
        const quizStep = index === session.steps.length;
        step.textContent = quizStep ? "Now try it from memory." : "Step " + (index + 1) + " of " + session.steps.length + " · " + session.steps[index];
        prev.disabled = index === 0;
        next.hidden = quizStep;
        next.textContent = index === session.steps.length - 1 ? "Show quiz" : "Next step";
        quiz.hidden = !quizStep;
      }
      body.replaceChildren(references, step, actions, quiz);
      show();
    }

    panel.append(start, status, body);
    card.append(panel);
  }

  function workCard(item, slot, plan, today, subject) {
    const card = node("article", "", "focus-session");
    const phase = item.phase === "preview" ? "Short preview" : item.phase === "apply" ? "Recall and apply" : item.phase === "read" ? "Reading session" : "Recall check";
    const now = new Date();
    const due = now.getHours() * 60 + now.getMinutes() >= clockMinutes(item.time);
    card.append(node("p", item.time + (due ? " · Ready now" : "") + " · " + item.minutes + " min · " + phase,
      "focus-session-time"));
    card.append(node("p", subject.label, "focus-kicker"));
    const heading = node("h3");
    heading.append(link(item.task.label, sessionHref(item)));
    card.append(heading);
    if (item.pages) card.append(node("p", "This session · PDF pp. " + item.pages.join("–")));
    if (item.task.pdf) card.append(link("Source PDF", item.task.pdf));
    if (item.gap) card.append(node("p", "From your previous practice: " + item.gap.slice(0, 220)));
    if (item.retry) card.append(node("p", item.correction ?
      "Previous correction: " + item.correction : "Revisit the source before trying this check again."));
    addFocusTutor(card, item, slot);
    if (item.phase === "read") {
      card.append(node("p", item.pages ? "Read this page range and work through a representative example." :
        "Continue from where you stopped. Use Working memory to keep your place between sessions."));
      const done = button("Finish this reading block", () => void submitResult(slot, item, true, today,
        "Reading block recorded. The recall check opens after the planned reading.", done));
      card.append(done);
      return card;
    }
    if (item.phase === "preview") {
      card.append(node("p", "Read a worked example and write one thing you can explain. Save the full check for a day with more energy."));
      const done = button("Mark preview done", () => void submitResult(slot, item, true, today, "Preview recorded. It does not count as a passed check.", done));
      card.append(done);
      return card;
    }

    const question = item.task.checks?.[item.phase === "recall" ? 0 : 1];
    if (!question) {
      card.append(node("p", item.phase === "recall" ?
        "Read one section, close it, and write its central idea and one example from memory." :
        "Use the idea on a different example. Compare your explanation with the source and correct it."));
      const check = node("label", "", "focus-self-check");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      check.append(checkbox, document.createTextNode(" I explained the idea from memory and checked it against the source."));
      const done = button("Record self-check", () => void submitResult(slot, item, true, today,
        "Self-check recorded. Library readings use your assessment.", done));
      done.disabled = true;
      checkbox.addEventListener("change", () => { done.disabled = !checkbox.checked; });
      card.append(check, done);
      return card;
    }

    const [prompt, options, answer, explanation] = question;
    const quiz = node("form", "", "focus-question");
    const group = node("fieldset");
    group.append(node("legend", prompt));
    const rotation = (daysBetween(plan.start, today) + item.task.id.length) % options.length;
    options.map((option, index) => ({ option, index })).sort((a, b) =>
      ((a.index + rotation) % options.length) - ((b.index + rotation) % options.length)).forEach(({ option, index }) => {
      const label = node("label", "", "choice");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "choice";
      input.value = String(index);
      input.required = true;
      label.append(input, document.createTextNode(option));
      group.append(label);
    });
    const submit = node("button", "Check my answer");
    submit.type = "submit";
    quiz.append(group, submit);
    quiz.addEventListener("submit", event => {
      event.preventDefault();
      const selectedAnswer = new FormData(quiz).get("choice");
      if (selectedAnswer === null) return;
      const correct = Number(selectedAnswer) === answer;
      const message = (correct ? "Correct. " : "Revisit this point. ") + explanation +
        (correct && item.phase === "recall" ? " The application check opens on a later day." : !correct ? " A retry opens tomorrow." : "");
      void submitResult(slot, item, correct, today, message, submit);
    });
    card.append(quiz);
    return card;
  }

  async function submitResult(slot, item, correct, today, message, control) {
    control.disabled = true;
    let applied = false;
    const saved = await journal.updateFocusPlan(current => {
      applied = Boolean(current && today === localDay() &&
        recordFocusResult(current, today, slot, item, correct, journal.snapshot().topics));
      return current;
    });
    control.disabled = false;
    live.replaceChildren(document.createTextNode(saved && applied ? message + " " :
      saved ? "The plan changed in another tab or a new day started. Open the current task." : "Could not save this result. Try again."));
    if (saved && applied) live.append(link("Revisit the lesson", item.task.href));
    render();
  }

  function render() {
    root.hidden = !journal.signedIn;
    if (root.hidden) return;
    const state = journal.snapshot();
    const plan = state.focusPlan;
    const today = localDay();
    const availableNow = plan ? recommend(plan, today, state.topics) : {};
    const now = new Date();
    const clock = now.getHours() * 60 + now.getMinutes();
    const active = plan && plan.end >= today && plan.tasks.some(task => !plan.results[task.id]?.applied);
    const continueLink = document.querySelector("[data-focus-continue]");
    if (continueLink) continueLink.href = active ? "#focus-plan" : "#study-next";
    const general = document.getElementById("study-next");
    if (general) general.hidden = Boolean(active && location.hash !== "#study-next");
    const generalQuiz = document.getElementById("teacher-quiz");
    if (generalQuiz) generalQuiz.hidden = Boolean(active && location.hash !== "#teacher-quiz");
    const dueSlots = Object.values(availableNow).map(item => item && clock >= clockMinutes(item.time));
    const nextSignature = JSON.stringify([plan, today, availableNow, dueSlots]);
    if (signature === nextSignature) return;
    signature = nextSignature;
    if (!plan) {
      find("edit").textContent = "Set up a focus plan";
      agenda.replaceChildren(node("p", "Select whole courses or choose the chapters you want. Mark prior reading, set your study times, and preview what fits."));
      return;
    }

    find("edit").textContent = "Edit focus plan";
    const subjects = new Map(plan.sources.map(source => [source.id, source]));
    const checked = plan.tasks.filter(task => plan.results[task.id]?.applied).length;
    const counted = plan.days[today]?.attempts.length ?? 0;
    const remaining = Math.max(0, daysBetween(today, plan.end) + 1);
    const summary = node("div", "", "focus-overview");
    summary.append(node("p", "Target · " + dateLabel(plan.end), "focus-kicker"),
      node("p", checked + " of " + plan.tasks.length + " checkpoints complete · " + remaining + " days left", "focus-score"));
    const progress = document.createElement("progress");
    progress.max = plan.tasks.length;
    progress.value = checked;
    progress.setAttribute("aria-label", "Completed study units and checks");
    summary.append(progress);
    if (!plan.outlineVersion) summary.append(node("p", "This saved plan uses the earlier set of checkpoints. Edit it to select chapters from the full outlines; retained checkpoint results carry forward."));
    const modeControl = node("label", "How do you feel today? ", "focus-mode");
    const selector = document.createElement("select");
    for (const [id, [label]] of Object.entries(modes)) selector.add(new Option(label, id));
    selector.value = plan.days[today]?.mode ?? "ready";
    selector.disabled = !remaining || checked === plan.tasks.length;
    const description = node("p", modes[selector.value][1]);
    selector.addEventListener("change", async () => {
      const mode = selector.value;
      if (!await journal.updateFocusPlan(current => {
        if (current?.start !== plan.start || current?.end !== plan.end) return current;
        (current.days[today] ??= { attempts: [] }).mode = mode;
        return current;
      })) live.textContent = "Could not save your readiness check.";
      render();
    });
    modeControl.append(selector);

    const work = node("div", "", "focus-sessions");
    for (const slot of ["study", "review"]) {
      const item = availableNow[slot];
      if (item) work.append(workCard(item, slot, plan, today, subjects.get(item.task.subject)));
    }
    if (!work.children.length) {
      work.append(node("p", checked === plan.tasks.length ? "All planned checkpoints are complete." :
        !remaining ? "This focus window has ended. Review the report or edit the plan to start a new one." :
        counted ? "You’ve used the available study time or finished the checks due today. The next eligible work carries forward." :
        "No checkpoint is ready for this slot. Check the projected schedule for the next session."));
    } else if (availableNow.study && !availableNow.review) {
      work.append(node("p", plan.reviewTime + " · Application slot. It fills when a later-day check becomes due.", "focus-session-note"));
    }

    const report = node("details");
    report.append(node("summary", "Checkpoint report"));
    const list = node("ul", "", "focus-checkpoints");
    for (const task of plan.tasks) {
      const row = node("li");
      row.append(link(task.label, task.href), document.createTextNode(" · " + checkpointState(plan, task)));
      if (task.requires.length) row.append(node("small", "After: " + task.requires.map(id => plan.tasks.find(candidate => candidate.id === id)?.label).filter(Boolean).join(", ")));
      list.append(row);
    }
    report.append(list);
    const memory = node("details");
    memory.append(node("summary", "Working memory"));
    const recent = Object.entries(state.dailyNotes ?? {}).sort(([a], [b]) => b.localeCompare(a))
      .flatMap(([, notes]) => Object.values(notes))
      .find(note => typeof note?.href === "string" && typeof note.summary === "string" && plan.tasks.some(task =>
        task.href.split("#")[0] === note.href.split("#")[0]));
    if (recent) memory.append(node("p", "Last related journal note"), node("p", recent.summary.slice(0, 350)));
    const field = node("label", "Where should I pick up next? ");
    const memo = document.createElement("textarea");
    memo.rows = 2;
    memo.maxLength = 500;
    memo.value = plan.note ?? "";
    field.append(memo);
    memory.append(field, button("Save note", async () => {
      const saved = await journal.updateFocusPlan(current => {
        if (current?.start !== plan.start || current?.end !== plan.end) return current;
        current.note = memo.value.trim().slice(0, 500);
        return current;
      });
      live.textContent = saved ? "Working-memory note saved." : "Could not save the note.";
      memory.open = true;
      render();
      agenda.querySelector("[data-focus-memory]").open = true;
    }, "focus-subtle"));
    memory.setAttribute("data-focus-memory", "");
    const wasOpen = agenda.querySelector("[data-focus-memory]")?.open;
    agenda.replaceChildren(summary, modeControl, description, work, memory, report, showForecast(plan, today, true));
    if (state.focusHistory?.length) {
      const history = node("details");
      history.append(node("summary", "Previous focus plans"));
      const entries = node("ul");
      for (const item of state.focusHistory.toReversed()) {
        entries.append(node("li", dateLabel(item.start) + " to " + dateLabel(item.end) + " · " +
          item.subjects.join(", ") + " · " + item.complete + " of " + item.total + " checkpoints complete"));
      }
      history.append(entries);
      agenda.append(history);
    }
    memory.open = Boolean(wasOpen);
  }

  render();
  return { root, render };
}

let planner;
function refresh() {
  const root = document.getElementById("focus-plan");
  if (!root) { planner = undefined; return; }
  if (planner?.root !== root) planner = createPlanner(root);
  else planner.render();
}
if (journal) {
  addEventListener("study-page-ready", refresh);
  addEventListener("study-journal-change", refresh);
  addEventListener("focus", refresh);
  setInterval(() => { if (!document.hidden) refresh(); }, 60_000);
  void journal.ready.then(refresh);
}
