CREATE TABLE IF NOT EXISTS learners (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  recovery_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS learner_logins (
  token_hash TEXT PRIMARY KEY,
  learner_id INTEGER NOT NULL REFERENCES learners(id),
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS learner_signins (
  login TEXT PRIMARY KEY,
  learner_id INTEGER NOT NULL REFERENCES learners(id),
  started INTEGER NOT NULL,
  ended INTEGER
);

CREATE TABLE IF NOT EXISTS learner_journal (
  learner_id INTEGER PRIMARY KEY REFERENCES learners(id),
  revision INTEGER NOT NULL,
  state TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS learner_study_sessions (
  learner_id INTEGER NOT NULL REFERENCES learners(id),
  login TEXT NOT NULL,
  session_id TEXT NOT NULL,
  started INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  ended INTEGER,
  active_ms INTEGER NOT NULL,
  PRIMARY KEY (learner_id, login, session_id)
);
