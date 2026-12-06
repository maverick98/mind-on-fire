import http from "node:http";
import { readFile } from "node:fs/promises";

const host = "127.0.0.1";
const page = await readFile(new URL("./index.html", import.meta.url));
const history = [[101, 20], [102, 40], [103, 60], [104, 80], [105, 100]];
let cursor = 0;

function listen(server, port = 0) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve(server.address().port));
  });
}

function send(res, status, body = "") {
  res.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
  res.end(body);
}

function suspend(handler, ms, res) {
  const timer = setTimeout(handler, ms);
  res.once("close", () => clearTimeout(timer));
}

function serveStream(req, res, target, url) {
  const lastEventId = req.headers["last-event-id"];
  const position = lastEventId === undefined ? 0 :
    history.findIndex(([id]) => String(id) === lastEventId) + 1;
  if (lastEventId !== undefined && position === 0) return send(res, 400, "Unknown cursor");
  if (position === history.length) return send(res, 204);

  res.writeHead(200, {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache",
    "x-lab-target": target.name
  });
  res.write("retry: 500\n\n");

  function next(index) {
    if (res.destroyed) return;
    if (index === history.length) return res.end();
    const [id, data] = history[index];
    const type = id === 105 ? "done" : "progress";
    const fields = "id: " + id + "\nevent: " + type + "\ndata: " + data + "\n";
    if (target.name === "C" && url.searchParams.get("mode") === "mid" &&
        lastEventId === undefined && id === 103) {
      res.write(fields);
      suspend(() => {
        target.online = false;
        res.destroy();
      }, 250, res);
      return;
    }
    res.write(fields + "\n");
    suspend(() => next(index + 1), 150, res);
  }
  next(position);
}

const targets = await Promise.all(["A", "B", "C"].map(async name => {
  const target = { name, online: true, healthy: true };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/health") return send(res, target.online ? 200 : 503);
    if (!target.online || (name === "C" && url.searchParams.get("mode") === "before")) {
      req.socket.destroy();
      return;
    }
    if (url.pathname === "/who") return send(res, 200, "Backend " + name + "\n");
    if (url.pathname === "/jobs/42/events") return serveStream(req, res, target, url);
    send(res, 404);
  });
  target.port = await listen(server);
  return target;
}));

function probe(target) {
  const req = http.get({ host, port: target.port, path: "/health" }, res => {
    target.healthy = res.statusCode === 200;
    res.resume();
  });
  req.on("error", () => { target.healthy = false; });
  req.setTimeout(800, () => req.destroy());
}

setInterval(() => targets.forEach(probe), 1000).unref();

function chooseTarget(tried, preferred) {
  // The preferred target is a deliberate loopback lab injection on the first attempt.
  const forced = !tried.size && targets.find(target => target.name === preferred);
  if (forced) return forced;
  for (let i = 0; i < targets.length; i++) {
    const target = targets[cursor++ % targets.length];
    if (target.healthy && !tried.has(target)) return target;
  }
}

function proxy(req, res, url) {
  const tried = new Set();
  const bookmark = req.headers["last-event-id"];
  const preferred = bookmark === undefined ? url.searchParams.get("start") : undefined;
  const log = (target, outcome) => console.log(
    "%s %s → %s %s · Last-Event-ID: %s", req.method, url.pathname, target.name, outcome, bookmark ?? "(absent)");

  function attempt() {
    const target = chooseTarget(tried, preferred);
    if (!target) return send(res, tried.size ? 502 : 503, "No eligible upstream");
    tried.add(target);
    const headers = bookmark === undefined ? {} : { "last-event-id": bookmark };
    let gotHeaders = false;
    let settled = false;
    const upstream = http.get({ host, port: target.port, path: url.pathname + url.search, headers }, response => {
      gotHeaders = true;
      log(target, "status " + response.statusCode);
      const downstream = {};
      for (const name of ["content-type", "cache-control", "x-lab-target"]) {
        if (response.headers[name]) downstream[name] = response.headers[name];
      }
      res.writeHead(response.statusCode, downstream);
      res.flushHeaders();
      response.on("error", () => {
        if (settled || res.destroyed) return;
        settled = true;
        target.healthy = false;
        log(target, "response aborted after headers");
        res.destroy();
      });
      response.pipe(res);
    });

    function cancel() { upstream.destroy(); }
    res.once("close", cancel);
    upstream.once("close", () => res.removeListener("close", cancel));
    upstream.setTimeout(2500, () => upstream.destroy(new Error("lab upstream timeout")));
    upstream.on("error", () => {
      if (settled || res.destroyed) return;
      settled = true;
      target.healthy = false;
      if (gotHeaders) {
        log(target, "aborted after headers");
        res.destroy();
      } else {
        log(target, "failed before headers");
        if (tried.size < 2) attempt();
        else send(res, 502, "Upstream failed before headers");
      }
    });
  }
  attempt();
}

const frontend = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/lab/reset" && req.method === "POST") {
    for (const target of targets) target.online = target.healthy = true;
    cursor = 0;
    return send(res, 204);
  }
  if (req.method !== "GET") return send(res, 405);
  if (url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "content-length": page.length });
    return res.end(page);
  }
  if (url.pathname === "/who" || url.pathname === "/jobs/42/events") return proxy(req, res, url);
  send(res, 404);
});
const port = await listen(frontend, Number(process.argv[2] ?? 8767));
console.log("Load balancer lab: http://" + host + ":" + port);
