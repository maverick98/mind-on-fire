"use strict";

(() => {
  const staleAfterDays = 14;
  const pageUrl = value => {
    if (typeof value !== "string" || !value) return null;
    try {
      const url = new URL(value, location.origin + "/index.html");
      return url.origin === location.origin && (url.pathname === "/" || url.pathname.endsWith(".html")) ? url : null;
    } catch { return null; }
  };
  const day = () => {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, "0")).join("-");
  };
  const ago = (today, date) => (Date.parse(today) - Date.parse(date)) / 86_400_000;
  const route = url => url.pathname === "/" ? "/index.html" : url.pathname;
  const related = (lesson, place) => route(lesson) === route(place) &&
    (!lesson.hash || lesson.hash === place.hash || place.hash.startsWith(lesson.hash + "-"));
  const plural = (count, singular, multiple) => count + " " + (count === 1 ? singular : multiple);

  function visitHistory(state) {
    const visits = new Map();
    const remember = (value, date) => {
      const url = pageUrl(value);
      if (!url || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const key = route(url) + url.hash;
      if (!visits.has(key) || visits.get(key).date < date) visits.set(key, { url, date });
    };
    for (const [href, date] of Object.entries(state.visits || {})) remember(href, date);
    for (const [date, activity] of Object.entries(state.days)) {
      for (const href of Object.keys(activity.places || {})) remember(href, date);
    }
    return [...visits.values()].sort((a, b) => b.date.localeCompare(a.date));
  }

  function dueTopics(state, today) {
    return Object.entries(state.topics).flatMap(([id, topic]) => {
      const url = pageUrl(topic.lesson);
      if (!url || !topic.context || !topic.label || !topic.due || topic.due > today) return [];
      const gap = Boolean(topic.misses && !topic.streak);
      const chat = topic.source === "codex" && !topic.attempts;
      url.searchParams.set("revise", id);
      if (chat) url.searchParams.set("quiz", "1");
      return [{
        href: url.pathname + url.search + url.hash, lesson: url, title: topic.label, date: topic.due,
        kind: gap ? "Fix a mistake" : chat ? "Quiz me on a chat doubt" : "Review from memory",
        rank: gap ? 0 : topic.attempts ? 1 : chat ? 2 : 3,
        reason: gap ? "The last practice left a gap. Revisit the lesson and try a fresh question." :
          chat ? "You asked about this in a connected or imported chat." :
          topic.due < today ? "Scheduled review overdue since " + topic.due + "." :
          "Scheduled for review today."
      }];
    }).sort((a, b) => a.rank - b.rank || a.date.localeCompare(b.date));
  }

  function coverage(state, visits, today, reviews) {
    const evidence = Object.values(state.topics).flatMap(topic => {
      const url = pageUrl(topic.lesson);
      return url && topic.attempts ? [{ url, date: topic.last }] : [];
    });
    const units = [...document.querySelectorAll(".curriculum > [data-study-practice]")].map((unit, index) => {
      const read = unit.querySelector("ul a");
      const practice = pageUrl(unit.dataset.studyPractice);
      const tags = [...unit.querySelectorAll("a")].map(link => pageUrl(link.href)).filter(Boolean);
      if (practice) tags.push(practice);
      const covers = place => tags.some(tag => related(tag, place));
      const practiced = evidence.filter(entry => covers(entry.url));
      const dates = [...visits.filter(entry => covers(entry.url)), ...practiced].map(entry => entry.date).filter(Boolean).sort();
      const last = dates.at(-1);
      const stale = last && ago(today, last) >= staleAfterDays;
      return {
        index, title: unit.querySelector("h3").textContent,
        href: !last || !practice ? read.getAttribute("href") : practice.pathname + practice.hash,
        kind: !last ? "Explore a new unit" : stale ? "Revisit a neglected unit" : "Check your understanding",
        reason: !last ? "No study activity recorded for this unit yet." :
          stale ? "Your last recorded activity in this unit was " + last + "." :
          "You’ve visited this unit. Try a practice check to see what you can recall.",
        last, stale, practiced: practiced.length > 0, coveredByReview: reviews.some(item => covers(item.lesson))
      };
    });
    return units.filter(unit => !unit.coveredByReview && (unit.stale || !unit.practiced))
      .sort((a, b) => Number(Boolean(b.stale)) - Number(Boolean(a.stale)) ||
        Number(Boolean(b.last)) - Number(Boolean(a.last)) || (a.last || "").localeCompare(b.last || "") || a.index - b.index)[0];
  }

  function render() {
    const list = document.getElementById("study-next-list");
    if (!list) return;
    const journal = window.StudyJournal;
    const today = day();
    const state = journal.snapshot();
    const visits = visitHistory(state);
    const due = dueTopics(state, today);
    const chosen = due.slice(0, 1);
    const neglected = coverage(state, visits, today, chosen);
    const second = due[1];
    if (second?.rank <= 1) chosen.push(second);
    if (neglected) chosen.push(neglected);
    const nextReview = due.find(item => !chosen.includes(item) && item.rank === 2) || due.find(item => !chosen.includes(item));
    if (chosen.length < 3 && nextReview) chosen.push(nextReview);
    if (!chosen.length) chosen.push({
      kind: "Practice across topics", title: "Assessment", href: "#assessment",
      reason: "Use a mixed assessment while your scheduled reviews are up to date."
    });

    document.getElementById("study-next-status").textContent =
      due.length ? plural(due.length, "topic ready to review", "topics ready to review") + "." : "You’re up to date on scheduled reviews.";
    const signature = JSON.stringify(chosen.map(({ href, title, kind, reason }) => [href, title, kind, reason]));
    if (list.dataset.signature !== signature) {
      list.dataset.signature = signature;
      list.replaceChildren(...chosen.map(({ href, title, kind, reason }) => {
        const item = document.createElement("li");
        const label = Object.assign(document.createElement("span"), { className: "study-action", textContent: kind });
        const link = Object.assign(document.createElement("a"), { href, textContent: title });
        const description = Object.assign(document.createElement("p"), { textContent: reason });
        item.append(label, link, description);
        return item;
      }));
    }

    const chatCount = due.filter(item => item.rank === 2).length;
    for (const badge of document.querySelectorAll("[data-workspace-state]")) {
      const link = badge.dataset.workspaceState;
      const target = pageUrl(link);
      const visit = visits.find(entry => related(target, entry.url))?.date;
      badge.textContent = link === "study-journal.html" && due.length ? plural(due.length, "review due", "reviews due") :
        link === "chat-feed.html" && chatCount ? plural(chatCount, "chat doubt ready for a quiz", "chat doubts ready for quizzes") :
        visit === today ? "Opened today" : visit ? "Last opened " + visit : "";
    }
  }

  function refresh() {
    if (!document.getElementById("study-next-list")) return;
    render();
    const journal = window.StudyJournal;
    void journal.refreshSnapshot().then(journal.syncChatTopics, journal.syncChatTopics).catch(() => {});
  }

  addEventListener("study-page-ready", refresh);
  addEventListener("study-journal-change", render);
  addEventListener("focus", refresh);
  setInterval(() => { if (!document.hidden) refresh(); }, 60_000);
})();
