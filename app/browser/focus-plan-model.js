const reviewMinutes = 8;

export const modes = {
  ready: ["Ready", "Start with the lesson, then explain the idea without the notes."],
  low: ["Low energy", "Do one short recall or preview. The remaining work carries forward."],
  bored: ["Restless or bored", "Switch subjects when possible and try an application check."],
  unsure: ["Low confidence", "Start with a worked example or a previous correction, then try a small check."]
};

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, "0")).join("-");
}

export function addDays(day, amount) {
  const date = new Date(day + "T12:00:00");
  date.setDate(date.getDate() + amount);
  return localDay(date);
}

export function clockMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function atTime(value, shift) {
  const total = clockMinutes(value) + shift;
  return [Math.floor(total / 60), total % 60].map(part => String(part).padStart(2, "0")).join(":");
}

export function daysBetween(from, to) {
  return (Date.parse(to) - Date.parse(from)) / 86400000;
}

function todayState(plan, day) {
  return plan.days[day] ?? { mode: "ready", attempts: [] };
}

export function checkpointState(plan, task) {
  const result = plan.results[task.id] ?? {};
  if (result.applied) return task.checks ? "Checked twice" : "Self-reviewed";
  if (result.recalled) return "Application pending";
  if (result.misses) return "Needs another try";
  if (result.studyMinutes && result.studyMinutes < task.studyMinutes) return "Reading in progress";
  if (task.studyMinutes === 0 || result.studyMinutes >= task.studyMinutes) return "Recall pending";
  return "Ready to start";
}

function priorSubject(plan, day) {
  return Object.entries(plan.days).filter(([date]) => date <= day).sort(([a], [b]) => b.localeCompare(a))
    .find(([, entry]) => entry.attempts.length)?.[1].attempts.at(-1)?.subject;
}

function studyPages(task, already, minutes) {
  if (!task.pageStart || !task.pageEnd || !task.studyMinutes) return undefined;
  const pages = task.pageEnd - task.pageStart + 1;
  const begin = task.pageStart + Math.min(pages - 1, Math.floor(pages * already / task.studyMinutes));
  const end = task.pageStart + Math.min(pages - 1, Math.ceil(pages * (already + minutes) / task.studyMinutes) - 1);
  return [begin, Math.max(begin, end)];
}

export function recommend(plan, day, topics = {}) {
  if (day < plan.start || day > plan.end) return {};
  const entry = todayState(plan, day);
  const mode = entry.mode;
  const elapsed = slot => entry.attempts.filter(a => a.slot === slot).reduce((sum, a) => sum + a.minutes, 0);
  const room = {
    study: mode === "low" ? 0 : plan.minutes - reviewMinutes - elapsed("study"),
    review: reviewMinutes - elapsed("review")
  };
  const previous = priorSubject(plan, day);
  const turn = daysBetween(plan.start, day) % plan.sources.length;
  const order = [...plan.sources.slice(turn), ...plan.sources.slice(0, turn)].map(source => source.id);
  const weak = new Map(Object.values(topics).filter(topic => topic.misses && !topic.streak)
    .map(topic => [topic.lesson, topic.notes?.find(note => note.outcome !== "correct")?.detail ?? ""]));
  const choices = plan.tasks.flatMap((task, index) => {
    const result = plan.results[task.id] ?? {};
    if (result.applied || result.last === day || result.due > day ||
        task.requires.some(id => !plan.results[id]?.recalled)) return [];
    const studied = result.studyMinutes ?? 0;
    const readingLeft = Math.max(0, (task.studyMinutes ?? 0) - studied);
    const phase = result.recalled ? "apply" : readingLeft ? "read" : "recall";
    const minutes = phase === "read" ? Math.min(readingLeft, 25, room.study) : phase === "apply" ? reviewMinutes : task.minutes;
    if (phase === "read" && minutes < Math.min(readingLeft, 10) && mode !== "low") return [];
    return [{
      task, phase, index, gap: weak.get(task.href) ?? "",
      retry: Boolean(result.misses && result.outcome === "miss"),
      correction: result.outcome === "miss" ? task.checks?.[phase === "recall" ? 0 : 1]?.[3] : "",
      minutes, pages: phase === "read" && minutes > 0 ? studyPages(task, studied, minutes) : undefined
    }];
  });

  function rank(a, b) {
    if (mode === "bored" && (a.task.subject === previous) !== (b.task.subject === previous)) {
      return Number(a.task.subject === previous) - Number(b.task.subject === previous);
    }
    if (mode === "unsure" && Boolean(a.retry || a.gap) !== Boolean(b.retry || b.gap)) {
      return Number(Boolean(b.retry || b.gap)) - Number(Boolean(a.retry || a.gap));
    }
    return Number(b.retry) - Number(a.retry) ||
      order.indexOf(a.task.subject) - order.indexOf(b.task.subject) || a.index - b.index;
  }
  choices.sort(rank);
  let review = choices.find(item => item.phase === "apply" && item.minutes <= room.review);
  if (!review) review = choices.find(item => item.phase === "recall" && item.minutes <= room.review);
  if (!review && mode === "low" && room.review >= reviewMinutes && choices.length) {
    const first = choices[0];
    review = { ...first, phase: "preview", minutes: reviewMinutes, pages: studyPages(first.task, plan.results[first.task.id]?.studyMinutes ?? 0, reviewMinutes) };
  }
  const options = choices.filter(item => item.task.id !== review?.task.id && item.minutes <= room.study);
  const study = options.find(item => item.phase === "read" || item.phase === "recall") ?? options[0];
  return {
    study: study && { ...study, time: atTime(plan.studyTime, elapsed("study")) },
    review: review && { ...review, time: atTime(plan.reviewTime, elapsed("review")) }
  };
}

export function recordFocusResult(plan, day, slot, item, correct, topics = {}) {
  const current = recommend(plan, day, topics)[slot];
  if (current?.task.id !== item.task.id || current.phase !== item.phase || current.minutes !== item.minutes) return false;
  const entry = plan.days[day] ??= { mode: "ready", attempts: [] };
  entry.attempts.push({ id: item.task.id, subject: item.task.subject, phase: item.phase, slot, minutes: item.minutes,
    outcome: item.phase === "preview" ? "previewed" : item.phase === "read" ? "read" : correct ? "correct" : "miss" });
  if (item.phase === "preview") return true;
  const result = plan.results[item.task.id] ??= {};
  if (item.phase === "read") {
    result.studyMinutes = (result.studyMinutes ?? 0) + item.minutes;
    return true;
  }
  result.last = day;
  result.outcome = correct ? "correct" : "miss";
  if (!correct) result.misses = (result.misses ?? 0) + 1;
  else if (item.phase === "recall") result.recalled = day;
  else result.applied = day;
  result.due = addDays(day, 1);
  return true;
}

export function forecast(plan, from) {
  const trial = structuredClone(plan);
  const rows = [];
  const remaining = () => trial.tasks.filter(task => !trial.results[task.id]?.applied).length;
  const studyLeft = plan.tasks.reduce((sum, task) => {
    const result = plan.results[task.id] ?? {};
    if (result.applied) return sum;
    return sum + Math.max(0, (task.studyMinutes ?? 0) - (result.studyMinutes ?? 0)) + (result.recalled ? 0 : task.minutes);
  }, 0);
  const stretch = Math.max(60, Math.ceil(studyLeft / Math.max(1, plan.minutes - reviewMinutes - 9)) + plan.tasks.length * 2);
  const horizon = addDays(from > plan.end ? from : plan.end, stretch);
  let finish = remaining() ? "" : from;
  let byDeadline = remaining();
  for (let day = from < plan.start ? plan.start : from; remaining() && day <= horizon; day = addDays(day, 1)) {
    trial.end = horizon;
    const placements = [];
    for (const slot of ["study", "review"]) {
      let item;
      while ((item = recommend(trial, day)[slot])) {
        if (!recordFocusResult(trial, day, slot, item, true)) break;
        placements.push({ slot, item });
      }
    }
    if (day <= plan.end) {
      byDeadline = remaining();
      if (placements.length) rows.push({ day, placements });
    }
    if (!remaining()) finish = day;
  }
  return { rows, finish, byDeadline, studyLeft };
}

export function planFrom(config, tasks, saved) {
  const continuing = saved?.start === config.start;
  const ids = new Set(tasks.map(task => task.id));
  return {
    ...config, tasks, outlineVersion: 2,
    results: continuing ? Object.fromEntries(Object.entries(saved.results).filter(([key]) => ids.has(key))) : {},
    days: continuing ? { ...saved.days } : {},
    note: continuing ? saved.note : ""
  };
}
