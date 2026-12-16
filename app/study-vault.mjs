import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const workspace = fileURLToPath(new URL("../", import.meta.url));
const configuredDatabase = process.env.COURSE_STUDY_DB || ".study-data/progress.sqlite";
const databasePath = resolve(workspace, configuredDatabase);
const archivePath = resolve(workspace, "backups/study-progress.sqlite.enc");
const keyPath = resolve(process.env.MIND_ON_FIRE_BACKUP_KEY || join(homedir(), ".mindfire-backup", "study-backup.key"));
const header = Buffer.from("MINDFIRE-STUDY-V1\n", "ascii");
const nonceLength = 12;
const tagLength = 16;
const cipherOptions = { authTagLength: tagLength };

function readKey(create = false) {
  if (!existsSync(keyPath)) {
    if (!create || existsSync(archivePath)) {
      throw new Error("The original backup key is required. Place it at " + keyPath);
    }
    mkdirSync(dirname(keyPath), { recursive: true, mode: 0o700 });
    writeFileSync(keyPath, randomBytes(32), { flag: "wx", mode: 0o600 });
    console.log("Created a private backup key at " + keyPath);
  }
  const key = readFileSync(keyPath);
  if (key.length !== 32) throw new Error("The backup key file must contain exactly 32 bytes.");
  return key;
}

function encrypt(plaintext, key) {
  const nonce = randomBytes(nonceLength);
  const cipher = createCipheriv("aes-256-gcm", key, nonce, cipherOptions);
  cipher.setAAD(header);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([header, nonce, cipher.getAuthTag(), ciphertext]);
}

function decrypt(archive, key) {
  const tagOffset = header.length + nonceLength;
  const payloadOffset = tagOffset + tagLength;
  if (archive.length <= payloadOffset || !archive.subarray(0, header.length).equals(header)) {
    throw new Error("This file is not a Mindfire encrypted study backup.");
  }
  const nonce = archive.subarray(header.length, tagOffset);
  const decipher = createDecipheriv("aes-256-gcm", key, nonce, cipherOptions);
  decipher.setAAD(header);
  decipher.setAuthTag(archive.subarray(tagOffset, payloadOffset));
  try {
    return Buffer.concat([decipher.update(archive.subarray(payloadOffset)), decipher.final()]);
  } catch (error) {
    throw new Error("The backup failed authentication. Check the key and the encrypted file.", { cause: error });
  }
}

function verifyDatabase(db) {
  const integrity = db.prepare("PRAGMA quick_check").get();
  if (integrity?.quick_check !== "ok") throw new Error("The database did not pass its SQLite integrity check.");
  db.prepare("SELECT 1 FROM learner_journal LIMIT 1").get();
}

function writeArchive(archive) {
  const directory = dirname(archivePath);
  mkdirSync(directory, { recursive: true });
  const staging = mkdtempSync(join(directory, ".study-vault-"));
  try {
    const temporary = join(staging, "snapshot.enc");
    writeFileSync(temporary, archive, { flag: "wx", mode: 0o600 });
    renameSync(temporary, archivePath);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function createBackup() {
  if (!existsSync(databasePath)) throw new Error("There is no local study database to back up.");
  const key = readKey(true);
  if (existsSync(archivePath)) decrypt(readFileSync(archivePath), key);
  const staging = mkdtempSync(join(tmpdir(), "mindfire-study-vault-"));
  try {
    const snapshotPath = join(staging, "study.sqlite");
    const source = new DatabaseSync(databasePath, { readOnly: true });
    try {
      source.exec("PRAGMA busy_timeout=3000");
      source.prepare("VACUUM INTO ?").run(snapshotPath);
    } finally {
      source.close();
    }

    const snapshot = new DatabaseSync(snapshotPath);
    try {
      // Preserve account credentials and sign-in history, but require a fresh login after restoring.
      snapshot.exec("PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; DELETE FROM learner_logins;");
      verifyDatabase(snapshot);
    } finally {
      snapshot.close();
    }

    writeArchive(encrypt(readFileSync(snapshotPath), key));
    console.log("Encrypted snapshot created at " + archivePath);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function assertNewDatabase() {
  if (["", "-wal", "-shm", "-journal"].some(suffix => existsSync(databasePath + suffix))) {
    throw new Error("A study database already exists at the destination. Restore into a fresh checkout before starting Mindfire.");
  }
}

function restoreBackup() {
  assertNewDatabase();
  if (!existsSync(archivePath)) throw new Error("The encrypted study backup is missing from this checkout.");
  const plaintext = decrypt(readFileSync(archivePath), readKey());
  const directory = dirname(databasePath);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const staging = mkdtempSync(join(directory, ".study-restore-"));
  try {
    const temporary = join(staging, "study.sqlite");
    writeFileSync(temporary, plaintext, { flag: "wx", mode: 0o600 });
    const snapshot = new DatabaseSync(temporary, { readOnly: true });
    try {
      verifyDatabase(snapshot);
    } finally {
      snapshot.close();
    }
    assertNewDatabase();
    // Publish the verified database atomically, with no replacement if a writer beat us to it.
    linkSync(temporary, databasePath);
    console.log("Verified study database restored at " + databasePath + ". Sign in with your existing account.");
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

try {
  if (process.argv.length !== 3 || !["backup", "restore"].includes(process.argv[2]) || configuredDatabase === ":memory:") {
    throw new Error("Usage: node app/study-vault.mjs <backup|restore>");
  }
  if (process.argv[2] === "backup") createBackup();
  else restoreBackup();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
