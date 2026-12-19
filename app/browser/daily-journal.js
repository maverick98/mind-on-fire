"use strict";

(() => {
  const journal = window.StudyJournal;
  const get = id => document.getElementById(id);
  const date = get("daily-date");
  const subjects = get("daily-subjects");
  const status = get("daily-status");
  let ready = false;

  function localDay(value = new Date()) {
    return [value.getFullYear(), value.getMonth() + 1, value.getDate()]
      .map(part => String(part).padStart(2, "0")).join("-");
  }

  function addDays(value, steps) {
    const [year, month, day] = value.split("-").map(Number);
    return localDay(new Date(year, month - 1, day + steps));
  }

  function subjectFor(href = "", title = "") {
    const path = href.split(/[?#]/)[0];
    if (/functional-analysis\.html$/.test(path)) return "Functional Analysis";
    if (/reinforcement-learning\.html$/.test(path)) return "Reinforcement Learning";
    if (/quantum-(?:griffiths|physics|mechanics)\.html$/.test(path)) return "Quantum Mechanics";
    if (/(?:engineering-math|number-theory)\.html$/.test(path)) return "Mathematics";
    if (/physical-limits\.html$/.test(path)) return "Physics";
    if (/(?:ai-production-lab|codex-study-path)\.html$/.test(path)) return "Artificial Intelligence";
    if (/(?:dual (?:space|basis)|normed space|operator norm)/i.test(title)) return "Functional Analysis";
    if (/(?:reinforcement learning|monte carlo|sarsa)/i.test(title)) return "Reinforcement Learning";
    if (/(?:quantum|wave function|schrödinger)/i.test(title)) return "Quantum Mechanics";
    if (path) return "Software and Computer Science";
    return "General study";
  }

  function courseLocation(href) {
    if (typeof href !== "string" || !href.trim()) return "";
    try {
      const url = new URL(href, location.origin);
      if (url.origin !== location.origin || !url.pathname.endsWith(".html")) return "";
      return url.pathname + url.hash;
    } catch { return ""; }
  }

  function lessonKey(href) {
    const [path, hash = ""] = href.split("#");
    if (path === "/functional-analysis.html") {
      const lecture = /^lecture-(\d+)(?:-|$)/.exec(hash);
      if (lecture) return path + "#lecture-" + lecture[1];
      if (/^dual-(space|functional|basis)/.test(hash)) return path + "#lecture-18";
    }
    if (path === "/reinforcement-learning.html") {
      if (/^(cricket-chase|chapter-1)$/.test(hash)) return path + "#chapter-1";
      if (/^(monte-carlo-lab|soap-bubble-lab|figure-5-1|chapter-5)$/.test(hash)) return path + "#chapter-5";
    }
    if (path === "/quantum-griffiths.html" && /^griffiths-/.test(hash)) {
      return path + "#griffiths-wave-function";
    }
    if (path === "/index.html") {
      const main = /^(lesson-\d+|chapter-\d+)(?:-|$)/.exec(hash);
      if (main) return path + "#" + main[1];
    }
    return href;
  }

  function collect(data, day) {
    const groups = new Map();
    function group(name) {
      if (!groups.has(name)) groups.set(name, { lessons: new Map(), notes: [], practice: [] });
      return groups.get(name);
    }
    function lesson(href, title, ms = 0, primary = false) {
      const link = courseLocation(href);
      if (!link) return;
      const key = lessonKey(link);
      const entries = group(subjectFor(key, title)).lessons;
      const existing = entries.get(key);
      if (existing) {
        existing.ms += ms;
        if (primary) existing.title = title;
      } else {
        entries.set(key, { href: key, title: title || key, ms });
      }
    }
    for (const [href, record] of Object.entries(data.studyDates || {})) {
      if (record.dates?.includes(day)) lesson(href, record.title, 0, true);
    }
    for (const [href, record] of Object.entries(data.days?.[day]?.places || {})) {
      lesson(href, record.title, record.ms);
    }
    for (const note of Object.values(data.dailyNotes?.[day] || {})) {
      group(note.subject || subjectFor(note.href, note.title)).notes.push(note);
    }
    for (const topic of Object.values(data.topics || {})) {
      const activity = (topic.notes || []).filter(note => note.day === day);
      if (!activity.length) continue;
      const href = courseLocation(topic.lesson);
      group(subjectFor(href, topic.label)).practice.push({ href, title: topic.label, count: activity.length });
    }
    return [...groups].sort(([a], [b]) => a.localeCompare(b));
  }

  function element(tag, text = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function linkOrText(title, href) {
    const link = courseLocation(href);
    if (!link) return element("strong", title);
    return Object.assign(element("a", title), { href: link });
  }

  function time(ms) {
    const minutes = Math.floor(ms / 60000);
    if (minutes < 1) return "under 1 min on page";
    if (minutes < 60) return minutes + " min on page";
    return Math.floor(minutes/60) + " hr " + (minutes%60) + " min on page";
  }

  function appendList(section, title, entries, renderItem) {
    if (!entries.length) return;
    const heading = element("h3", title);
    heading.className = "daily-section-label";
    const list = element("ul");
    for (const entry of entries) list.append(renderItem(entry));
    section.append(heading, list);
  }

  function render() {
    const today = localDay();
    date.max = today;
    get("daily-next").disabled = !date.value || date.value >= today;
    if (!ready) return;
    get("daily-signed-out").hidden = !journal.connected || journal.signedIn;
    if (journal.connected && !journal.signedIn) {
      subjects.replaceChildren();
      status.textContent = "";
      return;
    }
    const groups = collect(journal.snapshot(), date.value || today);
    status.textContent = groups.length ? groups.length + (groups.length === 1 ? " subject recorded" : " subjects recorded") :
      "No study activity is recorded for this day.";
    subjects.replaceChildren(...groups.map(([name, group]) => {
      const section = element("section");
      section.className = "panel daily-subject";
      section.append(element("h2", name));
      appendList(section, "What you learned", group.notes, note => {
        const item = element("li");
        item.append(linkOrText(note.title, note.href), element("p", note.summary));
        return item;
      });
      appendList(section, "Lessons studied", [...group.lessons.values()], lesson => {
        const item = element("li");
        item.append(linkOrText(lesson.title, lesson.href));
        if (lesson.ms > 0) item.append(document.createTextNode(" · " + time(lesson.ms)));
        return item;
      });
      appendList(section, "Practice and tutor review", group.practice, activity => {
        const item = element("li");
        item.append(linkOrText(activity.title, activity.href), document.createTextNode(" · " + activity.count + (activity.count === 1 ? " event" : " events")));
        return item;
      });
      return section;
    }));
  }

  date.value = localDay();
  date.addEventListener("change", render);
  get("daily-prev").addEventListener("click", () => { date.value = addDays(date.value || localDay(), -1); render(); });
  get("daily-next").addEventListener("click", () => { date.value = addDays(date.value, 1); render(); });
  get("daily-today").addEventListener("click", () => { date.value = localDay(); render(); });
  addEventListener("study-journal-change", render);
  addEventListener("focus", () => void journal.refreshSnapshot().catch(() => {}));
  setInterval(() => { if (!document.hidden) void journal.refreshSnapshot().catch(() => {}); }, 15000);
  void journal.ready.then(() => { ready = true; render(); });
})();
