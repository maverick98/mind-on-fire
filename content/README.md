# Mind on Fire · Software Engineering and Architecture

## Course tutor

Open **Tutor** from a textbook chapter, case study, distributed-systems lesson, or supported study guide. It can answer a doubt, review a written exercise against the course rubric, or ask a follow-up. **Review with tutor** on an existing answer opens the panel with that draft and rubric. A model request starts when you choose **Send to tutor**.

The tutor runs on-device through a small Qwen model and portable llama.cpp runtime. The runtime is kept in the workspace’s `.course-tutor` folder and starts on the first request. There is no hosted inference service. The course validates reading links against existing lesson and PDF references and shows only those links. Review is provisional, remains separate from progress and self-review, and displays a quotation only if it matches your submitted answer.

Run [`../app/Start-Course.ps1`](../app/Start-Course.ps1) on Windows to open [Mind on Fire](index.html). The launcher requires Node.js 22.13 or newer and uses a stable local origin at `http://127.0.0.1:8792`. You can also run `node app/serve.mjs` from the repository root and open that address manually. Use the server for reading links to the central materials folder. The Study journal saves tutor history and review progress in a local SQLite file. Written assessment drafts stay in the browser and can be exported from the Assessment page.

Start with the [ten-module curriculum](index.html#home). It links the 12-chapter textbook and 34 case studies to lessons on [runtimes and networking](runtime-networking.html), [frameworks and persistence](frameworks-persistence.html), [database engines](database-engines.html), and [production design](production-design.html). The textbook synthesizes the local books by concept. Chapter progress is saved separately from case-study completion.

[Mathematics](engineering-math.html) derives queueing, confidence, vector-ranking and backlog models. Its LaTeX equations are pre-rendered as native MathML with embedded TeX source. [Physics and Hardware Limits](physical-limits.html) calculates propagation, transfer and hardware ceilings. Both include worked examples and interactive calculators.

[Quantum Mechanics and System Design](quantum-mechanics.html) traces semiconductor and optical devices, derives a simple interference example, and examines quantum computing limits and post-quantum migration.

[Data and Consistency](data-consistency.html) covers SQL and NoSQL, ACID, isolation and write skew, BASE, CAP, replica reads, and a Java transaction lab. [Java Enterprise](java-enterprise.html) traces J2EE, Java EE, and Jakarta EE. It explains why early EJB lost adoption, where Spring fits, and how to test an MDB migration under redelivery.

## Codex Internals

[Codex Internals in Mind on Fire](codex-study-path.html) pairs the 50-lesson Codex sequence with the relevant system design chapters, mathematics, hardware, and production cases. The two final design exercises can use one project. The active Codex lessons, labs, assessments, source walkthroughs, and legacy archive are included under `codex-internals/`.

Use the Mind on Fire launcher to open both tracks on the same local origin. The server reads the study folder configured in [the repository guide](../README.md). It matches Codex readings by path or by a unique filename and byte length, then checks the bundled or older Codex `my_resources/` folder. Original articles and presentations that require their own viewer are downloads. If you studied on port 8791, export the saved browser record there and use **Bring over existing Codex notes and progress** on the study-path page.

The [34 case-study lectures](index.html#cases) follow the Codex Internals course pattern. Start with a visible behavior, trace its mechanism, vary a parameter in a computed SVG, and predict what happens in a lab. Each case has a worked design and a lab solution. Concept and numerical checks give feedback, and written responses use self-review. The [topic guide](index.html#topics) is a quick lookup across cases.

For new lessons that explain a changing state, a failure, or a recovery sequence, include a step-through animation with a concrete example, readable captions, and reduced-motion support. Use it to show what changes at each step.

## Messaging and Caching

[Messaging and Caching](index.html#systems-tracks) adds five lessons each on [RabbitMQ](index.html#rabbitmq), [Jakarta Messaging](index.html#jms), [Message-Driven Beans](index.html#mdb), and [Memcached](index.html#memcached). Each track includes 15 adaptive questions and two written design interviews. Corrective links lead to lesson sections, official sources, and local PDF pages.

The [shared Java project](examples/java-systems/pom.xml) uses JDK 21 and Maven. Each track links to its source and lab commands. Artemis and TomEE run embedded. The data lab uses H2 and Spring JDBC. The RabbitMQ native and Memcached live labs provide loopback Docker commands.

Verified locally with JDK 21: Artemis rollback and redelivery, the Spring JMS example, TomEE MDB redelivery, the SQL rollback and outbox exercise, and Memcached outage fallback. The RabbitMQ broker scenarios and live Memcached miss/fill/hit require running services.

## Kafka and Redis tracks

[Choosing messaging, caching, and live delivery](technology-choices.html) traces an order through a database, an outbox, workers, optional cache, and live browser updates. It compares RabbitMQ with Kafka and Memcached with Redis, and explains how JMS and MDB fit into the Java worker.

[Kafka and Redis](index.html#data-tracks) adds ten Apache Kafka lessons and nine Redis lessons. Each lesson includes a worked question with a revealable answer, official documentation and local PDF page links. The two capstones extend the SSE failover example with alternative recovery designs.

The CLI labs use loopback Docker containers. The Kafka CLI lab also includes Windows setup with the Apache Kafka binary distribution. The [Java Kafka example](examples/kafka-java/src/main/java/KafkaDemo.java) uses JDK 21 and Maven. It covers keyed publishing, explicit offset commits, replay after a simulated lost commit, and the visibility of committed and aborted transactions. The browser course itself has no Docker or Maven dependency.

The [Kafka interview practice](index.html#kafka-interview) has 30 questions across ten topics, with adaptive, expert-only and focused modes. A missed answer explains the selected misconception and links to the relevant lesson section, official documentation and PDF page. It follows with a different question in the same topic when one remains. The [six design interviews](index.html#kafka-interview-design) save drafts and provide self-assessment rubrics on architectural tradeoffs and real production use.

The [Redis interview practice](index.html#redis-interview) uses the same format with 27 questions across nine topics and [six design interviews](index.html#redis-interview-design). Redis and Kafka have separate progress and drafts.

All 19 lessons passed the desktop and mobile browser check. The Java lab compiled and passed replay and transaction-visibility checks on a local Kafka 4.4.0 broker. The Redis CLI labs require a Redis instance and were not run on this host.

## SSE, WebSocket, and Load Balancing

[SSE and WebSocket interview practice](index.html#realtime-interview) has 30 adaptive questions and [six design interviews](index.html#realtime-interview-design). It links to exact sections of the protocol lecture, the relevant standards, and local PDF pages. The scenarios cover response framing, reconnect and replay, WebSocket commands, buffering, authorization, and capacity.

[Load Balancing](index.html#load-balancing) adds nine lessons, [27 adaptive questions](index.html#load-balancing-interview), and [six design interviews](index.html#load-balancing-interview-design). The [local Node lab](index.html#load-balancing-09-lab) uses three loopback backends to compare pre-header HTTP retries with mid-response SSE failure and client replay. Run `node examples/load-balancer/demo.mjs` from this folder and open `http://127.0.0.1:8767`. The event history is a shared in-memory fixture for the lab.

## Case-study sequence

| Lectures | Module |
| --- | --- |
| 1–6 | Foundations: requests, capacity, load balancing, storage, replication, and event time |
| 7–11 | Keys, placement, and admission: rate limiting, consistent hashing, key-value stores, IDs, and URL shortening |
| 12–17 | Discovery, fan-out, and live delivery: crawling, notifications, feeds, SSE and WebSocket, chat, and autocomplete |
| 18–21 | Media, objects, and synchronization: video, file sync, object storage, and email |
| 22–25 | Location, routing, and ranking: proximity, nearby friends, maps, and leaderboards |
| 26–29 | Transactions, reservations, and money: hotels, payments, wallets, and order matching |
| 30–34 | Operating systems at scale: queues, monitoring, ad clicks, AI streaming, and a live dispatch design defense |

[Lecture 15](index.html#lesson-15) includes a [full protocol walkthrough](sse-websocket.html) with wire examples, a Spring WebFlux lab, and a failure and capacity exercise. The Spring examples are designed to be run in a separate application.

## Readings

[Study Materials Deep Dives](study-deep-dives.html) indexes the exact viewer pages used by the local-materials expansion. The [performance diagnosis](performance-diagnosis.html), [compiler and graph foundations](compilers-and-graphs.html), and [AI serving and reliability](ai-production-lab.html) lessons link to those pages directly. The compiler syllabi point to topics for further study, while the other selected PDFs include substantive explanations, examples, or derivations.

The new practice units have eight browser labs, 48 short questions across Foundation, Hard, and Expert levels, and four written design defenses with rubrics. Open **Hands-on labs and interviews** in [performance diagnosis](performance-diagnosis.html#practice), [compiler and graph foundations](compilers-and-graphs.html#practice), [AI serving and reliability](ai-production-lab.html#practice), or [clocks and causality](physical-limits.html#practice). Feedback after a miss identifies the misconception, links the lesson section and exact PDF viewer page, and offers same-topic practice.

Open **Deep dive in the books** at the end of a textbook section to jump to specific source pages. The [reading library](index.html#materials) can find pages by book, topic, or PDF viewer page number. Viewer positions may differ from printed page numbers, especially in scanned Volume 2. The nine architecture books resolve through their original reading IDs in the [configured study folder](../README.md#connect-your-study-library).

The course has a lesson mapping for Volume 1 chapters 1–15 and Volume 2 chapters 1–13. Volume 1 closes with a further-learning chapter available from the reading library. In the lecture sequence, the design cases sit alongside cross-cutting topics such as storage engines, event-time processing, SSE and WebSocket, and AI serving.

## Verification

Run `node app/check.mjs` from the repository root for the browser verification. The check uses locally installed Playwright and Microsoft Edge, or the bundled Codex Playwright runtime if present. Use `SYSTEM_DESIGN_PLAYWRIGHT` for an alternate Playwright package path or `SYSTEM_DESIGN_BROWSER` for an alternate installed Chromium channel. The application itself uses static HTML, CSS, and JavaScript with no package installation.

The browser check covers all 12 textbook chapters and all 34 worked case studies at 1,250 px and 360 px, chapter progress, PDF deep dives, topic guide links, interactive models, saved work, all nine PDF routes, and assessment export. The Java examples were reviewed as part of the lecture and were not executed against a Spring application.

## Chapter summaries

Link each chapter or lecture title on the course page to its full explanation. Put a separate link beside the summary when an animation or guided lab shows the idea in action. Link directly to the relevant section. Use “Animation” for a moving or step-by-step visual, “Lab” for hands-on practice, and identify external videos by their source. Keep PDF page links next to the lesson they support.
