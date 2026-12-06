
import { randomBytes } from "node:crypto";
import { constants, createWriteStream } from "node:fs";
import { copyFile, lstat, mkdir, realpath, unlink } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { subjectFolders } from "./library-paths.mjs";

export const temporaryUploadPrefix = ".mof-upload-";
const fileLimit = 512 * 1024 * 1024;
const blockedName = /^(?:con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\.|$)/i;
const forbidden = /[<>:"|?*\/\\\u0000-\u001F]/;
const allowedName = name => typeof name === "string" && name.length > 0 && name.length <= 180 &&
  !name.startsWith(".") && name.trim() === name && !name.endsWith(".") &&
  !forbidden.test(name) && !blockedName.test(name);

export class LibraryInputError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function placement(category, subfolder) {
  if (category === "archive" || !Object.hasOwn(subjectFolders, category)) {
    throw new LibraryInputError(400, "Choose a library subject.");
  }
  const nested = subfolder ? subfolder.split("/") : [];
  if (nested.length > 8 || subfolder.length > 400 ||
      !nested.every(name => allowedName(name) && !/^(administration|reimbursement)$/i.test(name))) {
    throw new LibraryInputError(400, "Enter folder names separated by slashes.");
  }
  return [...subjectFolders[category].split("/"), ...nested];
}

async function ensureFolder(root, parts) {
  await mkdir(root, { recursive: true });
  const original = await realpath(root);
  let dir = original;
  for (const part of parts) {
    const target = resolve(dir, part);
    try { await mkdir(target); }
    catch (error) { if (error.code !== "EEXIST") throw error; }
    if (!(await lstat(target)).isDirectory()) throw new LibraryInputError(400, "Choose a regular library folder.");
    dir = await realpath(target);
    const within = relative(original, dir);
    if (!within || isAbsolute(within) || within === ".." || within.startsWith(".." + sep)) {
      throw new LibraryInputError(400, "This folder leaves the active library.");
    }
  }
  return dir;
}

export async function createLibraryFolder(root, category, subfolder = "") {
  const parts = placement(category, subfolder);
  await ensureFolder(root, parts);
  return parts.join("/");
}

export async function uploadLibraryFile(root, request, { category, subfolder = "", name }) {
  const declared = Number(request.headers["content-length"]);
  if (!Number.isSafeInteger(declared) || declared < 0) {
    throw new LibraryInputError(411, "The upload needs a known file size.");
  }
  if (declared > fileLimit) throw new LibraryInputError(413, "Files can be up to 512 MB.");
  if (!allowedName(name)) throw new LibraryInputError(400, "Choose a valid filename for the library.");
  const parts = placement(category, subfolder);
  const dir = await ensureFolder(root, parts);
  const temporary = resolve(dir, temporaryUploadPrefix + randomBytes(16).toString("hex"));
  let received = 0;
  const validate = new Transform({
    transform(chunk, encoding, callback) {
      received += chunk.length;
      if (received > declared || received > fileLimit) callback(new LibraryInputError(413, "The upload exceeded its limit."));
      else callback(null, chunk);
    }
  });
  try {
    await pipeline(request, validate, createWriteStream(temporary, { flags: "wx" }));
    if (received !== declared) throw new LibraryInputError(400, "The upload ended before the whole file arrived.");
    try { await copyFile(temporary, resolve(dir, name), constants.COPYFILE_EXCL); }
    catch (error) {
      if (error.code === "EEXIST") throw new LibraryInputError(409, "A file with that name already exists in this folder.");
      throw error;
    }
  } finally { await unlink(temporary).catch(() => {}); }
  return [...parts, name].join("/");
}
