"use strict";

(() => {
  const labels = {
    browser: "Browser", server: "Node.js server", content: "Course files", sqlite: "SQLite",
    library: "Private files", model: "Qwen", backup: "Encrypted copy", github: "GitHub"
  };
  const flows = {
    lesson: [
      ["browser", "server", "The browser requests a lesson from the local HTTP server."],
      ["server", "content", "The server resolves the requested page or asset against the course files it serves."],
      ["content", "server", "The server reads the lesson or streams the requested asset."],
      ["server", "browser", "The browser renders the lesson and runs its interactions locally."]
    ],
    focus: [
      ["browser", "server", "Start today’s session sends the selected task to the local tutor API."],
      ["server", "sqlite", "The server loads the signed-in learner’s Focus Plan and checks that the requested task is still current."],
      ["server", "content", "The tutor selects the lesson excerpt and any authored check for this task."],
      ["server", "library", "When the task has a readable PDF reference, the server extracts the precise viewer page."],
      ["server", "model", "Qwen receives the lesson context, exact page text when available, and a relevant saved correction."],
      ["model", "server", "The local model returns structured teaching steps and a quiz."],
      ["server", "browser", "The browser shows one step at a time and then opens the written question."]
    ],
    save: [
      ["browser", "server", "The learner submits a written answer for the current coaching session."],
      ["server", "model", "The tutor asks Qwen to compare the answer with the criterion and return evidence, a correction, and a follow-up."],
      ["model", "server", "The server checks the shape of the provisional review and verifies any supporting quote against the answer."],
      ["server", "browser", "The browser receives feedback. The model review alone does not advance mastery."],
      ["browser", "server", "The browser saves the provisional review through the signed-in journal API."],
      ["server", "sqlite", "SQLite stores the feedback and follow-up in the learner’s journal. A stale revision must be refreshed before retrying."]
    ],
    timing: [
      ["browser", "server", "The Daily Journal requests data for the selected date."],
      ["server", "sqlite", "Mindfire reads the recorded active study total from the learner’s journal."],
      ["server", "library", "The chat estimate uses the configured study transcript and eligible timestamp gaps."],
      ["server", "browser", "The timetable shows the measurements separately because they can overlap."]
    ],
    backup: [
      ["sqlite", "backup", "The local backup command takes a consistent database snapshot, removes active login tokens from the copy, and encrypts it."],
      ["backup", "github", "A Git commit and push can transfer the encrypted file. The key stays separate from Git."],
      ["github", "backup", "On another computer, download the encrypted snapshot and provide the key separately."],
      ["backup", "sqlite", "The restore command verifies the snapshot and creates a local database. The learner signs in again."]
    ]
  };

  const get = id => document.getElementById(id);
  const select = get("architecture-flow");
  const description = get("architecture-note");
  const caption = get("architecture-step");
  const edge = get("architecture-edge");
  const token = get("architecture-token");
  const previous = get("architecture-previous");
  const next = get("architecture-next");
  const replay = get("architecture-replay");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const components = new Map([...document.querySelectorAll("[data-component]")].map(component =>
    [component.dataset.component, component]
  ));
  let step = 0;
  let frame;

  function position(id) {
    const component = components.get(id);
    const box = component.querySelector(".front").getBBox();
    const matrix = component.transform.baseVal.getItem(0).matrix;
    return { x: matrix.e + box.width / 2, y: matrix.f + box.height / 2,
      halfWidth: box.width / 2, halfHeight: box.height / 2 };
  }

  function edgePoint(from, to, padding) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const ratio = Math.min((from.halfWidth + padding) / Math.abs(dx), (from.halfHeight + padding) / Math.abs(dy));
    return [from.x + dx * ratio, from.y + dy * ratio];
  }

  function moveToken(pathLength) {
    cancelAnimationFrame(frame);
    token.style.display = reducedMotion.matches ? "none" : "";
    if (reducedMotion.matches) return;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / 690);
      const distance = pathLength * (1 - (1 - t) ** 2);
      const point = edge.getPointAtLength(distance);
      token.setAttribute("cx", point.x);
      token.setAttribute("cy", point.y);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }

  function show(index) {
    step = index;
    const flow = flows[select.value];
    const [from, to, note] = flow[step];
    for (const [id, component] of components) component.classList.toggle("is-active", id === from || id === to);
    const start = edgePoint(position(from), position(to), 3);
    const end = edgePoint(position(to), position(from), 16);
    edge.setAttribute("d", "M " + start.join(" ") + " L " + end.join(" "));
    caption.textContent = "Step " + (step + 1) + " of " + flow.length + " · " + labels[from] + " → " + labels[to];
    description.textContent = note;
    previous.disabled = step === 0;
    next.disabled = step === flow.length - 1;
    moveToken(edge.getTotalLength());
  }

  select.addEventListener("change", () => show(0));
  previous.addEventListener("click", () => show(step - 1));
  next.addEventListener("click", () => show(step + 1));
  replay.addEventListener("click", () => show(0));
  reducedMotion.addEventListener("change", () => show(step));
  get("architecture-controls").hidden = false;
  get("architecture-actions").hidden = false;
  edge.removeAttribute("hidden");
  token.removeAttribute("hidden");
  show(0);
})();
