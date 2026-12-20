"use strict";

(() => {
  const key = "mind-on-fire.study.v1";
  const preferences = {
    style: ["worked", "principles", "socratic", "concise"],
    pace: ["adaptive", "steady", "harder"]
  };
  const empty = () => ({ version: 1, days: {}, topics: {}, preferences: { style: "worked", pace: "adaptive" } });
  const bounded = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
  const localDay = timestamp => {
    const date = new Date(timestamp);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  };
  const dayAfter = (day, days) => {
    const [year, month, date] = day.split("-").map(Number);
    return localDay(new Date(year, month - 1, date + days).getTime());
  };
  const cleanLink = value => {
    try {
      const url = new URL(value, location.origin);
      if (url.origin === location.origin && /\.(html|pdf)$/i.test(url.pathname)) return url.pathname + url.search + url.hash;
    } catch {}
    return "";
  };
  const recordObject = value => value && typeof value === "object" && !Array.isArray(value);

  function readBrowser() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      return record?.version === 1 && recordObject(record.days) && recordObject(record.topics) &&
        recordObject(record.preferences) ? record : empty();
    } catch { return empty(); }
  }


  let currentState;
  let currentRevision = 0;
  let learner = "";
  const connected = location.protocol !== "file:";
  const endpoint = "/api/study-journal";
  const sessionsEndpoint = "/api/study-session";
  const read = () => currentState || (connected ? empty() : readBrowser());
  const notify = () => window.dispatchEvent(new Event("study-journal-change"));
  const failed = () => window.dispatchEvent(new Event("study-journal-save-failed"));

  async function readDatabase() {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (response.status === 401) return { signedOut: true };
    if (!response.ok) throw new Error("Journal unavailable.");
    return response.json();
  }

  let ready = connected ? readDatabase().then(data => {
    learner = data.learner || "";
    if (data.state) currentState = data.state;
    currentRevision = data.revision || 0;
    if (learner) noteSessionActivity();
    notify();
  }).catch(failed) : Promise.resolve();
  function update(change) {
    const write = async () => {
      try {
        if (!connected) {
          const record = readBrowser();
          change(record);
          localStorage.setItem(key, JSON.stringify(record));
          notify();
          return true;
        }
        for (let attempt = 0; attempt < 5; attempt++) {
          if (!learner) return false;
          const { state, revision, learner: owner } = await readDatabase();
          if (owner !== learner) throw new Error("Study account changed.");
          const record = state || empty();
          change(record);
          const response = await fetch(endpoint, {
            method: "PUT", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ revision, state: record, learner })
          });
          if (response.status === 409) continue;
          if (!response.ok) throw new Error("Journal save failed.");
          if (revision + 1 > currentRevision) {
            currentState = record;
            currentRevision = revision + 1;
            notify();
          }
          return true;
        }
      } catch {}
      failed();
      return false;
    };
    const run = () => navigator.locks ? navigator.locks.request(key, write) : write();
    const pending = ready.then(run);
    ready = pending.catch(failed);
    return pending;
  }

  function recordAttempt(event) {
    const id = bounded(event.id, 240);
    if (event.learner && event.learner !== learner) return;
    if (!id || !["miss", "correct", "review-gap", "stuck", "discussed"].includes(event.outcome)) return;
    const today = localDay(Date.now());
    const refs = (event.references || []).slice(0, 5).flatMap(ref => {
      const href = cleanLink(ref.href);
      return href ? [{ href, title: bounded(ref.title, 200) }] : [];
    });
    void update(journal => {
      const topic = Object.hasOwn(journal.topics, id) ? journal.topics[id] : {
        label: "", attempts: 0, misses: 0, streak: 0, notes: [], references: [], due: today
      };
      topic.label = bounded(event.label, 170) || topic.label;
      topic.lesson = cleanLink(event.lesson) || topic.lesson || "";
      topic.references = refs.length ? refs : topic.references;
      topic.context = bounded(event.context, 180) || topic.context || "";
      let newEvidence = true;
      if (event.question && event.outcome === "discussed") {
        topic.discussions ??= [];
        const previous = event.discussionId && topic.discussions.find(entry => entry.id === event.discussionId);
        if (previous) {
          previous.recap = bounded(event.detail, 1800);
          newEvidence = false;
        } else {
          topic.discussions.unshift({ id: event.discussionId, day: today, question: bounded(event.question, 5000),
            recap: bounded(event.detail, 1800) });
        }
      }
      topic.last = today;
      if (event.outcome !== "discussed") topic.attempts++;
      if (event.outcome !== "correct" && event.outcome !== "discussed") {
        topic.misses++;
        topic.streak = 0;
        topic.due = today;
      } else if (event.outcome === "correct") {
        topic.streak++;
        topic.due = dayAfter(today, [1, 3, 7, 14, 30][Math.min(topic.streak - 1, 4)]);
      }
      if (event.outcome !== "discussed") {
        topic.notes = [{ day: today, outcome: event.outcome, detail: bounded(event.detail, 1800), question: bounded(event.question, 540) }, ...topic.notes];
      }
      journal.topics[id] = topic;
      const day = journal.days[today] ??= { ms: 0, evidence: 0, places: {} };
      if (newEvidence) day.evidence++;
    });
  }

  function profileFor(context, references = [], requestedTopic = "", expectedLearner = learner) {
    const journal = learner === expectedLearner ? read() : empty();
    const relevant = new Set(references.map(ref => cleanLink(ref.lesson?.href)).filter(Boolean));
    const matches = Object.entries(journal.topics).filter(([id, topic]) =>
      id === requestedTopic || id === "tutor:" + context || relevant.has(topic.lesson));
    const discussions = matches.flatMap(([, topic]) => topic.discussions || []).sort((a, b) => b.day.localeCompare(a.day)).slice(0, 2);
    const gaps = matches.filter(([, topic]) => topic.misses)
      .sort(([, a], [, b]) => Number(!b.streak) - Number(!a.streak) || b.misses - a.misses).slice(0, 3)
      .map(([, topic]) => bounded(topic.notes.find(note => note.outcome !== "correct")?.detail || topic.label, 180));
    return {
      style: preferences.style.includes(journal.preferences.style) ? journal.preferences.style : "worked",
      pace: preferences.pace.includes(journal.preferences.pace) ? journal.preferences.pace : "adaptive",
      gaps, discussions,
      recentQuestion: matches.flatMap(([, topic]) => topic.notes).find(note => note.question)?.question || ""
    };
  }

  let chatSync;
  async function syncChatTopics() {
    if (!learner) return { chats: 0, count: 0 };
    chatSync ??= (async () => {
      const response = await fetch("/api/codex-review");
      if (!response.ok) throw new Error("Could not sync Codex study topics.");
      const { chats, topics, primaryOnly } = await response.json();
      if (!chats) return { chats: 0, count: 0 };
      const known = read().topics;
      const additions = topics.filter(item => !Object.hasOwn(known, item.id));
      const allowed = new Set(topics.map(item => item.id));
      const cleanup = primaryOnly && topics.length && Object.entries(known).some(([id, topic]) => topic.source === "codex" && !allowed.has(id));
      if (additions.length || cleanup) {
        const today = localDay(Date.now());
        const saved = await update(journal => {
          if (cleanup) for (const [id, topic] of Object.entries(journal.topics)) {
            if (topic.source !== "codex" || allowed.has(id)) continue;
            if (!topic.attempts) delete journal.topics[id];
            else {
              topic.source = "practice";
              topic.discussions = [];
              topic.notes = topic.notes.map(({ day, outcome }) => ({ day, outcome, question: "", detail: "" }));
            }
          }
          for (const item of additions) {
            if (Object.hasOwn(journal.topics, item.id)) continue;
            journal.topics[item.id] = {
              label: item.label, source: "codex", context: item.context, lesson: item.lesson,
              references: item.references, attempts: 0, misses: 0, streak: 0, notes: [],
              due: today, discussions: [{ id: item.id, day: item.day || today, question: item.question, recap: "" }]
            };
          }
        });
        if (!saved) throw new Error("Could not save the Codex review queue.");
      }
      return { chats, count: topics.length };
    })().finally(() => { chatSync = undefined; });
    return chatSync;
  }

  async function refreshSnapshot() {
    await ready;
    if (!learner) return;
    const data = await readDatabase();
    if (data.learner !== learner || data.revision <= currentRevision) return;
    currentState = data.state;
    currentRevision = data.revision;
    notify();
  }

  function updateFocusPlan(change) {
    return update(record => {
      const previous = record.focusPlan;
      const plan = change(previous);
      if (!plan) return;
      if (previous && previous.start !== plan.start) {
        (record.focusHistory ??= []).push({
          start: previous.start, end: previous.end, subjects: previous.sources.map(source => source.label),
          total: previous.tasks.length, complete: previous.tasks.filter(task => previous.results[task.id]?.applied).length
        });
      }
      record.focusPlan = plan;
    });
  }

  async function requestFocusTutor(payload) {
    await ready;
    if (!learner) throw new Error("Sign in to use the local tutor.");
    const response = await fetch("/api/tutor/focus", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, learner })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The local tutor is unavailable.");
    return data;
  }

  function saveFocusCoaching(review, question) {
    const id = bounded(review?.taskId, 1600);
    if (!id || !["met", "needs_work", "uncertain"].includes(review?.status)) return Promise.resolve(false);
    const entry = {
      day: localDay(Date.now()), status: review.status, question: bounded(question, 380),
      correction: bounded(review.correction, 520), lesson: cleanLink(review.lesson)
    };
    return update(record => {
      const history = record.focusCoaching ??= {};
      const past = Object.hasOwn(history, id) && Array.isArray(history[id]) ? history[id] : [];
      Object.defineProperty(history, id, { value: [entry, ...past].slice(0, 8), enumerable: true, writable: true, configurable: true });
    });
  }

  window.StudyJournal = { recordAttempt, profileFor, syncChatTopics, refreshSnapshot, updateFocusPlan,
    requestFocusTutor, saveFocusCoaching, get ready() { return ready; },
    snapshot: () => structuredClone(read()),
    get connected() { return connected; },
    get signedIn() { return Boolean(learner); },
    storageKey: root => learner ? root + "." + learner : root,
    topic: id => {
      const topics = read().topics;
      return Object.hasOwn(topics, id) ? topics[id] : null;
    }
  };

  const onJournal = location.pathname.endsWith("/study-journal.html");
  const onAccount = location.pathname.endsWith("/study-account.html");
  const onDailyJournal = location.pathname.endsWith("/daily-journal.html");
  const focus = () => document.visibilityState === "visible" && document.hasFocus() && !onJournal && !onAccount && !onDailyJournal;
  const rootHash = ["", "#home", "#materials", "#topics", "#cases", "#systems-tracks", "#data-tracks", "#learning-report", "#teacher-materials"];
  const studyPlace = () => {
    const path = location.pathname === "/" ? "/index.html" : location.pathname;
    if (path === "/index.html" && rootHash.includes(location.hash)) return null;
    const href = cleanLink(path + location.hash);
    let section;
    try { section = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}
    const heading = section?.matches("h1,h2,h3") ? section : section?.querySelector("h1,h2,h3");
    const title = bounded(heading?.textContent || document.querySelector("main h1")?.textContent || document.title, 140);
    return href ? { href, title } : null;
  };


  // A subtopic link belongs to its enclosing lecture. Existing visit and
  // activity records can therefore contribute dates without changing their URLs.
  const lessonSelector = "li.lecture[id], section.chapter-section[id]";
  const currentPath = location.pathname === "/" ? "/index.html" : location.pathname;
  const lessonPanels = new Map();
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const pendingStudyDates = new Set();

  const numberedLesson = hash => /^#(lesson-\d+|chapter-\d+)(?:-trace|-section-\d+)?$/.exec(hash)?.[1];

  function lessonFor(href) {
    const url = new URL(href, location.origin);
    if (url.origin !== location.origin || url.pathname !== currentPath) return null;
    if (currentPath === "/index.html") {
      const numbered = numberedLesson(url.hash);
      return numbered ? [...lessonPanels.keys()].find(section => lessonPanels.get(section).anchor === numbered) || null : null;
    }
    let target;
    try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); }
    catch { return null; }
    if (lessonPanels.has(target)) return target;
    const section = target?.closest(lessonSelector);
    if (section && lessonPanels.has(section)) return section;
    if (lessonPanels.size !== 1) return null;
    const only = lessonPanels.keys().next().value;
    return !url.hash || only.matches("h1") ? only : null;
  }

  function lessonKey(section) {
    const anchor = lessonPanels.get(section)?.anchor;
    return cleanLink(currentPath + (anchor ? "#" + encodeURIComponent(anchor) : ""));
  }

  function saveStudyDate(section, date = localDay(Date.now())) {
    const href = lessonKey(section);
    const panel = lessonPanels.get(section);
    const requestKey = href + "@" + date;
    if (!href || !panel || read().studyDates?.[href]?.dates?.includes(date) || pendingStudyDates.has(requestKey)) {
      return Promise.resolve(false);
    }
    pendingStudyDates.add(requestKey);
    return update(journal => {
      journal.studyDates ??= {};
      const entry = journal.studyDates[href] ??= { title: panel.title, dates: [] };
      entry.title = panel.title;
      const dates = new Set([...entry.dates, date]);
      for (const [visited, visitedOn] of Object.entries(journal.visits || {})) {
        if (datePattern.test(visitedOn) && lessonFor(visited) === section) dates.add(visitedOn);
      }
      for (const [studiedOn, day] of Object.entries(journal.days)) {
        if (datePattern.test(studiedOn) && Object.keys(day.places || {}).some(place => lessonFor(place) === section)) {
          dates.add(studiedOn);
        }
      }
      entry.dates = [...dates].sort();
    }).finally(() => pendingStudyDates.delete(requestKey));
  }

  function renderLessonDates() {
    if (!lessonPanels.size) return;
    const journal = read();
    const datesByLesson = new Map();
    function include(href, date) {
      if (!datePattern.test(date)) return;
      const section = lessonFor(href);
      if (!section) return;
      if (!datesByLesson.has(section)) datesByLesson.set(section, new Set());
      datesByLesson.get(section).add(date);
    }
    for (const [href, record] of Object.entries(journal.studyDates || {})) {
      for (const date of record.dates) include(href, date);
    }
    for (const [href, date] of Object.entries(journal.visits || {})) include(href, date);
    for (const [date, day] of Object.entries(journal.days)) {
      for (const href of Object.keys(day.places || {})) include(href, date);
    }
    const today = localDay(Date.now());
    for (const [section, panel] of lessonPanels) {
      const dates = [...(datesByLesson.get(section) || [])].sort().reverse();
      panel.details.hidden = connected && !learner;
      panel.summary.textContent = dates.length ? "Study dates · " + dates.length : "Study dates";
      panel.list.textContent = dates.length ? dates.join(", ") : "No study dates recorded yet.";
      panel.button.disabled = dates.includes(today);
      panel.button.textContent = panel.button.disabled ? "Today recorded" : "Log today";
    }
  }

  function mountLessonDates() {
    if (onJournal || onAccount || onDailyJournal) return;
    for (const [section] of lessonPanels) {
      if (!section.isConnected) lessonPanels.delete(section);
    }
    const dynamic = currentPath === "/index.html";
    const numbered = dynamic ? numberedLesson(location.hash) : "";
    if (dynamic && !numbered) return;
    const sections = dynamic ? [] : [...document.querySelectorAll(lessonSelector)]
      .filter(section => !section.querySelector(lessonSelector));
    if (!sections.length) {
      const title = document.querySelector(dynamic ? "main .lesson-heading h1" : "main h1");
      if (title) sections.push(title);
    }
    for (const section of sections) {
      if (lessonPanels.has(section)) continue;
      const label = section.matches("h1") ? section : section.querySelector(":scope > h2, :scope > h3, :scope > a");
      if (!label) continue;
      const details = document.createElement("details");
      details.className = "lesson-study-dates";
      details.hidden = true;
      const summary = document.createElement("summary");
      const list = document.createElement("p");
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "Log today for " + label.textContent.trim());
      const status = document.createElement("p");
      status.setAttribute("role", "status");
      details.append(summary, list, button, status);
      if (section.matches("li")) section.append(details);
      else label.after(details);
      const title = bounded(label.textContent, 140);
      lessonPanels.set(section, { details, summary, list, button, title, anchor: numbered || section.id });
      button.addEventListener("click", async () => {
        button.disabled = true;
        const saved = await saveStudyDate(section);
        renderLessonDates();
        status.textContent = saved || button.disabled ? "" : "Study date could not be saved.";
      });
    }
    renderLessonDates();
  }

  function noteLessonDate() {
    if (!learner || document.hidden) return;
    const section = lessonFor(currentPath + location.hash);
    if (section) void saveStudyDate(section);
  }

  const visitsPending = new Set();
  function noteVisit() {
    if (!learner || onAccount || onDailyJournal || document.hidden) return;
    const path = location.pathname === "/" ? "/index.html" : location.pathname;
    if (path === "/index.html" && ["", "#home", "#focus-plan", "#study-next", "#study-tools", "#study-workspace", "#teacher-quiz", "#teacher-materials", "#learning-report"].includes(location.hash)) return;
    const href = cleanLink(path + location.hash);
    const today = localDay(Date.now());
    if (!href || visitsPending.has(href) || read().visits?.[href] === today) return;
    visitsPending.add(href);
    void update(journal => {
      journal.visits ??= {};
      journal.visits[href] = today;
    }).finally(() => visitsPending.delete(href));
  }

  let currentSession;
  let sessionActivity = Date.now();
  const idleSession = 30 * 60_000;
  function startSession() {
    try {
      const previous = JSON.parse(sessionStorage.getItem(key + ".session"));
      currentSession = previous && sessionActivity - previous.last < idleSession ? previous.id : crypto.randomUUID();
      sessionStorage.setItem(key + ".session", JSON.stringify({ id: currentSession, last: sessionActivity }));
    } catch { currentSession = crypto.randomUUID(); }
  }

  function reportSession(activeMs, ended = false) {
    if (!learner || !currentSession) return;
    const body = JSON.stringify({ id: currentSession, learner, observed: Date.now(), activeMs, ended });
    if (ended && navigator.sendBeacon?.(sessionsEndpoint, new Blob([body], { type: "application/json" }))) return;
    void fetch(sessionsEndpoint, { method: "POST", headers: { "Content-Type": "application/json" },
      body, keepalive: true }).catch(() => {});
  }

  function noteSessionActivity() {
    if (!learner || document.visibilityState !== "visible" || !document.hasFocus()) return;
    const now = Date.now();
    const starting = !currentSession || now - sessionActivity >= idleSession;
    sessionActivity = now;
    if (starting) {
      startSession();
      reportSession(0);
    }
  }

  addEventListener("storage", event => {
    if (event.key === "mind-on-fire.auth-change") location.reload();
  });
  let previousTick = performance.now();
  let activityUntil = previousTick + 300_000;
  let wasFocused = focus();
  let place = studyPlace();

  function flushTime() {
    const now = performance.now();
    const ms = Math.round(Math.max(0, Math.min(now, activityUntil) - previousTick));
    previousTick = now;
    if ((connected && !learner) || !wasFocused || ms < 1 || ms > 16_000) return;
    const active = place;
    if (Date.now() - sessionActivity < idleSession) {
      reportSession(active ? ms : 0);
      try { sessionStorage.setItem(key + ".session", JSON.stringify({ id: currentSession, last: Date.now() })); } catch {}
    }
    if (!active) return;
    const end = Date.now();
    const midnight = new Date(end);
    midnight.setHours(0, 0, 0, 0);
    const sinceMidnight = end - midnight.getTime();
    const currentMs = Math.min(ms, sinceMidnight);
    const spans = currentMs === ms ? [[localDay(end), ms]] :
      [[localDay(end - ms), ms - currentMs], [localDay(end), currentMs]];
    const section = lessonFor(active.href);
    if (section) {
      for (const [date, duration] of spans) {
        if (duration) void saveStudyDate(section, date);
      }
    }
    void update(journal => {
      for (const [date, duration] of spans) {
        if (!duration) continue;
        const day = journal.days[date] ??= { ms: 0, evidence: 0, places: {} };
        day.ms += duration;
        const entry = day.places[active.href] ??= { title: active.title, ms: 0 };
        entry.ms += duration;
      }
    });
  }

  function activity() {
    if (performance.now() >= activityUntil) flushTime();
    noteSessionActivity();
    activityUntil = performance.now() + 300_000;
  }

  function setPresence() {
    flushTime();
    const focused = focus();
    if (focused && !wasFocused) activity();
    wasFocused = focused;
  }

  for (const event of ["pointerdown", "keydown", "scroll"]) addEventListener(event, activity, { passive: true });
  addEventListener("focus", noteSessionActivity);
  addEventListener("pageshow", () => { noteSessionActivity(); reportSession(0); });
  addEventListener("pagehide", () => {
    flushTime();
    reportSession(0, true);
  });
  mountLessonDates();
  addEventListener("study-journal-change", renderLessonDates);
  addEventListener("study-page-ready", mountLessonDates);
  for (const event of ["focus", "hashchange", "study-page-ready"]) addEventListener(event, noteLessonDate);
  document.addEventListener("visibilitychange", noteLessonDate);
  document.addEventListener("toggle", event => {
    if (!learner || document.hidden || !event.target.matches?.(".fa-lecture-details[open]")) return;
    const section = event.target.closest(lessonSelector);
    if (section) void saveStudyDate(section);
  }, true);
  void ready.then(noteLessonDate);
  void ready.then(noteVisit);
  addEventListener("focus", noteVisit);
  addEventListener("hashchange", noteVisit);
  addEventListener("study-page-ready", noteVisit);
  document.addEventListener("visibilitychange", noteVisit);
  if (!onJournal) {
    addEventListener("focus", setPresence);
    addEventListener("blur", setPresence);
    document.addEventListener("visibilitychange", setPresence);
    addEventListener("hashchange", () => {
      flushTime();
      place = studyPlace();
      activity();
    });
    window.addEventListener("study-page-ready", () => { place = studyPlace(); });
    setInterval(flushTime, 10_000);
    return;
  }

  const formatTime = ms => {
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return seconds + " sec";
    const minutes = Math.floor(seconds / 60);
    return minutes < 60 ? minutes + " min" : Math.floor(minutes / 60) + " hr " + minutes % 60 + " min";
  };
  const child = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });
  const go = (href, title) => {
    const safe = cleanLink(href);
    if (!safe) return child("span", title);
    return Object.assign(child("a", title), { href: safe });
  };
  const get = id => document.getElementById(id);
  const timeLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" });
  let sessionHistory = { sessions: [], signins: [] };
  async function renderSessions() {
    if (!connected) return;
    try {
      const response = await fetch(sessionsEndpoint, { cache: "no-store" });
      if (!response.ok) return;
      sessionHistory = await response.json();
      const { sessions, signins } = sessionHistory;
      get("journal-signins").replaceChildren(...signins.map(signin => child("li",
        timeLabel.format(signin.started) + " · " + (signin.ended ? "Signed out " + timeLabel.format(signin.ended) : "Sign-in active")
      )));
      get("journal-empty-signins").hidden = signins.length > 0;
      get("journal-empty-sessions").hidden = sessions.length > 0;
      get("journal-sessions").replaceChildren(...sessions.map(session => {
        const end = session.ended || session.lastSeen;
        const li = child("li");
        li.append(child("strong", timeLabel.format(session.started)),
          child("p", (session.ended ? "Left " : "Last seen ") + timeLabel.format(end) +
            " · " + formatTime(end - session.started) + " elapsed · " + formatTime(session.activeMs) + " active"));
        return li;
      }));
    } catch {}
  }
  void ready.then(renderSessions);
  addEventListener("focus", renderSessions);
  const style = get("journal-style"), pace = get("journal-pace");
  const existing = profileFor("");
  style.value = existing.style;
  pace.value = existing.pace;

  const codexPanel = get("journal-codex");
  const codexStatus = get("journal-codex-status");
  const codexSync = get("journal-codex-sync");
  let syncingCodex = false;

  async function syncCodex() {
    if (!learner || syncingCodex) return;
    syncingCodex = true;
    codexSync.disabled = true;
    codexStatus.textContent = "Checking connected and imported chats…";
    try {
      const { chats, count } = await syncChatTopics();
      codexStatus.textContent = chats ? count + " study doubts from " + chats +
        (chats === 1 ? " chat." : " chats.") : "Connect a Codex chat or import a conversation in Chat feed.";
    } catch (error) {
      codexStatus.textContent = error.message;
    } finally {
      codexSync.disabled = false;
      syncingCodex = false;
    }
  }
  codexSync.onclick = () => void syncCodex();
  addEventListener("focus", () => void syncCodex());
  window.setInterval(() => { if (!document.hidden) void syncCodex(); }, 30000);

  function render() {
    const data = read();
    get("journal-signed-out").hidden = !connected || Boolean(learner);
    codexPanel.hidden = !learner;
    get("journal-preferences").querySelectorAll("select,button").forEach(control => { control.disabled = connected && !learner; });
    const today = localDay(Date.now());
    const dates = Array.from({ length: 7 }, (_, index) => dayAfter(today, -index));
    const total = dates.reduce((sum, date) => sum + (data.days[date]?.ms || 0), 0);
    get("journal-today").textContent = formatTime(data.days[today]?.ms || 0);
    get("journal-week").textContent = formatTime(total);
    const due = Object.values(data.topics).filter(topic => topic.due <= today)
      .sort((a, b) => Number(!a.streak) === Number(!b.streak) ? b.misses - a.misses : Number(!b.streak) - Number(!a.streak));
    get("journal-due").textContent = String(due.length);
    const days = Object.keys(data.days).sort().reverse().slice(0, 31);
    get("journal-days").replaceChildren(...days.map(date => {
      const info = data.days[date];
      const item = child("li");
      item.append(child("strong", date + " · " + formatTime(info.ms)), child("p", info.evidence + " recorded study events"));
      const placements = Object.entries(info.places).sort(([, a], [, b]) => b.ms - a.ms).slice(0, 5);
      if (placements.length) {
        const topics = child("ul");
        for (const [href, place] of placements) {
          const line = child("li");
          line.append(go(href, place.title), document.createTextNode(" · " + formatTime(place.ms)));
          topics.append(line);
        }
        item.append(topics);
      }
      return item;
    }));
    get("journal-empty-days").hidden = days.length > 0;
    const recordedLessons = Object.entries(data.studyDates || {}).filter(([, entry]) => entry.dates?.length)
      .sort(([, a], [, b]) => [...b.dates].sort().at(-1).localeCompare([...a.dates].sort().at(-1)));
    get("journal-empty-study-dates").hidden = recordedLessons.length > 0;
    get("journal-study-dates").replaceChildren(...recordedLessons.map(([href, entry]) => {
      const item = child("li");
      item.append(go(href, entry.title), child("p", [...entry.dates].sort().reverse().join(", ")));
      return item;
    }));
    const search = get("journal-search").value.trim().toLowerCase();
    const reviewTopics = Object.entries(data.topics).filter(([, topic]) => !search ||
      [topic.label, ...topic.notes.map(note => note.detail), ...(topic.discussions || []).map(item => item.question)]
        .some(value => value?.toLowerCase().includes(search)))
      .sort(([, a], [, b]) => Number(b.due <= today) - Number(a.due <= today) || b.misses - a.misses);
    get("journal-topics").replaceChildren(...reviewTopics.map(([id, topic]) => {
      const li = child("li");
      if (topic.source === "codex") li.dataset.source = "codex";
      li.append(child("strong", topic.label),
        child("p", (topic.due <= today ? "Review due" : "Next review " + topic.due) +
          " · " + topic.misses + " gaps in " + topic.attempts + " practice events" +
          (topic.source === "codex" ? " · From chat" : "")));
      const latestGap = topic.notes.find(note => note.outcome !== "correct" && note.detail);
      if (latestGap) li.append(child("p", latestGap.detail));
      if (topic.discussions?.[0]) {
        li.append(child("p", "Last discussion · " + topic.discussions[0].question));
        const history = child("details");
        history.append(child("summary", "Discussion history"));
        for (const entry of topic.discussions) {
          const item = child("div");
          item.append(child("strong", entry.day + " · " + entry.question), child("p", entry.recap));
          history.append(item);
        }
        li.append(history);
      }
      if (topic.lesson) {
        const url = new URL(topic.lesson, location.origin);
        url.searchParams.set("revise", id);
        if (topic.context === "local-checkpoint" && /^home-quiz-[a-z]+$/.test(id)) {
          li.append(go("/index.html?checkpoint=" + id.slice("home-quiz-".length) + "#teacher-quiz", "Try another recall question"),
            document.createTextNode(" · "), go(topic.lesson, "Review the lesson"));
        } else {
          li.append(go(url.href, "Revise with tutor"));
        }
        if (topic.source === "codex") {
          url.searchParams.set("quiz", "1");
          li.append(document.createTextNode(" · "), go(url.href, "Quiz me"));
        }
      }
      const mistakes = topic.notes.filter(note => note.outcome !== "correct" && note.detail);
      if (mistakes.length > 1) {
        const history = child("details");
        const list = child("ul");
        for (const note of mistakes) list.append(child("li", note.day + " · " + (note.question ? note.question + " " : "") + note.detail));
        history.append(child("summary", "Recent mistakes"), list);
        li.append(history);
      }
      const refs = child("ul");
      for (const ref of topic.references) {
        const item = child("li");
        item.append(go(ref.href, ref.title));
        refs.append(item);
      }
      if (refs.childNodes.length) li.append(refs);
      return li;
    }));
    get("journal-empty-topics").hidden = reviewTopics.length > 0 || Boolean(search);
    get("journal-no-matches").hidden = !search || reviewTopics.length > 0;
  }

  get("journal-preferences").addEventListener("submit", async event => {
    event.preventDefault();
    if (!preferences.style.includes(style.value) || !preferences.pace.includes(pace.value)) return;
    const saved = await update(journal => { journal.preferences = { style: style.value, pace: pace.value }; });
    if (saved) get("journal-status").textContent = "Tutor preferences saved.";
  });
  get("journal-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ ...read(), ...sessionHistory }, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const download = Object.assign(document.createElement("a"), { href, download: "mind-on-fire-study-journal.json" });
    download.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });
  get("journal-search").addEventListener("input", render);
  window.addEventListener("study-journal-change", render);
  void ready.then(() => {
    const loaded = profileFor("");
    style.value = loaded.style;
    pace.value = loaded.pace;
    void syncCodex();
  });
  window.addEventListener("storage", event => { if (event.key === key) render(); });
  window.addEventListener("study-journal-save-failed", () => { get("journal-status").textContent = "The local study journal could not be saved or loaded."; });
  render();
})();
