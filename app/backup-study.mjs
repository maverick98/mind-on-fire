import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const workspace = new URL("../", import.meta.url);
const configured = process.env.COURSE_STUDY_DB || ".study-data/progress.sqlite";
const target = process.argv[2];

if (!target || process.argv.length !== 3 || configured === ":memory:") {
  console.error("Usage: node app/backup-study.mjs <new-private-backup-file.sqlite>");
  process.exitCode = 1;
} else {
  const destination = resolve(target);
  try {
    if (existsSync(destination)) throw new Error("Choose a new backup filename.");
    const source = new DatabaseSync(resolve(fileURLToPath(workspace), configured), { readOnly: true });
    try {
      source.prepare("VACUUM INTO ?").run(destination);
    } finally {
      source.close();
    }
    console.log("Study backup created. It contains private account and learning data.");
  } catch (error) {
    console.error("Could not create the study backup. " + error.message);
    process.exitCode = 1;
  }
}
