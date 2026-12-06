"use strict";

const codexRecordKey = "codex-window-to-internals-v2";
const allowedKeys = [codexRecordKey, "codex-internals-course-v1", "codex-window-orientation-v1"];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readCodexExport(payload) {
  if (payload?.format === "codex-course-raw-storage-v1" && isRecord(payload.records)) {
    return allowedKeys.flatMap(key => {
      const saved = payload.records[key];
      if (saved == null) return [];
      if (typeof saved !== "string") throw new Error("The backup has an invalid record.");
      validateRecord(key, JSON.parse(saved));
      return [[key, saved]];
    });
  }
  if (payload?.courseVersion === 2) {
    validateRecord(codexRecordKey, payload.record);
    return [[codexRecordKey, JSON.stringify(payload.record)]];
  }
  throw new Error("Choose a Codex learning record or preserved-work backup.");
}

function validateRecord(key, value) {
  if (!isRecord(value)) throw new Error("The backup contains invalid progress data.");
  if (key === codexRecordKey && (value.version !== 2 || !isRecord(value.days) ||
    !isRecord(value.modules) || !isRecord(value.repairs) || !isRecord(value.exam))) {
    throw new Error("The version 2 Codex learning record is incomplete.");
  }
}

const importForm = document.querySelector("#import-codex-progress");
const importStatus = document.querySelector("#codex-import-status");
importForm.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = importForm.querySelector("button");
  submit.disabled = true;
  try {
    const [file] = document.querySelector("#codex-progress-file").files;
    const records = readCodexExport(JSON.parse(await file.text()));
    if (!records.length) throw new Error("The backup contains no saved Codex records.");
    const pending = records.map(([key, value]) => ({ key, value, old: localStorage.getItem(key) }))
      .filter(entry => entry.value !== entry.old);
    if (pending.some(entry => entry.old !== null) && !document.querySelector("#replace-codex-progress").checked) {
      throw new Error("A Codex record already exists here. Back it up or choose to replace it.");
    }

    const applied = [];
    try {
      for (const { key, value, old } of pending) {
        localStorage.setItem(key, value);
        applied.push({ key, old });
      }
    } catch (error) {
      for (const { key, old } of applied.reverse()) {
        if (old === null) localStorage.removeItem(key);
        else localStorage.setItem(key, old);
      }
      throw error;
    }
    importStatus.textContent = pending.length
      ? "Imported " + pending.length + " Codex progress record(s)."
      : "These Codex records are already saved here.";
  } catch (error) {
    importStatus.textContent = "Import could not be completed. " + error.message;
  } finally {
    submit.disabled = false;
  }
});
