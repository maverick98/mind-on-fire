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

function renderRedisScorecardFlow() {
  const card = (x, y, title, body, kind) => `<g class="redis-intro-${kind}" transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h245l10 10v60H10l-10-10z"/>
    <rect class="redis-intro-card" width="245" height="60" rx="6"/>
    <text x="16" y="25">${title}</text>${body}</g>`;
  const label = (value, kind = "") => `<text class="redis-intro-detail ${kind}" x="16" y="48">${value}</text>`;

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
      ${card(35,30,"Viewers",label("Checking the score"),"fans")}
      ${card(333,30,"Scorecard API",label("Serves match 80"),"api")}
      ${card(35,197,"PostgreSQL",label("150 · Four runs","redis-intro-db-four") + label("148 · Corrected to two","redis-intro-db-two"),"db")}
      ${card(333,197,"Redis",label("Cache off","redis-intro-cache-off") + label("150 · Cached score","redis-intro-cache-four") + label("150 · Stale score","redis-intro-cache-stale") + label("148 · Refreshed","redis-intro-cache-two"),"cache")}
      <g class="kafka-scene-token" id="redis-intro-token"><circle r="6" fill="#ffd49b"/></g>
    </svg>
    ${renderKafkaPlayback("redis-intro")}
  </section>`;
}
