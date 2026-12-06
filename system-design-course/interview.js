const interviewLevels = ["Foundation", "Hard", "Expert"];
const interviews = {
  kafka: { name: "Kafka", skills: kafkaInterviewSkills, designs: kafkaDesignInterviews },
  redis: { name: "Redis", skills: redisInterviewSkills, designs: redisDesignInterviews },
  realtime: { name: "SSE and WebSocket", back: "#lesson-15", skills: realtimeInterviewSkills, designs: realtimeDesignInterviews },
  "load-balancing": { name: "Load Balancing", skills: loadBalancingInterviewSkills, designs: loadBalancingDesignInterviews },
  rabbitmq: { name: "RabbitMQ", skills: rabbitmqInterviewSkills, designs: rabbitmqDesignInterviews },
  jms: { name: "JMS / Jakarta Messaging", skills: jmsInterviewSkills, designs: jmsDesignInterviews },
  mdb: { name: "Message-Driven Beans", skills: mdbInterviewSkills, designs: mdbDesignInterviews },
  memcached: { name: "Memcached", skills: memcachedInterviewSkills, designs: memcachedDesignInterviews },
  "performance-diagnosis": performanceDiagnosisPractice,
  "compiler-graphs": compilerGraphPractice,
  "ai-reliability": aiReliabilityPractice,
  "clock-order": clockOrderingPractice
};

function interviewState(key) {
  return progress[key + "-interview-v1"] ??= { mode: "adaptive", attempts: [], drafts: {} };
}

function interviewEvidence(state, skill) {
  const attempts = state.attempts.filter(attempt => attempt.id.startsWith(skill.id + "-"));
  const correct = new Set(attempts.filter(attempt => attempt.choice === 0).map(attempt => attempt.id));
  const latest = attempts.at(-1);
  return {
    latest,
    touched: new Set(attempts.map(attempt => attempt.id)).size,
    strong: latest?.choice === 0 && correct.size >= 2 && correct.has(skill.id + "-2")
  };
}

function nextInterviewCard(interviewCards, state, review = false) {
  const mode = state.mode;
  const pool = interviewCards.filter(card => mode === "adaptive" ||
    (mode === "expert" ? card.level === 2 : card.skill.id === mode));
  const recent = state.attempts.at(-1);
  const recentCard = interviewCards.find(card => card.id === recent?.id);
  const allowedRecent = pool.includes(recentCard);
  const lastByCard = new Map(state.attempts.map(attempt => [attempt.id, attempt]));
  const unseen = pool.filter(card => !lastByCard.has(card.id));
  const related = unseen.filter(card => card.skill === recentCard?.skill);
  if (!review && allowedRecent && related.length) {
    if (recent.choice !== 0) {
      return related.findLast(card => card.level < recentCard.level) ?? related[0];
    }
    if (mode !== "expert") {
      const previousMiss = state.attempts.slice(0, -1).findLast(attempt =>
        interviewCards.find(card => card.id === attempt.id)?.skill === recentCard.skill);
      if (mode !== "adaptive" || previousMiss?.choice > 0) {
        return related.find(card => card.level > recentCard.level) ?? related[0];
      }
    }
  }

  if (!review) {
    return unseen.find(card => card.level === 1 && !interviewEvidence(state, card.skill).latest) ??
      unseen.find(card => card.level === 2) ?? unseen[0] ?? null;
  }

  const weak = pool.filter(card => !interviewEvidence(state, card.skill).strong);
  const candidates = weak.length ? weak : pool;
  return candidates.find(card => !lastByCard.has(card.id)) ??
    candidates.find(card => card.id !== recent?.id && lastByCard.get(card.id)?.choice > 0) ??
    candidates.find(card => card.id !== recent?.id) ?? null;
}

function interviewReviewLinks(key, skill, study = {}) {
  const { lesson, section, source, pdf, lessonHref, lessonTitle, pdfFile, pdfPage, pdfTitle } = { ...skill, ...study };
  if (lessonHref) {
    return `<ul class="readings">
      <li><a href="${e(lessonHref)}">${e(lessonTitle)}</a></li>
      <li><a href="study-pdf/${e(pdfFile)}.pdf#page=${e(pdfPage)}" target="_blank" rel="noopener">${e(pdfTitle)} · PDF p. ${e(pdfPage)}</a></li>
      <li><a href="${e(interviews[key].back)}">Run the hands-on labs</a></li>
    </ul>`;
  }
  const [sourceTitle, sourceUrl] = trackSources[source];
  if (key === "realtime") {
    return `<ul class="readings">
      <li><a href="sse-websocket.html#${e(section)}">${e(realtimeStudySections[section])}</a></li>
      ${readingItem(reading(pdf))}
      <li><a href="${e(sourceUrl)}" target="_blank" rel="noopener">${e(sourceTitle)}</a></li>
      ${section !== "java" ? '<li><a href="sse-websocket.html#java">Practice with the Java protocol lab</a></li>' : ""}
    </ul>`;
  }
  const unit = distributedTracks()[key].units[lesson - 1];
  const readingSection = unit.sections[section - 1].title;
  const lessonUrl = trackLink(key, lesson);
  return `<ul class="readings">
    <li><a href="${lessonUrl}-section-${section}">${e(unit.title)} · ${e(readingSection)}</a></li>
    ${readingItem(reading(pdf))}
    <li><a href="${e(sourceUrl)}" target="_blank" rel="noopener">${e(sourceTitle)}</a></li>
    ${unit.lab ? `<li><a href="${lessonUrl}-lab">Practice in the ${e(trackLabs[unit.lab].title)}</a></li>` : ""}
  </ul>`;
}

function showInterview(key) {
  const { name, skills, back = "#" + key } = interviews[key];
  const state = interviewState(key);
  const interviewCards = skills.flatMap(skill => skill.questions.map((question, level) => ({
    id: skill.id + "-" + level, skill, question, level
  })));
  main.innerHTML = `<div class="breadcrumbs"><a href="${back}">${e(name)} course material</a><a href="#${key}-interview-design">Design interviews</a></div>
    <section class="intro"><h1>${e(name)} interview practice</h1>
      <p>Predict the outcome, explain the failure boundary, and test the same idea on a different scenario after a miss.</p></section>
    <section class="panel">
      <label for="interview-mode">Practice mode</label>
      <select id="interview-mode"><option value="adaptive">Adaptive across topics</option>
      <option value="expert">Expert questions only</option>
      ${skills.map(skill => `<option value="${skill.id}">${e(skill.title)}</option>`).join("")}</select>
      <p id="interview-progress" aria-live="polite"></p>
      <div id="interview-question"></div>
      <p id="storage-status" role="status"></p>
    </section>
    <section class="panel"><h2>Review by topic</h2><div id="interview-topics"></div>
    <p>“Evidence of understanding” means you answered at least two distinct questions correctly in a topic, including an expert question, and your most recent attempt in that topic was correct.</p></section>`;

  const mode = document.querySelector("#interview-mode");
  const area = document.querySelector("#interview-question");
  if (!state.activeId && !state.finished) state.activeId = nextInterviewCard(interviewCards, state)?.id;
  mode.value = state.mode;

  function render(focusSelector) {
    const card = interviewCards.find(item => item.id === state.activeId);
    const distinct = new Set(state.attempts.map(attempt => attempt.id)).size;
    document.querySelector("#interview-progress").textContent =
      distinct + " of " + interviewCards.length + " questions attempted · " +
      (state.attempts.length ? state.attempts.filter(attempt => attempt.choice === 0).length + " correct in " + state.attempts.length + " attempts" : "No attempts yet");
    document.querySelector("#interview-topics").innerHTML = skills.map(skill => {
      const evidence = interviewEvidence(state, skill);
      const label = evidence.strong ? "Evidence of understanding" : evidence.latest?.choice > 0 ?
        "Recommended review" : evidence.touched ? evidence.touched + " of 3 attempted" : "Unseen";
      return `<details><summary>${e(skill.title)} · ${label}</summary>${interviewReviewLinks(key, skill)}</details>`;
    }).join("");

    if (!card) {
      area.innerHTML = `<h2 tabindex="-1" id="interview-title">You reached the end of this selection</h2>
        <p>Change mode or revisit questions from topics where you have less evidence.</p>
        <button id="interview-review" type="button">Review weaker topics</button>`;
      area.querySelector("#interview-review").onclick = () => advance(true);
    } else {
      const { question, skill, level } = card;
      const pending = state.feedback;
      const recentMiss = state.attempts.at(-1);
      const related = interviewCards.find(item => item.id === recentMiss?.id)?.skill === skill;
      const label = !pending && recentMiss?.choice > 0 && related && recentMiss.id !== card.id
        ? "Follow-up on " + skill.title : skill.title;
      const shift = (interviewCards.indexOf(card) + state.attempts.filter(attempt => attempt.id === card.id).length - (pending ? 1 : 0)) % question.options.length;
      const displayed = question.options.map((_, index) => (index + shift) % question.options.length);
      area.innerHTML = `<p class="interview-level">${e(label)} · ${interviewLevels[level]}</p>
        <h2 id="interview-title" tabindex="-1">${e(question.title)}</h2><p>${e(question.prompt)}</p>
        ${pending ? `<section class="interview-feedback" aria-labelledby="interview-result">
          <h3 id="interview-result" tabindex="-1">${pending.choice === 0 ? "Correct" : "Review this answer"}</h3>
          <p><strong>Your answer.</strong> ${e(question.options[pending.choice][0])}</p>
          ${pending.choice ? `<p><strong>Where the reasoning breaks.</strong> ${e(question.options[pending.choice][1])}</p>
            <p><strong>Best answer.</strong> ${e(question.options[0][0])}</p>` : ""}
          <p>${e(question.rationale)}</p><p><strong>Practical tradeoff.</strong> ${e(question.application)}</p>
          <h3>${pending.choice ? "Study before the follow-up" : "Read deeper"}</h3>
          ${interviewReviewLinks(key, skill, question.study)}
          <button type="button" id="interview-next">Next question</button>
          ${pending.choice && skill.lessonHref ? '<button type="button" id="interview-focused">Practice this topic</button>' : ""}</section>` : `
          <form id="interview-form"><fieldset><legend>Choose the best answer</legend>
          ${displayed.map(index => `<label class="choice"><input required type="radio" name="answer" value="${index}"> ${e(question.options[index][0])}</label>`).join("")}
          </fieldset><button type="submit">Check answer</button></form>`}`;

      const form = area.querySelector("#interview-form");
      if (form) form.onsubmit = (event) => {
        event.preventDefault();
        const choice = Number(new FormData(form).get("answer"));
        state.attempts.push({ id: card.id, choice });
        state.feedback = { choice };
        save();
        render("#interview-result");
        const references = [...area.querySelectorAll(".interview-feedback a")].map(link => ({ href: link.href, title: link.textContent }));
        window.StudyJournal?.recordAttempt({ id: "interview:" + key + ":" + skill.id, label: skill.title || question.title,
          lesson: skill.lessonHref || references[0]?.href, references, outcome: choice ? "miss" : "correct",
          question: question.prompt, detail: choice ? question.options[choice][1] : question.rationale });
      };
      const next = area.querySelector("#interview-next");
      if (next) next.onclick = () => advance(Boolean(state.review));
      const focused = area.querySelector("#interview-focused");
      if (focused) focused.onclick = () => {
        state.mode = mode.value = skill.id;
        advance(!interviewCards.some(item => item.skill === skill && !state.attempts.some(attempt => attempt.id === item.id)));
      };
    }

    if (focusSelector) area.querySelector(focusSelector)?.focus();
  }

  function advance(review) {
    state.review = review;
    state.activeId = nextInterviewCard(interviewCards, state, review)?.id;
    state.finished = !state.activeId;
    delete state.feedback;
    save();
    render("#interview-title");
  }

  mode.onchange = () => {
    state.mode = mode.value;
    advance(false);
  };
  render();
}

function showDesignInterviews(key) {
  const { name, skills, designs, back = "#" + key } = interviews[key];
  const state = interviewState(key);
  main.innerHTML = `<div class="breadcrumbs"><a href="${back}">${e(name)} course material</a><a href="#${key}-interview">Adaptive practice</a></div>
    <section class="intro"><h1>${e(name)} design interviews</h1>
      <p>Write your reasoning before revealing the rubric. Compare the design’s failure modes, improvements, practical fit, and how you would prove it in production.</p></section>
    ${designs.map(item => `<section class="panel chapter-section">
      <h2>${e(item.title)}</h2><p>${e(item.prompt)}</p>
      <label for="design-${item.id}">Your written answer</label>
      <textarea id="design-${item.id}" data-design="${item.id}" rows="6">${e(state.drafts[item.id] ?? "")}</textarea>
      <button class="tutor-review-button" type="button" data-tutor-context="design-${key}-${item.id}" data-tutor-answer="design-${item.id}">Review with tutor</button>
      <details><summary>Reveal the design rubric and study links</summary>
      <ol>${item.rubric.map(point => `<li>${e(point)}</li>`).join("")}</ol>
      ${item.skills.map(id => interviewReviewLinks(key, skills.find(skill => skill.id === id))).join("")}
      </details></section>`).join("")}
    <p id="storage-status" role="status"></p>`;

  document.querySelectorAll("[data-design]").forEach(input => {
    input.addEventListener("input", () => {
      state.drafts[input.dataset.design] = input.value;
      save();
    });
  });
}
