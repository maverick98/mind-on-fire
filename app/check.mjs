import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { sharedMessages } from "./chat-feed.mjs";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

const localRequire = createRequire(import.meta.url);
const frameworkFile = join(homedir(), ".cache/codex-runtimes/codex-primary-runtime/selected-framework");
function loadBrowser() {
  if (process.env.SYSTEM_DESIGN_PLAYWRIGHT) return localRequire(process.env.SYSTEM_DESIGN_PLAYWRIGHT);
  try {
    return localRequire("playwright");
  } catch {
    if (!existsSync(frameworkFile)) throw new Error("Install Playwright or set SYSTEM_DESIGN_PLAYWRIGHT.");
    const runtime = readFileSync(frameworkFile, "utf8").trim();
    return localRequire(join(runtime, "dependencies/node/node_modules/playwright"));
  }
}

const { chromium } = loadBrowser();
const port = 18792;
const base = "http://127.0.0.1:" + port;
const tutorRequests = [];
const testChats = mkdtempSync(join(tmpdir(), "mindfire-chat-check-"));
const firstChat = join(testChats, "rollout-first.jsonl"), secondChat = join(testChats, "rollout-second.jsonl");
const config = join(testChats, "local-config.json");
const sseDoubt = "How does Last-Event-ID help a new gateway replay SSE events?";
const kafkaDoubt = "Why can Kafka consumers replay events after an offset commit?";
const row = (role, text) => JSON.stringify({ type: "response_item", timestamp: "2026-12-01T08:00:00Z", payload: {
  type: "message", role, ...(role === "assistant" ? { phase: "final_answer" } : {}),
  content: [{ type: role === "user" ? "input_text" : "output_text", text }]
} });
const excludedDoubt = "How does Kafka work in an Oracle EPM customer escalation?";
writeFileSync(firstChat, [row("user", sseDoubt), row("assistant", "The reconnect carries a cursor for retained event history."),
  row("user", excludedDoubt), row("assistant", "Internal work reply")].join("\n"));
writeFileSync(secondChat, [row("user", sseDoubt), row("user", kafkaDoubt), row("user", "Please create a GitHub repo.")].join("\n"));
writeFileSync(config, JSON.stringify({ codexAccount: "student-one", codexTranscript: firstChat, codexTranscripts: [secondChat] }));
assert.deepEqual(sharedMessages('<div data-message-author-role="user"><div>A &amp; B</div></div><article data-message-author-role="assistant"><p>Answer</p></article>')
  .map(({ role, text }) => [role, text]), [["user", "A & B"], ["assistant", "Answer"]]);
const tutorFixture = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = JSON.parse(Buffer.concat(chunks).toString());
  tutorRequests.push(body);
  const input = JSON.parse(body.messages[1].content);
  const review = input.rubric && Object.fromEntries(Object.keys(input.rubric).map((id, index) => [id, {
    status: "met", evidence: index === 0 || input.learnerText.startsWith("Gateway B uses") ? input.learnerText : "Invented evidence", feedback: "Explain the relevant mechanism."
  }]));
  const answer = body.messages[0].content.includes("technical career study coach") ?
    { priority: "kafka", reason: "Start with the Kafka checkpoint.", checkpoint: "Defend the offset and external write ordering." } :
    body.messages[0].content.includes("Write a new interview question") ?
    { question: input.learnerText?.includes("Last-Event-ID") ? "What if the client reconnects to gateway B after the retained events expire?" : "What changes if the intervals only touch?" } : { answer: "Compare whole uncertainty intervals." };
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({
    ...answer, criteria: review, reference_id: "R99"
  }) } }] }));
});
tutorFixture.listen(0, "127.0.0.1");
await once(tutorFixture, "listening");
const server = spawn(process.execPath, [fileURLToPath(new URL("./serve.mjs", import.meta.url)), String(port)], {
  env: { ...process.env, COURSE_STUDY_DB: ":memory:", COURSE_PDF_INDEX: "off", MIND_ON_FIRE_CODEX_CONFIG: config, COURSE_TUTOR_URL: "http://127.0.0.1:" + tutorFixture.address().port }
});
let browser;
let demo;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(([code]) => { throw new Error("Course server exited with " + code); })
  ]);
  browser = await chromium.launch({ channel: process.env.SYSTEM_DESIGN_BROWSER || "msedge", headless: true });
  const context = await browser.newContext({ viewport: { width: 1250, height: 860 }, acceptDownloads: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  const outbound = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith(base) && !request.url().startsWith("blob:")) outbound.push(request.url());
  });
  assert.equal((await fetch(base + "/api/study-journal")).status, 401);
  await page.goto(base);
  await page.waitForURL("**/study-account.html?start=1");
  await page.getByRole("heading", { name: "Sign in", exact: true }).waitFor();
  assert.equal((await fetch(base + "/index.html", { redirect: "manual" })).headers.get("location"), "/study-account.html?start=1");
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await page.getByLabel("Username").fill("student-one");
  await page.getByLabel("Choose a password").fill("a local test password");
  await page.locator("#account-submit").click();
  await page.getByRole("heading", { name: "Save your recovery code" }).waitFor();
  const recoveryCode = await page.locator("#account-recovery-code").textContent();
  assert.match(recoveryCode, /^[A-Za-z0-9_-]{32}$/);
  await page.getByRole("button", { name: "I saved my recovery code" }).click();
  await page.waitForURL("**/index.html#home");
  const next = page.locator("#study-next-list");
  await next.getByRole("link", { name: "Requirements and architecture fundamentals" }).waitFor();
  assert.equal(await page.locator("#study-workspace").getByRole("link", { name: "Chat feed" }).getAttribute("href"), "chat-feed.html");
  await page.goto(base + "/physical-limits.html#clocks");
  await page.getByRole("button", { name: "Tutor", exact: true }).click();
  const tutor = page.locator("#course-tutor");
  await tutor.getByText(/Local model/).waitFor();
  assert.equal(tutorRequests.length, 0);
  assert.equal(await tutor.getByLabel("Lesson or exercise").inputValue(), "physical-limits.html#clocks");
  await tutor.getByLabel("Your question").fill("What if A and B overlap?");
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Tutor explanation" }).waitFor();
  assert.equal(await tutor.locator('#tutor-output a[href$="physical-limits.html#clocks"]').count(), 1);
  assert.equal(await tutor.locator('#tutor-output a[href$="study-pdf/ddia-clocks.pdf#page=316"]').count(), 1);
  assert.match(JSON.parse(tutorRequests.at(-1).messages[1].content).courseNotes, /monotonic clock/);
  await tutor.getByLabel("Action").selectOption("followup");
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.locator("#tutor-output").getByText("What changes if the intervals only touch?", { exact: true }).waitFor();
  assert.equal(JSON.parse(tutorRequests.at(-1).messages[1].content).previousLearnerText, "What if A and B overlap?");

  await page.goto(base + "/#clock-order-interview-design");
  const written = "My written answer: compare the endpoints first.";
  await page.locator("#design-clock-incident").fill(written);
  await page.getByRole("button", { name: "Review with tutor", exact: true }).click();
  await tutor.getByText(/Local model/).waitFor();
  assert.equal(await tutor.getByLabel("Your written answer").inputValue(), written);
  assert.equal(tutorRequests.length, 2);
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Provisional rubric review" }).waitFor();
  assert.equal(await tutor.locator("#tutor-output blockquote").textContent(), written);
  assert.equal(await tutor.getByText("Uncertain ·", { exact: false }).count(), 2);
  assert.equal(await page.locator("#design-clock-incident").inputValue(), written);
  const blocked = await fetch(base + "/api/tutor/respond", {
    method: "POST", headers: { Origin: "http://external.example", "Content-Type": "application/json" }, body: "{}"
  });
  assert.equal(blocked.status, 403);
  assert.equal(tutorRequests.length, 3);
  await page.evaluate(() => window.StudyJournal.ready);
  await page.goto(base + "/study-journal.html");
  await page.getByText(/Last discussion.*What if A and B overlap/).waitFor();
  await page.getByText(/Review due.*1 gaps/).waitFor();
  const priorTopic = page.locator("#journal-topics > li").filter({ hasText: "What if A and B overlap" });
  await priorTopic.getByRole("link", { name: "Revise with tutor" }).click();
  await tutor.getByText(/Local model/).waitFor();
  assert.equal(await tutor.getByLabel("Action").inputValue(), "recap");
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Topic recap" }).waitFor();
  assert.match(JSON.parse(tutorRequests.at(-1).messages[1].content).lastDiscussions[0].question, /A and B overlap/);
  await tutor.getByRole("button", { name: "Test me on this topic" }).click();
  await tutor.getByRole("heading", { name: "Follow-up question" }).waitFor();
  await tutor.getByLabel("Your written answer").fill("The intervals overlap.");
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Provisional practice review" }).waitFor();
  await page.evaluate(() => window.StudyJournal.ready);

  await page.goto(base + "/chat-feed.html");
  await page.getByRole("button", { name: "Connected Codex chat 1 · 1 learning question" }).click();
  await page.locator("#chat-messages").getByText(sseDoubt, { exact: true }).waitFor();
  assert.equal(await page.locator("#chat-messages").getByText(excludedDoubt, { exact: true }).count(), 0);
  assert.equal(await page.locator("#chat-messages > li").count(), 1);
  await page.getByLabel("Title (optional)").fill("Isolation discussion");
  const importedDoubt = "How does snapshot isolation allow write skew across concurrent transactions?";
  await page.getByLabel("Transcript", { exact: true }).fill("User: " + importedDoubt + "\nAssistant: Different rows can hide a shared invariant.");
  await page.getByRole("button", { name: "Import transcript", exact: true }).click();
  await page.locator("#chat-messages").getByText(importedDoubt, { exact: true }).waitFor();
  assert.equal(await page.locator("#chat-messages > li").count(), 1);
  await page.goto(base + "/study-journal.html");
  await page.getByText("3 study doubts from 3 chats.", { exact: true }).waitFor();
  assert.equal(await page.locator('#journal-topics li[data-source="codex"]').count(), 3);
  const sourceTopic = page.locator("#journal-topics > li").filter({ hasText: sseDoubt });
  await sourceTopic.getByText(/0 practice events/).waitFor();
  await sourceTopic.getByRole("link", { name: "Quiz me", exact: true }).click();
  await tutor.getByText(/Local model/).waitFor();
  assert.equal(await tutor.getByLabel("Topic or concept to focus on (optional)", { exact: true }).inputValue(), sseDoubt);
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Follow-up question" }).waitFor();
  await tutor.getByLabel("Your written answer").fill("Gateway B uses retained event history. If it expired, reconnecting cannot replay those events.");
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Provisional practice review" }).waitFor();
  await page.evaluate(() => window.StudyJournal.ready);
  await page.goto(base + "/study-journal.html");
  await sourceTopic.getByText(/Next review .*0 gaps in 1 practice events/).waitFor();
  await page.getByRole("button", { name: "Sync chat study topics" }).click();
  await page.getByText("3 study doubts from 3 chats.", { exact: true }).waitFor();
  await sourceTopic.getByText(/0 gaps in 1 practice events/).waitFor();

  const other = await browser.newContext();
  const accountUrl = base + "/api/study-account";
  const auth = data => ({ headers: { Origin: base }, data });
  const otherSignup = await other.request.post(accountUrl, auth({
    action: "register", username: "student-two", password: "a separate local password"
  }));
  assert.equal(otherSignup.status(), 200);
  assert.equal((await (await other.request.get(base + "/api/study-journal")).json()).state, null);
  assert.deepEqual(await (await other.request.get(base + "/api/chat-feed")).json(), { chats: [] });
  assert.deepEqual(await (await other.request.get(base + "/api/codex-review")).json(), { chats: 0, topics: [] });
  const personal = await (await context.request.get(base + "/api/study-journal")).json();
  assert.equal(personal.learner, "student-one");
  assert(Object.values(personal.state.topics).some(topic => topic.misses > 0));
  assert.equal((await context.request.put(base + "/api/study-journal", auth({
    revision: personal.revision - 1, state: personal.state, learner: personal.learner
  }))).status(), 409);
  await other.close();

  await page.goto(base + "/study-account.html");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("button", { name: "Forgot password?" }).click();
  await page.getByLabel("Username").fill("student-one");
  await page.getByLabel("Recovery code", { exact: true }).fill(recoveryCode);
  await page.getByLabel("New password").fill("a renewed local password");
  await page.getByRole("button", { name: "Reset password", exact: true }).click();
  await page.getByRole("heading", { name: "Save your recovery code" }).waitFor();
  assert.notEqual(await page.locator("#account-recovery-code").textContent(), recoveryCode);
  const sessions = await (await context.request.get(base + "/api/study-session")).json();
  assert(sessions.signins.some(signin => signin.ended > signin.started));
  assert(sessions.sessions.some(session => session.ended >= session.started));
  assert.equal((await context.request.post(accountUrl, auth({
    action: "reset", username: "student-one", password: "a different local password", recoveryCode
  }))).status(), 401);
  await page.getByRole("button", { name: "I saved my recovery code" }).click();
  const clean = await browser.newContext();
  assert.equal((await clean.request.post(accountUrl, auth({ action: "login", username: "student-one", password: "a local test password" }))).status(), 401);
  assert.equal((await clean.request.post(accountUrl, auth({ action: "login", username: "student-one", password: "a renewed local password" }))).status(), 200);
  assert((await (await clean.request.get(base + "/api/study-journal")).json()).revision > 0);
  await clean.close();
  assert.equal((await fetch(base + "/api/material-library")).status, 401);
  assert.equal((await fetch(base + "/api/career-profile")).status, 401);
  await page.goto(base + "/career-plan.html");
  await page.getByLabel("Résumé text").fill("Java and Spring Boot engineer. Designed REST APIs and Apache Kafka consumers for reliable delivery. Contact test@example.org.");
  await page.getByLabel("What do you want to be able to do?").fill("Build reliable Kafka and Spring Boot services for a staff engineer interview.");
  await page.getByRole("button", { name: "Save and build study plan" }).click();
  const kafkaPlan = page.locator("#career-plan > li").filter({ hasText: "Kafka and streaming systems" });
  await kafkaPlan.getByText(/Baseline practice/).waitFor();
  assert(await kafkaPlan.locator('a[href*="#page="]').count() > 0);
  await page.getByRole("button", { name: "Ask the tutor to prioritize my plan" }).click();
  await page.getByText("Tutor priority saved.").waitFor();
  const careerPrompt = JSON.parse(tutorRequests.at(-1).messages[1].content);
  assert(careerPrompt.goal.includes("Kafka"));
  assert(!careerPrompt.resumeSignals.join(" ").includes("test@example.org"));
  const unrelatedCareer = await browser.newContext();
  assert.equal((await unrelatedCareer.request.post(accountUrl, auth({
    action: "login", username: "student-two", password: "a separate local password"
  }))).status(), 200);
  assert.equal((await (await unrelatedCareer.request.get(base + "/api/career-profile")).json()).profile, null);
  await unrelatedCareer.close();
  await kafkaPlan.getByRole("link", { name: "Answer this diagnostic with the tutor" }).click();
  await tutor.getByText(/Local model/).waitFor();
  await tutor.getByText(/Trace a consumer crash/).waitFor();
  await tutor.getByLabel("Your written answer").fill("Retry everything automatically.");
  await tutor.getByRole("button", { name: "Send to tutor" }).click();
  await tutor.getByRole("heading", { name: "Provisional practice review" }).waitFor();
  await page.evaluate(() => window.StudyJournal.ready);
  await page.goto(base + "/career-plan.html");
  await page.locator("#career-plan > li").filter({ hasText: "Kafka and streaming systems" }).getByText(/1 related practice attempts.*open review/).waitFor();
  await page.goto(base + "/material-library.html");
  await page.getByText(/study resources ·/).waitFor();
  await page.getByLabel("Category").selectOption("physics");
  await page.getByLabel("Search by title or folder").fill("relativity");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.locator("#library-results li").filter({ hasText: /relativity/i }).first().waitFor();
  const library = await (await context.request.get(base + "/api/material-library?category=physics&q=relativity")).json();
  assert(library.matchCount > 0 && library.categories.some(category => category.id === "cricket"));
  const physicsPdf = library.items.find(item => item.ext === "pdf" && item.id);
  const sourcePdf = await context.request.get(base + "/library-file/" + physicsPdf.id, { headers: { Range: "bytes=0-4" } });
  assert.equal(sourcePdf.status(), 206);
  assert.equal(await sourcePdf.text(), "%PDF-");
  assert.equal((await fetch(base + "/library-file/" + physicsPdf.id)).status, 401);
  assert.equal((await context.request.get(base + "/library-file/" + Buffer.from("../.git/config").toString("base64url"))).status(), 404);
  await page.goto(base);
  await page.getByRole("heading", { name: "Mind on Fire", exact: true }).waitFor();
  assert.equal(await page.locator(".curriculum > li").count(), 10);
  await next.getByText("Fix a mistake").first().waitFor();
  assert.match(await next.locator("li").first().getByRole("link").getAttribute("href"), /[?&]revise=/);
  const homeJournal = await (await context.request.get(base + "/api/study-journal")).json();
  homeJournal.state.visits ??= {};
  homeJournal.state.visits["/frameworks-persistence.html#frameworks"] = "2000-01-01";
  assert.equal((await context.request.put(base + "/api/study-journal", auth(homeJournal))).status(), 200);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await next.getByText("Revisit a neglected unit").waitFor();
  const neglectedLink = next.getByRole("link", { name: "Application frameworks and enterprise Java" });
  assert.match(await neglectedLink.getAttribute("href"), /frameworks-persistence.html#review$/);
  await neglectedLink.click();
  await page.waitForURL("**/frameworks-persistence.html#review");
  await page.goto(base);
  await next.getByText("Fix a mistake").first().waitFor();
  assert.match(await page.locator(".curriculum > li").nth(1).textContent(), /Mathematics and physical limits/);
  assert.match(await page.locator(".curriculum > li").nth(5).textContent(), /Oracle, MySQL, and PostgreSQL/);
  await page.getByRole("link", { name: "Choosing messaging, caching, and live delivery", exact: true }).click();
  await page.getByRole("heading", { name: "Choosing messaging, caching, and live delivery", exact: true }).waitFor();
  assert.equal(await page.locator("#roles tbody tr").count(), 8);
  assert.equal(await page.locator("#exercise .readings a[href*='#page=']").count(), 3);
  await page.getByRole("link", { name: "Recover a browser’s live update stream", exact: true }).click();
  await page.waitForURL("**/technology-choices.html#browser");
  await page.getByText("Review a worked design", { exact: true }).click();
  assert.match(await page.locator("#exercise details[open]").textContent(), /processed event ID/);
  await page.setViewportSize({ width: 360, height: 860 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  for (const [route, name, lesson] of [
    ["data-consistency.html", "Data and Consistency", "#isolation"],
    ["java-enterprise.html", "Java Enterprise from J2EE to Jakarta EE and Spring", "#ejb"],
    ["runtime-networking.html", "Languages, Runtimes, OS, and Networking", "#nonblocking"],
    ["frameworks-persistence.html", "Application Frameworks and Persistence", "#persistence"],
    ["database-engines.html", "Database Engines and Retrieval", "#vector"],
    ["production-design.html", "Designing and Operating Production Systems", "#capstone"],
    ["performance-diagnosis.html", "Performance Diagnosis and Observability", "#pools"],
    ["compilers-and-graphs.html", "Compiler and Graph Foundations", "#dependencies"],
    ["ai-production-lab.html", "AI Serving, Retrieval, and Agent Reliability", "#resume"],
    ["study-deep-dives.html", "Study Materials Deep Dives", "#ai"],
    ["quantum-mechanics.html", "Quantum Mechanics and System Design", "#pqc"],
    ["engineering-math.html", "Mathematics for Software Engineering", "#queueing"],
    ["physical-limits.html", "Physics and Hardware Limits", "#bandwidth"]
  ]) {
    await page.goto(base + "/" + route);
    await page.getByRole("heading", { name, exact: true }).waitFor();
    await page.locator('nav a[href="' + lesson + '"]').click();
    await page.locator(lesson + " h2").waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route);
  }
  await page.goto(base + "/database-engines.html#sstables");
  const walkthrough = page.locator("#storage-walkthrough");
  const storageNext = walkthrough.getByRole("button", { name: "Next step" });
  await walkthrough.getByRole("heading", { name: "Updates arrive out of order" }).waitFor();
  for (const title of ["Flush the memtable to SSTable A", "A correction becomes part of SSTable B",
    "Merge the smallest key", "Resolve the duplicate", "Finish the merge and switch reads"]) {
    await storageNext.click();
    await walkthrough.getByRole("heading", { name: title, exact: true }).waitFor();
  }
  assert.match(await walkthrough.locator(".storage-stacks").textContent(), /10.4 → 2/);
  assert.doesNotMatch(await walkthrough.locator(".storage-stacks").textContent(), /10.4 → 4/);
  await page.locator('#sstables a[href="#lsm-read"]').click();
  const lsmRead = page.locator("#lsm-read-walkthrough");
  await lsmRead.getByRole("heading", { name: "Check RAM for ball 10.4" }).waitFor();
  await lsmRead.getByRole("button", { name: "Play animation" }).click();
  await lsmRead.getByRole("button", { name: "Pause animation" }).click();
  for (const title of ["Bloom filter narrows the work", "The sparse index finds a block", "Return the latest visible value",
    "Merge during a range scan", "A delete can hide both versions"]) {
    await lsmRead.getByRole("button", { name: "Next step" }).click();
    await lsmRead.getByRole("heading", { name: title, exact: true }).waitFor();
  }
  assert.match(await lsmRead.locator(".storage-stacks").textContent(), /tombstone.*10.4 → 2 · hidden/s);
  const storageContext = await (await context.request.get(base + "/api/tutor/context?file=database-engines.html&anchor=%23sstables")).json();
  assert(storageContext.contexts.some(item => item.id === "database-engines.html#sstables"));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.goto(base + "/index.html#home");
  await page.getByRole("link", { name: "Bloom filters · Bits, false positives, and the 50% optimum" }).click();
  await page.waitForURL("**/database-engines.html#bloom-filter");
  const bloom = page.locator("#bloom-walkthrough");
  const bloomNext = bloom.getByRole("button", { name: "Next step" });
  assert.equal(await bloom.locator(".bloom-set").count(), 0);
  await bloomNext.click();
  assert.equal(await bloom.locator(".bloom-set").count(), 3);
  await bloomNext.click();
  assert.equal(await bloom.locator(".bloom-set").count(), 5);
  await bloomNext.click();
  assert.equal(await bloom.locator(".bloom-selected.bloom-set").count(), 3);
  await bloomNext.click();
  assert.equal(await bloom.locator(".bloom-selected:not(.bloom-set)").count(), 1);
  const bloomModel = page.locator("#bloom-optimum");
  await bloomModel.getByRole("button", { name: "Jump to the best integer" }).click();
  assert.match(await bloomModel.locator("#bloom-model-result").textContent(), /7 hashes.*50.34% bits set.*0.82% false positives/);
  await bloomModel.getByRole("button", { name: "Play hash sweep" }).click();
  await bloomModel.getByRole("button", { name: "Pause hash sweep" }).click();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.getByRole("heading", { name: "Count the ways the inserts can leave a bit at zero" }).waitFor();
  await page.getByRole("heading", { name: "Use calculus to find the best hash count" }).waitFor();
  await page.getByText("Prove the derivative changes sign", { exact: true }).click();
  assert(await page.getByText(/Below half full, the derivative is negative/).isVisible());
  const bloomContext = await (await context.request.get(base + "/api/tutor/context?file=database-engines.html&anchor=%23bloom-filter")).json();
  assert(bloomContext.contexts.some(item => item.id === "database-engines.html#bloom-filter"));
  await page.goto(base + "/index.html#home");
  await page.getByRole("link", { name: "Trees inside data systems · 2–3, AVL, red-black, and segment trees" }).click();
  await page.waitForURL("**/tree-fundamentals.html");
  for (const [section, finalTitle] of [["two-three", "Promote the median"], ["avl", "Rotate right at 10.5"],
    ["red-black", "Flip colors and finish the root split"], ["segment-tree", "Correct four runs to two"]]) {
    const tree = page.locator("#" + section + " .tree-demo");
    const button = tree.getByRole("button", { name: "Next step" });
    for (let i = 0; i < (section === "red-black" ? 3 : 2); i++) await button.click();
    await tree.getByRole("heading", { name: finalTitle, exact: true }).waitFor();
    assert(await tree.getByRole("button", { name: "Replay" }).isVisible());
  }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.goto(base + "/physical-limits.html#bandwidth");
  assert.match(await page.locator("#link-result").textContent(), /RTT 60 ms · serialization 0\.839 ms · .*75 MB/);
  await page.locator("#fiber-km").fill("3000");
  assert.match(await page.locator("#link-result").textContent(), /RTT 30 ms · serialization 0\.839 ms.*37\.5 MB/);
  await page.goto(base + "/#materials");
  await page.getByRole("link", { name: "Study Materials deep dives by topic and PDF page" }).click();
  const studyLinks = await page.locator('a[href^="study-pdf/"]').evaluateAll(links => links.map(link => link.href));
  assert(studyLinks.length >= 40);
  assert(studyLinks.every(link => /\.pdf#page=[1-9]\d*$/.test(link)));
  for (const link of new Set(studyLinks.map(url => url.split("#")[0]))) {
    const study = await fetch(link, { method: "HEAD" });
    assert.equal(study.status, 200, link);
    assert.equal(study.headers.get("content-type"), "application/pdf", link);
  }
  const graphPdf = await fetch(base + "/study-pdf/graph-ud.pdf", { headers: { Range: "bytes=0-7" } });
  assert.equal(graphPdf.status, 206);
  assert.match(await graphPdf.text(), /^%PDF-/);
  assert.equal((await fetch(base + "/study-pdf/unlisted.pdf")).status, 404);
  const practiceUnits = [
    ["performance-diagnosis", "performance-diagnosis.html", "Performance Diagnosis", 12, "performance-diagnosis.html#triage", "perf-method", 57,
      [
        ["#arrival-lab", /200 arrivals/, { mode: "closed" }, /Peak waiting queue: 0/],
        ["#sampling-lab", /Weighted error fraction: 0\.498%/, { successRate: "100" }, /Weighted error fraction: 33\.333%/]
      ]],
    ["compiler-graphs", "compilers-and-graphs.html", "Compiler and Graph Foundations", 12, "compilers-and-graphs.html#front-end", "compiler3", 1,
      [
        ["#ssa-lab", /fee_3 = 0/, { passes: "no", rejected: "13" }, /fee_3 = 13/],
        ["#dag-lab", /complete at 12 s/, { slots: "1" }, /complete at 14 s/],
        ["#dag-lab", /complete at 14 s/, { edge: "cycle" }, /Cycle: no runnable task/]
      ]],
    ["ai-reliability", "ai-production-lab.html", "AI Serving and Agent Reliability", 15, "ai-production-lab.html#admission", "llm-serving", 5,
      [
        ["#kv-admission-lab", /16 admitted · 8 deferred/, { tokens: "16384" }, /8 admitted · 16 deferred/],
        ["#effect-recovery-lab", /deduplicates/, { recovery: "blind" }, /Total effects: 2/]
      ]],
    ["clock-order", "physical-limits.html", "Clocks and Distributed Order", 9, "physical-limits.html#clocks", "ddia-clocks", 316,
      [
        ["#clock-lab", /cannot establish strict order/, { evidence: "a-to-b" }, /causal link establishes A before B/],
        ["#clock-lab", /causal link establishes A before B/, { clockB: "112" }, /equal at the touching endpoint/],
        ["#clock-offset-lab", /Offset error: 4 ms/, { forward: "4", reverse: "12" }, /Offset error: -4 ms/]
      ]]
  ];
  for (const [key, file, title, total, lesson, pdf, pdfPage, trials] of practiceUnits) {
    await page.goto(base + "/" + file + "#practice");
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), file);
    for (const [id, before, fields, after] of trials) {
      const form = page.locator(id);
      const output = form.locator("output");
      assert.match(await output.textContent(), before);
      for (const [name, value] of Object.entries(fields)) {
        const field = form.locator('[name="' + name + '"]');
        if (await field.evaluate(input => input.tagName === "SELECT")) await field.selectOption(value);
        else await field.fill(value);
      }
      await form.getByRole("button", { name: "Run experiment" }).click();
      assert.match(await output.textContent(), after);
    }
    await page.getByRole("link", { name: "Adaptive interview practice" }).click();
    await page.getByRole("heading", { name: title + " interview practice", exact: true }).waitFor();
    assert.match(await page.locator("#interview-progress").textContent(), new RegExp("0 of " + total + " questions"));
    const firstTitle = await page.locator("#interview-title").textContent();
    await page.locator('input[name="answer"][value="1"]').check();
    await page.getByRole("button", { name: "Check answer" }).click();
    const correction = page.locator(".interview-feedback");
    assert.match(await correction.textContent(), /Where the reasoning breaks.*Best answer/is);
    assert.equal(await correction.locator('a[href="study-pdf/' + pdf + '.pdf#page=' + pdfPage + '"]').count(), 1);
    await correction.locator('a[href="' + lesson + '"]').click();
    await page.waitForURL(base + "/" + lesson);
    await page.goBack();
    await page.getByRole("heading", { name: "Review this answer" }).waitFor();
    await page.getByRole("button", { name: key === "clock-order" ? "Practice this topic" : "Next question" }).click();
    assert.match(await page.locator(".interview-level").textContent(), /Follow-up on/);
    assert.notEqual(await page.locator("#interview-title").textContent(), firstTitle);
    await page.getByRole("link", { name: "Design interviews", exact: true }).click();
    const draft = page.locator("[data-design]").first();
    await draft.fill("State the invariant and force the expected failure.");
    await page.reload();
    assert.equal(await draft.inputValue(), "State the invariant and force the expected failure.");
    await page.getByText("Reveal the design rubric and study links", { exact: true }).click();
    assert(await page.locator('details[open] a[href^="study-pdf/"]').count() >= 3);
  }
  await page.goto(base + "/engineering-math.html#queueing");
  const tex = page.locator('math annotation[encoding="application/x-tex"]');
  assert.equal(await tex.count(), 92);
  assert((await page.locator(".equation math[display=block] mfrac").count()) >= 10);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.match(await page.locator("#queue-result").textContent(), /80% utilization · mean 50 ms · p99 230\.259 ms/);
  await page.locator("#arrival-rate").fill("95");
  assert.match(await page.locator("#queue-result").textContent(), /mean 200 ms · p99 921\.034 ms/);
  await page.locator("#arrival-rate").fill("100");
  assert.match(await page.locator("#queue-result").textContent(), /No stationary M\/M\/1 solution/);
  await page.goto(base);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.getByRole("link", { name: "Codex Internals", exact: true }).click();
  await page.getByRole("heading", { name: "Codex Internals in Mind on Fire", exact: true }).waitFor();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const savedCodex = { version: 2, days: { 41: { attempts: [], notes: "Streaming milestone" } },
    modules: {}, repairs: {}, exam: { drafts: {}, marks: {} } };
  await page.locator("#codex-progress-file").setInputFiles({
    name: "learning-record.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ courseVersion: 2, record: savedCodex }))
  });
  await page.getByRole("button", { name: "Import Codex progress", exact: true }).click();
  await page.getByText("Imported 1 Codex progress record(s).", { exact: true }).waitFor();
  await page.getByRole("link", { name: "Open the Codex Internals track", exact: true }).click();
  await page.locator("#recommendation").waitFor();
  assert.equal(await page.locator(".module-list .lesson-list a").count(), 50);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("codex-window-to-internals-v2")).days[41].notes), "Streaming milestone");
  await page.goto(base + "/codex-internals/learn/day-41/lesson.html");
  await page.getByRole("heading", { name: "Client-server protocols, streaming and backpressure", exact: true }).waitFor();
  await page.locator("#theory mjx-container").first().waitFor();
  await page.getByRole("link", { name: "Read the SSE and WebSocket wire protocols" }).click();
  assert.match(page.url(), /sse-websocket\.html$/);
  await page.goto(base + "/#chapter-11");
  await page.getByRole("link", { name: "Lesson 37 · RAG end to end", exact: true }).click();
  await page.getByRole("link", { name: "Compare exact and approximate vector retrieval" }).waitFor();
  const materialCatalog = await (await fetch(base + "/codex-internals/materials/catalog.json")).json();
  for (const item of materialCatalog.files) {
    const response = await fetch(base + "/codex-internals/" + item.href, { method: "HEAD" });
    assert.equal(response.status, 200, item.href);
    assert.equal(Number(response.headers.get("content-length")), item.bytes, item.href);
  }
  const codexPdf = materialCatalog.files.find(item => item.extension === ".pdf" && item.bytes > 10);
  const partial = await fetch(base + "/codex-internals/" + codexPdf.href, { headers: { Range: "bytes=0-7" } });
  assert.equal(partial.status, 206);
  assert.match(await partial.text(), /^%PDF-/);
  await page.setViewportSize({ width: 1250, height: 860 });
  await page.goto(base);
  const chapters = await page.locator(".textbook-list > li > a").evaluateAll((links) => links.map((link) => link.href));
  assert.equal(chapters.length, 12);
  for (const width of [1250, 360]) {
    await page.setViewportSize({ width, height: 860 });
    for (const [index, href] of chapters.entries()) {
      await page.goto(href);
      await page.getByText("Chapter " + (index + 1) + " of 12", { exact: true }).waitFor();
      assert(await page.locator(".chapter-section").count() >= 4, href);
      assert(await page.locator(".chapter-notebook tbody tr").count() >= 4, href);
      assert((await page.locator(".textbook-chapter").innerText()).split(/\s+/).length >= 700, href);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), href + " overflows");
      await page.locator(".chapter-references summary").first().click();
      assert.match(await page.locator(".chapter-references a").first().getAttribute("href"), /\.pdf#page=\d+$/);
    }
  }
  await page.goto(chapters[0]);
  await page.locator('#chapter-read').check();
  await page.goto(base + '/#home');
  await page.getByRole("heading", { name: "Mind on Fire", exact: true }).waitFor();
  const chapterProgress = page.getByLabel("Chapters read", { exact: true });
  assert.equal(await chapterProgress.getAttribute("value"), "1");
  assert.equal(await chapterProgress.getAttribute("max"), "12");
  await page.getByRole("link", { name: "Case studies", exact: true }).click();
  await page.getByRole("heading", { name: "System Design Case Studies", exact: true }).waitFor();
  const hrefs = await page.locator(".lesson-list a[href^=\"#lesson-\"]:not([href$=\"-trace\"])").evaluateAll((links) => links.map((link) => link.href));
  assert.equal(hrefs.length, 34);
  for (const width of [1250, 360]) {
    await page.setViewportSize({ width, height: 860 });
    for (const [index, href] of hrefs.entries()) {
      await page.goto(href);
      await page.getByText("Lecture " + (index + 1) + " of 34", { exact: true }).waitFor();
      const result = page.locator("#model-result");
      await result.waitFor();
      assert.equal(await page.locator(".stages li").count(), 4);
      assert.equal(await page.locator(".worked-design h3").count(), 4, href);
      assert(await page.locator(".design-conclusion").isVisible(), href);
      await page.locator(".lab-answer summary").click();
      const labAnswer = await page.locator(".lab-answer p").innerText();
      assert(labAnswer.length > 100 && !labAnswer.includes("undefined"), href);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), href + " overflows");
      const before = await result.textContent();
      assert.doesNotMatch(before, /NaN|Infinity/, href);
      await page.locator("#model-range").press("End");
      assert.notEqual(await result.textContent(), before, href);
      await page.locator("#stage-next").click();
      assert.match(await page.locator("#stage-status").textContent(), /Step 2/);
      await page.locator("#flat-view").check();
      assert.equal(await page.locator(".stages.flat").count(), 1);
      assert(await page.locator(".readings a").count() > 0);
    }
  }
  await page.goto(hrefs[0]);
  await page.locator('input[value="wrong"]').check();
  await page.locator("#numeric").fill("10");
  await page.getByRole("button", { name: "Check answers" }).click();
  assert.match(await page.locator("#daily-feedback").textContent(), /fresh identifier/);
  assert.equal(await page.locator("#transfer").isVisible(), false);
  await page.locator('input[value="correct"]').check();
  await page.locator("#numeric").fill("200");
  await page.getByRole("button", { name: "Check answers" }).click();
  await page.locator("#transfer-number").fill("250");
  await page.getByRole("button", { name: "Check transfer" }).click();
  await page.locator("#draft").fill("One committed operation per caller and request ID.");
  await page.locator("#reviewed").check();
  assert.match(await page.locator("#completion").textContent(), /Lecture complete/);
  await page.reload();
  assert.match(await page.locator("#completion").textContent(), /Lecture complete/);
  await page.locator("#draft").fill("One committed operation with the outcome stored in the transaction.");
  assert.equal(await page.locator("#reviewed").isChecked(), false);
  await page.locator("#reviewed").check();
  await page.goto(base + "/#cases");
  await page.getByRole("heading", { name: "System Design Case Studies", exact: true }).waitFor();
  assert.equal(await page.locator(".progress-card strong").textContent(), "1 / 34");

  await page.goto(base + "/#materials");
  const pdfHrefs = await page.locator(".readings a").evaluateAll((links) => [...new Set(links.map((link) => link.href.split("#")[0]))]);
  assert.equal(pdfHrefs.length, 9);
  for (const pdf of pdfHrefs) {
    const reply = await fetch(pdf, { headers: { Range: "bytes=0-4" } });
    assert.equal(reply.status, 206, pdf);
    assert.equal(await reply.text(), "%PDF-", pdf);
  }
  const outside = await fetch(base + "/__outside_test__");
  assert.equal(outside.status, 404);
  await page.locator("#filter").fill("watermarks");
  assert(await page.locator(".readings li").count() >= 1);
  await page.locator("#filter").fill("323");
  assert.match(await page.locator("#readings").textContent(), /Queue sizing and load shedding/);
  await page.locator("#filter").fill("no matching query 123");
  assert.match(await page.locator("#readings").textContent(), /No matching/);

  await page.getByRole("link", { name: "Topic guide", exact: true }).click();
  await page.getByRole("heading", { name: "System design topic guide" }).waitFor();
  assert.equal(await page.locator("section[id^=topic-]").count(), 8);
  await page.getByRole("link", { name: "Consensus, clocks, and coordination", exact: true }).click();
  await page.waitForURL("**/#topic-3");
  await page.locator("#topic-3").getByRole("link", { name: "Replication, consistency, and failover", exact: true }).click();
  await page.getByRole("heading", { name: "Replication, consistency, and failover", exact: true }).waitFor();

  await page.goto(base + "/#assessment");
  assert.equal(await page.locator(".assessments textarea").count(), 7);
  await page.locator("#module-1").fill("Record module response.");
  await page.reload();
  assert.equal(await page.locator("#module-1").inputValue(), "Record module response.");
  const downloadPending = page.waitForEvent("download");
  await page.locator("#export").click();
  const download = await downloadPending;
  assert.equal(download.suggestedFilename(), "system-design-study-record.json");
  const exported = JSON.parse(readFileSync(await download.path(), "utf8"));
  assert.equal(exported.progress["module-1"], "Record module response.");

  await page.goto(hrefs[14]);
  await page.getByRole("link", { name: /Open the full SSE/ }).click();
  assert.equal(await page.locator("h1").textContent(), "Server-Sent Events and WebSocket");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.getByRole("link", { name: "Return to lecture 15" }).click();
  assert.equal(await page.locator("h1").textContent(), "SSE and WebSocket");
  assert.deepEqual(errors, []);
  assert.deepEqual(outbound, []);
  const newTracks = [["rabbitmq", "RabbitMQ"], ["jms", "JMS / Jakarta Messaging"],
    ["mdb", "Message-Driven Beans"], ["memcached", "Memcached"]];
  for (const [key, name, count, hasIntro = false] of [
    ["kafka", "Apache Kafka", 11, true], ["redis", "Redis", 9, true], ["load-balancing", "Load Balancing", 9],
    ...newTracks.map(([key, name]) => [key, name, 5])
  ]) {
    await page.goto(base + "/#" + key);
    await page.getByRole("heading", {name, exact: true}).waitFor();
    const urls = await page.locator(".track-list > li > a").evaluateAll((links) => links.map((link) => link.href));
    assert.equal(urls.length, count + Number(hasIntro));
    for (const width of [1250, 360]) {
      await page.setViewportSize({ width, height: 860 });
      for (const [index, url] of urls.entries()) {
        await page.goto(url);
        const number = index + (hasIntro ? 0 : 1);
        const label = number === 0 ? "Introduction" : "Lesson " + number + " of " + count;
        await page.getByText(name + " · " + label, {exact: true}).waitFor();
        assert(await page.locator(".chapter-section p").count() >= 4, url);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), url);
        await page.getByText("Check the answer", {exact: true}).click();
        assert.match(await page.locator("details[open] p").textContent(), /\w{5}/);
        assert(await page.locator("a[href*='.pdf#page=']").count() >= 2);
      }
    }
    await page.locator("#track-read").check();
    await page.reload();
    assert.equal(await page.locator("#track-read").isChecked(), true);
  }
  await page.goto(base + "/#systems-tracks");
  await page.getByRole("heading", { name: "Messaging and Caching", exact: true }).waitFor();
  assert.equal(await page.locator("main .panel").count(), 4);
  for (const [key, name] of newTracks) {
    await page.goto(base + "/#" + key + "-01-lab");
    for (const file of await page.locator("#track-lab a").evaluateAll(links => links.map(link => link.href))) {
      assert.equal((await fetch(file)).status, 200, file);
    }
    await page.goto(base + "/#" + key + "-interview");
    await page.getByRole("heading", { name: name + " interview practice", exact: true }).waitFor();
    assert.match(await page.locator("#interview-progress").textContent(), /0 of 15/);
    await page.locator('input[name="answer"][value="1"]').check();
    await page.getByRole("button", { name: "Check answer" }).click();
    const correction = page.locator('.interview-feedback a[href^="#' + key + '-"][href*="-section-"]');
    assert.equal(await correction.count(), 1);
    await correction.click();
    await page.locator("#track-section-" + new URL(page.url()).hash.split("-").at(-1) + " h2").waitFor();
    await page.goBack();
    await page.getByRole("button", { name: "Next question" }).click();
    assert.match(await page.locator(".interview-level").textContent(), /Follow-up on/);
    await page.getByRole("link", { name: "Design interviews", exact: true }).click();
    assert.equal(await page.locator("[data-design]").count(), 2);
    const draft = page.locator("[data-design]").first();
    await draft.fill("Specify the failure window for " + key);
    await page.reload();
    assert.equal(await draft.inputValue(), "Specify the failure window for " + key);
  }
  const consistencyLab = "/examples/java-systems/src/main/java/course/labs/DataConsistencyDemo.java";
  assert.match(await (await fetch(base + consistencyLab)).text(), /TransactionTemplate/);
  await page.goto(base + "/#kafka");
  const kafkaLessons = page.locator(".track-list > li > a");
  assert.equal(await kafkaLessons.nth(0).textContent(), "Why Kafka?");
  assert.equal(await kafkaLessons.nth(1).getAttribute("href"), "#kafka-01");
  await kafkaLessons.nth(0).click();
  await page.waitForURL("**/#kafka-00");
  await page.getByRole("heading", { name: "Why Kafka in one minute" }).waitFor();
  assert.equal(await page.locator(".kafka-faq summary").count(), 13);
  assert.equal(await page.locator(".kafka-faq details[open]").count(), 0);
  await page.locator(".kafka-faq").getByText("When is a RabbitMQ queue enough?", {exact:true}).click();
  assert.match(await page.locator("#track-section-3[open]").textContent(), /match 80/);
  const flow = page.locator(".kafka-flow");
  await flow.getByRole("heading", { name: "Record · what happened?" }).waitFor();
  assert.equal(await flow.locator(".kafka-flow-glossary dt").allTextContents().then(terms => terms.join(", ")), "Record, Topic, Partition, Offset");
  for (const title of ["Topic · where should readers look?", "Partition · where can work run in parallel?",
    "Offset · where do I resume?", "Scorecard reads now", "Audit catches up after an outage", "Analytics reads in bulk", "Integrity joins next week"]) {
    await flow.getByRole("button", { name: "Next step" }).click();
    await flow.getByRole("heading", { name: title, exact: true }).waitFor();
  }
  assert(await flow.getByRole("button", { name: "Next step" }).isDisabled());
  await page.getByRole("link", { name: "Cluster architecture", exact: true }).click();
  await page.waitForURL("**/#kafka-00-architecture");
  const architecture = page.locator(".kafka-architecture");
  await architecture.getByRole("heading", { name: "Bootstrap · find the cluster" }).waitFor();
  for (const title of ["KRaft controllers · coordinate the brokers", "Leader · append BallRecorded",
    "Followers · keep copies for recovery", "Consumers · fetch and checkpoint",
    "Broker A fails · choose an eligible replica", "Broker B leads · keep the same log position"]) {
    await architecture.getByRole("button", { name: "Next step" }).click();
    await architecture.getByRole("heading", { name: title, exact: true }).waitFor();
  }
  assert.equal(await architecture.getAttribute("data-step"), "7");
  await architecture.locator(".kafka-arch-new-leader .kafka-arch-role-after").waitFor();
  const scene = page.locator(".kafka-scene");
  await scene.getByRole("button", { name: "Next step" }).click();
  await scene.getByRole("button", { name: "Next step" }).click();
  assert.equal(await scene.getAttribute("data-saved"), "true");
  await scene.getByRole("button", { name: "Next step" }).click();
  await scene.getByRole("heading", { name: "Kafka gives the job to B" }).waitFor();
  await scene.getByRole("button", { name: "Next step" }).click();
  await scene.getByRole("heading", { name: "Worker B acknowledges" }).waitFor();
  assert(await scene.getByRole("button", { name: "Next step" }).isDisabled());
  assert.equal(await page.locator("#kafka-scene-token").evaluate(node => getComputedStyle(node).transitionDuration), "0s");
  await page.goto(base + "/#kafka-00-section-12");
  assert.equal(await page.locator(".kafka-faq details[open]").count(), 1);
  assert.match(await page.locator("#track-section-12[open]").textContent(), /onMessage/);
  await page.goto(base + "/#kafka-00-section-13");
  const deliveryJoin = page.locator("#track-section-13[open]");
  await deliveryJoin.getByText("How do RabbitMQ Streams and Kafka Streams join a delivery and its correction?").waitFor();
  assert.match(await deliveryJoin.textContent(), /match 80.*d64.*c9.*RabbitMQ Streams.*Kafka Streams.*join window/s);
  await page.getByRole("heading", { name: "PostgreSQL lab · Two workers try to save the final scorecard for match 80" }).waitFor();
  assert.match(await page.locator("#track-lab").textContent(), /VALUES \(80, 186\).*ON CONFLICT \(match_id\) DO NOTHING/s);
  assert.doesNotMatch(await page.locator(".textbook-chapter").textContent(), /order 42|order-42|OrderPaid|OrderRefunded|invoice/i);
  const rationale = await (await context.request.get(base + "/api/tutor/context?file=index.html&anchor=%23kafka-00")).json();
  assert(rationale.contexts.some(item => item.id === "kafka-00-written"));
  await page.getByRole("link", { name: "Next lesson →" }).click();
  await page.waitForURL("**/#kafka-01");
  await page.getByRole("heading", { name: "Records, topics, partitions, and offsets" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "← Previous lesson" }).getAttribute("href"), "#kafka-00");
  await page.goto(base + "/#kafka-01-flow");
  const partitionDemo = page.locator(".kafka-partition-demo");
  await partitionDemo.getByRole("heading", { name: "One partition · one ordered line" }).waitFor();
  await partitionDemo.locator(".kafka-partition-single").waitFor();
  await partitionDemo.getByRole("button", { name: "Next step" }).click();
  assert.equal(await partitionDemo.locator(".kafka-partition-lane:visible").count(), 3);
  assert.equal(await partitionDemo.locator(".kafka-partition-ball-80").evaluate(node => getComputedStyle(node).opacity), "0");
  await partitionDemo.getByRole("button", { name: "Next step" }).click();
  await partitionDemo.getByRole("heading", { name: "One match · ball 10.3 before ball 10.4" }).waitFor();
  assert.equal(await partitionDemo.locator(".kafka-partition-ball-80").evaluate(node => getComputedStyle(node).opacity), "1");
  await partitionDemo.getByRole("button", { name: "Next step" }).click();
  await partitionDemo.getByRole("heading", { name: "Separate groups · Scorecard and Audit each get a read" }).waitFor();
  await page.goto(base + "/#kafka-01-offset");
  const offset = page.locator(".kafka-offset-demo");
  const bookmark = offset.locator("#kafka-offset-token");
  await offset.getByRole("heading", { name: "Scorecard reads offset 25" }).waitFor();
  const startBookmark = await bookmark.evaluate(node => node.style.transform);
  assert(await offset.locator(".kafka-offset-db-pending").isVisible());
  await offset.getByRole("button", { name: "Next step" }).click();
  assert(await offset.locator(".kafka-offset-db-saved").isVisible());
  await offset.getByRole("button", { name: "Next step" }).click();
  assert(await offset.locator(".kafka-offset-worker-crashed").isVisible());
  assert(await offset.locator(".kafka-offset-db-saved").isVisible());
  assert.equal(await bookmark.evaluate(node => node.style.transform), startBookmark);
  await offset.getByRole("button", { name: "Next step" }).click();
  assert(await offset.locator(".kafka-offset-worker-retry").isVisible());
  assert.equal(await bookmark.evaluate(node => node.style.transform), startBookmark);
  await offset.getByRole("button", { name: "Next step" }).click();
  await offset.getByRole("heading", { name: "Kafka saves 26 as the next position" }).waitFor();
  assert.notEqual(await bookmark.evaluate(node => node.style.transform), startBookmark);
  assert(await offset.getByText("Empty for now", { exact: true }).isVisible());
  assert.match(await offset.locator("#kafka-offset-detail").textContent(), /__consumer_offsets/);
  const offsetTutor = await (await context.request.get(base + "/api/tutor/context?file=index.html&anchor=%23kafka-01-offset")).json();
  assert(offsetTutor.contexts.some(item => item.id === "kafka-01-written"));
  await offset.getByRole("link", { name: "See how Kafka recovers the bookmark after a broker crash" }).click();
  await page.waitForURL("**/#kafka-01-coordinator-failover");
  const coordinator = page.locator(".kafka-coordinator-demo");
  const coordinatorNext = coordinator.getByRole("button", { name: "Next step" });
  await coordinator.getByRole("heading", { name: "Producer → broker → consumer" }).waitFor();
  const visibleRoutes = () => coordinator.locator(".kafka-coordinator-route").evaluateAll(nodes =>
    nodes.filter(node => getComputedStyle(node).display !== "none").length);
  assert.equal(await visibleRoutes(), 2);
  await coordinatorNext.click();
  assert(await coordinator.locator(".kafka-coordinator-commit").isVisible());
  await coordinatorNext.click();
  assert(await coordinator.locator(".kafka-coordinator-offline").isVisible());
  assert(await coordinator.locator(".kafka-coordinator-replica").isVisible());
  assert.equal(await visibleRoutes(), 0);
  await coordinatorNext.click();
  assert(await coordinator.locator(".kafka-coordinator-promoted").isVisible());
  assert(await coordinator.locator(".kafka-coordinator-takeover").isVisible());
  await coordinatorNext.click();
  await coordinator.getByRole("heading", { name: "Scorecard resumes P1 at 26 from Broker A" }).waitFor();
  assert.equal(await coordinator.locator(".kafka-coordinator-resume").evaluate(node => getComputedStyle(node).display), "inline");
  assert.match(await coordinator.locator("#kafka-coordinator-detail").textContent(), /26 is empty for now/);
  await coordinatorNext.click();
  await coordinator.getByRole("heading", { name: "Broker A also crashes" }).waitFor();
  assert(await coordinator.locator(".kafka-coordinator-a-offline").isVisible());
  assert(await coordinator.locator(".kafka-coordinator-offline").isVisible());
  assert.equal(await visibleRoutes(), 0);
  await coordinatorNext.click();
  await coordinator.getByRole("heading", { name: "With controller quorum, B leads P1" }).waitFor();
  assert(await coordinator.locator(".kafka-coordinator-dual").isVisible());
  assert(await coordinator.locator(".kafka-coordinator-fetch-b").isVisible());
  assert.match(await coordinator.locator("#kafka-coordinator-detail").textContent(), /fetch from 26/);
  await coordinatorNext.click();
  await coordinator.getByRole("heading", { name: "The next ball may still be blocked" }).waitFor();
  assert(await coordinator.locator(".kafka-coordinator-low-isr").isVisible());
  assert(await coordinator.locator(".kafka-coordinator-stop").isVisible());
  assert(await coordinator.locator(".kafka-coordinator-dual").isVisible());
  await coordinatorNext.click();
  await coordinator.getByRole("heading", { name: "Alternate outcome · without quorum, P1 stays offline" }).waitFor();
  assert(await coordinator.locator(".kafka-coordinator-lost-quorum").isVisible());
  assert.equal(await coordinator.locator(".kafka-coordinator-dual").isVisible(), false);
  assert.equal(await visibleRoutes(), 0);
  assert(await coordinatorNext.isDisabled());
  const coordinatorTutor = await (await context.request.get(base + "/api/tutor/context?file=index.html&anchor=%23kafka-01-coordinator-failover")).json();
  assert(coordinatorTutor.contexts.some(item => item.id === "kafka-01-written"));
  await partitionDemo.getByRole("link", { name: "See what changes when you add partitions" }).click();
  await page.waitForURL("**/#kafka-01-resize");
  const resize = page.locator(".kafka-resize-demo");
  await resize.getByRole("heading", { name: "Seven partitions · match 80 maps to P1" }).waitFor();
  assert.match(await resize.locator(".kafka-resize-hash").textContent(), /1,107,802,452/);
  await resize.getByRole("button", { name: "Next step" }).click();
  await resize.getByRole("heading", { name: "Nine partitions · the same hash now maps to P3" }).waitFor();
  await resize.locator(".kafka-resize-nine").waitFor();
  assert.match(await resize.locator(".kafka-resize-hash").textContent(), /1,107,802,452/);
  assert.equal(await resize.locator(".kafka-resize-correction").isVisible(), false);
  await resize.getByRole("button", { name: "Next step" }).click();
  await resize.locator(".kafka-resize-correction").waitFor();
  assert.match(await resize.locator(".kafka-resize-existing").textContent(), /Ball 10\.3.*Ball 10\.4/);
  await resize.getByRole("link", { name: "See how a cutover preserves order" }).click();
  await page.waitForURL("**/#kafka-01-cutover");
  const cutover = page.locator(".kafka-cutover-demo");
  await cutover.getByRole("heading", { name: "The delivery was recorded as four runs" }).waitFor();
  await cutover.getByRole("button", { name: "Next step" }).click();
  assert.equal(await cutover.locator(".kafka-cutover-published:visible").count(), 0);
  await cutover.getByRole("button", { name: "Next step" }).click();
  await cutover.getByRole("heading", { name: "The scorecard saves the four, then commits 26" }).waitFor();
  assert.match(await cutover.locator("#kafka-cutover-detail").textContent(), /commits next offset 26 for P1/);
  assert.equal(await cutover.locator(".kafka-cutover-saved:visible").count(), 1);
  assert.equal(await cutover.locator(".kafka-cutover-held:visible").count(), 1);
  assert.equal(await cutover.locator(".kafka-cutover-published:visible").count(), 0);
  await cutover.getByRole("button", { name: "Next step" }).click();
  await cutover.getByRole("heading", { name: "Publish the correction to P3" }).waitFor();
  assert.equal(await cutover.locator(".kafka-cutover-published:visible").count(), 1);
  await cutover.getByRole("button", { name: "Replay animation" }).click();
  await cutover.getByRole("heading", { name: "The delivery was recorded as four runs" }).waitFor();
  assert.equal(await cutover.locator(".kafka-cutover-published:visible").count(), 0);
  assert.match(await page.locator("#track-lab").textContent(), /course\.match-events.*match-80:ball-10\.4-four/s);
  assert.doesNotMatch(await page.locator(".textbook-chapter").textContent(), /order 42|order-42|OrderPaid|OrderRefunded|invoice/i);
  await page.goto(base + "/#redis-00");
  await page.getByRole("heading", { name: "Why Redis?", exact: true }).waitFor();
  const redisDemo = page.locator(".redis-intro-demo");
  const redisNext = redisDemo.getByRole("button", { name: "Next step" });
  assert(await redisDemo.getByText("Cache off", { exact: true }).isVisible());
  await redisNext.click();
  assert.match(await redisDemo.locator("#redis-intro-detail").textContent(), /20,000 reads per second/);
  await redisNext.click();
  assert(await redisDemo.getByText("150 · Cached score", { exact: true }).isVisible());
  await redisNext.click();
  assert(await redisDemo.getByText("148 · Corrected to two", { exact: true }).isVisible());
  assert(await redisDemo.getByText("150 · Stale score", { exact: true }).isVisible());
  await redisNext.click();
  assert(await redisDemo.getByText("148 · Refreshed", { exact: true }).isVisible());
  assert.equal(await redisDemo.getByText("150 · Stale score", { exact: true }).isVisible(), false);
  await redisDemo.getByRole("link", { name: "Trace the request and response paths" }).click();
  await page.waitForURL("**/#redis-00-architecture");
  const redisArchitecture = page.locator(".redis-architecture-demo");
  const architectureNext = redisArchitecture.getByRole("button", { name: "Next step" });
  const marker = kind => redisArchitecture.locator(".redis-architecture-" + kind).evaluate(node => getComputedStyle(node).markerEnd);
  await redisArchitecture.getByRole("heading", { name: "Without Redis · Every request queries PostgreSQL" }).waitFor();
  assert.match(await marker("to-db"), /redis-request-arrow/);
  await architectureNext.click();
  assert.match(await marker("out"), /redis-response-arrow/);
  await architectureNext.click();
  assert.match(await marker("to-cache"), /redis-request-arrow/);
  await architectureNext.click();
  assert.match(await marker("from-cache"), /redis-response-arrow/);
  assert.equal(await marker("to-db"), "none");
  await architectureNext.click();
  assert.match(await marker("to-db"), /redis-request-arrow/);
  await architectureNext.click();
  assert.match(await marker("from-db"), /redis-response-arrow/);
  assert.match(await marker("to-cache"), /redis-request-arrow/);
  await architectureNext.click();
  assert.match(await marker("out"), /redis-response-arrow/);
  await page.getByRole("heading", { name: "Could Memcached do this too?" }).waitFor();
  const redisIntroContext = await (await context.request.get(base + "/api/tutor/context?file=index.html&anchor=%23redis-00")).json();
  assert(redisIntroContext.contexts.some(item => item.id === "redis-00-written"));
  await page.getByRole("link", { name: "Next lesson →" }).click();
  await page.waitForURL("**/#redis-01");
  await page.getByRole("heading", { name: "Redis mental model, keys, TTL, and data structures" }).waitFor();

  await page.getByRole("link", { name: "See how a radix tree indexes Redis Streams" }).click();
  await page.waitForURL("**/#redis-07-flow");
  const trie = page.locator(".redis-radix-trie");
  const trieNext = trie.getByRole("button", { name: "Next step" });
  await trie.getByRole("heading", { name: "A plain trie walks one byte at a time" }).waitFor();
  await trieNext.click();
  assert(await trie.locator(".redis-radix-compressed").isVisible());
  await trieNext.click();
  assert(await trie.locator(".redis-radix-branch").isVisible());
  await trieNext.click();
  await trieNext.click();
  assert(await trie.getByText("No stored key here", { exact: true }).isVisible());
  await trieNext.click();
  assert(await trie.locator(".redis-radix-compressed").isVisible());
  const streamTree = page.locator(".redis-radix-stream");
  for (const step of ["seek", "scan", "advance"]) {
    await streamTree.getByRole("button", { name: "Next step" }).click();
    assert.equal(await streamTree.getAttribute("data-node"), step);
  }
  assert.match(await streamTree.locator("#redis-radix-stream-detail").textContent(), /1020-0.*1020-1.*COUNT 3/s);

  await page.goto(base + "/#kafka-02");
  await page.getByRole("link", { name: "Explore the hardware and Linux limits behind Kafka throughput" }).click();
  await page.waitForURL("**/#kafka-11");
  await page.getByRole("heading", { name: "Hardware, Linux, and Kafka scalability" }).waitFor();
  const hardware = page.locator(".kafka-hardware-demo");
  for (const title of ["Scorecard follows the warm tail", "Linux writes dirty pages to storage", "Audit replays a cold segment"]) {
    await hardware.getByRole("button", { name: "Next step" }).click();
    await hardware.getByRole("heading", { name: title, exact: true }).waitFor();
  }
  await page.getByRole("heading", { name: "Lab · Diagnose Audit replay during a live match" }).waitFor();
  assert.equal(await page.getByRole("link", { name: /Original Kafka paper.*PDF page 3/ }).getAttribute("href"),
    "https://www.cs.cmu.edu/~15721-f24/papers/Kafka.pdf#page=3");
  await page.getByRole("link", { name: "Hardware and OS · Filesystem selection and mount options" }).waitFor();
  assert.match(await page.locator("#track-section-2").textContent(), /byte-based positions.*logical record offsets/s);
  assert.match(await page.locator("#track-section-3").textContent(), /record batch CRCs.*rebuilds affected indexes/s);
  assert.match(await page.locator("#track-lab").textContent(), /kafka-metadata-quorum\.sh.*describe --replication/s);
  const hardwareContext = await (await context.request.get(base + "/api/tutor/context?file=index.html&anchor=%23kafka-11")).json();
  assert(hardwareContext.contexts.some(item => item.id === "kafka-11-written"));
  await page.goto(base + "/#kafka-04");
  const java = await page.getByRole("link", {name: "KafkaDemo.java", exact: true}).getAttribute("href");
  assert.match(await (await fetch(new URL(java, base))).text(), /commitSync\(nextOffsets\)/);
  await page.goto(base + "/#data-tracks");
  await page.getByRole("heading", { name: "Kafka and Redis", exact: true }).waitFor();
  assert.equal(await page.locator("tbody tr").count(), 3);
  await page.getByRole("link", { name: "Adaptive Kafka interview practice", exact: true }).click();
  await page.getByRole("heading", { name: "Kafka interview practice", exact: true }).waitFor();
  assert.equal(await page.locator("#interview-title").textContent(), "Expansion breaks a hidden promise");
  await page.locator('input[name="answer"][value="1"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  assert.match(await page.locator(".interview-feedback").textContent(), /original logs/);
  const corrective = page.locator(".interview-feedback a[href='#kafka-02-section-1']");
  assert.equal(await corrective.count(), 1);
  assert.equal(await page.locator(".interview-feedback a[href*='.pdf#page=221']").count(), 1);
  assert.equal(await page.locator(".interview-feedback a[href*='kafka.apache.org']").count(), 1);
  await corrective.click();
  await page.waitForURL("**/#kafka-02-section-1");
  await page.locator("#track-section-1 h2").waitFor();
  await page.goBack();
  await page.getByRole("heading", { name: "Review this answer", exact: true }).waitFor();
  await page.getByRole("button", { name: "Next question" }).click();
  assert.match(await page.locator(".interview-level").textContent(), /Follow-up on Partitioning/);
  assert.equal(await page.locator("#interview-title").textContent(), "Which order wins?");
  await page.locator('input[name="answer"][value="0"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  assert.equal(await page.locator("#interview-title").textContent(), "The hot tenant cannot fit");
  await page.locator('input[name="answer"][value="0"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.reload();
  assert.match(await page.locator("#interview-topics summary").first().textContent(), /Evidence of understanding/);
  await page.locator("#interview-mode").selectOption("expert");
  assert.match(await page.locator(".interview-level").textContent(), /Expert/);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.getByRole("link", { name: "Design interviews", exact: true }).click();
  await page.getByRole("heading", { name: "Kafka design interviews", exact: true }).waitFor();
  assert.equal(await page.locator("[data-design]").count(), 6);
  await page.locator("#design-sse").fill("The browser needs an authorized per-job revision.");
  await page.reload();
  assert.match(await page.locator("#design-sse").inputValue(), /per-job revision/);
  await page.locator("#design-sse ~ details summary").click();
  assert.match(await page.locator("#design-sse ~ details[open]").textContent(), /cannot broadcast/);
  await page.goto(base + "/#data-tracks");
  await page.getByRole("link", { name: "Adaptive Redis interview practice", exact: true }).click();
  await page.getByRole("heading", { name: "Redis interview practice", exact: true }).waitFor();
  assert.match(await page.locator("#interview-progress").textContent(), /0 of 27/);
  assert.equal(await page.locator("#interview-title").textContent(), "Expired entries and an incomplete scan");
  await page.locator('input[name="answer"][value="1"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  assert.match(await page.locator(".interview-feedback").textContent(), /does not take a snapshot/);
  assert.equal(await page.locator(".interview-feedback a[href*='.pdf#page=49']").count(), 1);
  assert.equal(await page.locator(".interview-feedback a[href*='redis.io'][href*='/scan/']").count(), 1);
  await page.locator(".interview-feedback a[href='#redis-01-section-2']").click();
  await page.locator("#track-section-2 h2").waitFor();
  await page.goBack();
  await page.getByRole("heading", { name: "Review this answer", exact: true }).waitFor();
  await page.getByRole("button", { name: "Next question" }).click();
  assert.equal(await page.locator("#interview-title").textContent(), "A TTL goes missing");
  await page.locator('input[name="answer"][value="0"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  assert.equal(await page.locator("#interview-title").textContent(), "Atomic increments still count duplicate events");
  await page.locator("#interview-mode").selectOption("expert");
  assert.match(await page.locator(".interview-level").textContent(), /Expert/);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.getByRole("link", { name: "Design interviews", exact: true }).click();
  await page.getByRole("heading", { name: "Redis design interviews", exact: true }).waitFor();
  assert.equal(await page.locator("[data-design]").count(), 6);
  assert.equal(await page.locator("#design-sse").inputValue(), "");
  await page.locator("#design-sse").fill("Redis Pub/Sub can signal, while a stream can retain progress.");
  await page.reload();
  assert.match(await page.locator("#design-sse").inputValue(), /retain progress/);
  await page.goto(base + "/#kafka-interview-design");
  await page.getByRole("heading", { name: "Kafka design interviews", exact: true }).waitFor();
  assert.match(await page.locator("#design-sse").inputValue(), /per-job revision/);

  await page.goto(base + "/#lesson-15");
  await page.getByRole("link", { name: "Adaptive SSE and WebSocket interview practice" }).click();
  await page.getByRole("heading", { name: "SSE and WebSocket interview practice" }).waitFor();
  assert.equal(await page.locator("#interview-title").textContent(), "The last ID advances without a data event");
  await page.locator('input[name="answer"][value="1"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  assert.match(await page.locator(".interview-feedback").textContent(), /id-only block has no data/);
  await page.locator(".interview-feedback a[href='sse-websocket.html#sse-framing']").click();
  await page.locator("#sse-framing h2").waitFor();
  await page.goBack();
  await page.getByRole("heading", { name: "Review this answer", exact: true }).waitFor();
  await page.getByRole("button", { name: "Next question" }).click();
  assert.equal(await page.locator("#interview-title").textContent(), "Flush does not complete the record");
  await page.getByRole("link", { name: "Design interviews", exact: true }).click();
  await page.getByRole("heading", { name: "SSE and WebSocket design interviews" }).waitFor();
  assert.equal(await page.locator("[data-design]").count(), 6);
  await page.locator("#design-replay").fill("Tail a retained log without opening a separate replay gap.");
  await page.reload();
  assert.match(await page.locator("#design-replay").inputValue(), /retained log/);
  await page.goto(base + "/#load-balancing");
  await page.getByRole("link", { name: "Start adaptive practice" }).click();
  await page.getByRole("heading", { name: "Load Balancing interview practice" }).waitFor();
  assert.equal(await page.locator("#interview-title").textContent(), "TLS passthrough with two URL routes");
  await page.locator('input[name="answer"][value="1"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  assert.match(await page.locator(".interview-feedback").textContent(), /hostname-related metadata/);
  await page.locator(".interview-feedback a[href='#load-balancing-01-section-2']").click();
  await page.locator("#track-section-2 h2").waitFor();
  await page.goBack();
  await page.getByRole("heading", { name: "Review this answer", exact: true }).waitFor();
  await page.getByRole("button", { name: "Next question" }).click();
  assert.equal(await page.locator("#interview-title").textContent(), "One connection, many requests");
  await page.getByRole("link", { name: "Design interviews", exact: true }).click();
  await page.getByRole("heading", { name: "Load Balancing design interviews" }).waitFor();
  assert.equal(await page.locator("[data-design]").count(), 6);
  assert.equal(await page.locator("#design-replay").inputValue(), "");
  await page.locator("#design-replay").fill("Retry only before the downstream response starts.");
  await page.reload();
  assert.match(await page.locator("#design-replay").inputValue(), /downstream response/);

  await page.goto(base + "/quantum-physics.html#postulates");
  const quantum = page.locator(".chapter-section");
  assert.equal(await quantum.count(), 21);
  assert.equal(await page.locator("math annotation[encoding=\"application/x-tex\"]").count(), 21);
  assert.equal(await page.locator("code.language-python").count(), 21);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.equal((await context.request.get(base + "/study-pdf/shankar-quantum.pdf", { headers: { Range: "bytes=0-4" } })).status(), 206);
  await page.locator("#postulates").getByRole("link", { name: "Practice this chapter" }).click();
  assert.equal(await page.locator("#interview-mode").inputValue(), "postulates");
  await page.locator("#interview-form input[value=\"1\"]").check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("heading", { name: "Review this answer" }).waitFor();
  assert.match(await page.locator(".interview-feedback").textContent(), /off-block terms/);
  assert.equal(await page.locator(".interview-feedback a[href$=\"#page=155\"]").count(), 1);
  assert.equal(await page.locator(".interview-feedback a[href=\"quantum-physics.html#lab-postulates\"]").count(), 1);
  await page.getByRole("button", { name: "Next question" }).click();
  assert.match(await page.locator(".interview-level").textContent(), /Follow-up on .*Preparation, measurement/);
  await page.evaluate(() => window.StudyJournal.ready);
  const quantumJournal = await (await context.request.get(base + "/api/study-journal")).json();
  assert.equal(quantumJournal.state.topics["interview:quantum:postulates"].context, "quantum-physics.html#postulates");
  await page.goto(base + "/quantum-physics.html#dirac-equation");
  await page.locator("#answer-dirac-equation").fill("The alpha and beta matrices must anticommute because the square has a sum of both matrix products.");
  await page.locator("#dirac-equation").getByRole("button", { name: "Review with tutor" }).click();
  await page.locator("#course-tutor").getByText(/Local model/).waitFor();
  assert.equal(await page.locator("#tutor-context").inputValue(), "design-quantum-dirac-equation");
  await page.getByRole("button", { name: "Send to tutor" }).click();
  await page.locator("#tutor-output").getByText("Provisional rubric review").waitFor();
  assert.equal(await page.locator("#tutor-output a[href^=\"https://davidtong.org/\"][href$=\"#page=10\"]").count(), 1);

  demo = spawn(process.execPath, [fileURLToPath(new URL("../content/examples/load-balancer/demo.mjs", import.meta.url)), "0"]);
  const [startup] = await Promise.race([
    once(demo.stdout, "data"),
    once(demo, "exit").then(([code]) => { throw new Error("Load balancer demo exited with " + code); })
  ]);
  const demoUrl = startup.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  const demoLogs = [];
  demo.stdout.on("data", data => demoLogs.push(data.toString()));
  const demoPage = await context.newPage();
  await demoPage.goto(demoUrl);
  await demoPage.getByRole("button", { name: "Fail C before headers" }).click();
  await demoPage.getByText(/HTTP 200 · Backend [AB]/).waitFor();
  await demoPage.getByRole("button", { name: "Fail C during SSE" }).click();
  await demoPage.getByText("Complete · EventSource closed", { exact: true }).waitFor();
  assert.deepEqual(await demoPage.locator("#output li").allTextContents(), [
    "HTTP 200 · Backend A",
    "SSE response opened", "Event 101 · 20%", "Event 102 · 40%",
    "Interrupted after headers · EventSource reconnecting",
    "SSE response opened", "Event 103 · 60%", "Event 104 · 80%",
    "Event 105 · 100%", "Complete · EventSource closed"
  ]);
  assert.match(demoLogs.join(""), /C failed before headers/);
  assert.match(demoLogs.join(""), /C response aborted after headers|C aborted after headers/);
  assert.match(demoLogs.join(""), /Last-Event-ID: 102/);
  assert.deepEqual(errors, []);
  assert.deepEqual(outbound, []);
  console.log("PASS: login-first entry, ranked study links, course routes, accounts, recovery, career profiling, categorized library, private study history, topic revision, tutor references, adaptive practice, and live EventSource replay.");
} finally {
  await browser?.close();
  demo?.kill();
  server.kill();
  tutorFixture.close();
  for (const file of [firstChat, secondChat, config]) unlinkSync(file);
  rmdirSync(testChats);
}


