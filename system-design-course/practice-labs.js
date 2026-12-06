"use strict";

function runLab(id, execute) {
  const form = document.getElementById(id);
  if (!form) return;
  const result = form.querySelector("output");

  function update() {
    if (!form.checkValidity()) {
      result.textContent = "Enter values within the listed bounds.";
      return;
    }
    const values = Object.fromEntries([...form.querySelectorAll("input, select")].map(field => [
      field.name, field.type === "number" ? field.valueAsNumber : field.value
    ]));
    result.textContent = execute(values);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    update();
  });
  update();
}

function labNumber(value, places = 1) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: places }).format(value);
}

runLab("arrival-lab", ({ mode, interval, burst }) => {
  const windowEnd = 4000;
  const starts = [];
  const times = [];
  let next = 0;
  let available = 0;
  let finished = 0;
  let oldestNotStarted = 0;
  let peakQueued = 0;

  while (next < windowEnd) {
    const started = Math.max(next, available);
    const slow = started >= 1000 && started < 1000 + burst;
    available = started + (slow ? 60 : 8);
    starts.push(started);
    while (oldestNotStarted < starts.length && starts[oldestNotStarted] <= next) oldestNotStarted++;
    peakQueued = Math.max(peakQueued, starts.length - oldestNotStarted);
    times.push(available - next);
    if (available <= windowEnd) finished++;
    next = mode === "open" ? next + interval : Math.max(next + interval, available);
  }

  times.sort((a, b) => a - b);
  const p99 = times[Math.ceil(times.length * 0.99) - 1];
  return [
    times.length + " arrivals · " + finished + " finished by 4 s",
    "Peak waiting queue: " + peakQueued,
    "p99 from arrival to completion: " + labNumber(p99) + " ms, including later completions"
  ].join("\n");
});

runLab("sampling-lab", ({ errors, successes, errorRate, successRate }) => {
  const sampled = errors + successes;
  if (!sampled) return "No observations. An error fraction cannot be estimated.";
  const estimatedErrors = errors / (errorRate / 100);
  const estimatedSuccesses = successes / (successRate / 100);
  return [
    "Raw sampled error fraction: " + labNumber(100 * errors / sampled, 3) + "%",
    "Estimated totals: " + labNumber(estimatedErrors) + " errors and " + labNumber(estimatedSuccesses) + " successes",
    "Weighted error fraction: " + labNumber(100 * estimatedErrors / (estimatedErrors + estimatedSuccesses), 3) + "%"
  ].join("\n");
});

runLab("ssa-lab", ({ passes, accepted, rejected }) => {
  const incoming = passes === "yes" ? "accepted" : "rejected";
  const selected = passes === "yes" ? accepted : rejected;
  return [
    "Predecessor executed: " + incoming,
    "fee_1 = " + accepted + " on accepted; fee_2 = " + rejected + " on rejected",
    "The merge selects the executed predecessor's value. fee_3 = " + selected,
    "If the branch is known at compile time, the other edge and its pure assignment can be removed."
  ].join("\n");
});

runLab("dag-lab", ({ slots, render, index, edge }) => {
  const tasks = [
    { id: "extract", seconds: 3, needs: edge === "cycle" ? ["publish"] : [] },
    { id: "render", seconds: render, needs: ["extract"] },
    { id: "index", seconds: index, needs: ["extract"] },
    { id: "publish", seconds: 1, needs: ["render", "index"] }
  ];
  const pending = new Set(tasks);
  const completed = new Set();
  let running = [];
  let clock = 0;
  const trace = [];

  while (pending.size || running.length) {
    for (const task of pending) {
      if (running.length === slots) break;
      if (!task.needs.every(id => completed.has(id))) continue;
      pending.delete(task);
      const end = clock + task.seconds;
      running.push({ task, end });
      trace.push(task.id + " " + clock + "–" + end + " s");
    }
    if (!running.length) return "Cycle: no runnable task. Still blocked: " + [...pending].map(task => task.id).join(", ") + ".";
    clock = Math.min(...running.map(item => item.end));
    for (const item of running) if (item.end === clock) completed.add(item.task.id);
    running = running.filter(item => item.end !== clock);
  }
  return trace.join("\n") + "\nAll tasks complete at " + clock + " s.";
});

runLab("kv-admission-lab", ({ layers, heads, dimension, bytes, tokens, budget, requests }) => {
  const perToken = 2 * layers * heads * dimension * bytes;
  const perRequest = perToken * tokens;
  const capacity = Math.floor(budget * 1024 ** 3 / perRequest);
  const admitted = Math.min(requests, capacity);
  return [
    labNumber(perToken / 1024, 3) + " KiB per retained token · " + labNumber(perRequest / 1024 ** 3, 3) + " GiB per request",
    admitted + " admitted · " + (requests - admitted) + " deferred or rejected by the memory budget",
    "This memory model assumes equal reservations and does not predict compute throughput."
  ].join("\n");
});

runLab("effect-recovery-lab", ({ failure, recovery }) => {
  const journalBefore = failure === "after-receipt" ? "VERIFIED" : "PENDING";
  const providerEffects = failure === "before-provider" ? 0 : 1;
  const trace = [
    "At restart: journal " + journalBefore,
    "Simulator ground truth: " + providerEffects + " provider effect(s)"
  ];

  if (journalBefore === "VERIFIED") {
    trace.push("Reuse the durable receipt. Provider effects remain 1.");
  } else if (recovery === "lookup") {
    trace.push(providerEffects
      ? "Lookup finds the existing receipt. Save it. Provider effects remain 1."
      : "Authoritative lookup establishes no prior effect in this fixture. Submit once, save the receipt. Provider effects become 1.");
  } else if (recovery === "same-key") {
    trace.push(providerEffects
      ? "Repeat with the original key. Provider deduplicates and returns the existing receipt. Effects remain 1."
      : "Submit with the original key. Provider returns the new receipt. Effects become 1.");
  } else if (recovery === "blind") {
    trace.push("A new key produces another provider effect. Total effects: " + (providerEffects + 1) + ".");
  } else {
    trace.push("Record an uncertain outcome and stop automatic execution. Provider effects remain " + providerEffects + ".");
  }
  return trace.join("\n");
});

runLab("clock-lab", ({ clockA, errorA, clockB, errorB, evidence }) => {
  const earliestA = clockA - errorA;
  const latestA = clockA + errorA;
  const earliestB = clockB - errorB;
  const latestB = clockB + errorB;
  const order = latestA < earliestB ? "The stated bounds establish A before B." :
    latestB < earliestA ? "The stated bounds establish B before A." :
    latestA === earliestB && latestB === earliestA ? "The bounds put A and B at the same instant." :
    latestA === earliestB ? "A is no later than B. They can be equal at the touching endpoint." :
    latestB === earliestA ? "B is no later than A. They can be equal at the touching endpoint." :
    "The intervals overlap. The clocks cannot establish strict order.";
  let causal = "No independent causal link supplied.";
  if (evidence === "a-to-b") {
    causal = latestB <= earliestA
      ? "The stated bounds conflict with a strict A → B causal ordering. Check clock bounds and event definitions."
      : "The verified causal link establishes A before B independently of the timestamps.";
  }
  return [
    "A: [" + labNumber(earliestA) + ", " + labNumber(latestA) + "] ms",
    "B: [" + labNumber(earliestB) + ", " + labNumber(latestB) + "] ms",
    order,
    causal
  ].join("\n");
});

runLab("clock-offset-lab", ({ forward, reverse, offset }) => {
  const rtt = forward + reverse;
  const estimate = offset + (forward - reverse) / 2;
  return [
    "Round trip: " + labNumber(rtt) + " ms",
    "True offset (B relative to A): " + labNumber(offset) + " ms",
    "Estimated offset under the symmetry assumption: " + labNumber(estimate) + " ms",
    "Offset error: " + labNumber(estimate - offset) + " ms"
  ].join("\n");
});
