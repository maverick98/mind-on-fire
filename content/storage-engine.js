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

const lsmReadTrace = [
  ["Check RAM for ball 10.4", "Start with the memtable and any frozen memtables awaiting flush. In this example the correction has already flushed, so the current lookup moves to the SSTables.",
    [["Memtable", ["10.4 · absent"]], ["Newer SSTable B", ["Range 10.4–10.6"]], ["Older SSTable A", ["Range 10.3–10.5"]]]],
  ["Bloom filter narrows the work", "B’s filter says 10.4 might be present. Keep checking. For an exact key such as 10.5, a negative answer from B would let us skip reading B’s data blocks.",
    [["SSTable B", ["*10.4 · possibly present", "10.5 · example negative"]], ["SSTable A", ["10.4 · older candidate"]]]],
  ["The sparse index finds a block", "In this illustrated file the index says 10.4 starts in the first block, at file byte 0. Jump to that known block boundary and search the records inside.",
    [["B’s block index", ["*10.4 → byte 0", "10.6 → byte 4096"]], ["B’s first data block", ["10.4 → 2"]]]],
  ["Return the latest visible value", "B supplies two runs for this current read. A still contains four runs, but the newer visible result already answers the lookup.",
    [["Newer SSTable B", ["*10.4 → 2 · returned"]], ["Older SSTable A", ["10.4 → 4 · older"]]]],
  ["Merge during a range scan", "For balls 10.3 through 10.6, read from both sorted files. Resolve 10.4 to two while streaming the merged output. This read creates no replacement file.",
    [["SSTable A", ["10.3 → 1", "10.4 → 4", "10.5 → 0"]], ["SSTable B", ["10.4 → 2", "10.6 → 1"]], ["Range result", ["10.3 → 1", "*10.4 → 2", "10.5 → 0", "10.6 → 1"]]]],
  ["A delete can hide both versions", "As a separate example, a delete for 10.4 writes a newer tombstone. The current read returns no value even while both old records remain on disk.",
    [["Memtable · latest", ["*10.4 · tombstone"]], ["SSTable B", ["10.4 → 2 · hidden"]], ["SSTable A", ["10.4 → 4 · hidden"]]]]
];

function bindStorageWalkthrough(root, prefix, trace) {
  const previous = root.querySelector("#" + prefix + "-previous");
  const next = root.querySelector("#" + prefix + "-next");
  const play = root.querySelector(".storage-play");
  let step = 0;
  let timer;

  function render() {
    const [title, detail, stacks] = trace[step];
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
    root.querySelector(".storage-stacks").replaceChildren(...boxes);
    root.querySelector("#" + prefix + "-step-count").textContent = "Step " + (step + 1) + " of " + trace.length;
    root.querySelector("#" + prefix + "-step-title").textContent = title;
    root.querySelector("#" + prefix + "-step-detail").textContent = detail;
    previous.disabled = step === 0;
    next.textContent = step === trace.length - 1 ? "Replay" : "Next step";
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = "Play animation";
  }

  previous.onclick = () => { pause(); step--; render(); };
  next.onclick = () => { pause(); step = (step + 1) % trace.length; render(); };
  play.onclick = () => {
    if (timer) return pause();
    if (step === trace.length - 1) { step = 0; render(); }
    play.textContent = "Pause animation";
    timer = setInterval(() => {
      step++;
      render();
      if (step === trace.length - 1) pause();
    }, 5200);
  };
  render();
}

bindStorageWalkthrough(document.querySelector("#storage-walkthrough"), "storage", storageTrace);
bindStorageWalkthrough(document.querySelector("#lsm-read-walkthrough"), "lsm-read", lsmReadTrace);
