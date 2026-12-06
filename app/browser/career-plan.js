"use strict";

(() => {
  const get = id => document.getElementById("career-" + id);
  const url = "/api/career-profile";
  const form = get("form"), resume = get("resume"), goal = get("goal"), file = get("file");
  const status = get("status"), analyze = get("analyze"), importLocal = get("import");
  let learner = "", dirty = false, busy = false, planReady = false, tutorAvailable = false;
  let indexRevision = -1, hasProfile = false, updating = false;

  const element = (tag, value = "") => Object.assign(document.createElement(tag), { textContent: value });
  function link(title, href, newTab = false) {
    const item = element("a", title);
    const destination = new URL(href, location.origin);
    if (destination.origin !== location.origin) return element("span", title);
    item.href = destination.href;
    if (newTab) { item.target = "_blank"; item.rel = "noopener"; }
    return item;
  }

  function controls() {
    for (const field of form.elements) field.disabled = busy;
    analyze.disabled = busy || dirty || !planReady || !tutorAvailable;
  }

  async function request(options) {
    const response = await fetch(url, options);
    const body = await response.json();
    if (!response.ok) {
      if (response.status === 401) get("signin").hidden = false;
      throw new Error(body.error || "The career profile is unavailable.");
    }
    return body;
  }

  const action = (name, fields) => request({
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: name, learner, ...fields })
  });

  function readingItems(readings) {
    return (readings || []).map(pdf => {
      const item = element("li");
      item.append(link(pdf.title + " · PDF p. " + pdf.page, pdf.href, true));
      return item;
    });
  }

  async function refreshReadings() {
    if (!hasProfile || busy || updating || document.hidden) return;
    updating = true;
    try {
      const response = await fetch("/api/material-library/index");
      if (!response.ok) return;
      const index = await response.json();
      if (index.revision !== indexRevision && !busy) {
        const result = await request();
        if (!busy) render(result);
      }
    } catch {}
    finally { updating = false; }
  }

  window.addEventListener("focus", () => void refreshReadings());
  window.setInterval(() => void refreshReadings(), 8000);

  function render(result, refill = false) {
    indexRevision = result.pdfIndex?.revision ?? indexRevision;
    hasProfile = Boolean(result.profile);
    const goalReadings = readingItems(result.libraryReadings);
    get("library-section").hidden = !goalReadings.length;
    get("library-readings").replaceChildren(...goalReadings);
    learner = result.learner;
    tutorAvailable = result.tutorAvailable;
    planReady = Boolean(result.plan.length);
    importLocal.hidden = !result.localPdf;
    get("editor").hidden = false;
    get("learning").hidden = !result.profile;
    get("empty").hidden = planReady;
    if (refill && result.profile) {
      resume.value = result.profile.resume;
      goal.value = result.profile.goal;
    }
    const resultList = get("plan");
    resultList.replaceChildren(...result.plan.map(item => {
      const block = element("li");
      block.append(element("h3", item.title));
      const signals = [];
      if (item.resumeSignal) signals.push("Résumé mentions “" + item.resumeSignal + "”");
      if (item.goalMatch) signals.push("Tied to your stated goal");
      signals.push(item.attempts ? item.attempts + " related practice attempts" : "Baseline practice needed");
      if (item.gaps) signals.push(item.gaps + " open review topics");
      block.append(element("p", signals.join(" · ")), element("p", item.diagnostic));
      const first = new URL(item.references[0].lesson.href, location.origin);
      first.searchParams.set("coach", item.id);
      block.append(link("Answer this diagnostic with the tutor", first.href));
      const references = element("ul");
      for (const { lesson, pdfs } of item.references) {
        const reference = element("li");
        reference.append(link(lesson.title, lesson.href));
        for (const pdf of pdfs) {
          reference.append(document.createTextNode(" · "), link(pdf.title + " · PDF p. " + pdf.page, pdf.href, true));
        }
        references.append(reference);
      }
      references.append(...readingItems(item.libraryReadings));
      block.append(references);
      return block;
    }));
    const feedback = get("analysis");
    const notes = result.profile?.analysis;
    feedback.hidden = !notes;
    feedback.replaceChildren();
    if (notes) {
      const target = result.plan.find(item => item.id === notes.priority);
      feedback.append(element("h3", target ? "Tutor’s next priority · " + target.title : "Tutor’s next priority"),
        element("p", notes.reason), element("p", "Checkpoint · " + notes.checkpoint));
    }
    controls();
  }

  async function work(message, callback) {
    if (busy) return;
    busy = true;
    controls();
    status.textContent = message;
    try { await callback(); }
    catch (error) { status.textContent = error.message; }
    finally { busy = false; controls(); }
  }

  const edit = () => { dirty = true; controls(); };
  resume.addEventListener("input", edit);
  goal.addEventListener("input", edit);
  analyze.onclick = () => void work("The local tutor is reading your plan and practice evidence. This can take a couple of minutes.", async () => {
    render(await action("analyze"));
    status.textContent = "Tutor priority saved.";
  });
  form.onsubmit = event => {
    event.preventDefault();
    void work("Matching your skills to course lessons…", async () => {
      const result = await action("save", { resume: resume.value, goal: goal.value });
      dirty = false;
      render(result);
      status.textContent = "Résumé and study plan saved.";
    });
  };
  function transferDraft(body) {
    resume.value = body.resume;
    edit();
    status.textContent = "Résumé text imported. Check it and save your plan.";
    resume.focus();
  }
  importLocal.onclick = () => void work("Reading the local résumé PDF…", async () => transferDraft(await action("import-local")));
  file.onchange = () => {
    const selected = file.files[0];
    if (!selected) return;
    if (selected.size > 10 * 1024 * 1024) { status.textContent = "Use a PDF under 10 MB."; return; }
    void work("Reading the uploaded résumé PDF…", async () => {
      transferDraft(await request({
        method: "POST", headers: { "Content-Type": "application/pdf", "X-Study-Learner": learner }, body: selected
      }));
      file.value = "";
    });
  };
  void request().then(result => { render(result, true); status.textContent = ""; })
    .catch(error => { status.textContent = get("signin").hidden ? error.message : ""; });
})();
