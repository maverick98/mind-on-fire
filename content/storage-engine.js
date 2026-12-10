const storageWalkthrough = document.querySelector("#storage-walkthrough");

const storageTrace = [
  ["Updates arrive out of order", "The WAL records changes as they arrive. The memtable already keeps the keys in sorted order.",
    [["WAL · arrival order", ["10.5 → 0", "10.3 → 1", "10.4 → 4"]], ["Memtable · key order", ["10.3 → 1", "10.4 → 4", "10.5 → 0"]]]],
  ["Flush the memtable to SSTable A", "The engine writes the already sorted records from beginning to end. This is a sequential write even though arrivals were out of order.",
    [["SSTable A · older", ["10.3 → 1", "10.4 → 4", "10.5 → 0"]]]],
  ["A correction becomes part of SSTable B", "After saving the correction in the memtable, a later flush writes B. A remains readable. A current lookup finds the newer two.",
    [["SSTable A · older", ["10.3 → 1", "10.4 → 4", "10.5 → 0"]], ["SSTable B · newer", ["10.4 → 2", "10.6 → 1"]]]],
  ["Merge the smallest key", "A starts at 10.3 and B starts at 10.4. Copy 10.3 and advance A. Asterisks mark the next key in each input.",
    [["A · next keys", ["*10.4 → 4", "10.5 → 0"]], ["B · next keys", ["*10.4 → 2", "10.6 → 1"]], ["New SSTable", ["10.3 → 1"]]]],
  ["Resolve the duplicate", "Both inputs now point to ball 10.4. Write the newer two runs and advance both cursors.",
    [["A · next keys", ["*10.5 → 0"]], ["B · next keys", ["*10.6 → 1"]], ["New SSTable", ["10.3 → 1", "*10.4 → 2"]]]],
  ["Finish the merge and switch reads", "Copy 10.5 and 10.6 in order. Publish the new file, then retire A and B once readers can release them.",
    [["New SSTable", ["10.3 → 1", "10.4 → 2", "10.5 → 0", "10.6 → 1"]]]]
];

let storageStep = 0;
const storagePrevious = storageWalkthrough.querySelector("#storage-previous");
const storageNext = storageWalkthrough.querySelector("#storage-next");

function drawStorageStep() {
  const [title, detail, stacks] = storageTrace[storageStep];
  const boxes = stacks.map(([label, rows]) => {
    const box = document.createElement("div");
    box.className = "storage-stack";
    const heading = document.createElement("strong");
    heading.textContent = label;
    const entries = document.createElement("ul");
    for (const row of rows) {
      const entry = document.createElement("li");
      entry.textContent = row;
      if (row.startsWith("*")) entry.className = "storage-highlight";
      entries.append(entry);
    }
    box.append(heading, entries);
    return box;
  });
  storageWalkthrough.querySelector(".storage-stacks").replaceChildren(...boxes);
  storageWalkthrough.querySelector("#storage-step-count").textContent = "Step " + (storageStep + 1) + " of " + storageTrace.length;
  storageWalkthrough.querySelector("#storage-step-title").textContent = title;
  storageWalkthrough.querySelector("#storage-step-detail").textContent = detail;
  storagePrevious.disabled = storageStep === 0;
  storageNext.textContent = storageStep === storageTrace.length - 1 ? "Replay" : "Next step";
}

storagePrevious.addEventListener("click", () => { storageStep--; drawStorageStep(); });
storageNext.addEventListener("click", () => { storageStep = (storageStep + 1) % storageTrace.length; drawStorageStep(); });
drawStorageStep();
