
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

export const libraryManifest = ".mind-on-fire-library.json";
export const subjectFolders = {
  mathematics: "Mathematics",
  statistics: "Statistics",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  "general-science": "Earth and General Science",
  cs: "Computer Science",
  software: "Software Engineering",
  ml: "Artificial Intelligence/Machine Learning",
  dl: "Artificial Intelligence/Deep Learning",
  "data-science": "Artificial Intelligence/Data Science",
  rl: "Artificial Intelligence/Reinforcement Learning",
  "language-ai": "Artificial Intelligence/Language Models and Agents",
  "ai-systems": "Artificial Intelligence/ML Systems and Optimization",
  "ai-general": "Artificial Intelligence/General AI",
  cricket: "Cricket",
  archive: "Administration",
  unsorted: "Unclassified"
};

const empty = { byOriginal: new Map(), byLocation: new Map() };
let cached;
export const pathKey = name => name.replaceAll("\\", "/").toLowerCase();
const folders = Object.entries(subjectFolders).map(([id, name]) => [id, pathKey(name) + "/"]);

export function organizedCategory(name) {
  const key = pathKey(name);
  return folders.find(([, folder]) => key.startsWith(folder))?.[0];
}

export function readLibraryPaths(root) {
  const location = resolve(root, libraryManifest);
  if (!existsSync(location)) return empty;
  const modified = statSync(location).mtimeMs;
  if (cached?.location === location && cached.modified === modified) return cached;
  const file = JSON.parse(readFileSync(location, "utf8"));
  if (file.version !== 1 || !file.paths || typeof file.paths !== "object" || Array.isArray(file.paths)) {
    throw new Error("Invalid Mind on Fire library manifest.");
  }
  const byOriginal = new Map(), byLocation = new Map();
  for (const [original, destination] of Object.entries(file.paths)) {
    if (typeof destination !== "string") throw new Error("Invalid library destination.");
    byOriginal.set(pathKey(original), destination);
    byLocation.set(pathKey(destination), original);
  }
  cached = { location, modified, byOriginal, byLocation };
  return cached;
}
