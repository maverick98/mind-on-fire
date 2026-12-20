import { paths } from "./focus-plan-paths.js";

const outlines = new Map();

export const scopeModes = {
  study: "Study and check",
  review: "Already read · check",
  read: "Already read · skip",
  skip: "Outside this plan"
};

const absolute = (href, page) => {
  if (!href) return "";
  const target = new URL(href, new URL(page, location.origin));
  return target.origin === location.origin ? target.pathname + target.search + target.hash : "";
};

function lessonAliases(page, ...roots) {
  const ids = new Set();
  for (const root of roots) {
    if (!root) continue;
    if (root.id) ids.add(root.id);
    for (const item of root.querySelectorAll("[id]")) ids.add(item.id);
  }
  return [...ids].map(id => page + "#" + id);
}

function bookUnits(doc, path, selector, finalPage, groupFor) {
  const rows = [...doc.querySelectorAll(selector)].map((row, i) => {
    const anchors = [...row.querySelectorAll("a")];
    const pdf = absolute(anchors.find(a => /\.pdf#page=/.test(a.getAttribute("href")))?.getAttribute("href"), path.page);
    const start = pdf ? Number(new URL(pdf, location.origin).hash.slice(6)) : 0;
    const heading = row.querySelector("strong");
    const title = (heading ? heading.textContent : anchors[0]?.textContent)?.split(" · PDF")[0].trim();
    const guide = absolute(anchors.find(a => a.getAttribute("href")?.startsWith("#"))?.getAttribute("href"), path.page);
    const root = guide ? doc.getElementById(guide.split("#")[1]) : null;
    return { id: path.id + "-chapter-" + (i + 1), title: "Chapter " + (i + 1) + " · " + title,
      group: groupFor(i + 1), start, pdf, href: guide || pdf, number: i + 1, aliases: lessonAliases(path.page, root) };
  });
  return rows.map((row, i) => {
    const end = (rows[i + 1]?.start ?? finalPage + 1) - 1;
    if (!row.start || end < row.start) throw new Error("Check the PDF chapter links for " + path.label + ".");
    return { ...row, end, minutes: Math.max(25, Math.ceil((end - row.start + 1) / 2) * 5 + 10) };
  });
}

function lectureUnits(doc, path) {
  if (path.id === "nt") {
    return [...doc.querySelectorAll(".number-theory-list > li.lecture")].map(row => {
      const section = row.closest("section");
      const name = row.querySelector(".number-theory-title").cloneNode(true);
      name.querySelectorAll("a").forEach(anchor => anchor.remove());
      const pdf = absolute(row.querySelector(".number-theory-pdf")?.getAttribute("href"), path.page);
      const targets = [...row.querySelectorAll('a[href^="#module-"]')]
        .map(anchor => doc.getElementById(anchor.getAttribute("href").slice(1)));
      return { id: row.id, title: name.textContent.trim().replace(/(Lecture \d+)\s+/, "$1 · "),
        group: section.querySelector("h2").textContent.trim(), href: path.page + "#" + row.id, pdf,
        aliases: lessonAliases(path.page, row, ...targets), minutes: row.id.endsWith("exercises") ? 35 : 50 };
    });
  }
  if (path.id === "fa") {
    return [...doc.querySelectorAll("li.lecture[id^='lecture-']")].flatMap(row => {
      const match = /^lecture-(\d+)$/.exec(row.id);
      if (!match) return [];
      const number = Number(match[1]);
      return [{ id: "fa-" + row.id, number, title: "Lecture " + number + " · " + row.querySelector("[data-nptel-video]").textContent.trim(),
        group: "Lectures " + (Math.floor((number - 1) / 10) * 10 + 1) + "–" + (Math.ceil(number / 10) * 10),
        href: path.page + "#" + row.id, pdf: "", minutes: 60,
        aliases: [...lessonAliases(path.page, row), path.page + "#functional-analysis-lecture-" + number] }];
    });
  }
  return [...doc.querySelectorAll("#lectures > ol > li")].map((row,i) => {
    const anchor = row.querySelector("a");
    const group = row.parentElement.previousElementSibling;
    return { id: "shankar-lecture-" + (i + 1), number: i + 1, title: "Lecture " + (i + 1) + " · " + anchor.textContent.trim(),
      group: group.textContent.trim(), href: absolute(anchor.getAttribute("href"), path.page), pdf: "", minutes: 70,
      aliases: lessonAliases(path.page, doc.getElementById(anchor.getAttribute("href").slice(1))) };
  });
}

export async function courseOutline(id) {
  if (outlines.has(id)) return outlines.get(id);
  const path = paths.find(entry => entry.id === id);
  if (!path) return [];
  const pending = (async () => {
    const response = await fetch(path.page);
    if (!response.ok) throw new Error("Could not load the outline for " + path.label + ".");
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    let units;
    if (id === "rl") {
      units = bookUnits(doc, path, "#chapter-map ol > li", 324,
        n => n === 1 ? "Foundations" : n < 9 ? "Tabular methods" : n < 12 ? "Approximation methods" : "Frontiers");
    } else if (id === "qm") {
      units = bookUnits(doc, path, "#chapters ol > li", 388, n => n < 6 ? "Theory" : "Applications");
    } else units = lectureUnits(doc, path);
    if (!units.length || units.some(unit => !unit.title || !unit.href)) {
      throw new Error("The course outline for " + path.label + " is unavailable.");
    }
    return units;
  })();
  outlines.set(id, pending);
  try { return await pending; }
  catch (error) { outlines.delete(id); throw error; }
}

const supplements = {
  "rl-chapter-5": ["rl-returns", "rl-visits"],
  "module-3-lecture-2": ["nt-phi", "nt-euler"],
  "module-3-lecture-3": ["nt-rsa"],
  "qm-chapter-1": ["qm-position", "qm-phase"],
  "qm-chapter-3": ["qm-basis"],
  "fa-lecture-27": ["fa-inner"],
  "fa-lecture-30": ["fa-l2"],
  "fa-lecture-31": ["fa-polarization"],
  "fa-lecture-32": ["fa-midpoint"]
};

export function outlineTasks(source, units) {
  const path = paths.find(entry => entry.id === source.id);
  const scope = source.scope ?? {};
  const tasks = [];
  let previous = "";
  for (const unit of units) {
    const status = scope[unit.id] ?? "study";
    if (status === "skip" || status === "read") continue;
    const task = { id: unit.id, subject: source.id, label: unit.title, group: unit.group,
      href: unit.href, pdf: unit.pdf, pageStart: unit.start, pageEnd: unit.end, courseUnit: true,
      minutes: 8, studyMinutes: status === "review" ? 0 : unit.minutes, checks: null,
      requires: previous ? [previous] : [] };
    tasks.push(task);
    previous = task.id;
    for (const id of supplements[unit.id] ?? []) {
      const checkpoint = path.tasks.find(item => item.id === id);
      if (checkpoint) tasks.push({ ...checkpoint, requires: [unit.id, ...checkpoint.requires] });
    }
  }
  return tasks;
}
