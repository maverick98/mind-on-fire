"use strict";

(() => {
  const get = id => document.getElementById("library-" + id);
  const search = get("search"), category = get("category"), kind = get("kind");
  const filter = get("filters"), status = get("status"), pages = get("pages");
  const results = get("results");
  const uploader = get("add-form"), uploadSubject = get("add-category"), subfolder = get("add-folder"), files = get("add-files");
  const addStatus = get("add-status");
  let page = 1, folder = "", controller;
  const number = new Intl.NumberFormat();
  let indexTimer;

  function size(bytes) {
    const units = ["B", "KiB", "MiB", "GiB", "TiB"];
    let unit = 0;
    while (bytes >= 1024 && unit < units.length - 1) { bytes /= 1024; unit++; }
    return number.format(Math.round(bytes * 10) / 10) + " " + units[unit];
  }

  function renderCategories(categories) {
    const selected = category.value;
    const groups = new Map();
    category.replaceChildren(new Option("All categories", ""));
    for (const { id, label, group, count } of categories) {
      const option = new Option(label + " (" + number.format(count) + ")", id);
      if (!group) { category.add(option); continue; }
      if (!groups.has(group)) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = group;
        groups.set(group, optgroup);
        category.append(optgroup);
      }
      groups.get(group).append(option);
    }
    category.value = [...category.options].some(option => option.value === selected) ? selected : "";
    const destination = uploadSubject.value;
    uploadSubject.replaceChildren(new Option("Choose a subject", ""),
      ...categories.map(({ id, label, group }) => new Option(group ? group + " / " + label : label, id)));
    uploadSubject.value = categories.some(item => item.id === destination) ? destination : "";
  }

  function row(item, labels) {
    const li = document.createElement("li");
    const title = document.createElement(item.id ? "a" : "strong");
    title.textContent = item.title || item.relative.split("/").at(-1);
    if (item.id) {
      title.href = "/library-file/" + item.id;
      if (item.ext === "pdf") {
        title.target = "_blank";
        title.rel = "noopener";
      }
    }
    const info = document.createElement("p");
    info.textContent = labels.get(item.category) + " · " + (item.ext.toUpperCase() || "File") + " · " + size(item.bytes);
    const location = document.createElement("p");
    location.textContent = item.relative;
    location.style.overflowWrap = "anywhere";
    li.append(title, info, location);
    return li;
  }

  function openFolder(path, refresh = false) {
    folder = path;
    category.value = search.value = "";
    page = 1;
    void load(refresh);
  }

  function renderFolders(data) {
    folder = data.folder;
    get("root-row").hidden = false;
    get("root").textContent = data.root;
    get("folder-browser").hidden = false;
    get("current-folder").textContent = folder || "Library root";
    const up = get("parent-folder");
    up.hidden = !folder;
    up.onclick = () => openFolder(data.parent);
    get("folders").replaceChildren(...data.folders.map(({ label, path }) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = () => openFolder(path);
      li.append(button);
      return li;
    }));
  }

  function showIndex(state) {
    if (!state) return;
    clearTimeout(indexTimer);
    const message = get("pdf-index");
    message.hidden = false;
    message.textContent = state.available ?
      number.format(state.searchable) + " PDFs searchable by page" +
        (state.pending ? " · " + number.format(state.pending) + " indexing" : "") +
        (state.noText ? " · " + number.format(state.noText) + " without extractable text" : "") +
        (state.failed ? " · " + number.format(state.failed) + " unreadable" : "") :
      "PDF text indexing is unavailable.";
    if (state.available && state.pending) indexTimer = setTimeout(refreshIndex, 4000);
  }

  async function refreshIndex() {
    try {
      const response = await fetch("/api/material-library/index");
      if (response.ok) showIndex(await response.json());
    } catch {}
  }

  async function load(refresh = false) {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    const query = new URLSearchParams({ q: search.value.trim(), category: category.value, kind: kind.value, folder, page });
    if (refresh) query.set("refresh", "1");
    status.textContent = refresh ? "Scanning the active library…" : "Loading the library…";
    try {
      const response = await fetch("/api/material-library?" + query, { signal });
      if (signal.aborted) return;
      if (response.status === 401) {
        get("signin").hidden = false;
        status.textContent = "";
        return;
      }
      const data = await response.json();
      if (signal.aborted) return;
      if (!response.ok) throw new Error(data.error);
      filter.hidden = false;
      get("add-material").hidden = false;
      renderCategories(data.categories);
      renderFolders(data);
      showIndex(data.pdfIndex);
      const labels = new Map(data.categories.map(item => [item.id, item.label]));
      results.replaceChildren(...data.items.map(item => row(item, labels)));
      get("summary").textContent = number.format(data.fileCount) + " files · " +
        number.format(data.readingCount) + " study resources · " + size(data.fileBytes);
      status.textContent = data.matchCount ? number.format(data.matchCount) + " matching files" : "No files match this selection.";
      page = data.page;
      get("page-number").textContent = "Page " + page + " of " + number.format(data.pageCount);
      get("previous").disabled = page <= 1;
      get("next").disabled = page >= data.pageCount;
      pages.hidden = data.pageCount <= 1;
    } catch (error) {
      if (!signal.aborted) status.textContent = error.message || "The library is unavailable.";
    }
  }

  async function writeLibrary(action, options) {
    const response = await fetch("/api/material-library/" + action, { method: "POST", ...options });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The library could not save this item.");
    return data.path;
  }

  async function add(createOnly) {
    if (!uploader.reportValidity()) return;
    const selection = [...files.files];
    if (!createOnly && !selection.length) {
      addStatus.textContent = "Choose one or more files to upload.";
      return;
    }
    const destination = { category: uploadSubject.value, subfolder: subfolder.value.trim() };
    for (const control of uploader.elements) control.disabled = true;
    try {
      if (createOnly) {
        const path = await writeLibrary("folder", {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(destination)
        });
        addStatus.textContent = "Folder ready at " + path + ".";
        openFolder(path, true);
        return;
      }
      let uploaded = 0, lastPath;
      const failures = [];
      for (const file of selection) {
        addStatus.textContent = "Uploading " + file.name + " (" + (uploaded + failures.length + 1) + " of " + selection.length + ")…";
        try {
          const params = new URLSearchParams({ ...destination, name: file.name });
          lastPath = await writeLibrary("upload?" + params, {
            headers: { "Content-Type": "application/octet-stream" }, body: file
          });
          uploaded++;
        } catch (error) {
          failures.push(file.name + " — " + error.message);
        }
      }
      addStatus.textContent = uploaded + " of " + selection.length + " files added." +
        (failures.length ? " " + failures.join(" ") : "");
      if (uploaded) {
        files.value = "";
        kind.value = "all";
        openFolder(lastPath.slice(0, lastPath.lastIndexOf("/")), true);
      }
    } catch (error) {
      addStatus.textContent = error.message;
    } finally {
      for (const control of uploader.elements) control.disabled = false;
    }
  }

  uploader.onsubmit = event => { event.preventDefault(); void add(false); };
  get("create-folder").onclick = () => void add(true);
  filter.onsubmit = event => { event.preventDefault(); page = 1; void load(); };
  category.onchange = kind.onchange = () => { page = 1; void load(); };
  get("previous").onclick = () => { page--; void load(); };
  get("next").onclick = () => { page++; void load(); };
  get("refresh").onclick = () => { page = 1; void load(true); };
  void load();
})();
