const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

function localReference(value) {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value, "https://mindfire.local");
    if (!["mindfire.local", "localhost", "127.0.0.1"].includes(url.hostname)) return null;
    return { path: url.pathname, hash: decodeURIComponent(url.hash.slice(1)) };
  } catch {
    return null;
  }
}

export function unitAtReference(units, href) {
  const ref = localReference(href);
  if (!ref) return undefined;
  if (ref.hash) {
    const direct = units.find(unit => {
      const target = localReference(unit.href);
      return target?.path === ref.path && target.hash === ref.hash;
    });
    if (direct) return direct;
    const aliases = units.filter(unit => unit.aliases?.some(alias => {
      const target = localReference(alias);
      return target?.path === ref.path && target.hash === ref.hash;
    }));
    if (aliases.length === 1) return aliases[0];
  }
  const page = /^page=(\d+)$/.exec(ref.hash)?.[1];
  return units.find(unit => {
    const pdf = localReference(unit.pdf);
    if (!pdf || pdf.path !== ref.path) return false;
    if (!unit.start) return true;
    return page && Number(page) >= unit.start && Number(page) <= unit.end;
  });
}

export function studySignals(state) {
  const signals = [];
  const add = (href, date, tier, reason) => {
    if (href && dayPattern.test(date)) signals.push({ href, date, tier, reason });
  };
  for (const [date, notes] of Object.entries(state.dailyNotes ?? {})) {
    for (const note of Object.values(notes ?? {})) add(note?.href, date, 4, "Journal note");
  }
  for (const [href, data] of Object.entries(state.studyDates ?? {})) {
    for (const date of data?.dates ?? []) add(href, date, 3, "Recorded study date");
  }
  for (const [date, day] of Object.entries(state.days ?? {})) {
    for (const [href, place] of Object.entries(day.places ?? {})) {
      if (place.ms >= 60_000) add(href, date, 2, "Active study");
    }
  }
  for (const topic of Object.values(state.topics ?? {})) {
    if (topic.attempts) add(topic.lesson, topic.last, 3, "Practice attempt");
  }
  for (const [href, date] of Object.entries(state.visits ?? {})) add(href, date, 1, "Page visit");
  return signals;
}

export function suggestStart(units, state, signals = studySignals(state)) {
  const focus = state.focusPlan;
  const isFinished = unit => Boolean(focus?.results?.[unit.id]?.applied);
  const byHistory = signals.flatMap(signal => {
    const unit = unitAtReference(units, signal.href);
    return unit ? [{ ...signal, unit }] : [];
  });
  for (const unit of units) {
    const result = focus?.results?.[unit.id];
    const date = result?.applied || result?.recalled;
    if (date) byHistory.push({ unit, href: unit.href, date, tier: 5, reason: "Focus-plan check" });
  }
  byHistory.sort((a, b) => Number(b.tier > 1) - Number(a.tier > 1) ||
    b.date.localeCompare(a.date) || b.tier - a.tier || units.indexOf(b.unit) - units.indexOf(a.unit));
  const evidence = byHistory[0];
  if (!evidence) return { unit: units[0], evidence: null, kind: "default" };
  if (!isFinished(evidence.unit)) return { unit: evidence.unit, evidence, kind: "resume" };
  const next = units.slice(units.indexOf(evidence.unit) + 1).find(unit => !isFinished(unit));
  return { unit: next ?? evidence.unit, evidence, kind: next ? "advance" : "review" };
}

export function scopeFromStart(previous, units, unitId) {
  const index = units.findIndex(unit => unit.id === unitId);
  if (index < 0) return previous;
  const scope = { ...previous };
  for (const unit of units.slice(0, index)) {
    if (scope[unit.id] !== "read" && scope[unit.id] !== "review") scope[unit.id] = "skip";
  }
  if (scope[unitId] === "skip" || scope[unitId] === "read") scope[unitId] = "study";
  return scope;
}
