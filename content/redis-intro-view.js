const redisScorecardSteps = [
  { x: 157, y: 159, node: "database", title: "PostgreSQL alone serves the score",
    detail: "Ball 10.4 goes for four in match 80. PostgreSQL saves the delivery and the new total of 150. The API reads one indexed scorecard row. At this traffic level, that meets the latency target." },
  { x: 157, y: 159, node: "crowd", title: "The crowd keeps asking for 150",
    detail: "100,000 viewers refresh every five seconds. That averages 20,000 reads per second, mostly for the same total. If the live load puts the database under pressure, a shared cache can absorb those repeat reads." },
  { x: 455, y: 159, node: "cache", title: "Redis serves the repeated reads",
    detail: "The API gets 150 from Redis under scorecard:match:80. On a miss it can read PostgreSQL and fill Redis. Most requests can use the cached copy while PostgreSQL keeps the official record." },
  { x: 157, y: 159, node: "correction", title: "PostgreSQL corrects the total to 148",
    detail: "The scorer changes ball 10.4 from four runs to two. The database transaction commits 148. Redis still holds 150, so a viewer hitting the cache during this window can see the old total." },
  { x: 314, y: 227, node: "refresh", title: "The cache catches up to 148",
    detail: "The application updates the Redis snapshot after the database commit. Viewers now get 148 from Redis. Another design deletes the old key and refills it from PostgreSQL on a miss." }
];

const redisDiagramLabel = (value, kind = "") =>
  `<text class="redis-intro-detail ${kind}" x="16" y="48">${value}</text>`;

function redisDiagramCard(x, y, title, body, kind, width = 245) {
  return `<g class="redis-intro-${kind}" transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h${width}l10 10v60H10l-10-10z"/>
    <rect class="redis-intro-card" width="${width}" height="60" rx="6"/>
    <text x="16" y="25">${title}</text>${body}</g>`;
}

function renderRedisScorecardFlow() {

  return `<section class="panel redis-intro-demo" aria-labelledby="redis-intro-title">
    <h2 id="redis-intro-title">Match 80 · From the official score to the stands</h2>
    <svg class="kafka-scene-diagram redis-intro-diagram" viewBox="0 0 620 276" aria-hidden="true" focusable="false">
      <defs><marker id="redis-intro-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0 0l7 3.5-7 3.5z" fill="#ffd49b"/>
      </marker></defs>
      <path class="redis-intro-wire redis-intro-request" d="M280 59h50"/>
      <path class="redis-intro-wire redis-intro-read-db" d="M455 97v28H157v70"/>
      <path class="redis-intro-wire redis-intro-read-cache" d="M455 97v98"/>
      <path class="redis-intro-wire redis-intro-refresh" d="M280 227h50"/>
      ${redisDiagramCard(35,30,"Viewers",redisDiagramLabel("Checking the score"),"fans")}
      ${redisDiagramCard(333,30,"Scorecard API",redisDiagramLabel("Serves match 80"),"api")}
      ${redisDiagramCard(35,197,"PostgreSQL",redisDiagramLabel("150 · Four runs","redis-intro-db-four") + redisDiagramLabel("148 · Corrected to two","redis-intro-db-two"),"db")}
      ${redisDiagramCard(333,197,"Redis",redisDiagramLabel("Cache off","redis-intro-cache-off") + redisDiagramLabel("150 · Cached score","redis-intro-cache-four") + redisDiagramLabel("150 · Stale score","redis-intro-cache-stale") + redisDiagramLabel("148 · Refreshed","redis-intro-cache-two"),"cache")}
      <g class="kafka-scene-token" id="redis-intro-token"><circle r="6" fill="#ffd49b"/></g>
    </svg>
    ${renderKafkaPlayback("redis-intro")}
    <p class="kafka-refresher-links"><a href="#redis-00-architecture">Trace the request and response paths</a></p>
  </section>`;
}

const redisArchitectureSteps = [
  { x: 150, y: 154, node: "db-query", title: "Without Redis · Every request queries PostgreSQL",
    detail: "A viewer asks the Scorecard API for match 80. The API runs an indexed query for the current scorecard. With 20,000 viewer requests per second, this path sends about 20,000 scorecard queries per second to PostgreSQL." },
  { x: 306, y: 73, node: "db-reply", title: "Without Redis · PostgreSQL returns 148",
    detail: "PostgreSQL sends the scorecard row back to the API. The API returns HTTP 200 with the total of 148. This direct path is enough while the database meets the peak load and freshness targets." },
  { x: 454, y: 154, node: "cache-query", title: "With Redis · The API checks the cache first",
    detail: "The viewer makes the same HTTP request. The API sends GET scorecard:match:80 to Redis." },
  { x: 306, y: 73, node: "cache-hit", title: "Cache hit · Redis supplies the answer",
    detail: "Redis returns the snapshot with 148 runs. The API sends it back to the viewer. No PostgreSQL query is needed on this request." },
  { x: 150, y: 154, node: "cache-miss", title: "Cache miss · The API queries PostgreSQL",
    detail: "Suppose the key expired. Redis tells the API that the key is absent. The API then queries PostgreSQL. Redis only answers the cache lookup. The application owns the fallback." },
  { x: 454, y: 154, node: "cache-fill", title: "The API fills Redis from the database result",
    detail: "PostgreSQL returns the current row at 148. The API stores a snapshot in Redis with a TTL. During a traffic spike, coordinating refills can keep many simultaneous misses from all running the same query." },
  { x: 306, y: 73, node: "viewer-reply", title: "The viewer gets 148 and later requests can hit Redis",
    detail: "The API sends its HTTP response. With a 99% hit rate at 20,000 reads per second, about 200 requests per second miss, before any shared refill. Cache misses, bursts, and score updates still need room in the database budget." }
];

function renderRedisArchitectureFlow() {
  return `<section id="track-architecture" class="panel redis-architecture-demo" aria-labelledby="redis-architecture-title">
    <h2 id="redis-architecture-title">Match 80 · Request and response paths</h2>
    <p class="redis-architecture-key"><span>Gold · Request</span><span>Mint · Response</span></p>
    <svg class="kafka-scene-diagram redis-intro-diagram" viewBox="0 0 620 278" aria-hidden="true" focusable="false">
      <defs>
        <marker id="redis-request-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0l7 3.5-7 3.5z" fill="#ffd49b"/></marker>
        <marker id="redis-response-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0l7 3.5-7 3.5z" fill="#a3e8dd"/></marker>
      </defs>
      <path class="redis-architecture-wire redis-architecture-in" d="M251 48h92"/>
      <path class="redis-architecture-wire redis-architecture-out redis-architecture-response" d="M343 73h-92"/>
      <path class="redis-architecture-wire redis-architecture-to-db" d="M385 96v36H150v68"/>
      <path class="redis-architecture-wire redis-architecture-from-db redis-architecture-response" d="M176 200v-47h238V96"/>
      <path class="redis-architecture-wire redis-architecture-to-cache" d="M454 96v104"/>
      <path class="redis-architecture-wire redis-architecture-from-cache redis-architecture-response" d="M504 200V96"/>
      ${redisDiagramCard(35,29,"Viewers",redisDiagramLabel("HTTP GET · match 80"),"arch-fans",213)}
      ${redisDiagramCard(345,29,"Scorecard API",redisDiagramLabel("Routes the read"),"arch-api")}
      ${redisDiagramCard(35,202,"PostgreSQL",redisDiagramLabel("Official total · 148"),"arch-db")}
      ${redisDiagramCard(345,202,"Redis",redisDiagramLabel("TTL-backed snapshot"),"arch-cache")}
      <g class="kafka-scene-token" id="redis-architecture-token"><circle r="6" fill="currentColor"/></g>
    </svg>
    ${renderKafkaPlayback("redis-architecture")}
  </section>`;
}
