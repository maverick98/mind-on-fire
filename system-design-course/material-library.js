"use strict";

(() => {
  const get = id => document.getElementById("library-" + id);
  const search = get("search"), category = get("category"), kind = get("kind");
  const filter = get("filters"), status = get("status"), pages = get("pages");
  const results = get("results");
  let page = 1, controller;
  const number = new Intl.NumberFormat();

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

  async function load(refresh = false) {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    const query = new URLSearchParams({ q: search.value.trim(), category: category.value, kind: kind.value, page });
    if (refresh) query.set("refresh", "1");
    status.textContent = refresh ? "Scanning original folders…" : "Loading the library…";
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
      renderCategories(data.categories);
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

  filter.onsubmit = event => { event.preventDefault(); page = 1; void load(); };
  category.onchange = kind.onchange = () => { page = 1; void load(); };
  get("previous").onclick = () => { page--; void load(); };
  get("next").onclick = () => { page++; void load(); };
  get("refresh").onclick = () => { page = 1; void load(true); };
  void load();
})();
