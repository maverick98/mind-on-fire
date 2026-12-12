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


  const checkpoints = new Map([
    ["sqlite", {
      title: "SQLite snapshots and application concurrency",
      lesson: "sqlite-internals.html#wal",
      category: "software",
      pattern: /sqlite-internals/,
      pdf: "",
      questions: [
        ["A started reading before the WAL commit. B starts after it. What can they see?",
          ["Both must see the old value", "A can see the old value while B sees the new one", "B waits for A to disconnect"],
          1, "A keeps its older snapshot. B can read from the newer committed WAL frame."],
        ["Why does Mindfire also check a revision number before writing a journal?",
          ["It detects an application write based on a stale read", "It makes SQLite hold two writer locks", "It forces checkpointing"],
          0, "SQLite serializes writes, while the revision check detects when an earlier read is stale."]
      ]
    }],
    ["griffiths", {
      title: "Wave function and probability",
      lesson: "quantum-griffiths.html#griffiths-wave-function",
      category: "physics",
      pattern: /quantum-griffiths/,
      pdf: "study-pdf/griffiths-quantum.pdf#page=26",
      questions: [
        [
          "What does multiplication by e^(ikx) preserve?",
          ["Position density","Momentum distribution","The entire wave function"],
          0,
          "A factor of unit modulus leaves |ψ(x)|² unchanged. A spatial phase can shift momentum."
        ],
        [
          "What gives a position probability in [a,b]?",
          ["The peak of the density","The integral of the density over [a,b]","The average amplitude"],
          1,
          "Position probability is the area under |ψ(x)|² in the chosen interval."
        ]
      ]
    }],
    ["operators", {
      title: "Completeness of operator spaces",
      lesson: "functional-analysis.html#operator-space-completeness",
      category: "mathematics",
      pattern: /functional-analysis/,
      pdf: "",
      questions: [
        [
          "Where does the fixed-input sequence Tₙ(x) converge in this proof?",
          ["N","N′","The unit sphere of N"],
          1,
          "The sequence consists of outputs in N′. The input x stays fixed."
        ],
        [
          "Why does the proof give operator-norm convergence?",
          ["Pointwise convergence always suffices","One cutoff bounds the errors for every unit-ball input","The domain is complete"],
          1,
          "The common bound stays valid across the entire unit ball, so it bounds the supremum."
        ]
      ]
    }],
    ["kafka", {
      title: "Kafka consumer offsets",
      lesson: "index.html#kafka-01-offset",
      category: "software",
      pattern: /#kafka/,
      pdf: "",
      questions: [
        [
          "Scorecard reads record 25 and commits 26. What does 26 identify?",
          ["The next reading position","The last database row saved","The broker serving the partition"],
          0,
          "Kafka records the next reading position for the group and partition."
        ],
        [
          "Scorecard crashes after writing to the database but before committing 26. What can happen?",
          ["Record 25 can be delivered again","Kafka undoes the database write","Kafka skips 25 based on the database"],
          0,
          "The database write and the Kafka offset commit are separate. Make the write idempotent."
        ]
      ]
    }],
    ["sse", {
      title: "SSE reconnect and framing",
      lesson: "sse-websocket.html#load-balancer-crash",
      category: "software",
      pattern: /sse-websocket|#realtime/,
      pdf: "",
      questions: [
        [
          "The browser dispatched 103. The connection drops before event 104’s blank line. Which ID can the browser send on reconnect?",
          ["104","103","Neither"],
          1,
          "The incomplete event has not been dispatched. In this scenario the browser resumes with 103."
        ],
        [
          "What enables a replacement server to resume from an SSE cursor?",
          ["The header alone guarantees replay","The load balancer copies the crashed process memory","The replacement can access retained events and apply the cursor"],
          2,
          "Replay is application behavior. The cursor identifies a position, and the server needs the retained events."
        ]
      ]
    }],
    ["systems", {
      title: "System design fundamentals",
      lesson: "index.html#chapter-01",
      category: "software",
      pattern: /.*/,
      pdf: "",
      questions: [
        [
          "What should guide your first choice of a database?",
          ["Invariants, workload, and access patterns","The most popular database","The number of database features"],
          0,
          "A database choice should follow the guarantees, workload, and access patterns that the design needs."
        ],
        [
          "What is an invariant?",
          ["A property the relevant operations must preserve","A goal that may be missed on ordinary requests","A counter that must always grow"],
          0,
          "An invariant is a property the design preserves, such as never counting the same payment twice."
        ]
      ]
    }]
  ]);
  const recentLessons = [
    { key: "sqlite", url: "sqlite-internals.html", label: "SQLite internals · Mindfire and Match 80" },
    { key: "griffiths", url: "quantum-griffiths.html#griffiths-wave-function", label: "Griffiths · The wave function" },
    { key: "operators", url: "functional-analysis.html#lecture-1-cinematic", label: "Functional Analysis · 3D foundations" }
  ];
  const prefix = "home-quiz-";
  const quizKey = id => id.startsWith(prefix) && checkpoints.has(id.slice(prefix.length)) ? id.slice(prefix.length) : "";
  const quizHref = key => "/index.html?checkpoint=" + key + "#teacher-quiz";
  const node = (tag,text) => Object.assign(document.createElement(tag),{textContent:text});
  const linkTo = (href,title) => Object.assign(node("a",title),{href});
  let extras = {};
  let fetchedAt = 0;

  function focusKey(visits) {
    for (const {url} of visits) {
      if (url.pathname.endsWith("/study-journal.html") || ["#teacher-quiz","#teacher-materials","#learning-report"].includes(url.hash)) continue;
      for (const [key,item] of checkpoints) {
        if (key !== "systems" && item.pattern.test(url.pathname + url.hash)) return key;
      }
    }
    return "";
  }

  function showCheckpoint(holder, key, attempts) {
    const item = checkpoints.get(key);
    const [question, choices, answer, explanation] = item.questions[attempts % item.questions.length];
    const form = document.createElement("form");
    const group = document.createElement("fieldset");
    const title = node("p", item.title);
    title.className = "study-action";
    group.append(node("legend", question));
    choices.forEach((choice, i) => {
      const label = document.createElement("label");
      label.append(Object.assign(document.createElement("input"), {
        type: "radio", name: "answer", value: String(i), required: true
      }), node("span", choice));
      group.append(label);
    });
    const submit = Object.assign(node("button","Check answer"),{type:"submit"});
    const again = Object.assign(node("button","Try a follow-up"),{type:"button",hidden:true});
    const feedback = node("p","");
    feedback.dataset.quizFeedback = "";
    feedback.setAttribute("role","status");
    const reading = node("p","");
    reading.hidden = true;
    form.append(title,group,submit,again,feedback,reading);
    form.addEventListener("submit",event => {
      event.preventDefault();
      const choice = new FormData(form).get("answer");
      if (submit.disabled || choice === null) return;
      const correct = Number(choice) === answer;
      submit.disabled = group.disabled = true;
      again.hidden = reading.hidden = false;
      feedback.textContent = (correct ? "Correct. " : "Review this idea. ") + explanation;
      const refs = item.pdf ? [{href:item.pdf,title:"Griffiths · PDF p. 26"}] : [];
      reading.replaceChildren(linkTo(item.lesson,"Review the exact lesson"));
      if (item.pdf) reading.append(document.createTextNode(" · "),linkTo(item.pdf,"Open the PDF page"));
      window.StudyJournal.recordAttempt({
        id:prefix+key, label:item.title, question, lesson:item.lesson, context:"local-checkpoint",
        references:refs, outcome:correct ? "correct" : "miss", detail:explanation
      });
    });
    again.addEventListener("click",() => {
      showCheckpoint(holder,key,attempts+1);
      holder.querySelector("input").focus();
    });
    holder.replaceChildren(form);
  }

  const duration = ms => {
    const minutes = Math.floor(ms/60000);
    return minutes >= 60 ? Math.floor(minutes/60) + "h " + minutes%60 + "m" : minutes ? minutes + "m" : ms > 0 ? "<1m" : "0m";
  };
  function signedInTime(from, now) {
    let total = 0, previous = from;
    const intervals = extras.signins.map(({started,ended}) => [Math.max(from,started), Math.min(ended ?? now,now)])
      .filter(([start,end]) => end > start).sort(([a],[b]) => a-b);
    for (const [start,end] of intervals) {
      total += Math.max(0,end-Math.max(previous,start));
      previous = Math.max(previous,end);
    }
    return total;
  }

  function showTeacher(state, visits, today, due) {
    const quiz = document.getElementById("teacher-question");
    if (!quiz) return;
    const focus = focusKey(visits);
    if (!quiz.firstElementChild) {
      const requested = new URLSearchParams(location.search).get("checkpoint");
      const review = due.find(item => item.checkpoint)?.checkpoint;
      const key = checkpoints.has(requested) ? requested : review || focus || "systems";
      showCheckpoint(quiz,key,state.topics[prefix+key]?.attempts || 0);
    }
    const report = document.getElementById("learning-report");
    const set = (name,text) => { report.querySelector("[data-report-"+name+"]").textContent = text; };
    const week = Object.entries(state.days).reduce((total,[date,entry]) =>
      date <= today && ago(today,date) < 7 ? total + (entry.ms || 0) : total,0);
    const start = new Date(today+"T00:00:00");
    start.setDate(start.getDate()-6);
    const entries = Object.values(state.topics);
    const attempts = entries.reduce((sum,topic)=>sum+(topic.attempts || 0),0);
    const misses = entries.reduce((sum,topic)=>sum+(topic.misses || 0),0);
    set("today",duration(state.days[today]?.ms || 0));
    set("week",duration(week));
    set("due",String(due.length));
    set("signed-in",extras.signins ? duration(signedInTime(start.getTime(),Date.now())) : "—");
    const codex = extras.codex;
    set("codex-today",codex?.chats ? duration(codex.todayMs) : "—");
    set("codex-week",codex?.chats ? duration(codex.weekMs) : "—");
    const codexNote = document.getElementById("codex-time-note");
    codexNote.textContent = codex === undefined ? "Checking connected Codex chats…" :
      !codex ? "Codex time is currently unavailable." : !codex.chats ? "No local Codex transcript is connected for this learner." :
      plural(codex.todayPrompts, "Codex message today", "Codex messages today") +
        ". The estimate counts gaps of up to five minutes ending in one of your messages, using the connected transcripts. Longer gaps and gaps ending in an assistant reply are excluded.";
    set("attempts",String(attempts));
    set("results",attempts ? Math.max(0,attempts-misses)+" / "+attempts : "No checks yet");
    const gaps = due.filter(item=>item.rank===0).slice(0,3);
    const rows = gaps.map(item=>{
      const row = node("li","");
      row.append(linkTo(item.href,item.title),document.createTextNode(" · Review and try a follow-up"));
      return row;
    });
    document.getElementById("teacher-gaps").replaceChildren(...(rows.length?rows:[node("li","No unresolved misses in your review queue.")]));

    const feature = document.getElementById("teacher-course-feature");
    const unseen = recentLessons.filter(lesson => !visits.some(entry => related(pageUrl(lesson.url), entry.url)));
    const recommended = unseen.find(lesson => lesson.key === focus) || unseen[0];
    feature.hidden = !recommended;
    if (recommended && feature.dataset.lesson !== recommended.url) {
      feature.dataset.lesson = recommended.url;
      feature.replaceChildren(document.createTextNode("New course lesson · "),linkTo(recommended.url,recommended.label));
    }

    if (!extras.items) return;
    const list = document.getElementById("teacher-materials-list");
    const matches = focus ? extras.items.filter(item=>item.id && item.category===checkpoints.get(focus).category).slice(0,2) : [];
    const picks = [...matches,...extras.items.filter(item=>item.id && !matches.includes(item))].slice(0,3);
    document.getElementById("teacher-materials-status").textContent = !picks.length ? "Your library is empty or unavailable." :
      matches.length ? "Recent files from your current subject come first." : "Ordered by when local files were modified.";
    const signature = JSON.stringify(picks.map(item=>item.id));
    if (signature===list.dataset.signature) return;
    list.dataset.signature=signature;
    list.replaceChildren(...picks.map(item=>{
      const row=node("li","");
      const link=linkTo("/library-file/"+encodeURIComponent(item.id),item.title);
      link.target="_blank";
      link.rel="noopener";
      row.append(link,node("span",item.category.replaceAll("-"," ")));
      return row;
    }));
  }

  async function fetchTeacherData() {
    if (Date.now()-fetchedAt<60000) return;
    fetchedAt=Date.now();
    const get = async url => {
      const response = await fetch(url,{cache:"no-store"});
      if (!response.ok) throw new Error("Unavailable");
      return await response.json();
    };
    const today = new Date();
    today.setHours(0,0,0,0);
    const week = new Date(today);
    week.setDate(week.getDate()-6);
    const query = new URLSearchParams({ today: today.getTime(), week: week.getTime() });
    const [sessions,materials,codex] = await Promise.allSettled([
      get("/api/study-session?report=1"), get("/api/material-library?order=recent"), get("/api/codex-activity?" + query)
    ]);
    extras={
      signins:sessions.status==="fulfilled" ? sessions.value.signins : null,
      items:materials.status==="fulfilled" ? materials.value.items : [],
      codex:codex.status==="fulfilled" ? codex.value : null
    };
    render();
  }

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
        checkpoint: quizKey(id), href: quizKey(id) ? quizHref(quizKey(id)) : url.pathname + url.search + url.hash, lesson: url, title: topic.label, date: topic.due,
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
    showTeacher(state, visits, today, due);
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
    void fetchTeacherData();
  }

  addEventListener("study-page-ready", refresh);
  addEventListener("study-journal-change", render);
  addEventListener("focus", refresh);
  setInterval(() => { if (!document.hidden) refresh(); }, 60_000);
})();
