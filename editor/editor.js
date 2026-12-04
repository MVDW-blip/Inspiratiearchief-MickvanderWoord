"use strict";
// Archief Editor — de bewerkbare versie van het archief.
// Praat met editor/server.py (alleen op je eigen computer). Alles wat je hier doet wordt
// meteen in data.js opgeslagen; "Publiceer online" zet het via git op GitHub.

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const fileUrl = p => "/" + p.split("/").map(encodeURIComponent).join("/");
const extOf = f => (f.split(".").pop() || "").toLowerCase();
const IMG = ["jpg", "jpeg", "png", "gif", "webp", "avif", "svg"];
const VID = ["mp4", "mov", "m4v", "webm"];
const isPdf = f => /\.(pdf|ai)$/i.test(f);
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });

const PAGES = {
  themas: { name: "thema's", file: "themas.html" },
  "24days": { name: "24 days", file: "24days.html" },
  connectors: { name: "connectors", file: "connectors.html" },
  presearch: { name: "presearch", file: "presearch.html" },
};

// ---------------------------------------------------------------- toegang

const params = new URLSearchParams(location.search);
const TOKEN = params.get("token") || sessionStorage.getItem("archief-token") || "";
if (params.get("token")) {
  sessionStorage.setItem("archief-token", TOKEN);
  history.replaceState(null, "", location.pathname);
}

async function api(path, body) {
  const opts = { headers: { "X-Token": TOKEN } };
  if (body !== undefined) {
    opts.method = "POST";
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const res = await fetch("/api/" + path, opts);
  let data = {};
  try { data = await res.json(); } catch { /* leeg */ }
  if (!res.ok) {
    const e = new Error(data.error || res.statusText || "mislukt");
    e.status = res.status;
    e.data = data;
    throw e;
  }
  return data;
}

function xhrUpload(query, file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/upload?" + query);
    x.setRequestHeader("X-Token", TOKEN);
    x.setRequestHeader("Content-Type", "application/octet-stream");
    x.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    x.upload.onload = () => onProgress(1);
    x.onload = () => {
      let b = {};
      try { b = JSON.parse(x.responseText); } catch { /* leeg */ }
      x.status < 300 ? resolve(b) : reject(new Error(b.error || x.statusText));
    };
    x.onerror = () => reject(new Error("verbinding met de editor mislukt"));
    x.send(file);
  });
}

// ---------------------------------------------------------------- staat

let cols = [];
let mtime = "";
let selSlug = localStorage.getItem("archief-sel") || "";
let undoStack = [];
let redoStack = [];
let dirty = false;
let saveTimer = 0;
let savePromise = null;
let conflict = false;
let dragSrc = null; // { kind: "image" | "section" | "link", slug, idx }
const subOverride = {};
const busy = []; // uploads die bezig zijn: { slug, name, pct }

const bySlug = slug => cols.find(c => c.slug === slug);
const cur = () => bySlug(selSlug) || cols[0];

function newFirst(c) {
  const v = localStorage.getItem("archief-newfirst:" + c.slug);
  return v == null ? c.slug === "greymatterv1" : v === "1";
}

// In welke submap komen nieuwe bestanden van deze sectie?
function subFor(c) {
  if (subOverride[c.slug] != null) return subOverride[c.slug];
  const count = {};
  c.images.forEach(f => {
    const d = f.includes("/") ? f.split("/")[0] : "";
    count[d] = (count[d] || 0) + 1;
  });
  const dirs = Object.keys(count).sort((a, b) => count[b] - count[a]);
  if (dirs.length) return dirs[0];
  if (cols.some(o => o !== c && o.folder === c.folder)) return c.slug;
  return "";
}

// ---------------------------------------------------------------- wijzigen, ongedaan maken, opslaan

function pushUndo() {
  undoStack.push(JSON.stringify(cols));
  if (undoStack.length > 200) undoStack.shift();
  redoStack = [];
  updateUndo();
}

function change(fn) {
  pushUndo();
  fn();
  render();
  scheduleSave();
}

function undo() {
  if (!undoStack.length) return;
  redoStack.push(JSON.stringify(cols));
  cols = JSON.parse(undoStack.pop());
  render();
  scheduleSave();
}

function redo() {
  if (!redoStack.length) return;
  undoStack.push(JSON.stringify(cols));
  cols = JSON.parse(redoStack.pop());
  render();
  scheduleSave();
}

function updateUndo() {
  $("#undoBtn").disabled = !undoStack.length;
  $("#redoBtn").disabled = !redoStack.length;
}

function setSaveState(text, err) {
  const el = $("#saveState");
  el.textContent = text;
  el.classList.toggle("err", !!err);
}

function scheduleSave() {
  dirty = true;
  setSaveState("Niet opgeslagen…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 500);
}

async function saveNow(force) {
  clearTimeout(saveTimer);
  if (savePromise) await savePromise;
  if ((!dirty || conflict) && !force) return;
  dirty = false;
  setSaveState("Opslaan…");
  savePromise = api("data", { collections: cols, mtime, force: !!force })
    .then(r => {
      mtime = r.mtime;
      conflict = false;
      $("#conflict").hidden = true;
      if (!dirty) setSaveState("Alles opgeslagen op je computer");
      refreshGitSoon();
    })
    .catch(e => {
      dirty = true;
      if (e.status === 409) {
        conflict = true;
        $("#conflict").hidden = false;
        setSaveState("Niet opgeslagen: data.js is veranderd", true);
      } else {
        setSaveState("Opslaan mislukt: " + e.message, true);
      }
    })
    .finally(() => { savePromise = null; });
  await savePromise;
  if (dirty && !conflict) scheduleSave();
}

// wordt door de app aangeroepen voordat het venster sluit
window.flushSave = async () => {
  if (dirty || savePromise) await saveNow();
  return !dirty;
};

let gitTimer = 0;
function refreshGitSoon() {
  clearTimeout(gitTimer);
  gitTimer = setTimeout(refreshGit, 800);
}

async function refreshGit() {
  try {
    const s = await api("status");
    const el = $("#gitState");
    if (s.changes) el.innerHTML = `<b>${s.changes}</b> ${s.changes === 1 ? "wijziging" : "wijzigingen"} nog niet online`;
    else el.textContent = "Alles staat online";
    if (s.missing.length) el.innerHTML += ` · <span style="color:var(--warn)">${s.missing.length} bestand(en) ontbreken</span>`;
  } catch { /* stil */ }
}

// ---------------------------------------------------------------- tekenen

function render() {
  if (!cur() && cols.length) selSlug = cols[0].slug;
  renderSide();
  renderMain();
  updateUndo();
}

function pageOrder() {
  const seen = Object.keys(PAGES);
  cols.forEach(c => { if (!seen.includes(c.page)) seen.push(c.page); });
  return seen;
}

function renderSide() {
  const side = $("#side");
  const scroll = side.scrollTop;
  side.innerHTML = "";
  pageOrder().forEach(page => {
    const g = document.createElement("div");
    g.className = "group";
    g.innerHTML = `<div class="group-head"><span>${esc(PAGES[page]?.name || page)}</span>
      <button title="Nieuwe ${page === "24days" ? "dag" : "sectie"}">+ ${page === "24days" ? "dag" : "nieuw"}</button></div>`;
    g.querySelector("button").onclick = () => newSection(page);
    cols.filter(c => c.page === page).forEach(c => {
      const it = document.createElement("div");
      it.className = "item" + (c.slug === cur()?.slug ? " sel" : "");
      it.draggable = true;
      it.dataset.slug = c.slug;
      it.innerHTML = `<span class="t">${esc(c.title || c.slug)}</span><span class="n">${c.images.length || ""}</span>`;
      it.onclick = () => select(c.slug);
      bindSideDrop(it, c.slug, page);
      g.appendChild(it);
    });
    side.appendChild(g);
  });
  side.scrollTop = scroll;
}

function select(slug) {
  selSlug = slug;
  localStorage.setItem("archief-sel", slug);
  $("#main").scrollTop = 0;
  render();
}

function renderMain() {
  const main = $("#main");
  const c = cur();
  if (!c) {
    main.innerHTML = `<div class="empty">Nog niets in het archief.</div>`;
    return;
  }
  const keep = main.dataset.slug === c.slug ? main.scrollTop : 0;
  const active = document.activeElement && document.activeElement.dataset.field;
  main.dataset.slug = c.slug;
  const pageOpts = pageOrder().map(p => `<option value="${esc(p)}" ${p === c.page ? "selected" : ""}>${esc(PAGES[p]?.name || p)}</option>`).join("");
  main.innerHTML = `
    <div class="fields">
      <input class="title-input" data-field="title" value="${esc(c.title)}" placeholder="Titel">
      <label>Vraag<textarea data-field="question" rows="3" placeholder="(geen)">${esc(c.question)}</textarea></label>
      <label>Tekst<textarea data-field="text" rows="3" placeholder="(geen)">${esc(c.text)}</textarea></label>
    </div>
    <details class="more">
      <summary>Meer instellingen</summary>
      <div class="grid3 fields">
        <label>Pagina<select data-meta="page">${pageOpts}</select></label>
        <label>Slug (anker op de site)<input data-meta="slug" value="${esc(c.slug)}"></label>
        <label>Map<input value="${esc(c.folder)}" readonly title="De map waar de beelden van deze sectie staan"></label>
      </div>
    </details>

    <h3>Beelden <span style="font-weight:400">(${c.images.length})</span>
      <span class="tools">
        <label title="Waar nieuwe beelden in de lijst komen"><input type="checkbox" id="newFirst" ${newFirst(c) ? "checked" : ""}> nieuwe bovenaan</label>
        <label title="Submap in ${esc(c.folder)} waar nieuwe bestanden komen">map <input type="text" id="subInput" value="${esc(subFor(c))}" placeholder="(geen)"></label>
        <button id="pickFiles">Bestanden kiezen…</button>
      </span>
    </h3>
    <div class="grid" id="grid"></div>

    <h3>Links <span style="font-weight:400">(${(c.links || []).length})</span></h3>
    <div class="links" id="links"></div>
    <div class="add-link">
      <input id="linkInput" placeholder="Plak een webadres (https://…) en druk op Enter — of sleep een link hierheen">
      <button id="linkAdd">Link toevoegen</button>
    </div>

    ${(c.embeds && c.embeds.length) ? `<h3>Eigen html in de pagina</h3><div class="links" id="embeds"></div>` : ""}

    <div class="danger-zone">
      <button id="addEmbed" class="ghost">+ eigen html (embed)</button>
      <div class="spacer"></div>
      <button id="delSection" class="danger">Sectie verwijderen</button>
    </div>
    <input type="file" id="fileInput" multiple hidden>`;

  // tekstvelden
  main.querySelectorAll("[data-field]").forEach(el => bindField(el, c.slug, el.dataset.field));
  if (active) main.querySelector(`[data-field="${active}"]`)?.focus();
  main.querySelector('[data-meta="page"]').onchange = e => change(() => { bySlug(c.slug).page = e.target.value; });
  main.querySelector('[data-meta="slug"]').onchange = e => renameSlug(c.slug, e.target.value, e.target);

  $("#newFirst").onchange = e => localStorage.setItem("archief-newfirst:" + c.slug, e.target.checked ? "1" : "0");
  $("#subInput").onchange = e => { subOverride[c.slug] = e.target.value.trim().replace(/^\/+|\/+$/g, ""); };
  $("#pickFiles").onclick = () => {
    const inp = $("#fileInput");
    inp.value = "";
    inp.onchange = () => uploadFiles(c.slug, [...inp.files], null);
    inp.click();
  };
  $("#linkAdd").onclick = () => addLinkFromInput(c.slug);
  $("#linkInput").onkeydown = e => { if (e.key === "Enter") addLinkFromInput(c.slug); };
  $("#delSection").onclick = () => deleteSection(c.slug);
  $("#addEmbed").onclick = () => {
    const url = prompt("Pad naar het html-bestand (bijv. images/24days/dag2/iets.html):");
    if (url) change(() => { const s = bySlug(c.slug); (s.embeds ||= []).push({ title: url.split("/").pop(), url: url.trim() }); });
  };

  renderGrid(c);
  renderLinks(c);
  if (c.embeds && c.embeds.length) renderEmbeds(c);
  main.scrollTop = keep;
}

// tekstvakken groeien mee met de tekst
function autoGrow(el) {
  if (el.tagName !== "TEXTAREA") return;
  el.style.height = "auto";
  el.style.height = el.scrollHeight + 2 + "px";
}

function bindField(el, slug, key) {
  requestAnimationFrame(() => autoGrow(el));
  el.addEventListener("input", () => autoGrow(el));
  let snap = false;
  el.addEventListener("focus", () => { snap = false; });
  el.addEventListener("input", () => {
    if (!snap) { pushUndo(); snap = true; }
    const c = bySlug(slug);
    if (!c) return;
    c[key] = el.value;
    if (key === "title") {
      const t = document.querySelector(`.item[data-slug="${CSS.escape(slug)}"] .t`);
      if (t) t.textContent = el.value || slug;
    }
    scheduleSave();
  });
}

function renameSlug(old, value, input) {
  const slug = value.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!slug || (slug !== old && bySlug(slug))) {
    toast(slug ? `"${slug}" bestaat al` : "Slug mag niet leeg zijn", true);
    input.value = old;
    return;
  }
  if (slug === old) return;
  change(() => { bySlug(old).slug = slug; selSlug = slug; });
  localStorage.setItem("archief-sel", slug);
}

// ---------------------------------------------------------------- beelden

const tileCache = new Map();

function tileFor(c, f, n) {
  const key = `${c.folder}/${f}#${n}`;
  let el = tileCache.get(key);
  if (!el) {
    el = makeTile(c, f);
    tileCache.set(key, el);
  }
  return el;
}

function makeTile(c, f) {
  const el = document.createElement("div");
  el.className = "tile";
  el.draggable = true;
  const e = extOf(f);
  const path = `${c.folder}/${f}`;
  let inner;
  if (IMG.includes(e)) inner = `<img src="${fileUrl(path)}" loading="lazy" draggable="false" alt="">`;
  else if (VID.includes(e)) inner = `<video src="${fileUrl(path)}#t=0.1" muted playsinline loop preload="metadata"></video><span class="badge">VIDEO</span>`;
  else if (isPdf(f)) inner = `<img src="${fileUrl(`${c.folder}/pages/${f.replace(/\.(pdf|ai)$/i, "")}-1.jpg`)}" loading="lazy" draggable="false" alt=""><span class="badge">PDF</span>`;
  else inner = `<div class="label">${esc(f.split("/").pop())}</div><span class="badge">${esc(e.toUpperCase())}</span>`;
  el.innerHTML = inner + `<div class="name">${esc(f)}</div><button class="x" title="Uit het archief halen">×</button>`;
  el.title = f + "\nSlepen om te verplaatsen · dubbelklik om te openen";

  const media = el.querySelector("img, video");
  if (media) {
    media.addEventListener("error", () => {
      el.classList.add("missing");
      media.remove();
      el.insertAdjacentHTML("afterbegin", `<div class="label">ontbreekt:<br>${esc(f)}</div>`);
    });
  }
  const vid = el.querySelector("video");
  if (vid) {
    el.addEventListener("mouseenter", () => vid.play().catch(() => {}));
    el.addEventListener("mouseleave", () => vid.pause());
  }
  el.querySelector(".x").onclick = ev => {
    ev.stopPropagation();
    removeImage(selSlug, +el.dataset.idx);
  };
  el.ondblclick = () => window.open(fileUrl(path), "_blank");
  el.addEventListener("dragstart", ev => {
    dragSrc = { kind: "image", slug: selSlug, idx: +el.dataset.idx };
    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData("text/plain", f);
    el.classList.add("dragging");
  });
  el.addEventListener("dragend", () => {
    el.classList.remove("dragging");
    dragSrc = null;
    clearMarks();
  });
  return el;
}

function renderGrid(c) {
  const grid = $("#grid");
  const seen = {};
  c.images.forEach((f, i) => {
    seen[f] = (seen[f] || 0) + 1;
    const el = tileFor(c, f, seen[f]);
    el.dataset.idx = i;
    el.classList.remove("dragging", "drop-before", "drop-after");
    grid.appendChild(el);
  });
  busy.filter(b => b.slug === c.slug).forEach(b => {
    const el = document.createElement("div");
    el.className = "tile busy";
    el.innerHTML = `<div class="label">${esc(b.name)}<br>${b.pct < 1 ? Math.round(b.pct * 100) + "%" : "verwerken…"}</div><div class="bar-p" style="width:${Math.round(b.pct * 100)}%"></div>`;
    b.el = el;
    grid.appendChild(el);
  });
  if (!c.images.length && !busy.some(b => b.slug === c.slug)) {
    grid.innerHTML = `<div class="hint">Sleep hier foto's, video's, pdf's of html-bestanden naartoe</div>`;
  }

  grid.addEventListener("dragover", ev => {
    if (!acceptsDrop(ev)) return;
    ev.preventDefault();
    ev.stopPropagation();
    grid.classList.add("over");
    markTile(ev);
  });
  grid.addEventListener("dragleave", ev => {
    if (!grid.contains(ev.relatedTarget)) { grid.classList.remove("over"); clearMarks(); }
  });
  grid.addEventListener("drop", async ev => {
    ev.preventDefault();
    ev.stopPropagation();
    grid.classList.remove("over");
    const at = dropIndex(ev);
    clearMarks();
    const slug = cur().slug;
    if (dragSrc && dragSrc.kind === "image") {
      const src = dragSrc;
      dragSrc = null;
      if (src.slug === slug) moveWithin(slug, src.idx, at);
      else await moveImage(src.slug, src.idx, slug, at);
      return;
    }
    const files = await filesFromDrop(ev.dataTransfer);
    if (files.length) return uploadFiles(slug, files, at);
    const url = urlFromDrop(ev.dataTransfer);
    if (url) fetchImage(slug, url, at);
  });
}

function markTile(ev) {
  clearMarks();
  const t = ev.target.closest && ev.target.closest(".tile:not(.busy)");
  if (!t) return;
  const r = t.getBoundingClientRect();
  t.classList.add(ev.clientX > r.left + r.width / 2 ? "drop-after" : "drop-before");
}

function dropIndex(ev) {
  const c = cur();
  const t = ev.target.closest && ev.target.closest(".tile:not(.busy)");
  if (!t) return c.images.length;
  const r = t.getBoundingClientRect();
  return +t.dataset.idx + (ev.clientX > r.left + r.width / 2 ? 1 : 0);
}

function clearMarks() {
  document.querySelectorAll(".drop-before, .drop-after, .drop-into").forEach(el => el.classList.remove("drop-before", "drop-after", "drop-into"));
}

function acceptsDrop(ev) {
  const t = ev.dataTransfer.types;
  return !!dragSrc || t.includes("Files") || t.includes("text/uri-list");
}

function moveWithin(slug, from, to) {
  if (to === from || to === from + 1) return;
  change(() => {
    const c = bySlug(slug);
    const [f] = c.images.splice(from, 1);
    c.images.splice(to > from ? to - 1 : to, 0, f);
  });
}

function removeImage(slug, idx) {
  const c = bySlug(slug);
  const f = c.images[idx];
  change(() => {
    const s = bySlug(slug);
    s.images.splice(idx, 1);
    if (s.pages && f in s.pages && !s.images.includes(f)) {
      delete s.pages[f];
      if (!Object.keys(s.pages).length) delete s.pages;
    }
  });
  toast("Uit het archief gehaald (⌘Z zet het terug). Bij publiceren gaat het bestand naar de prullenbak.");
}

async function moveImage(fromSlug, idx, toSlug, at) {
  const a = bySlug(fromSlug);
  const b = bySlug(toSlug);
  if (!a || !b || a === b) return;
  const f = a.images[idx];
  const pages = a.pages && a.pages[f];
  let entry = f;
  if (a.folder !== b.folder) {
    // ander map: het bestand verhuist mee (of wordt gekopieerd als het nog ergens anders gebruikt wordt)
    const elsewhere = cols.some(c => c.folder === a.folder && c.images.filter(x => x === f).length > (c === a ? 1 : 0));
    try {
      const r = await api("move", { fromFolder: a.folder, rel: f, toFolder: b.folder, toSub: subFor(b), pages: isPdf(f) ? (pages || 1) : 0, copy: elsewhere });
      entry = r.entry;
    } catch (e) {
      return toast("Verplaatsen mislukt: " + e.message, true);
    }
  }
  change(() => {
    const A = bySlug(fromSlug);
    const B = bySlug(toSlug);
    A.images.splice(idx, 1);
    if (A.pages && f in A.pages && !A.images.includes(f)) {
      delete A.pages[f];
      if (!Object.keys(A.pages).length) delete A.pages;
    }
    const pos = at == null ? (newFirst(B) ? 0 : B.images.length) : at;
    B.images.splice(pos, 0, entry);
    if (pages) (B.pages ||= {})[entry] = pages;
  });
  toast(`Verplaatst naar "${b.title}"`);
}

// Bestanden (en mappen) uit een drop halen
async function filesFromDrop(dt) {
  const items = [...(dt.items || [])].filter(i => i.kind === "file");
  const entries = items.map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
  if (!entries.length) return [...dt.files].sort(byName);
  const out = [];
  const walk = async entry => {
    if (entry.isFile) {
      await new Promise(res => entry.file(f => { if (!f.name.startsWith(".")) out.push(f); res(); }, res));
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise(res => reader.readEntries(res, () => res([])));
        for (const e of batch) await walk(e);
      } while (batch.length);
    }
  };
  for (const e of entries) await walk(e);
  return out.sort(byName);
}

function urlFromDrop(dt) {
  const list = dt.getData("text/uri-list") || dt.getData("text/plain") || "";
  return list.split(/\r?\n/).map(s => s.trim()).find(s => /^https?:\/\//i.test(s)) || "";
}

async function uploadFiles(slug, files, at) {
  const c = bySlug(slug);
  if (!c || !files.length) return;
  const sub = subFor(c);
  let pos = at == null ? (newFirst(c) ? 0 : c.images.length) : at;
  const jobs = files.map(f => ({ slug, name: f.name, pct: 0, file: f }));
  busy.push(...jobs);
  if (cur().slug === slug) renderMain();
  for (const job of jobs) {
    const q = new URLSearchParams({ folder: c.folder, sub, name: job.file.name });
    try {
      const r = await xhrUpload(q.toString(), job.file, p => {
        job.pct = p;
        if (job.el) {
          job.el.querySelector(".bar-p").style.width = Math.round(p * 100) + "%";
          job.el.querySelector(".label").innerHTML = `${esc(job.name)}<br>${p < 1 ? Math.round(p * 100) + "%" : "verwerken…"}`;
        }
      });
      busy.splice(busy.indexOf(job), 1);
      const p = pos++;
      change(() => {
        const s = bySlug(slug);
        if (!s) return;
        s.images.splice(Math.min(p, s.images.length), 0, r.entry);
        if (r.pages) (s.pages ||= {})[r.entry] = r.pages;
      });
      if (r.warning) toast(r.warning, true);
    } catch (e) {
      busy.splice(busy.indexOf(job), 1);
      render();
      toast(`${job.name}: ${e.message}`, true);
    }
  }
}

async function fetchImage(slug, url, at) {
  const c = bySlug(slug);
  const job = { slug, name: url.split("/").pop().slice(0, 40) || "beeld", pct: 1 };
  busy.push(job);
  render();
  try {
    const r = await api("fetch", { url, folder: c.folder, sub: subFor(c) });
    busy.splice(busy.indexOf(job), 1);
    change(() => {
      const s = bySlug(slug);
      s.images.splice(at == null ? s.images.length : Math.min(at, s.images.length), 0, r.entry);
      if (r.pages) (s.pages ||= {})[r.entry] = r.pages;
    });
  } catch (e) {
    busy.splice(busy.indexOf(job), 1);
    render();
    if (e.status === 415) return addLink(slug, url); // geen beeld maar een webpagina: dan wordt het een link
    toast("Beeld ophalen mislukt: " + e.message, true);
  }
}

// ---------------------------------------------------------------- links

function renderLinks(c) {
  const box = $("#links");
  const links = c.links || [];
  if (!links.length) box.innerHTML = `<div class="hint" style="color:var(--muted);padding:12px;text-align:center">Nog geen links. Sleep een link of een bestand (wordt een download) hierheen.</div>`;
  links.forEach((l, i) => {
    const row = document.createElement("div");
    row.className = "row";
    row.dataset.idx = i;
    row.innerHTML = `
      <span class="handle" title="Slepen om te verplaatsen">⋮⋮</span>
      <span class="thumb" title="Klik of sleep een beeld hierop om het voorbeeldbeeld te veranderen"></span>
      <input data-k="title" value="${esc(l.title)}" placeholder="Titel">
      <input data-k="url" value="${esc(l.url)}" placeholder="https://…">
      <label class="dl" title="Bestand wordt gedownload in plaats van geopend"><input type="checkbox" ${l.download ? "checked" : ""}> download</label>
      <button class="ghost" title="Link weghalen">×</button>`;
    const thumb = row.querySelector(".thumb");
    if (l.image) thumb.style.backgroundImage = `url("${fileUrl(l.image)}")`;
    row.querySelectorAll("input[data-k]").forEach(inp => {
      let snap = false;
      inp.addEventListener("focus", () => { snap = false; });
      inp.addEventListener("input", () => {
        if (!snap) { pushUndo(); snap = true; }
        bySlug(c.slug).links[i][inp.dataset.k] = inp.value;
        scheduleSave();
      });
    });
    row.querySelector(".dl input").onchange = e => change(() => {
      const L = bySlug(c.slug).links[i];
      if (e.target.checked) L.download = true; else delete L.download;
    });
    row.querySelector("button").onclick = () => change(() => bySlug(c.slug).links.splice(i, 1));
    thumb.onclick = () => {
      const inp = $("#fileInput");
      inp.value = "";
      inp.onchange = () => inp.files[0] && setLinkImage(c.slug, i, inp.files[0]);
      inp.click();
    };
    // slepen aan het handvat
    const handle = row.querySelector(".handle");
    handle.onmousedown = () => { row.draggable = true; };
    row.addEventListener("mouseup", () => { row.draggable = false; });
    row.addEventListener("dragstart", ev => {
      dragSrc = { kind: "link", slug: c.slug, idx: i };
      ev.dataTransfer.effectAllowed = "move";
      ev.dataTransfer.setData("text/plain", l.url);
    });
    row.addEventListener("dragend", () => { row.draggable = false; dragSrc = null; clearMarks(); });
    // een beeld op het voorbeeld laten vallen
    thumb.addEventListener("dragover", ev => { if (ev.dataTransfer.types.includes("Files")) { ev.preventDefault(); ev.stopPropagation(); } });
    thumb.addEventListener("drop", async ev => {
      ev.preventDefault();
      ev.stopPropagation();
      const f = (await filesFromDrop(ev.dataTransfer))[0];
      if (f) setLinkImage(c.slug, i, f);
    });
    box.appendChild(row);
  });

  box.addEventListener("dragover", ev => {
    if (!acceptsDrop(ev) || (dragSrc && dragSrc.kind !== "link")) return;
    ev.preventDefault();
    ev.stopPropagation();
    box.classList.add("over");
    clearMarks();
    const r = ev.target.closest && ev.target.closest(".row");
    if (r && dragSrc) {
      const b = r.getBoundingClientRect();
      r.classList.add(ev.clientY > b.top + b.height / 2 ? "drop-after" : "drop-before");
    }
  });
  box.addEventListener("dragleave", ev => { if (!box.contains(ev.relatedTarget)) { box.classList.remove("over"); clearMarks(); } });
  box.addEventListener("drop", async ev => {
    ev.preventDefault();
    ev.stopPropagation();
    box.classList.remove("over");
    const r = ev.target.closest && ev.target.closest(".row");
    clearMarks();
    const slug = cur().slug;
    if (dragSrc && dragSrc.kind === "link") {
      const from = dragSrc.idx;
      dragSrc = null;
      let to = (bySlug(slug).links || []).length;
      if (r) { const b = r.getBoundingClientRect(); to = +r.dataset.idx + (ev.clientY > b.top + b.height / 2 ? 1 : 0); }
      if (to === from || to === from + 1) return;
      return change(() => {
        const L = bySlug(slug).links;
        const [x] = L.splice(from, 1);
        L.splice(to > from ? to - 1 : to, 0, x);
      });
    }
    const files = await filesFromDrop(ev.dataTransfer);
    if (files.length) return uploadDownloads(slug, files);
    const url = urlFromDrop(ev.dataTransfer);
    if (url) addLink(slug, url);
  });
}

async function addLinkFromInput(slug) {
  const inp = $("#linkInput");
  const url = inp.value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) return toast("Begin het webadres met https://", true);
  inp.value = "";
  await addLink(slug, url);
}

async function addLink(slug, url) {
  const btn = $("#linkAdd");
  if (btn) { btn.disabled = true; btn.textContent = "Ophalen…"; }
  let title = url;
  let image = "";
  try {
    const r = await api("link", { url });
    title = r.title || url;
    image = r.image || "";
    if (!image) toast("Link toegevoegd, maar er was geen voorbeeldbeeld te vinden. Klik op het vakje om er zelf een te kiezen.");
  } catch (e) {
    toast("Website gaf geen voorbeeld (" + e.message + "). Link is wel toegevoegd.", true);
  }
  change(() => { const s = bySlug(slug); (s.links ||= []).push({ title, url, image }); });
}

async function setLinkImage(slug, i, file) {
  try {
    const r = await xhrUpload(new URLSearchParams({ folder: "images/links", sub: "", name: file.name }).toString(), file, () => {});
    change(() => { bySlug(slug).links[i].image = r.path; });
  } catch (e) {
    toast("Beeld kiezen mislukt: " + e.message, true);
  }
}

async function uploadDownloads(slug, files) {
  const c = bySlug(slug);
  for (const f of files) {
    try {
      toast(`${f.name} uploaden…`);
      const r = await xhrUpload(new URLSearchParams({ folder: c.folder, sub: subFor(c), name: f.name }).toString(), f, () => {});
      change(() => { const s = bySlug(slug); (s.links ||= []).push({ title: `${r.entry.split("/").pop()} – download`, url: r.path, image: "", download: true }); });
    } catch (e) {
      toast(`${f.name}: ${e.message}`, true);
    }
  }
}

function renderEmbeds(c) {
  const box = $("#embeds");
  c.embeds.forEach((m, i) => {
    const row = document.createElement("div");
    row.className = "row";
    row.style.gridTemplateColumns = "1fr 1fr auto";
    row.innerHTML = `<input data-k="title" value="${esc(m.title)}"><input data-k="url" value="${esc(m.url)}"><button class="ghost" title="Weghalen">×</button>`;
    row.querySelectorAll("input").forEach(inp => {
      let snap = false;
      inp.addEventListener("focus", () => { snap = false; });
      inp.addEventListener("input", () => {
        if (!snap) { pushUndo(); snap = true; }
        bySlug(c.slug).embeds[i][inp.dataset.k] = inp.value;
        scheduleSave();
      });
    });
    row.querySelector("button").onclick = () => change(() => {
      const s = bySlug(c.slug);
      s.embeds.splice(i, 1);
      if (!s.embeds.length) delete s.embeds;
    });
    box.appendChild(row);
  });
}

// ---------------------------------------------------------------- secties

function bindSideDrop(it, slug, page) {
  it.addEventListener("dragstart", ev => {
    dragSrc = { kind: "section", slug };
    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData("text/plain", slug);
  });
  it.addEventListener("dragend", () => { dragSrc = null; clearMarks(); });
  it.addEventListener("dragover", ev => {
    const files = ev.dataTransfer.types.includes("Files");
    if (!dragSrc && !files) return;
    if (dragSrc && dragSrc.kind === "link") return;
    ev.preventDefault();
    ev.stopPropagation();
    clearMarks();
    if (dragSrc && dragSrc.kind === "section") {
      const r = it.getBoundingClientRect();
      it.classList.add(ev.clientY > r.top + r.height / 2 ? "drop-after" : "drop-before");
    } else if (!(dragSrc && dragSrc.slug === slug)) {
      it.classList.add("drop-into");
    }
  });
  it.addEventListener("dragleave", () => it.classList.remove("drop-before", "drop-after", "drop-into"));
  it.addEventListener("drop", async ev => {
    ev.preventDefault();
    ev.stopPropagation();
    const r = it.getBoundingClientRect();
    const after = ev.clientY > r.top + r.height / 2;
    clearMarks();
    const src = dragSrc;
    dragSrc = null;
    if (src && src.kind === "section") {
      if (src.slug === slug) return;
      return change(() => {
        const from = cols.findIndex(c => c.slug === src.slug);
        const [moved] = cols.splice(from, 1);
        moved.page = page;
        const to = cols.findIndex(c => c.slug === slug) + (after ? 1 : 0);
        cols.splice(to, 0, moved);
      });
    }
    if (src && src.kind === "image") return moveImage(src.slug, src.idx, slug, null);
    const files = await filesFromDrop(ev.dataTransfer);
    if (files.length) {
      select(slug);
      uploadFiles(slug, files, null);
    }
  });
}

function uniqueSlug(base) {
  let s = base || "sectie";
  let i = 2;
  while (bySlug(s)) s = `${base}-${i++}`;
  return s;
}

function newSection(page) {
  let sec;
  let at;
  if (page === "24days") {
    const nums = cols.filter(c => c.page === "24days").flatMap(c => (c.slug.match(/\d+/g) || []).map(Number));
    const n = (nums.length ? Math.max(...nums) : 0) + 1;
    const slug = uniqueSlug("dag" + n);
    sec = { slug, page, title: "dag " + n, question: "", text: "", folder: "images/24days", images: [], links: [] };
    subOverride[slug] = slug;
    // nieuwste dag bovenaan, direct onder de kop van de huidige vraag
    const head = cols.findIndex(c => c.slug === "24days-2");
    at = head >= 0 ? head + 1 : cols.findIndex(c => c.page === page);
  } else {
    const title = prompt(`Naam van de nieuwe sectie op "${PAGES[page]?.name || page}":`);
    if (!title || !title.trim()) return;
    const base = title.trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const slug = uniqueSlug(base || "sectie");
    sec = { slug, page, title: title.trim(), question: "", text: "", folder: "images/" + slug, images: [], links: [] };
    const last = cols.map(c => c.page).lastIndexOf(page);
    at = last >= 0 ? last + 1 : cols.length;
  }
  if (at < 0) at = cols.length;
  change(() => { cols.splice(at, 0, sec); selSlug = sec.slug; });
  localStorage.setItem("archief-sel", sec.slug);
  setTimeout(() => { const t = $(".title-input"); t && t.focus(); t && t.select(); }, 0);
}

function deleteSection(slug) {
  const c = bySlug(slug);
  if (!confirm(`"${c.title}" helemaal verwijderen?\n\nJe kunt dit nog terugzetten met ⌘Z. Bij publiceren gaan de bestanden van deze sectie naar de prullenbak.`)) return;
  const i = cols.indexOf(c);
  change(() => {
    cols.splice(i, 1);
    selSlug = (cols[i] || cols[i - 1] || {}).slug;
  });
}

// ---------------------------------------------------------------- publiceren

function sheet(html, { closable = true } = {}) {
  const m = $("#modal");
  $("#sheet").innerHTML = html;
  m.hidden = false;
  m.dataset.closable = closable ? "1" : "";
  return $("#sheet");
}
function closeSheet() { $("#modal").hidden = true; }

async function openPublish() {
  await window.flushSave();
  if (conflict) return toast("Los eerst het probleem met data.js op (balk bovenaan).", true);
  let s;
  try {
    s = await api("status");
  } catch (e) {
    return toast("Kan de status niet lezen: " + e.message, true);
  }
  if (!s.changes) {
    const el = sheet(`<h2>Alles staat al online</h2><p>Er is niets nieuws om te publiceren.</p>
      <div class="buttons">${s.live ? `<a href="${esc(s.live)}" target="_blank">Bekijk de site ↗</a><div class="spacer"></div>` : ""}<button class="primary" id="ok">Oké</button></div>`);
    el.querySelector("#ok").onclick = closeSheet;
    return;
  }
  const parts = [];
  if (s.dataChanged) parts.push("teksten/volgorde aangepast");
  if (s.add) parts.push(`${s.add} nieuw${s.add === 1 ? "" : "e"} bestand${s.add === 1 ? "" : "en"}`);
  if (s.remove) parts.push(`${s.remove} bestand${s.remove === 1 ? "" : "en"} weg`);
  const el = sheet(`
    <h2>Publiceer online</h2>
    <p>${esc(parts.join(" · ") || s.changes + " wijzigingen")}. Het archief wordt via GitHub online gezet (branch <b>${esc(s.branch)}</b>${s.branch !== "main" ? " en <b>main</b>" : ""}).</p>
    ${s.missing.length ? `<p class="err">Deze bestanden ontbreken op je computer — haal ze eerst uit het archief:</p><pre>${esc(s.missing.join("\n"))}</pre>` : ""}
    <label style="display:grid;gap:4px;font-size:12px;color:var(--muted)">Beschrijving van deze versie
      <textarea id="msg" rows="2">${esc(s.message)}</textarea></label>
    <div class="buttons"><button id="cancel">Annuleer</button><button class="primary" id="go" ${s.missing.length ? "disabled" : ""}>Publiceer</button></div>`);
  el.querySelector("#cancel").onclick = closeSheet;
  el.querySelector("#go").onclick = async () => {
    const msg = el.querySelector("#msg").value;
    sheet(`<h2>Bezig met publiceren…</h2><p>Bestanden toevoegen en naar GitHub sturen. Dit kan even duren als er grote bestanden bij zitten.</p>`, { closable: false });
    try {
      const r = await api("publish", { message: msg });
      const done = sheet(`
        <h2 class="ok">${r.nothing ? "Niets nieuws" : "Staat online ✓"}</h2>
        <p>${r.nothing ? esc(r.log) : `GitHub bouwt de site nu opnieuw; over ongeveer een minuut is het te zien${r.live ? ` op <a href="${esc(r.live)}" target="_blank">${esc(r.live.replace(/^https:\/\//, ""))}</a>` : ""}.`}</p>
        ${r.nothing ? "" : `<pre>${esc(r.log)}</pre>`}
        <div class="buttons"><button class="primary" id="ok">Oké</button></div>`);
      done.querySelector("#ok").onclick = closeSheet;
    } catch (e) {
      const fail = sheet(`<h2 class="err">Publiceren is niet gelukt</h2>
        <pre>${esc(e.message)}</pre>
        <p>${e.data && e.data.committed ? "Je wijzigingen zijn wel lokaal bewaard in git; probeer later opnieuw te publiceren." : "Er is niets verloren gegaan; je kunt het opnieuw proberen."}</p>
        <div class="buttons"><button class="primary" id="ok">Oké</button></div>`);
      fail.querySelector("#ok").onclick = closeSheet;
    }
    refreshGit();
  };
}

// ---------------------------------------------------------------- algemeen

let toastTimer = 0;
function toast(msg, err) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("err", !!err);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, err ? 7000 : 3500);
}

function bindGlobal() {
  $("#undoBtn").onclick = undo;
  $("#redoBtn").onclick = redo;
  $("#publishBtn").onclick = openPublish;
  $("#viewBtn").onclick = () => {
    const c = cur();
    const file = (PAGES[c.page] || {}).file || "index.html";
    window.open(`${location.origin}/${file}#${encodeURIComponent(c.slug)}`, "_blank");
  };
  $("#conflictReload").onclick = async () => {
    conflict = false;
    dirty = false;
    $("#conflict").hidden = true;
    await load();
  };
  $("#conflictForce").onclick = () => saveNow(true);
  $("#modal").addEventListener("click", e => { if (e.target.id === "modal" && $("#modal").dataset.closable) closeSheet(); });

  document.addEventListener("keydown", e => {
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (e.key === "Escape" && !$("#modal").hidden && $("#modal").dataset.closable) closeSheet();
    if (!(e.metaKey || e.ctrlKey)) return;
    const k = e.key.toLowerCase();
    if (k === "s") { e.preventDefault(); saveNow(); }
    if (k === "z" && !inField) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  });

  // overal elders in het hoofdpaneel loslaten = toevoegen aan de sectie
  const main = $("#main");
  let depth = 0;
  document.addEventListener("dragover", e => {
    e.preventDefault(); // anders opent de browser het bestand
    e.dataTransfer.dropEffect = acceptsDrop(e) && main.contains(e.target) ? (dragSrc ? "move" : "copy") : "none";
  });
  document.addEventListener("drop", e => e.preventDefault());
  main.addEventListener("dragenter", e => { if (e.dataTransfer.types.includes("Files")) { depth++; main.classList.add("drag-files"); } });
  main.addEventListener("dragleave", () => { if (--depth <= 0) { depth = 0; main.classList.remove("drag-files"); } });
  main.addEventListener("drop", async e => {
    depth = 0;
    main.classList.remove("drag-files");
    if (e.defaultPrevented) return;
    e.preventDefault();
    const slug = cur().slug;
    const files = await filesFromDrop(e.dataTransfer);
    if (files.length) return uploadFiles(slug, files, null);
    const url = urlFromDrop(e.dataTransfer);
    if (url) addLink(slug, url);
  });
  // ook als de grid/links de drop afhandelen moet de markering weg
  document.addEventListener("drop", () => { depth = 0; main.classList.remove("drag-files"); }, true);

  window.addEventListener("beforeunload", e => { if (dirty) { saveNow(); e.preventDefault(); } });
  setInterval(refreshGit, 30000);
}

async function load() {
  try {
    const r = await api("data");
    cols = r.collections;
    mtime = r.mtime;
    undoStack = [];
    redoStack = [];
    tileCache.clear();
    render();
    setSaveState("Alles opgeslagen op je computer");
    refreshGit();
  } catch (e) {
    $("#main").innerHTML = `<div class="empty"><b>De editor kan het archief niet laden.</b><br><br>
      Open de editor via de app <b>Archief Editor</b>, of start hem in Terminal met<br>
      <code>python3 editor/server.py --open</code><br><br><small>${esc(e.message)}</small></div>`;
    setSaveState("Niet verbonden", true);
    $("#publishBtn").disabled = true;
  }
}

bindGlobal();
load();
