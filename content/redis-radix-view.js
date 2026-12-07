const redisRadixTrieSteps = [
  { x: 305, y: 102, node: "trie", title: "A plain trie walks one byte at a time",
    detail: "Insert match-80. The path from the root has eight edges: m, a, t, c, h, a hyphen, 8, and 0. Each edge consumes one byte. The last node marks the end of a stored key." },
  { x: 310, y: 135, node: "compress", title: "Compress an unbranched path",
    detail: "Nothing branches along match-80, so the radix tree can store those eight bytes as one edge label. The bytes still have to match during a lookup. The tree saves nodes and pointer hops." },
  { x: 310, y: 123, node: "split", title: "Insert match-85 and split at the first difference",
    detail: "Both keys start with match-8. Convert that common part into one shared edge. The next byte, 0 or 5, decides which branch reaches the stored key." },
  { x: 450, y: 169, node: "lookup", title: "Look up match-85",
    detail: "Compare match-8 with the shared edge, take branch 5, and check the terminal node. The entire key matched and the leaf represents a stored value." },
  { x: 310, y: 123, node: "prefix", title: "A prefix can match without being a key",
    detail: "The exact lookup for match-8 stops at the branch point. We never inserted that key, so exact lookup misses. Asking for keys with the prefix match-8 can still return match-80 and match-85." },
  { x: 310, y: 135, node: "merge", title: "Delete match-85 and merge the remaining path",
    detail: "After removing branch 5, the branch point has one child and holds no value. Merge match-8 and 0 into one label again. If match-8 were also a stored key, the tree would need to preserve that endpoint." }
];

const redisRadixStreamSteps = [
  { x: 310, y: 72, node: "index", title: "The tree indexes blocks by their base IDs",
    detail: "In match:80:events, each block holds several entries in one listpack. The radix tree stores a block’s base ID as its key. Redis encodes the millisecond and sequence components as 16 ordered bytes. The decimal labels here are for readability." },
  { x: 310, y: 100, node: "seek", title: "Start at 1012-0 and seek back to block 1010-0",
    detail: "The XRANGE start ID, 1012-0, is inside a block. Redis seeks to the greatest indexed base ID at or below it. Block 1010-0 qualifies. The tree lets Redis skip the earlier block starting at 1000-0." },
  { x: 336, y: 227, node: "scan", title: "Scan within the selected listpack",
    detail: "Walk the packed entries, passing 1010-0 and 1011-0, until 1012-0 matches. That entry is ball 10.4 recorded as four runs. The tree took us to the block, and the listpack scan found the entry." },
  { x: 577, y: 205, node: "advance", title: "Continue into the next block until the range ends",
    detail: "Redis follows the tree’s ordered block keys to 1020-0. It returns 1020-0, the correction to two, and 1020-1, the next event, after 1012-0. The inclusive end and COUNT 3 end this request." }
];

function redisRadixBox(x, y, width, label) {
  return `<g transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h${width}l7 7v33H7l-7-7z"/>
    <rect width="${width}" height="33" rx="5"/>
    <text x="${width / 2}" y="22" text-anchor="middle">${label}</text>
  </g>`;
}

function renderRedisRadixFlow() {
  return `<section id="track-flow" class="panel redis-radix-trie" aria-labelledby="redis-radix-trie-title">
    <h2 id="redis-radix-trie-title">Radix trees · From single bytes to shared prefixes</h2>
    <svg class="kafka-scene-diagram redis-radix-diagram" viewBox="0 0 620 270" aria-hidden="true" focusable="false">
      <g class="redis-radix-plain">
        ${redisRadixBox(260,17,100,"Root")}
        <path d="M310 53v24H46v18M72 112h478"/>
        ${["m","a","t","c","h","-","8","0"].map((byte, index) => redisRadixBox(23 + 72 * index,96,47,byte)).join("")}
        <path d="M551 132v45"/>
        ${redisRadixBox(459,178,152,"match-80 ✓")}
      </g>
      <g class="redis-radix-compressed">
        ${redisRadixBox(260,17,100,"Root")}
        <path d="M310 55v179"/>
        ${redisRadixBox(236,82,148,"match-80")}
        ${redisRadixBox(231,207,158,"Stored key ✓")}
      </g>
      <g class="redis-radix-branch">
        ${redisRadixBox(260,17,100,"Root")}
        <path class="redis-radix-shared" d="M310 54v107"/>
        ${redisRadixBox(236,78,148,"match-8")}
        <circle cx="310" cy="138" r="6"/>
        <path class="redis-radix-left" d="M310 153H165v66"/>
        <path class="redis-radix-right" d="M310 153h144v66"/>
        ${redisRadixBox(143,173,44,"0")}
        ${redisRadixBox(432,173,44,"5")}
        ${redisRadixBox(86,220,158,"match-80 ✓")}
        ${redisRadixBox(375,220,158,"match-85 ✓")}
        <text class="redis-radix-no-value" x="332" y="141">No stored key here</text>
      </g>
      <g class="kafka-scene-token" id="redis-radix-trie-token"><circle r="5" fill="#ffd49b"/></g>
    </svg>
    ${renderKafkaPlayback("redis-radix-trie")}
    <p class="kafka-refresher-links"><a href="#redis-07-section-5">Read the Redis Streams implementation walkthrough</a></p>
  </section>
  <section class="panel redis-radix-stream" aria-labelledby="redis-radix-stream-title">
    <h2 id="redis-radix-stream-title">Match 80 · Use the tree to find a stream block</h2>
    <pre><code>XRANGE match:80:events 1012-0 1020-1 COUNT 3</code></pre>
    <svg class="kafka-scene-diagram redis-radix-diagram" viewBox="0 0 620 271" aria-hidden="true" focusable="false">
      ${redisRadixBox(205,16,210,"Stream radix tree")}
      <path d="M310 51v23H114v40m196-40v40m0-40h196v40"/>
      ${redisRadixBox(24,115,180,"Base 1000-0")}
      ${redisRadixBox(220,115,180,"Base 1010-0")}
      ${redisRadixBox(416,115,180,"Base 1020-0")}
      <path d="M114 151v28m196-28v28m196-28v28"/>
      <g class="redis-radix-block redis-radix-old">
        <rect x="24" y="179" width="180" height="74" rx="5"/>
        <text x="39" y="203">1000-0</text><text x="39" y="225">1001-0</text>
      </g>
      <g class="redis-radix-block redis-radix-middle">
        <rect x="220" y="179" width="180" height="74" rx="5"/>
        <text x="235" y="201">1010-0</text><text x="235" y="222">1011-0</text><text class="redis-radix-entry" x="235" y="244">1012-0 · Four</text>
      </g>
      <g class="redis-radix-block redis-radix-new">
        <rect x="416" y="179" width="180" height="74" rx="5"/>
        <text class="redis-radix-entry" x="431" y="203">1020-0 · Two</text><text x="431" y="225">1020-1</text>
      </g>
      <g class="kafka-scene-token" id="redis-radix-stream-token"><circle r="6" fill="#ffd49b"/></g>
    </svg>
    ${renderKafkaPlayback("redis-radix-stream")}
  </section>`;
}
