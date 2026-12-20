import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";

const [output] = process.argv.slice(2);
if (!output) throw new Error("Supply a fresh output directory.");
const destination = resolve(output);
mkdirSync(destination);

const local = "http://127.0.0.1:8792";
const browserAssets = new Set(["app.js", "course.css", "interview.js", "mindfire-eclipse.jpg"]);
const courseExtensions = new Set([".html", ".css", ".js", ".md", ".java", ".mjs", ".py", ".rs", ".xml", ".png", ".jpg", ".svg", ".webp"]);
const localPages = /^(?:career-plan|chat-feed|daily-journal|material-library|study-account|study-journal)\.html(?:[?#].*)?$/;
const localScripts = /<script\b[^>]*\bsrc=["'](?:course-tutor|study-journal|study-coach|study-focus|codex-progress)\.js["'][^>]*>\s*<\/script>/gi;
const tracked = execFileSync("git", ["ls-files", "-z", "--", "content/", "app/browser/"], { encoding: "utf8" }).split("\0");

const publicCss = `
<style>
  #study-next, #teacher-quiz, #learning-report, #teacher-materials, #study-workspace,
  a[href="#learning-report"], a[href="#focus-plan"], a[href="#study-tools"], a[href="#study-workspace"], a[href="#study-next"],
  button[data-tutor-context], .tutor-review-button { display: none !important; }
  a[title="Opens in the local Mindfire app"]::after { content: " (local app)"; font-size: .8em; }
  .pages-reader-note { margin: .75rem auto; font-size: .9rem; }
</style>`;
const note = `<p class="frame pages-reader-note">Public reading edition. <a href="https://github.com/maverick98/mind-on-fire#run-locally">Run Mindfire locally</a> for the tutor, study history, and links marked “local app.”</p>`;

for (const path of tracked) {
  const isCourse = path.startsWith("content/") &&
    (courseExtensions.has(extname(path)) || path === "content/codex-internals/learn/source-map.json");
  const isBrowserAsset = path.startsWith("app/browser/") && browserAssets.has(path.slice("app/browser/".length));
  if (!isCourse && !isBrowserAsset) continue;

  const relative = path.slice(isCourse ? "content/".length : "app/browser/".length);
  const target = resolve(destination, relative);
  mkdirSync(dirname(target), { recursive: true });
  if (extname(path) !== ".html") {
    copyFileSync(path, target);
    continue;
  }
  let html = readFileSync(path, "utf8").replace(localScripts, "");
  if (!relative.includes("/")) {
    html = html.replace("</head>", publicCss + "</head>")
      .replace(/<body\b[^>]*>/i, (body) => body + note)
      .replace(/(\bhref=)(["'])([^"']+)\2/gi, (attribute, prefix, quote, href) => {
        const pathname = href.replace(/^\//, "");
        if (!localPages.test(pathname) && !pathname.startsWith("study-pdf/")) return attribute;
        return prefix + quote + local + "/" + pathname + quote + ' title="Opens in the local Mindfire app"';
      });
  }
  writeFileSync(target, html);
}

writeFileSync(resolve(destination, ".nojekyll"), "");
