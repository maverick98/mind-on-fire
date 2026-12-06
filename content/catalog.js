const modules = [];
const workedDesigns = new Map();
const textbook = [];
const courseRubric = [
  "Requirements and invariants are measurable, and the design identifies an owner for each critical state.",
  "Capacity estimates show units, peak assumptions, and after-failure reserve.",
  "The happy path and a partial failure are traced through storage and delivery.",
  "Operations distinguish retry, idempotency, replay, and state reconciliation.",
  "The design states an SLO, shows how it is measured, and gives a mitigation and rollback path."
];

function section(title, ...paragraphs) {
  return { title, paragraphs };
}

function textChapter(title, summary, references, relatedLessons, sections, exercise, solution) {
  textbook.push({ title, summary, references: references.split(" "), relatedLessons, sections, exercise, solution });
}

function design(id, title, sections, conclusion) {
  return { id, title, sections, conclusion };
}

function designNotes(...entries) {
  for (const entry of entries) {
    if (workedDesigns.has(entry.id)) throw new Error("Duplicate worked design " + entry.id);
    workedDesigns.set(entry.id, entry);
  }
}
const book = (title, file, chapters) => ({ title, file, chapters });
const sources = {
  "1": book("System Design Interview, Volume 1 · Alex Xu", "System Design Interview by Alex Xu.pdf",
    [[5,"Scaling from zero"],[34,"Estimation"],[42,"Interview framework"],[51,"Rate limiting"],[71,"Consistent hashing"],[87,"Key-value store"],[110,"Distributed unique IDs"],[119,"URL shortener"],[132,"Web crawler"],[151,"Notifications"],[166,"News feed"],[178,"Chat"],[200,"Search autocomplete"],[220,"Video platform"],[244,"File synchronization"],[264,"Further learning"]]),
  "2": book("System Design Interview, Volume 2 · Alex Xu and Sahn Lam", "System Design Vol 2 - Alex Xu.pdf",
    [[9,"Proximity service"],[43,"Nearby friends"],[67,"Maps"],[97,"Distributed message queue"],[135,"Metrics and alerting"],[163,"Ad-click aggregation"],[199,"Hotel reservations"],[228,"Distributed email"],[255,"Object storage"],[290,"Leaderboard"],[316,"Payments"],[342,"Digital wallet"],[380,"Stock exchange"]]),
  d: book("Designing Data-Intensive Applications · Martin Kleppmann", "Designing Data Intensive Applications by Martin Kleppmann.pdf",
    [[25,"Reliability and scalability"],[49,"Data models"],[91,"Storage and retrieval"],[133,"Encoding and evolution"],[173,"Replication"],[221,"Partitioning"],[243,"Transactions"],[295,"Distributed failure modes"],[343,"Consistency and consensus"],[411,"Batch processing"],[461,"Stream processing"]]),
  p: book("Principles of Computer System Design · Saltzer and Kaashoek", "Principles of Computer System Design An Introduction (Jerome H. Saltzer, M. Frans Kaashoek) (z-lib.org).pdf",
    [[20,"Systems"],[62,"Organization"],[134,"Naming"],[166,"Clients and services"],[217,"Virtualization"],[316,"Performance"]]),
  p2: book("Principles of Computer System Design, Part II · Saltzer and Kaashoek", "Principles of Computer System Design An Introduction Part II (MIT 6.004) (it-ebooks) (z-lib.org).pdf",
    [[31,"Networking"],[155,"Fault tolerance"],[223,"Atomicity"],[329,"Consistency"],[363,"Information security"]]),
  s: book("Site Reliability Engineering · Google", "Site Reliability Engineering.pdf",
    [[20,"Introduction"],[32,"Production environment"],[48,"Embracing risk"],[62,"Service level objectives"],[75,"Toil"],[82,"Monitoring"],[97,"Automation"],[120,"Release engineering"],[131,"Simplicity"],[141,"Practical alerting"],[270,"Load balancing at the frontend"],[278,"Load balancing in the datacenter"],[297,"Handling overload"],[313,"Addressing cascading failures"]]),
  t: book("Streaming Systems · Akidau, Chernyak, and Lax", "Streaming Systems The What, Where, When, and How of Large-Scale Data Processing. (Akidau, Tyler Chernyak, Slava Lax, Reuven) (z-lib.org).pdf",
    [[22,"Streaming foundations"],[48,"Windows and triggers"],[85,"Watermarks"],[124,"Advanced windowing"],[149,"Exactly-once and side effects"]]),
  g: book("Grokking the System Design Interview · Junfan Zhu’s notes", "Grokking the System Design Interview.pdf",
    [[2,"Estimation"],[3,"URL shortening"],[3,"File sync"],[4,"Messaging"],[5,"Video"],[7,"Autocomplete"],[7,"Rate limiting"],[8,"Crawler"],[9,"News feed"],[11,"Proximity"],[12,"Reservations"],[14,"Load balancing"],[15,"Caching"],[16,"Partitioning"],[18,"Proxy"],[19,"Databases"],[22,"CAP"],[22,"Consistent hashing"]]),
  a: book("AI Engineering · Chip Huyen", "_OceanofPDF.com_AI_Engineering_Building_Applications_-_Chip_Huyen.pdf",
    [[32,"Introduction"],[119,"Foundation models"],[232,"Evaluation methodology"],[315,"Evaluating AI systems"],[415,"Prompt engineering"],[494,"Retrieval and agents"],[589,"Fine-tuning"],[694,"Datasets"],[753,"Inference optimization"],[852,"Architecture and feedback"]])
};
const firstChapter = { p2: 7 };

function reading(ref) {
  const [key, number] = ref.split(":");
  const source = sources[key];
  const [page, topic] = source.chapters[Number(number) - (firstChapter[key] ?? 1)];
  return pdfReading(key, page, topic);
}

function pdfReading(key, page, topic) {
  const source = sources[key];
  return { source, page, topic, url: "../" + encodeURIComponent(source.file) + "#page=" + page };
}

function lesson(title, observation, refs, mechanism, failure, design, stages,
                variable, start, min, max, step, constant, operation, result,
                derivation, lab, question, correct, wrong, repair, written) {
  const [factorLabel, factor] = constant.split(" | ");
  return { title, observation, refs: refs.split(" "), mechanism, failure, design,
    stages: stages.split("|"), model: { variable, start, min, max, step, factorLabel,
      factor: Number(factor), operation, result, derivation },
    lab, quiz: { question, correct, wrong, repair }, written };
}

function courseModule(title, lessons) {
  modules.push({ title, lessons });
}

function modelValue(model, x) {
  const { factor, operation } = model;
  switch (operation) {
    case "multiply": return x * factor;
    case "divide": return x / factor;
    case "fixedDivide": return factor / x;
    case "subtract": return x - factor;
    case "power": return factor ** x;
    case "speedToMinutes": return x / factor * 60;
    default: throw new Error("Unknown model operation " + operation);
  }
}

function modelFormula(model, x) {
  const { factor, operation } = model;
  switch (operation) {
    case "divide": return formatValue(x) + " ÷ " + factor;
    case "fixedDivide": return factor + " ÷ " + x;
    case "subtract": return formatValue(x) + " − " + factor;
    case "power": return factor + "^" + x;
    case "speedToMinutes": return x + " ÷ " + factor + " × 60";
    default: return formatValue(x) + " × " + factor;
  }
}

function formatValue(value) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 }).format(value);
}


