"use strict";
// Archief Editor — de bewerkbare versie van het archief.
// De pagina wordt opgebouwd zoals op de site (zelfde style.css en dezelfde opbouw als app.js),
// met daarbovenop: slepen, rangschikken, tekst aanpassen en een glazen navigatie aan de zijkant.
// Praat met editor/server.py (alleen op je eigen computer). Alles wordt meteen in data.js
// opgeslagen; "Publiceer" zet het via git op GitHub.

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const fileUrl = p => "/" + p.split("/").map(encodeURIComponent).join("/");
const pad = (n, l = 2) => String(n).padStart(l, "0");
const isPdf = f => /\.(pdf|ai)$/i.test(f);
const isVideo = f => /\.(mp4|webm|mov|m4v)$/i.test(f);
const isHtml = f => /\.html?$/i.test(f);
const isImage = f => /\.(jpe?g|png|gif|webp|avif|svg)$/i.test(f);
const isLocal = u => !!u && !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//");
const domain = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });

const NOTES_PAGE = "notities"; // geen sectie-pagina: de notities uit notes.js
const PAGES = {
  themas: { name: "thema's", file: "themas.html" },
  "24days": { name: "24 days", file: "24days.html" },
  connectors: { name: "connectors", file: "connectors.html" },
  presearch: { name: "presearch", file: "presearch.html" },
};

// ---------------------------------------------------------------- toegang

const params = new URLSearchParams(location.search);
const TOKEN = params.get("token") || sessionStorage.getItem("archief-token") || "";
if (params.get("token")) sessionStorage.setItem("archief-token", TOKEN);
if (location.search) history.replaceState(null, "", location.pathname);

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
let objs = [];       // de zwevende 3D-objecten op de index (objects.js)
let omtime = "";
let savedCols = "";  // wat er het laatst is opgeslagen, zodat alleen veranderde bestanden worden geschreven
let savedObjs = "";
let notes = { blokken: [], rommel: [] }; // de notities (notes.js, pagina notities.html)
let nmtime = "";
let savedNotes = "";
let notesOk = false; // kan de server notities bewaren? (een server van vóór de notities kan dat niet)
let page = params.get("page") || localStorage.getItem("archief-page") || "themas";
let undoStack = [];
let redoStack = [];
let dirty = false;
let saveTimer = 0;
let savePromise = null;
let conflict = false;
let dragSrc = null; // { kind: "image" | "link" | "section", slug, idx }
const RESERVED = ["index", "alles", "presentatie", "editor"];
const shown = new Set(); // lege vraag/tekst die je net hebt geopend ("slug.question")
const busy = []; // uploads die bezig zijn: { slug, name, pct, el }

const bySlug = slug => cols.find(c => c.slug === slug);
const pageOf = c => c.page || "themas";
const onPage = () => cols.filter(c => pageOf(c) === page);

function newFirst(c) {
  const v = localStorage.getItem("archief-newfirst:" + c.slug);
  return v == null ? c.slug === "greymatterv1" : v === "1";
}

// In welke submap komen nieuwe bestanden van deze sectie?
function subFor(c) {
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

const snapshot = () => JSON.stringify({ cols, objs, notes });
function restoreSnapshot(json) {
  clearSel();
  const o = JSON.parse(json);
  cols = o.cols;
  objs = o.objs;
  if (o.notes) notes = o.notes;
}

function pushUndo() {
  undoStack.push(snapshot());
  if (undoStack.length > 200) undoStack.shift();
  redoStack = [];
  updateUndo();
}

function change(fn) {
  clearSel();
  pushUndo();
  fn();
  render();
  scheduleSave();
}

function undo() {
  if (!undoStack.length) return;
  redoStack.push(snapshot());
  restoreSnapshot(undoStack.pop());
  render();
  scheduleSave();
}

function redo() {
  if (!redoStack.length) return;
  undoStack.push(snapshot());
  restoreSnapshot(redoStack.pop());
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
  el.className = err ? "err" : "";
}

function scheduleSave() {
  dirty = true;
  setSaveState("niet opgeslagen…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 500);
}

async function saveNow(force) {
  clearTimeout(saveTimer);
  if (savePromise) await savePromise;
  if ((!dirty || conflict) && !force) return;
  dirty = false;
  setSaveState("opslaan…");
  savePromise = (async () => {
    const c = JSON.stringify(cols);
    const o = JSON.stringify(objs);
    const n = JSON.stringify(notes);
    if (force || c !== savedCols) {
      const r = await api("data", { collections: cols, mtime, force: !!force });
      mtime = r.mtime;
      savedCols = c;
    }
    if (force || o !== savedObjs) {
      const r = await api("objects", { objects: objs, mtime: omtime, force: !!force });
      omtime = r.mtime;
      savedObjs = o;
      reloadIndexView();
    }
    // notities als laatste: lukt dat niet, dan zijn beelden en tekst in elk geval bewaard
    if (notesOk && (force || n !== savedNotes)) {
      try {
        const r = await api("notes", { notes, mtime: nmtime, force: !!force });
        nmtime = r.mtime;
        savedNotes = n;
      } catch (e) {
        if (e.status !== 404) throw e;
        notesOk = false; // oude server: de notities kunnen (nog) niet bewaard worden
        if (page === NOTES_PAGE) renderNotes();
      }
    }
  })()
    .then(() => {
      conflict = false;
      $("#conflict").hidden = true;
      if (!dirty) setSaveState("opgeslagen op je computer");
      refreshGitSoon();
    })
    .catch(e => {
      dirty = true;
      if (e.status === 409) {
        conflict = true;
        $("#conflict").hidden = false;
        setSaveState("niet opgeslagen", true);
      } else {
        setSaveState("opslaan mislukt: " + e.message, true);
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
    const badge = $("#pending");
    if (s.changes) {
      el.innerHTML = `<b>${s.changes}</b> ${s.changes === 1 ? "wijziging" : "wijzigingen"} nog niet online`;
      badge.textContent = s.changes;
      badge.hidden = false;
    } else if (s.ahead) {
      // wel bewaard in git, maar nooit aangekomen op GitHub
      el.innerHTML = `<b>nog niet online</b> — klik op Publiceer om het opnieuw te proberen`;
      badge.textContent = "!";
      badge.hidden = false;
    } else {
      el.textContent = "alles staat online";
      badge.hidden = true;
    }
    if (s.behind) {
      const b = document.createElement("button");
      b.className = "get-latest";
      b.textContent = "↓ nieuwe versie op GitHub: ophalen";
      b.onclick = getLatest;
      el.append(document.createElement("br"), b);
    }
    if (s.missing.length) el.insertAdjacentHTML("beforeend", `<br><span class="err">${s.missing.length} bestand(en) ontbreken</span>`);
  } catch { /* stil */ }
}

// ---------------------------------------------------------------- tekenen

function render() {
  if (page !== "index" && page !== NOTES_PAGE && !PAGES[page] && !cols.some(c => pageOf(c) === page)) page = "themas";
  renderNav();
  renderPage();
  updateUndo();
  markCurrent();
  paintSel();
}

function pageOrder() {
  const seen = ["index", ...Object.keys(PAGES)];
  cols.forEach(c => { if (!seen.includes(pageOf(c))) seen.push(pageOf(c)); });
  seen.push(NOTES_PAGE);
  return seen;
}

// naam en bestand van een pagina (ook van nieuwe pagina's die je met een 3D-object hebt gemaakt)
function pageName(p) {
  if (p === "index") return "index";
  if (p === NOTES_PAGE) return "notities";
  return PAGES[p]?.name || objs.find(o => o.link === p + ".html")?.label || p;
}
function pageFile(p) {
  if (p === "index") return "index.html";
  return PAGES[p]?.file || p + ".html";
}

function renderNav() {
  const list = $("#navList");
  const scroll = list.scrollTop;
  list.innerHTML = "";
  const q = $("#search").value.trim().toLowerCase();
  if (q) return renderResults(list, q);
  pageOrder().forEach(p => {
    // een regel per pagina
    const line = document.createElement("div");
    line.className = "nav-page" + (p === page ? " on" : "");
    line.textContent = pageName(p);
    line.onclick = () => setPage(p);
    if (p !== "index" && p !== NOTES_PAGE) {
      // een sectie op een andere pagina laten vallen = verhuizen naar die pagina
      line.addEventListener("dragover", e => {
        if (dragSrc && dragSrc.kind === "section" && p !== page) { e.preventDefault(); line.classList.add("drop-into"); }
      });
      line.addEventListener("dragleave", () => line.classList.remove("drop-into"));
      line.addEventListener("drop", e => {
        e.preventDefault();
        line.classList.remove("drop-into");
        if (!dragSrc || dragSrc.kind !== "section") return;
        const slug = dragSrc.slug;
        dragSrc = null;
        change(() => { bySlug(slug).page = p; });
        toast(`Verplaatst naar ${pageName(p)}`);
      });
    }
    list.appendChild(line);
    if (p !== page) return;

    // daaronder: wat er op deze pagina staat
    if (p === NOTES_PAGE) return notesNav(list);
    if (p === "index") {
      objs.forEach((o, i) => {
        const it = document.createElement("div");
        it.className = "nav-item";
        it.innerHTML = `<span class="t">${esc(o.label || o.link)}</span><span class="n">${o.glass ? "glas" : "metaal"}</span>`;
        it.title = `${o.model.split("/").pop()} → ${o.link}\nKlik om aan te passen`;
        it.onclick = () => editObject(i);
        list.appendChild(it);
      });
      const add = document.createElement("div");
      add.className = "nav-item add";
      add.textContent = "+ nieuwe pagina (.stl / .obj / .glb)";
      add.onclick = pickModel;
      list.appendChild(add);
      return;
    }
    if (onPage().length === 1 && isChars(onPage()[0])) {
      charsNav(list, onPage()[0]);
      return;
    }
    onPage().forEach(c => {
      const it = document.createElement("div");
      it.className = "nav-item";
      it.draggable = true;
      it.dataset.slug = c.slug;
      it.innerHTML = `<span class="t">${esc(c.title || c.slug)}</span><span class="n">${c.images.length || ""}</span>`;
      it.onclick = () => scrollToSection(c.slug);
      bindNavDrop(it, c.slug);
      list.appendChild(it);
    });
  });
  list.scrollTop = scroll;
  const oneChar = onPage().length === 1 && isChars(onPage()[0]);
  $("#addLabel").textContent = page === "24days" ? "Dag" : page === "index" ? "Pagina" : page === NOTES_PAGE ? (NOTES_STRUCTUUR ? "Blok" : "Schrijf") : oneChar ? "Groep" : "Sectie";
}

function setPage(p) {
  if (p === page) return;
  clearSel();
  page = p;
  localStorage.setItem("archief-page", p);
  window.scrollTo(0, 0);
  render();
}

function scrollToSection(slug) {
  const el = document.getElementById("sec-" + slug);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// welke sectie is in beeld? → die regel in de kolom licht op
function markCurrent() {
  const charSecs = [...document.querySelectorAll("#archief .char-section[data-nav]")];
  if (charSecs.length) {
    let cur = charSecs[0];
    for (const s of charSecs) {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s;
    }
    document.querySelectorAll(".nav-item[data-nav]").forEach(it => it.classList.toggle("on", !!cur && it.dataset.nav === cur.dataset.nav));
    return;
  }
  const secs = [...document.querySelectorAll("#archief .theme")];
  let cur = secs[0];
  for (const s of secs) {
    if (s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s;
  }
  document.querySelectorAll(".nav-item").forEach(it => it.classList.toggle("on", !!cur && it.dataset.slug === cur.dataset.slug));
}

function renderPage() {
  showIndex(page === "index");
  if (page === "index") return;
  if (page === NOTES_PAGE) return renderNotes();
  const wrap = $("#archief");
  const focus = captureFocus();
  const frag = document.createDocumentFragment();
  const list = onPage();
  list.forEach(c => frag.appendChild(renderSection(c)));
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "empty-page";
    p.textContent = "Nog niets op deze pagina. Maak een sectie met + in de kolom.";
    frag.appendChild(p);
  }
  wrap.replaceChildren(frag);
  restoreFocus(focus);
}

// ---------------------------------------------------------------- notities (notes.js → notities.html)
// Twee delen, net als op de site: "structuur" (blokken; schrijf gewone tekst, zie notes-view.js voor
// punten, inspringen, # kopjes en [ ] vinkjes) en "rommel" (losse teksten onder elkaar).
// Tekst typen slaat op zonder de pagina opnieuw te tekenen, zodat je cursor blijft waar hij is.

const NV = window.NotesView;
const NOTES_STRUCTUUR = false; // voor nu alleen rommel; de blokken blijven bewaard in notes.js
let junkDraft = null; // de rommel die je nu aan het schrijven bent

function autosize(ta) {
  ta.style.height = "auto";
  ta.style.height = ta.scrollHeight + 2 + "px";
}

// één stap terug per keer typen in een veld
function typing(el, apply) {
  let snap = false;
  el.addEventListener("focus", () => { snap = false; });
  el.addEventListener("input", () => {
    if (!snap) { pushUndo(); snap = true; }
    apply();
    scheduleSave();
  });
}

function notesNav(list) {
  if (NOTES_STRUCTUUR) notes.blokken.forEach((b, i) => {
    const it = document.createElement("div");
    it.className = "nav-item";
    it.innerHTML = `<span class="t">${esc(b.title || "zonder titel")}</span><span class="n">${pad(i + 1)}</span>`;
    it.onclick = () => document.getElementById("note-" + i)?.scrollIntoView({ behavior: "smooth", block: "start" });
    list.appendChild(it);
  });
  const r = document.createElement("div");
  r.className = "nav-item";
  r.innerHTML = `<span class="t">rommel</span><span class="n">${notes.rommel.length || ""}</span>`;
  r.onclick = () => document.getElementById("rommel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  list.appendChild(r);
  const add = document.createElement("div");
  add.className = "nav-item add";
  add.textContent = NOTES_STRUCTUUR ? "+ nieuw blok" : "+ schrijf iets";
  add.onclick = addBlock;
  list.appendChild(add);
}

function renderNotes() {
  junkDraft = null;
  const wrap = $("#archief");
  if (!notesOk) {
    wrap.innerHTML = `<section class="theme notes"><h2 class="theme-title">notities</h2>
      <p class="theme-text">De editor is bijgewerkt, maar draait nog met de oude versie op de achtergrond.
      Druk op ⌘R (of stop de app met ⌘Q en open hem opnieuw) om notities te kunnen schrijven.</p></section>`;
    return;
  }
  wrap.innerHTML = `
    <section class="theme notes">
      <h2 class="theme-title">notities</h2>
      <div class="notes-part" id="structuur"${NOTES_STRUCTUUR ? "" : " hidden"}>
        <h3 class="notes-kop">structuur <span>${notes.blokken.length}</span>
          <em class="notes-hint">een regel = een punt · twee spaties ervoor = eronder · # kopje · [ ] vinkje</em></h3>
        <div class="note-grid"></div>
      </div>
      <div class="notes-part" id="rommel">
        <h3 class="notes-kop">rommel <span class="junk-count">${notes.rommel.length}</span></h3>
        <div class="junk"></div>
      </div>
    </section>`;
  const grid = $(".note-grid", wrap);
  if (NOTES_STRUCTUUR) notes.blokken.forEach((b, i) => grid.appendChild(noteBlock(b, i)));
  const add = document.createElement("button");
  add.className = "note-add";
  add.textContent = "+ blok";
  add.onclick = addBlock;
  grid.appendChild(add);
  const junk = $(".junk", wrap);
  notes.rommel.forEach(r => junk.appendChild(junkItem(r)));
  junk.appendChild(junkNew());
}

function addBlock() {
  if (!NOTES_STRUCTUUR) { // alleen rommel: naar het schrijfvak onderaan
    const ta = $(".junk-new textarea");
    if (ta) { ta.scrollIntoView({ behavior: "smooth", block: "center" }); ta.focus(); }
    return;
  }
  change(() => { notes.blokken.push({ title: "", text: "" }); });
  const last = document.getElementById("note-" + (notes.blokken.length - 1));
  if (last) {
    last.scrollIntoView({ behavior: "smooth", block: "center" });
    $(".note-title", last).focus();
  }
}

function noteBlock(b, i) {
  const el = document.createElement("article");
  el.className = "note";
  el.id = "note-" + i;
  el.innerHTML = `
    <div class="note-head"><span class="note-nr">${pad(i + 1)}</span><button class="note-x" title="Blok weghalen (⌘Z zet hem terug)">×</button></div>
    <h3 class="note-title" contenteditable="plaintext-only" spellcheck="false" data-ph="titel…"></h3>
    <div class="note-body" title="Klik om te schrijven"></div>
    <textarea class="note-src" spellcheck="false" hidden placeholder="schrijf…&#10;  ingesprongen = eronder&#10;# kopje&#10;[ ] vinkje"></textarea>`;
  const title = $(".note-title", el), body = $(".note-body", el), ta = $(".note-src", el);
  title.textContent = b.title;
  typing(title, () => {
    b.title = title.innerText.replace(/\n/g, " ").trim();
    const t = document.querySelectorAll("#navList .nav-item .t")[i];
    if (t) t.textContent = b.title || "zonder titel";
  });
  title.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); edit(); }
    if (e.key === "Escape") title.blur();
  });

  const show = () => {
    body.innerHTML = b.text.trim() ? NV.lines(b.text) : `<p class="note-empty">klik om te schrijven…</p>`;
  };
  const edit = () => {
    body.hidden = true;
    ta.hidden = false;
    ta.value = b.text;
    autosize(ta);
    ta.focus();
  };
  show();
  body.addEventListener("click", e => {
    if (e.target.closest("a")) return; // een link gaat gewoon open
    const box = e.target.closest(".nl-box");
    if (box) { // afvinken
      pushUndo();
      b.text = NV.toggle(b.text, +box.closest("li").dataset.line);
      scheduleSave();
      show();
      return;
    }
    edit();
  });
  typing(ta, () => { b.text = ta.value; autosize(ta); });
  ta.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); ta.blur(); }
    if (e.key === "Tab") { e.preventDefault(); indentLines(ta, e.shiftKey); }
  });
  ta.addEventListener("blur", () => {
    ta.hidden = true;
    body.hidden = false;
    show();
  });
  $(".note-x", el).onclick = () => {
    change(() => notes.blokken.splice(notes.blokken.indexOf(b), 1));
    toast("Blok weggehaald — ⌘Z zet hem terug");
  };
  return el;
}

// Tab: de regels (van de selectie) een stap inspringen; ⇧Tab: terug
function indentLines(ta, out) {
  const v = ta.value;
  const start = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
  let end = v.indexOf("\n", ta.selectionEnd);
  if (end < 0) end = v.length;
  const block = v.slice(start, end);
  const next = block.split("\n").map(l => (out ? l.replace(/^ {1,2}|^\t/, "") : "  " + l)).join("\n");
  ta.setRangeText(next, start, end, "select");
  if (!next.includes("\n")) ta.setSelectionRange(start + next.length, start + next.length);
  ta.dispatchEvent(new Event("input"));
}

function junkItem(r) {
  const el = document.createElement("div");
  el.className = "junk-item";
  el.innerHTML = `<time>${esc(NV.when(r.date))}</time><div class="junk-t" contenteditable="plaintext-only" spellcheck="false"></div>`;
  const t = $(".junk-t", el);
  t.textContent = r.text;
  typing(t, () => { r.text = t.innerText.replace(/\n+$/, ""); });
  t.addEventListener("keydown", e => { if (e.key === "Escape") t.blur(); });
  t.addEventListener("blur", () => { // leeggemaakt = weg
    if (r.text.trim()) return;
    const i = notes.rommel.indexOf(r);
    if (i >= 0) { notes.rommel.splice(i, 1); scheduleSave(); }
    el.remove();
    countJunk();
  });
  return el;
}

function countJunk() {
  const c = $("#rommel .junk-count");
  if (c) c.textContent = notes.rommel.length;
}

// onderaan: gewoon beginnen met typen. ⌘↵ (of ergens anders klikken) en het staat erbij.
function junkNew() {
  const el = document.createElement("div");
  el.className = "junk-item junk-new";
  el.innerHTML = `<time>nu</time><textarea class="junk-ta" rows="3" spellcheck="false" placeholder="schrijf hier wat je maar wilt…  (⌘↵: het volgende)"></textarea>`;
  const ta = $("textarea", el);
  typing(ta, () => {
    if (!junkDraft) {
      junkDraft = { date: NV.now(), text: "" };
      notes.rommel.push(junkDraft);
      $("time", el).textContent = NV.when(junkDraft.date);
      countJunk();
    }
    junkDraft.text = ta.value.replace(/\s+$/, "");
    autosize(ta);
  });
  const finish = again => {
    const r = junkDraft;
    junkDraft = null;
    if (!r) return;
    if (!r.text.trim()) {
      notes.rommel.splice(notes.rommel.indexOf(r), 1);
      scheduleSave();
      ta.value = "";
      $("time", el).textContent = "nu";
      countJunk();
      return;
    }
    const fresh = junkNew();
    el.replaceWith(junkItem(r), fresh);
    if (again) $("textarea", fresh).focus();
  };
  ta.addEventListener("keydown", e => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); finish(true); }
    if (e.key === "Escape") ta.blur();
  });
  ta.addEventListener("blur", () => finish(false));
  return el;
}

// ---------------------------------------------------------------- de index als kijkdoos

function showIndex(on) {
  const v = $("#indexView");
  $("#archief").hidden = on;
  v.hidden = !on;
  $("#dropPage").hidden = !on;
  document.body.classList.toggle("on-index", on);
  if (on && (!v.getAttribute("src") || v.dataset.stale)) {
    delete v.dataset.stale;
    v.setAttribute("src", "/index.html?t=" + Date.now());
  }
}

function reloadIndexView() {
  const v = $("#indexView");
  if (!v.getAttribute("src")) return;
  if (v.hidden) v.dataset.stale = "1";
  else v.setAttribute("src", "/index.html?t=" + Date.now());
}

function pickModel() {
  const inp = $("#modelInput");
  inp.value = "";
  inp.onchange = () => inp.files[0] && createPage(inp.files[0]);
  inp.click();
}

function slugify(s) {
  return s.trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

// een 3D-model wordt een nieuwe pagina, met het model als zwevend object op de index
async function createPage(file) {
  if (!/\.(stl|obj|glb)$/i.test(file.name)) return toast("Sleep een .stl, .obj of .glb (een 3D-model) om een pagina te maken.", true);
  const base = file.name.replace(/\.(stl|obj|glb)$/i, "").replace(/[_]+/g, " ");
  const label = (prompt("Naam van de nieuwe pagina:", base) || "").trim();
  if (!label) return;
  let slug = slugify(label) || "pagina";
  const taken = s => pageOrder().includes(s) || RESERVED.includes(s) || Object.keys(PAGES).includes(s);
  for (let i = 2; taken(slug); i++) slug = `${slugify(label) || "pagina"}-${i}`;
  try {
    await api("newpage", { slug, label });
    toast(`Model uploaden…${file.size > 12e6 ? " (groot model: de index laadt dan wat trager)" : ""}`);
    const r = await xhrUpload(new URLSearchParams({ folder: "images/objects", sub: slug, name: file.name }).toString(), file, () => {});
    const round = n => Math.round(n * 100) / 100;
    change(() => {
      objs.push({ model: r.path, link: slug + ".html", label, start: [round(0.08 + Math.random() * 0.7), round(0.1 + Math.random() * 0.6)] });
      cols.push({ slug: uniqueSlug(slug), page: slug, title: label, question: "", text: "", folder: "images/" + slug, images: [], links: [] });
    });
    toast(`Pagina “${label}” gemaakt — het object zweeft nu op de index. Klik links op “${label}” om beelden toe te voegen.`);
  } catch (e) {
    toast("Nieuwe pagina maken mislukt: " + e.message, true);
  }
}

function editObject(i) {
  const o = objs[i];
  const el = sheet(`
    <h2>${esc(o.label || o.link)}</h2>
    <p>Zwevend object op de index: <b>${esc(o.model.split("/").pop())}</b>, linkt naar <b>${esc(o.link)}</b>.</p>
    <label>naam (zie je als je erover gaat)<input id="olabel" value="${esc(o.label || "")}"></label>
    <div class="buttons">
      <button id="odel">Van de index halen</button>
      <button id="oglass">${o.glass ? "Maak metaal" : "Maak glas"}</button>
      <button class="go" id="ook">Klaar</button>
    </div>`);
  el.querySelector("#ook").onclick = () => {
    const v = el.querySelector("#olabel").value.trim();
    if (v && v !== o.label) change(() => { objs[i].label = v; });
    closeSheet();
  };
  el.querySelector("#oglass").onclick = () => {
    change(() => { if (objs[i].glass) delete objs[i].glass; else objs[i].glass = true; });
    closeSheet();
  };
  el.querySelector("#odel").onclick = () => {
    if (!confirm(`“${o.label}” van de index halen?\n\nDe pagina zelf blijft bestaan; ⌘Z zet het object terug.`)) return;
    change(() => { objs.splice(i, 1); });
    closeSheet();
  };
}

function captureFocus() {
  const a = document.activeElement;
  if (!a || !a.isContentEditable) return null;
  const sec = a.closest(".theme");
  return sec ? { slug: sec.dataset.slug, key: a.dataset.field || a.dataset.link } : null;
}

function restoreFocus(f) {
  if (!f) return;
  const sec = document.getElementById("sec-" + f.slug);
  const el = sec && sec.querySelector(`[data-field="${f.key}"], [data-link="${f.key}"]`);
  if (!el) return;
  el.focus();
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(false);
  const s = getSelection();
  s.removeAllRanges();
  s.addRange(r);
}

function renderSection(c) {
  const sec = document.createElement("section");
  sec.className = "theme";
  sec.id = "sec-" + c.slug;
  sec.dataset.slug = c.slug;
  sec.innerHTML = `
    <div class="sec-head">
      <div class="sec-tools">
        ${isChars(c) ? `<button data-act="group">+ groep</button>${c.notes ? "" : `<button data-act="notes">+ notities</button>`}` : `<button data-act="files">+ beelden</button>`}
        <button data-act="link">+ link</button>
        ${c.question ? "" : `<button data-act="question">+ vraag</button>`}
        ${c.text ? "" : `<button data-act="text">+ tekst</button>`}
        ${isChars(c) ? "" : `<button data-act="html">+ html</button>
        <button data-act="order" title="Waar nieuwe beelden in deze sectie komen">nieuwe ${newFirst(c) ? "bovenaan" : "onderaan"}</button>`}
        <button data-act="delete" class="del">verwijder</button>
      </div>
      <h2 class="theme-title" data-field="title" contenteditable="plaintext-only" spellcheck="false"></h2>
    </div>
    <p class="theme-q" data-field="question" data-ph="vraag…" contenteditable="plaintext-only"></p>
    <p class="theme-text" data-field="text" data-ph="tekst…" contenteditable="plaintext-only"></p>
    <div class="gallery" data-kind="images"></div>`;
  sec.querySelector(".theme-title").textContent = c.title;
  sec.querySelector(".theme-q").textContent = c.question || "";
  sec.querySelector(".theme-text").textContent = c.text || "";
  ["question", "text"].forEach(k => { if (shown.has(c.slug + "." + k)) sec.querySelector(`[data-field="${k}"]`).classList.add("show"); });
  sec.querySelectorAll("[data-field]").forEach(el => bindText(el, c.slug, el.dataset.field));

  sec.querySelector(".sec-tools").onclick = e => {
    const act = e.target.dataset && e.target.dataset.act;
    if (!act) return;
    if (act === "files") pickFiles(files => uploadFiles(c.slug, files, null));
    if (act === "link") {
      if (isChars(c)) {
        const qd = sec.querySelector(".qd-url");
        if (qd) { qd.scrollIntoView({ behavior: "smooth", block: "center" }); qd.focus(); }
      } else {
        const url = prompt("Plak het webadres (https://…):");
        if (url && url.trim()) addLink(c.slug, url.trim());
      }
    }
    if (act === "question" || act === "text") {
      shown.add(c.slug + "." + act);
      const el = sec.querySelector(`[data-field="${act}"]`);
      el.classList.add("show");
      el.focus();
    }
    if (act === "html") {
      pickFiles(async files => {
        for (const f of files) {
          if (!isHtml(f.name)) { toast(`${f.name} is geen .html-bestand`, true); continue; }
          try {
            const r = await xhrUpload(new URLSearchParams({ folder: c.folder, sub: subFor(c), name: f.name }).toString(), f, () => {});
            change(() => { const s = bySlug(c.slug); (s.embeds ||= []).push({ title: f.name.replace(/\.html?$/i, ""), url: r.path }); });
          } catch (e2) { toast(`${f.name}: ${e2.message}`, true); }
        }
      });
    }
    if (act === "order") {
      localStorage.setItem("archief-newfirst:" + c.slug, newFirst(c) ? "0" : "1");
      render();
    }
    if (act === "delete") deleteSection(c.slug);
    if (act === "group") {
      change(() => bySlug(c.slug).sections.push({ title: "", text: "", characters: [] }));
      focusField(c.slug, `g.${bySlug(c.slug).sections.length - 1}.title`);
    }
    if (act === "notes") {
      change(() => { bySlug(c.slug).notes = { title: "Wat opvalt", items: [["", ""]] }; });
      focusField(c.slug, "note.0.0");
    }
  };

  // beelden; bij de karakters per groep een raster met de karakters (zie renderChars)
  const grid = sec.querySelector(".gallery");
  if (isChars(c)) grid.replaceWith(renderChars(c));
  else {
    const seen = {};
    c.images.forEach((f, i) => {
      seen[f] = (seen[f] || 0) + 1;
      const cell = cellFor(c, f, seen[f]);
      cell.dataset.idx = i;
      cell.querySelector("figcaption .nr").textContent = pad(i + 1, 3);
      const url = (c.imageLinks && c.imageLinks[f]) || "";
      cell.classList.toggle("has-link", !!url);
      const lk = cell.querySelector(".cell-link");
      lk.textContent = url ? domain(url) : "+ link";
      lk.title = url ? `${url}\nKlik om te veranderen of weg te halen` : "Link op dit beeld zetten (bijv. naar het werk van de kunstenaar)";
      cell.classList.remove("dragging", "sel");
      grid.appendChild(cell);
    });
    busy.filter(b => b.slug === c.slug).forEach(b => grid.appendChild(busyCell(b)));
    bindGalleryDrop(grid, "images");
  }

  // eigen html in de pagina (zoals op de site)
  if (c.embeds && c.embeds.length) {
    const eg = document.createElement("div");
    eg.className = "embed-gallery";
    c.embeds.forEach((m, i) => {
      const fig = document.createElement("figure");
      fig.className = "embed";
      fig.innerHTML = `
        <div class="embed-frame"><iframe src="${fileUrl(m.url)}" loading="lazy" title="${esc(m.title)}"></iframe></div>
        <figcaption><span>${esc(m.url)}</span><button>× weghalen</button></figcaption>`;
      fig.querySelector("button").onclick = () => change(() => {
        const s = bySlug(c.slug);
        s.embeds.splice(i, 1);
        if (!s.embeds.length) delete s.embeds;
      });
      eg.appendChild(fig);
    });
    sec.appendChild(eg);
  }

  // links onderaan, in een eigen rij (zoals op de site; bij karakters staat de leeslijst al in renderChars)
  const links = c.links || [];
  if (links.length && !isChars(c)) {
    const lg = document.createElement("div");
    lg.className = "gallery link-gallery";
    lg.dataset.kind = "links";
    links.forEach((l, i) => lg.appendChild(linkCell(c, l, i)));
    bindGalleryDrop(lg, "links");
    sec.appendChild(lg);
  }

  // bestanden die ergens anders op de sectie vallen: toevoegen aan de beelden
  sec.addEventListener("dragover", e => {
    if (e.dataTransfer.types.includes("Files") || e.dataTransfer.types.includes("text/uri-list")) e.preventDefault();
  });
  sec.addEventListener("drop", async e => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    const files = await filesFromDrop(e.dataTransfer);
    if (files.length) return uploadFiles(c.slug, files, null);
    const url = urlFromDrop(e.dataTransfer);
    if (url) {
      if (isChars(c)) quickAddLinks(c.slug, url, "", getQuickTarget(c));
      else addLink(c.slug, url);
    }
  });
  return sec;
}

// tekst aanpassen in de pagina zelf
function bindText(el, slug, key) {
  let snap = false;
  el.addEventListener("focus", () => { snap = false; });
  el.addEventListener("keydown", e => {
    if (key === "title" && e.key === "Enter") { e.preventDefault(); el.blur(); }
    if (e.key === "Escape") el.blur();
  });
  el.addEventListener("input", () => {
    if (!snap) { pushUndo(); snap = true; }
    const c = bySlug(slug);
    if (!c) return;
    c[key] = el.innerText.replace(/\n+$/, "");
    if (key === "title") {
      const t = document.querySelector(`.nav-item[data-slug="${CSS.escape(slug)}"] .t`);
      if (t) t.textContent = c.title || slug;
    }
    scheduleSave();
  });
  el.addEventListener("blur", () => {
    if ((key === "question" || key === "text") && !el.textContent.trim()) {
      shown.delete(slug + "." + key);
      el.textContent = "";
      el.classList.remove("show");
      const c = bySlug(slug);
      if (c && c[key]) { c[key] = ""; scheduleSave(); }
    }
  });
}

// ---------------------------------------------------------------- karakters (karakters.html)
// Een sectie met "sections" is het onderzoek naar de karakters: groepen met karakters, en "notes" ("Wat opvalt").
// Je bewerkt het zoals het op de site staat: per groep een raster, onder elk beeld de naam met de blauwe link
// (de eerste bron), wie het maakte, de uitleg en de bronnen. "images" van de sectie is altijd de lijst van alle
// beelden van de karakters, op volgorde: die gebruikt alles.html, en bij publiceren weet de editor zo welke
// bestanden nog gebruikt worden.

const isChars = c => !!c && Array.isArray(c.sections);
const charFiles = c => c.sections.flatMap(g => (g.characters || []).flatMap(k => (k.images || []).map(b => b.file)));
const syncChars = c => { c.images = charFiles(c); };
const fixUrl = v => { v = (v || "").trim(); return v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? "https://" + v : v; };
let mouseChar = null; // het karakter onder je muis (voor plakken): { slug, key }
let mouseGroup = null; // de groep (of leeslijst) onder je muis: { slug, gi?, reading? }

// inklapstand, weergave en filter voor karakters bewaren tussen het opnieuw tekenen door
let charFold = new Set();
try { charFold = new Set(JSON.parse(localStorage.getItem("archief-char-fold") || "[]")); } catch { /* leeg */ }
let charView = localStorage.getItem("archief-char-view") || "grid";
let charFilter = "";
let charReadingTag = "";

function saveCharFold() {
  try { localStorage.setItem("archief-char-fold", JSON.stringify([...charFold])); } catch { /* stil */ }
}
function getQuickTarget(c) {
  const saved = localStorage.getItem("archief-char-target") || "reading";
  if (saved === "reading") return "reading";
  const m = /^g:(\d+)$/.exec(saved);
  if (m && c.sections[+m[1]]) return saved;
  return "reading";
}
function setQuickTarget(v) {
  try { localStorage.setItem("archief-char-target", v); } catch { /* stil */ }
}

// haalt een of meer webadressen uit geplakte of getypte tekst; losse tekst ervoor/erna wordt titel of notitie
function parseQuickInput(raw) {
  const text = (raw || "").trim();
  if (!text) return { urls: [], rest: "" };
  const urlRe = /(?:https?:\/\/[^\s<>"']+|(?:www\.|[a-z0-9-]+\.(?:com|nl|be|org|net|io|ai|co|uk|de|fr|ch|edu|gov|app|dev|design|art|news|substack\.com|medium\.com|wikipedia\.org)\b)[^\s<>"']*)/gi;
  const found = [];
  let rest = text;
  for (const m of text.matchAll(urlRe)) {
    const clean = m[0].replace(/[),.;:!?]+$/, "");
    if (!clean) continue;
    found.push(fixUrl(clean));
    rest = rest.replace(m[0], " ");
  }
  rest = rest.replace(/\s+/g, " ").trim().replace(/^[-–—:|]+|[-–—:|]+$/g, "").trim();
  return { urls: [...new Set(found)], rest };
}

// haalt op de achtergrond de paginatitel op, zonder iets te blokkeren of bestanden op schijf te maken
function fetchMetaInBg(url, onTitle) {
  api("link", { url, metaOnly: true }).then(r => {
    const t = (r && r.title || "").trim();
    if (t) onTitle(t);
  }).catch(() => { /* stil: het domein staat er al */ });
}

// zet een link snel bij de leeslijst of in een groep, en haalt op de achtergrond de paginatitel op
function quickAddLinks(slug, rawUrl, extraNote = "", target = "reading", tag = "") {
  const c = bySlug(slug);
  if (!c) return 0;
  const { urls, rest } = parseQuickInput(rawUrl);
  if (!urls.length) {
    toast("Plak of typ een geldig webadres (bijv. https://… of site.nl/artikel).", true);
    return 0;
  }
  const customNote = (extraNote || "").trim();
  const useCustomAsTitle = urls.length === 1 && !customNote && !!rest;
  const addedRefs = [];

  if (target === "reading") {
    charFold.delete("reading");
    saveCharFold();
    change(() => {
      const s = bySlug(slug);
      s.links ||= [];
      urls.forEach(url => {
        const placeholder = useCustomAsTitle ? rest : domain(url);
        const item = { title: placeholder, url, image: "" };
        if (tag) item.tag = tag;
        if (customNote) item.note = customNote;
        else if (rest && !useCustomAsTitle) item.note = rest;
        s.links.unshift(item);
        addedRefs.push({ item, url, placeholder, needsTitle: !useCustomAsTitle });
      });
    });
    toast(urls.length === 1 ? "Link toegevoegd aan Bronnen & leeslijst" : `${urls.length} links toegevoegd aan Bronnen & leeslijst`);
  } else {
    const gi = +target.slice(2);
    if (!c.sections[gi]) return 0;
    charFold.delete("g:" + gi);
    saveCharFold();
    const gTitle = c.sections[gi].title || `groep ${gi + 1}`;
    change(() => {
      const s = bySlug(slug);
      const g = s.sections[gi];
      g.links ||= [];
      urls.forEach(url => {
        const placeholder = useCustomAsTitle ? rest : domain(url);
        const item = { title: placeholder, url };
        if (customNote) item.note = customNote;
        else if (rest && !useCustomAsTitle) item.note = rest;
        g.links.push(item);
        addedRefs.push({ item, url, placeholder, needsTitle: !useCustomAsTitle });
      });
    });
    toast(urls.length === 1 ? `Link toegevoegd aan “${gTitle}”` : `${urls.length} links toegevoegd aan “${gTitle}”`);
  }

  // paginatitel op de achtergrond invullen (als de gebruiker hem intussen niet zelf heeft aangepast)
  addedRefs.forEach(({ item, url, placeholder, needsTitle }) => {
    if (!needsTitle) return;
    fetchMetaInBg(url, realTitle => {
      if (item.title !== placeholder) return;
      item.title = realTitle;
      scheduleSave();
      // bijwerken in beeld zonder de focus of scroll kwijt te raken
      document.querySelectorAll(`[data-link-url="${CSS.escape(url)}"]`).forEach(el => {
        if (document.activeElement !== el && el.textContent === placeholder) el.textContent = realTitle;
      });
    });
  });
  return urls.length;
}

// zijbalk voor karakters: directe sprong naar Wat opvalt, elke groep (ook sleepdoel voor links!) en de leeslijst
function charsNav(list, c) {
  const slug = c.slug;
  const jump = (navKey, id) => {
    if (charFold.has(navKey)) {
      charFold.delete(navKey);
      saveCharFold();
      render();
    }
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  if (c.notes) {
    const it = document.createElement("div");
    it.className = "nav-item";
    it.dataset.nav = "notes";
    it.innerHTML = `<span class="t">${esc(c.notes.title || "Wat opvalt")}</span><span class="n">${(c.notes.items || []).length || ""}</span>`;
    it.onclick = () => jump("notes", "char-notes");
    list.appendChild(it);
  }

  c.sections.forEach((g, gi) => {
    const n = (g.characters || []).length + (g.links || []).length;
    const it = document.createElement("div");
    it.className = "nav-item";
    it.draggable = true;
    it.dataset.nav = "g:" + gi;
    it.innerHTML = `<span class="t">${esc(g.title || "zonder naam")}</span><span class="n">${n || ""}</span>`;
    it.title = `${g.title || "zonder naam"}\nKlik om erheen te gaan · sleep om groepen te ordenen · sleep een link uit je browser hierop`;
    it.onclick = () => jump("g:" + gi, "char-grp-" + gi);

    it.addEventListener("dragstart", e => {
      dragSrc = { kind: "chargroup", slug, gi };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(gi));
    });
    it.addEventListener("dragend", () => { dragSrc = null; clearMarks(); });
    it.addEventListener("dragover", e => {
      const hasUrl = !dragSrc && (e.dataTransfer.types.includes("text/uri-list") || e.dataTransfer.types.includes("text/plain"));
      const isGrp = dragSrc && dragSrc.kind === "chargroup" && dragSrc.slug === slug;
      if (!hasUrl && !isGrp) return;
      e.preventDefault();
      e.stopPropagation();
      clearMarks();
      if (isGrp) {
        const r = it.getBoundingClientRect();
        showCaret(it, e.clientY > r.top + r.height / 2, true);
      } else {
        it.classList.add("drop-into");
      }
    });
    it.addEventListener("dragleave", () => it.classList.remove("drop-into"));
    it.addEventListener("drop", e => {
      e.preventDefault();
      e.stopPropagation();
      const r = it.getBoundingClientRect();
      const after = e.clientY > r.top + r.height / 2;
      clearMarks();
      const src = dragSrc;
      dragSrc = null;
      if (src && src.kind === "chargroup") {
        if (src.gi === gi) return;
        let to = gi + (after ? 1 : 0);
        if (src.gi < to) to--;
        if (to === src.gi) return;
        return change(() => {
          const s = bySlug(slug);
          const [moved] = s.sections.splice(src.gi, 1);
          s.sections.splice(to, 0, moved);
          syncChars(s);
        });
      }
      const url = urlFromDrop(e.dataTransfer);
      if (url) quickAddLinks(slug, url, "", "g:" + gi);
    });
    list.appendChild(it);
  });

  const rd = document.createElement("div");
  rd.className = "nav-item";
  rd.dataset.nav = "reading";
  rd.innerHTML = `<span class="t">Bronnen &amp; leeslijst</span><span class="n">${(c.links || []).length || ""}</span>`;
  rd.title = "Bronnen & leeslijst · sleep een link uit je browser hierop";
  rd.onclick = () => jump("reading", "char-reading");
  rd.addEventListener("dragover", e => {
    if (!dragSrc && (e.dataTransfer.types.includes("text/uri-list") || e.dataTransfer.types.includes("text/plain"))) {
      e.preventDefault();
      e.stopPropagation();
      rd.classList.add("drop-into");
    }
  });
  rd.addEventListener("dragleave", () => rd.classList.remove("drop-into"));
  rd.addEventListener("drop", e => {
    e.preventDefault();
    e.stopPropagation();
    rd.classList.remove("drop-into");
    const url = urlFromDrop(e.dataTransfer);
    if (url) quickAddLinks(slug, url, "", "reading");
  });
  list.appendChild(rd);

  const add = document.createElement("div");
  add.className = "nav-item add";
  add.textContent = "+ nieuwe groep";
  add.onclick = () => {
    change(() => bySlug(slug).sections.push({ title: "", text: "", characters: [], links: [] }));
    focusField(slug, `g.${bySlug(slug).sections.length - 1}.title`);
  };
  list.appendChild(add);
}

// een karakter aanwijzen met groep en plek ("2.5"); de naam erbij om het terug te vinden als er intussen iets verschoof
function charRef(c, key) {
  const [gi, ki] = key.split(".").map(Number), k = c.sections[gi] && c.sections[gi].characters[ki];
  return k ? { gi, ki, name: k.name } : null;
}
function charAt(c, ref) {
  if (!c || !ref) return null;
  const k = c.sections[ref.gi] && c.sections[ref.gi].characters[ref.ki];
  if (k && k.name === ref.name) return k;
  for (const g of c.sections) for (const x of g.characters) if (x.name === ref.name) return x;
  return k || null;
}
function keyOf(c, k) {
  for (let gi = 0; gi < c.sections.length; gi++) {
    const ki = c.sections[gi].characters.indexOf(k);
    if (ki >= 0) return `${gi}.${ki}`;
  }
  return "";
}
function charOfFile(c, f) {
  for (const g of c.sections) for (const k of g.characters) if ((k.images || []).some(b => b.file === f)) return k;
  return null;
}
function dropCharFile(c, f) {
  for (const g of c.sections) for (const k of g.characters) {
    const i = (k.images || []).findIndex(b => b.file === f);
    if (i >= 0) return void k.images.splice(i, 1);
  }
}

// een tekstveld: typen slaat op zonder de pagina opnieuw te tekenen; één stap terug per keer typen
function charField(el, slug, get, set, line) {
  el.contentEditable = "plaintext-only";
  el.spellcheck = false;
  el.textContent = get(bySlug(slug)) || "";
  let snap = false;
  el.addEventListener("focus", () => { snap = false; });
  el.addEventListener("keydown", e => {
    if (e.key === "Escape" || (line && e.key === "Enter")) { e.preventDefault(); el.blur(); }
  });
  el.addEventListener("input", () => {
    const c = bySlug(slug);
    if (!c) return;
    if (!snap) { pushUndo(); snap = true; }
    set(c, el.innerText.replace(/\n+$/, ""));
    scheduleSave();
  });
}

function focusField(slug, key, all) {
  const sec = document.getElementById("sec-" + slug);
  const el = sec && sec.querySelector(`[data-field="${key}"]`);
  if (!el) return;
  el.scrollIntoView({ block: "nearest" });
  el.focus();
  const r = document.createRange();
  r.selectNodeContents(el);
  if (!all) r.collapse(false);
  const s = getSelection();
  s.removeAllRanges();
  s.addRange(r);
}

// de beelden blijven bewaard tussen het tekenen door, zodat ze niet knipperen
const charMediaCache = new Map();
function charMedia(c, f) {
  const path = `${c.folder}/${f}`;
  let el = charMediaCache.get(path);
  if (!el) {
    el = document.createElement(isVideo(f) ? "video" : "img");
    if (isVideo(f)) Object.assign(el, { autoplay: true, muted: true, loop: true, playsInline: true, preload: "metadata" });
    else Object.assign(el, { alt: "", loading: "lazy" });
    el.className = "floater";
    el.draggable = false;
    el.src = fileUrl(path);
    el.addEventListener("error", () => { const cell = el.closest(".cell"); if (cell) cell.classList.add("char-missing"); el.title = "ontbreekt: " + f; });
    charMediaCache.set(path, el);
  }
  return el;
}

function applyEditorCharFilter(box) {
  const q = charFilter.trim().toLowerCase();
  box.querySelectorAll(".char-section").forEach(sec => {
    if (sec.classList.contains("char-reading")) {
      let shown = 0;
      sec.querySelectorAll(".char-reading-item").forEach(it => {
        const ok = (!charReadingTag || it.dataset.tag === charReadingTag) && (!q || it.dataset.search.includes(q));
        it.classList.toggle("char-hidden", !ok);
        if (ok) shown++;
      });
      sec.classList.toggle("char-hidden", !!q && !shown);
      return;
    }
    if (!q) {
      sec.classList.remove("char-hidden");
      sec.querySelectorAll("[data-search]").forEach(el => el.classList.remove("char-hidden"));
      return;
    }
    const headMatch = (sec.querySelector("h3")?.textContent || "").toLowerCase().includes(q)
      || (sec.querySelector(".char-intro")?.textContent || "").toLowerCase().includes(q);
    let shown = 0;
    sec.querySelectorAll("[data-search]").forEach(el => {
      const ok = headMatch || el.dataset.search.includes(q);
      el.classList.toggle("char-hidden", !ok);
      if (ok) shown++;
    });
    sec.classList.toggle("char-hidden", !headMatch && !shown);
    if (headMatch || shown) sec.classList.remove("collapsed");
  });
}

function renderChars(c) {
  const slug = c.slug;
  // klopt de lijst met beelden niet (bijv. data.js met de hand aangepast), dan wordt hij hier rechtgezet
  const flat = charFiles(c);
  if (flat.length !== c.images.length || flat.some((f, i) => f !== c.images[i])) { c.images = flat; scheduleSave(); }

  const box = document.createElement("div");
  box.className = "chars" + (charView === "list" ? " view-list" : "");

  // snelle link-balk (sticky bovenaan): link plakken → Enter, meteen opgeslagen
  const curTarget = getQuickTarget(c);
  const qd = document.createElement("div");
  qd.className = "quick-drop glass";
  qd.innerHTML = `
    <div class="qd-row">
      <input class="qd-url" type="text" placeholder="Plak link(s) of typ een adres… (Enter)" spellcheck="false" autocomplete="off">
      <input class="qd-note" type="text" placeholder="korte notitie (optioneel)…" spellcheck="false" autocomplete="off">
      <select class="qd-target" aria-label="Waar komt de link?">
        <option value="reading"${curTarget === "reading" ? " selected" : ""}>Bronnen &amp; leeslijst</option>
        ${c.sections.map((g, gi) => `<option value="g:${gi}"${curTarget === "g:" + gi ? " selected" : ""}>Groep: ${esc(g.title || "Groep " + (gi + 1))}</option>`).join("")}
      </select>
      <button type="button" class="qd-go">+ voeg toe</button>
    </div>
    <div class="qd-meta">
      <div class="char-controls">
        <input class="char-filter" type="search" value="${esc(charFilter)}" placeholder="filter op naam of bron…" aria-label="Filter karakters en bronnen">
        <span class="char-seg" role="group" aria-label="weergave">
          <button type="button" data-view="grid"${charView !== "list" ? ' class="on"' : ""}>Raster</button>
          <button type="button" data-view="list"${charView === "list" ? ' class="on"' : ""}>Lijst</button>
        </span>
        <button type="button" class="char-ctrl-btn" data-fold="toggle">Inklappen</button>
        <button type="button" class="char-ctrl-btn" data-add-grp="1">+ groep</button>
      </div>
      <span class="qd-hint">⌘V of sleep een link direct op een groep, karakter of de zijbalk</span>
    </div>`;

  const qdUrl = qd.querySelector(".qd-url");
  const qdNote = qd.querySelector(".qd-note");
  const qdTarget = qd.querySelector(".qd-target");
  qdTarget.onchange = () => setQuickTarget(qdTarget.value);
  const submitQuick = () => {
    const raw = qdUrl.value.trim();
    if (!raw) { qdUrl.focus(); return; }
    const n = quickAddLinks(slug, raw, qdNote.value, qdTarget.value);
    if (n) {
      requestAnimationFrame(() => {
        const fresh = document.querySelector(`#sec-${CSS.escape(slug)} .qd-url`);
        if (fresh) fresh.focus();
      });
    }
  };
  qd.querySelector(".qd-go").onclick = submitQuick;
  [qdUrl, qdNote].forEach(inp => inp.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); submitQuick(); }
    if (e.key === "Escape") inp.blur();
  }));
  // een link direct op de balk laten vallen
  qd.addEventListener("dragover", e => {
    if (!dragSrc && (e.dataTransfer.types.includes("text/uri-list") || e.dataTransfer.types.includes("text/plain"))) {
      e.preventDefault();
      e.stopPropagation();
      qd.classList.add("over");
    }
  });
  qd.addEventListener("dragleave", e => { if (!qd.contains(e.relatedTarget)) qd.classList.remove("over"); });
  qd.addEventListener("drop", e => {
    if (dragSrc) return;
    e.preventDefault();
    e.stopPropagation();
    qd.classList.remove("over");
    const url = urlFromDrop(e.dataTransfer);
    if (url) quickAddLinks(slug, url, qdNote.value, qdTarget.value);
  });

  qd.querySelector(".char-filter").addEventListener("input", e => {
    charFilter = e.target.value;
    applyEditorCharFilter(box);
  });
  qd.querySelectorAll("[data-view]").forEach(btn => {
    btn.onclick = () => {
      charView = btn.dataset.view;
      try { localStorage.setItem("archief-char-view", charView); } catch { /* stil */ }
      box.classList.toggle("view-list", charView === "list");
      qd.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("on", b === btn));
    };
  });
  qd.querySelector("[data-add-grp]").onclick = () => {
    change(() => bySlug(slug).sections.push({ title: "", text: "", characters: [], links: [] }));
    focusField(slug, `g.${bySlug(slug).sections.length - 1}.title`);
  };
  box.appendChild(qd);

  const allNavKeys = [];
  const bindFold = (sec, navKey) => {
    allNavKeys.push(navKey);
    if (charFold.has(navKey)) sec.classList.add("collapsed");
    const btn = sec.querySelector(".char-sec-toggle");
    if (!btn) return;
    btn.setAttribute("aria-expanded", !charFold.has(navKey));
    btn.onclick = () => {
      const closed = sec.classList.toggle("collapsed");
      btn.setAttribute("aria-expanded", !closed);
      if (closed) charFold.add(navKey); else charFold.delete(navKey);
      saveCharFold();
      syncFoldBtn();
    };
  };

  // "Wat opvalt": korte notities naast elkaar
  if (c.notes) {
    const ns = document.createElement("section");
    ns.className = "char-section char-notes";
    ns.id = "char-notes";
    ns.dataset.nav = "notes";
    ns.innerHTML = `
      <div class="grp-head">
        <button type="button" class="char-sec-toggle" aria-label="Klap in of uit"><i>▾</i></button>
        <h3 data-field="notes.title" data-ph="kopje…"></h3>
        <span class="char-sec-count">${(c.notes.items || []).length}</span>
        <div class="grp-tools"><button data-act="note">+ notitie</button></div>
      </div>
      <div class="char-body-wrap"><div class="char-grid"></div></div>`;
    charField(ns.querySelector("h3"), slug, s => s.notes.title, (s, v) => { s.notes.title = v; }, true);
    const grid = ns.querySelector(".char-grid");
    (c.notes.items || []).forEach((it, i) => {
      const p = document.createElement("p");
      p.className = "char-note";
      p.dataset.search = `${it[0] || ""} ${it[1] || ""}`.toLowerCase();
      p.innerHTML = `<b data-field="note.${i}.0" data-ph="kort…"></b> <span data-field="note.${i}.1" data-ph="uitleg…"></span><button class="note-x" title="Notitie weghalen">×</button>`;
      charField(p.querySelector("b"), slug, s => s.notes.items[i][0], (s, v) => { s.notes.items[i][0] = v; }, true);
      charField(p.querySelector("span"), slug, s => s.notes.items[i][1], (s, v) => { s.notes.items[i][1] = v; });
      p.querySelector(".note-x").onclick = () => change(() => {
        const s = bySlug(slug);
        s.notes.items.splice(i, 1);
        if (!s.notes.items.length) delete s.notes; // terug met "+ notities" boven de sectie
      });
      grid.appendChild(p);
    });
    ns.querySelector('[data-act="note"]').onclick = () => {
      charFold.delete("notes");
      saveCharFold();
      change(() => { (bySlug(slug).notes.items ||= []).push(["", ""]); });
      focusField(slug, `note.${bySlug(slug).notes.items.length - 1}.0`);
    };
    bindFold(ns, "notes");
    box.appendChild(ns);
  }

  // per groep een raster + compacte tekstkaarten + snelle groepslinks
  let nr = 0, idx = 0;
  c.sections.forEach((g, gi) => {
    const chars = g.characters || [];
    const glinks = g.links || [];
    const countParts = [];
    if (chars.length) countParts.push(`${chars.length}`);
    if (glinks.length) countParts.push(`${glinks.length} ${glinks.length === 1 ? "link" : "links"}`);

    const sec = document.createElement("section");
    sec.className = "char-section";
    sec.id = "char-grp-" + gi;
    sec.dataset.nav = "g:" + gi;
    sec.dataset.gi = gi;
    sec.innerHTML = `
      <div class="grp-head">
        <button type="button" class="char-sec-toggle" aria-label="Klap in of uit"><i>▾</i></button>
        <h3 data-field="g.${gi}.title" data-ph="naam van de groep…"></h3>
        ${countParts.length ? `<span class="char-sec-count">${esc(countParts.join(" · "))}</span>` : ""}
        <div class="grp-tools">
          <button data-act="char">+ karakter</button>
          ${gi ? `<button data-act="up" title="Groep een plek omhoog">↑</button>` : ""}
          ${gi < c.sections.length - 1 ? `<button data-act="down" title="Groep een plek omlaag">↓</button>` : ""}
          <button data-act="group">+ groep eronder</button>
          <button data-act="del" class="del">verwijder groep</button>
        </div>
      </div>
      <p class="char-intro" data-field="g.${gi}.text" data-ph="uitleg bij deze groep…"></p>
      <div class="char-body-wrap"></div>`;

    charField(sec.querySelector("h3"), slug, s => s.sections[gi].title, (s, v) => {
      s.sections[gi].title = v;
      const navT = document.querySelector(`.nav-item[data-nav="g:${gi}"] .t`);
      if (navT) navT.textContent = v || "zonder naam";
      const opt = qdTarget.querySelector(`option[value="g:${gi}"]`);
      if (opt) opt.textContent = "Groep: " + (v || "Groep " + (gi + 1));
    }, true);
    charField(sec.querySelector(".char-intro"), slug, s => s.sections[gi].text, (s, v) => { s.sections[gi].text = v; });

    const addCharToGroup = () => {
      charFold.delete("g:" + gi);
      saveCharFold();
      change(() => bySlug(slug).sections[gi].characters.push({ name: "", by: "", text: "", images: [], sources: [] }));
      focusField(slug, `k.${gi}.${bySlug(slug).sections[gi].characters.length - 1}.name`);
    };

    sec.querySelector(".grp-tools").onclick = e => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act === "char") addCharToGroup();
      if (act === "up" || act === "down") change(() => {
        const s = bySlug(slug), L = s.sections, j = gi + (act === "up" ? -1 : 1);
        [L[gi], L[j]] = [L[j], L[gi]];
        syncChars(s);
      });
      if (act === "group") {
        change(() => bySlug(slug).sections.splice(gi + 1, 0, { title: "", text: "", characters: [], links: [] }));
        focusField(slug, `g.${gi + 1}.title`);
      }
      if (act === "del") {
        const n = g.characters.length + (g.links || []).length;
        if (n && !confirm(`De groep “${g.title || "zonder naam"}” met ${n} items verwijderen?\n\nJe kunt dit terugzetten met ⌘Z.`)) return;
        change(() => { const s = bySlug(slug); s.sections.splice(gi, 1); syncChars(s); });
      }
    };

    const body = sec.querySelector(".char-body-wrap");
    const withImg = [];
    const noImg = [];
    chars.forEach((k, ki) => {
      nr++;
      const imgs = k.images || [];
      if (imgs.length) {
        imgs.forEach((b, n) => withImg.push({ ki, nr, n, idx: idx++ }));
      } else {
        noImg.push({ ki, nr });
      }
    });

    if (withImg.length) {
      const grid = document.createElement("div");
      grid.className = "gallery";
      grid.dataset.kind = "images";
      withImg.forEach(item => {
        grid.appendChild(charCell(c, gi, item.ki, item.nr, item.n, item.idx));
        const k = chars[item.ki];
        if (item.n === (k.images || []).length - 1) {
          busy.filter(b => b.slug === slug && b.ch === `${gi}.${item.ki}`).forEach(b => grid.appendChild(busyCell(b)));
        }
      });
      body.appendChild(grid);
    }

    if (noImg.length) {
      const tgrid = document.createElement("div");
      tgrid.className = "char-text-grid";
      noImg.forEach(item => {
        tgrid.appendChild(charCell(c, gi, item.ki, item.nr, -1, -1));
        busy.filter(b => b.slug === slug && b.ch === `${gi}.${item.ki}`).forEach(b => tgrid.appendChild(busyCell(b)));
      });
      body.appendChild(tgrid);
    }

    // links binnen deze groep + snelle inline invoer
    body.appendChild(renderGroupLinks(c, gi));

    // nieuw karakter toevoegen aan deze groep
    const addRow = document.createElement("div");
    addRow.className = "char-add-row";
    const add = document.createElement("button");
    add.className = "char-add";
    add.textContent = "+ karakter";
    add.onclick = addCharToGroup;
    addRow.appendChild(add);
    body.appendChild(addRow);

    // een link direct op deze groep slepen → komt bij de links van deze groep
    sec.addEventListener("dragover", e => {
      if (dragSrc) return;
      if (e.dataTransfer.types.includes("text/uri-list") || e.dataTransfer.types.includes("text/plain")) {
        e.preventDefault();
        e.stopPropagation();
        sec.classList.add("drop-into");
      }
    });
    sec.addEventListener("dragleave", e => { if (!sec.contains(e.relatedTarget)) sec.classList.remove("drop-into"); });
    sec.addEventListener("drop", e => {
      if (dragSrc || e.defaultPrevented) return;
      const url = urlFromDrop(e.dataTransfer);
      if (!url) return;
      e.preventDefault();
      e.stopPropagation();
      sec.classList.remove("drop-into");
      quickAddLinks(slug, url, "", "g:" + gi);
    });

    bindFold(sec, "g:" + gi);
    box.appendChild(sec);
  });

  // gestructureerde leeslijst & algemene bronnen (c.links)
  const reading = renderCharReading(c, box);
  bindFold(reading, "reading");
  box.appendChild(reading);

  // alles inklappen / uitklappen knop
  const foldBtn = qd.querySelector('[data-fold="toggle"]');
  const syncFoldBtn = () => {
    const allClosed = allNavKeys.length > 0 && allNavKeys.every(k => charFold.has(k));
    foldBtn.textContent = allClosed ? "Uitklappen" : "Inklappen";
  };
  foldBtn.onclick = () => {
    const close = !allNavKeys.every(k => charFold.has(k));
    box.querySelectorAll(".char-section[data-nav]").forEach(sec => {
      const k = sec.dataset.nav;
      sec.classList.toggle("collapsed", close);
      const b = sec.querySelector(".char-sec-toggle");
      if (b) b.setAttribute("aria-expanded", !close);
      if (close) charFold.add(k); else charFold.delete(k);
    });
    saveCharFold();
    syncFoldBtn();
  };
  syncFoldBtn();
  applyEditorCharFilter(box);

  return box;
}

// inline linklijst per groep (bijv. voor "Operatie muse" of losse artikelen bij een groep)
function renderGroupLinks(c, gi) {
  const slug = c.slug, g = c.sections[gi], glinks = g.links || [];
  const wrap = document.createElement("div");
  wrap.className = "char-glinks";
  if (glinks.length) {
    wrap.innerHTML = `<p class="char-glinks-head">Links (${glinks.length})</p>`;
  }
  glinks.forEach((l, li) => {
    const row = document.createElement("div");
    row.className = "char-glink editing-row";
    row.dataset.search = `${l.title || ""} ${l.url || ""} ${l.note || ""}`.toLowerCase();
    row.innerHTML = `
      <span class="gl-title" data-field="gl.${gi}.${li}.title" data-link-url="${esc(l.url)}" data-ph="titel…"></span>
      <a class="gl-open" href="${esc(l.url)}" target="_blank" rel="noopener" title="${esc(l.url)}">${esc(domain(l.url))} ↗</a>
      <button type="button" class="gl-url-btn" title="Webadres aanpassen">adres</button>
      <span class="gl-actions">
        <select class="gl-move" aria-label="Verplaats link">
          <option value="">verplaats…</option>
          <option value="reading">Leeslijst</option>
          ${c.sections.map((og, oyi) => oyi === gi ? "" : `<option value="g:${oyi}">${esc(og.title || "Groep " + (oyi + 1))}</option>`).join("")}
        </select>
        <button type="button" data-act="promote" title="Maak hier een karakter van in deze groep">→ karakter</button>
        <button type="button" class="gl-x" data-act="del" title="Link weghalen">×</button>
      </span>
      <span class="gl-note" data-field="gl.${gi}.${li}.note" data-ph="korte notitie…"></span>`;
    charField(row.querySelector(".gl-title"), slug, s => s.sections[gi].links[li].title, (s, v) => { s.sections[gi].links[li].title = v; }, true);
    charField(row.querySelector(".gl-note"), slug, s => s.sections[gi].links[li].note || "", (s, v) => {
      if (v) s.sections[gi].links[li].note = v;
      else delete s.sections[gi].links[li].note;
    });
    row.querySelector(".gl-url-btn").onclick = () => {
      const v = prompt("Webadres van deze link:", l.url);
      if (v == null || !fixUrl(v) || fixUrl(v) === l.url) return;
      change(() => { bySlug(slug).sections[gi].links[li].url = fixUrl(v); });
    };
    row.querySelector(".gl-move").onchange = e => {
      const dest = e.target.value;
      if (!dest) return;
      change(() => {
        const s = bySlug(slug);
        const [moved] = s.sections[gi].links.splice(li, 1);
        if (!s.sections[gi].links.length) delete s.sections[gi].links;
        if (dest === "reading") {
          (s.links ||= []).unshift({ title: moved.title || domain(moved.url), url: moved.url, image: "", ...(moved.note ? { note: moved.note } : {}) });
        } else {
          const tgi = +dest.slice(2);
          (s.sections[tgi].links ||= []).push(moved);
        }
      });
      toast("Link verplaatst");
    };
    row.querySelector('[data-act="promote"]').onclick = () => {
      change(() => {
        const s = bySlug(slug);
        const [moved] = s.sections[gi].links.splice(li, 1);
        if (!s.sections[gi].links.length) delete s.sections[gi].links;
        s.sections[gi].characters.push({
          name: moved.title || domain(moved.url),
          by: "",
          text: moved.note || "",
          images: [],
          sources: [[moved.title || domain(moved.url), moved.url]],
        });
      });
      toast("Omgezet naar een karakter in deze groep");
    };
    row.querySelector('[data-act="del"]').onclick = () => {
      change(() => {
        const s = bySlug(slug);
        s.sections[gi].links.splice(li, 1);
        if (!s.sections[gi].links.length) delete s.sections[gi].links;
      });
      toast("Link weggehaald", false, true);
    };
    wrap.appendChild(row);
  });

  // snelle inline invoer onderaan de groep (zonder popup)
  const addBar = document.createElement("div");
  addBar.className = "char-glink-add";
  addBar.innerHTML = `
    <input class="gl-in-url" type="text" placeholder="+ plak link in deze groep… (Enter)" spellcheck="false" autocomplete="off">
    <input class="gl-in-note" type="text" placeholder="notitie (optioneel)" spellcheck="false" autocomplete="off">
    <button type="button">+</button>`;
  const uInp = addBar.querySelector(".gl-in-url");
  const nInp = addBar.querySelector(".gl-in-note");
  const go = () => {
    if (!uInp.value.trim()) { uInp.focus(); return; }
    const n = quickAddLinks(slug, uInp.value, nInp.value, "g:" + gi);
    if (n) {
      requestAnimationFrame(() => {
        const fresh = document.querySelector(`#char-grp-${gi} .gl-in-url`);
        if (fresh) fresh.focus();
      });
    }
  };
  addBar.querySelector("button").onclick = go;
  [uInp, nInp].forEach(inp => inp.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); go(); }
    if (e.key === "Escape") inp.blur();
  }));
  wrap.appendChild(addBar);
  return wrap;
}

// gestructureerde leeslijst & algemene bronnen op karakters (c.links)
function renderCharReading(c, box) {
  const slug = c.slug, links = c.links || [];
  const tags = [...new Set(links.map(l => (l.tag || "").trim()).filter(Boolean))];
  if (charReadingTag && !tags.includes(charReadingTag)) charReadingTag = "";

  const rs = document.createElement("section");
  rs.className = "char-section char-reading";
  rs.id = "char-reading";
  rs.dataset.nav = "reading";
  rs.innerHTML = `
    <div class="grp-head">
      <button type="button" class="char-sec-toggle" aria-label="Klap in of uit"><i>▾</i></button>
      <h3>Bronnen &amp; leeslijst</h3>
      <span class="char-sec-count">${links.length}</span>
    </div>
    <div class="char-body-wrap">
      <div class="char-reading-add">
        <input class="rl-in-url" type="text" placeholder="+ plak link in leeslijst… (Enter)" spellcheck="false" autocomplete="off">
        <input class="rl-in-note" type="text" placeholder="korte notitie (optioneel)" spellcheck="false" autocomplete="off">
        <select class="rl-in-tag" aria-label="Categorie">
          <option value="">geen label</option>
          <option value="artikel">artikel</option>
          <option value="theorie">theorie</option>
          <option value="verzameling">verzameling</option>
        </select>
        <button type="button">+ voeg toe</button>
      </div>
      ${tags.length ? `<div class="char-reading-tags"><button type="button" class="char-tag-btn${!charReadingTag ? " on" : ""}" data-tag="">alles (${links.length})</button>${tags.map(t => `<button type="button" class="char-tag-btn${charReadingTag === t ? " on" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
      <div class="char-reading-list"></div>
    </div>`;

  const uInp = rs.querySelector(".rl-in-url");
  const nInp = rs.querySelector(".rl-in-note");
  const tSel = rs.querySelector(".rl-in-tag");
  const addReading = () => {
    if (!uInp.value.trim()) { uInp.focus(); return; }
    const n = quickAddLinks(slug, uInp.value, nInp.value, "reading", tSel.value);
    if (n) {
      requestAnimationFrame(() => {
        const fresh = document.querySelector("#char-reading .rl-in-url");
        if (fresh) fresh.focus();
      });
    }
  };
  rs.querySelector(".char-reading-add button").onclick = addReading;
  [uInp, nInp].forEach(inp => inp.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); addReading(); }
    if (e.key === "Escape") inp.blur();
  }));

  rs.querySelectorAll(".char-tag-btn").forEach(btn => {
    btn.onclick = () => {
      charReadingTag = btn.dataset.tag;
      rs.querySelectorAll(".char-tag-btn").forEach(b => b.classList.toggle("on", b === btn));
      applyEditorCharFilter(box);
    };
  });

  const list = rs.querySelector(".char-reading-list");
  const knownTags = [...new Set(["artikel", "theorie", "verzameling", ...tags])];
  links.forEach((l, i) => {
    const item = document.createElement("article");
    item.className = "char-reading-item ed";
    item.draggable = true;
    item.dataset.idx = i;
    item.dataset.tag = (l.tag || "").trim();
    item.dataset.search = `${l.title || ""} ${l.url || ""} ${l.tag || ""} ${l.note || ""}`.toLowerCase();
    const where = l.download ? l.url.split("/").pop() : domain(l.url);
    item.innerHTML = `
      <div class="char-reading-thumb pick${l.image ? "" : " empty"}" title="${l.image ? "Klik om een ander beeld te kiezen" : "Kies een voorbeeldbeeld (of sleep er een op)"}">${l.image ? `<img src="${fileUrl(l.image)}" alt="" loading="lazy" draggable="false">` : "+"}</div>
      <div class="char-reading-body">
        <span class="char-reading-title" data-field="rl.${i}.title" data-link-url="${esc(l.url)}" data-ph="titel…"></span>
        <div class="char-reading-meta">
          <a href="${esc(l.url)}" target="_blank" rel="noopener" title="${esc(l.url)}">${esc(where)} ↗</a>
          <button type="button" class="rl-url-btn" title="Webadres aanpassen">adres</button>
          <select class="rl-tag" aria-label="Label">
            <option value="">geen label</option>
            ${knownTags.map(t => `<option value="${esc(t)}"${(l.tag || "") === t ? " selected" : ""}>${esc(t)}</option>`).join("")}
          </select>
          <span class="rl-actions">
            <select class="gl-move" aria-label="Verplaats naar groep">
              <option value="">→ groep…</option>
              ${c.sections.map((g, gi) => `<option value="g:${gi}">${esc(g.title || "Groep " + (gi + 1))}</option>`).join("")}
            </select>
            <button type="button" class="del" title="Link weghalen">×</button>
          </span>
        </div>
        <p class="char-reading-note" data-field="rl.${i}.note" data-ph="korte notitie…"></p>
      </div>`;

    const titleEl = item.querySelector(".char-reading-title");
    const noteEl = item.querySelector(".char-reading-note");
    charField(titleEl, slug, s => s.links[i].title, (s, v) => { s.links[i].title = v; }, true);
    charField(noteEl, slug, s => s.links[i].note || "", (s, v) => {
      if (v) s.links[i].note = v;
      else delete s.links[i].note;
    });
    [titleEl, noteEl].forEach(el => {
      el.addEventListener("mousedown", () => { item.draggable = false; });
      el.addEventListener("blur", () => { item.draggable = true; });
    });

    const thumb = item.querySelector(".char-reading-thumb");
    thumb.onclick = () => pickFiles(files => setLinkImage(slug, i, files[0]));
    thumb.addEventListener("dragover", e => { if (!dragSrc && e.dataTransfer.types.includes("Files")) { e.preventDefault(); e.stopPropagation(); } });
    thumb.addEventListener("drop", async e => {
      if (dragSrc) return;
      e.preventDefault();
      e.stopPropagation();
      const f = (await filesFromDrop(e.dataTransfer))[0];
      if (f) setLinkImage(slug, i, f);
    });

    item.querySelector(".rl-url-btn").onclick = () => {
      const v = prompt("Webadres van deze link:", l.url);
      if (v == null || !fixUrl(v) || fixUrl(v) === l.url) return;
      change(() => { bySlug(slug).links[i].url = fixUrl(v); });
    };
    item.querySelector(".rl-tag").onchange = e => {
      const v = e.target.value;
      change(() => {
        const L = bySlug(slug).links[i];
        if (v) L.tag = v;
        else delete L.tag;
      });
    };
    item.querySelector(".gl-move").onchange = e => {
      if (!e.target.value) return;
      const tgi = +e.target.value.slice(2);
      change(() => {
        const s = bySlug(slug);
        const [moved] = s.links.splice(i, 1);
        (s.sections[tgi].links ||= []).push({ title: moved.title, url: moved.url, ...(moved.note ? { note: moved.note } : {}) });
      });
      toast(`Verplaatst naar “${c.sections[tgi].title || "groep"}”`);
    };
    item.querySelector(".del").onclick = () => {
      change(() => bySlug(slug).links.splice(i, 1));
      toast("Link weggehaald", false, true);
    };

    // volgorde slepen binnen de leeslijst
    item.addEventListener("dragstart", e => {
      dragSrc = { kind: "reading", slug, idx: i };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", l.url);
      requestAnimationFrame(() => item.classList.add("dragging"));
    });
    item.addEventListener("dragend", () => { item.classList.remove("dragging"); dragSrc = null; clearMarks(); });
    item.addEventListener("dragover", e => {
      if (!dragSrc || dragSrc.kind !== "reading" || dragSrc.slug !== slug) return;
      e.preventDefault();
      e.stopPropagation();
      const r = item.getBoundingClientRect();
      showCaret(item, e.clientY > r.top + r.height / 2, true);
    });
    item.addEventListener("drop", e => {
      if (!dragSrc || dragSrc.kind !== "reading" || dragSrc.slug !== slug) return;
      e.preventDefault();
      e.stopPropagation();
      const r = item.getBoundingClientRect();
      const after = e.clientY > r.top + r.height / 2;
      const from = dragSrc.idx;
      dragSrc = null;
      clearMarks();
      moveLink(slug, from, i + (after ? 1 : 0));
    });
    list.appendChild(item);
  });

  // link op de leeslijst laten vallen
  rs.addEventListener("dragover", e => {
    if (!dragSrc && (e.dataTransfer.types.includes("text/uri-list") || e.dataTransfer.types.includes("text/plain"))) {
      e.preventDefault();
      e.stopPropagation();
      rs.classList.add("drop-into");
    }
  });
  rs.addEventListener("dragleave", e => { if (!rs.contains(e.relatedTarget)) rs.classList.remove("drop-into"); });
  rs.addEventListener("drop", e => {
    if (dragSrc || e.defaultPrevented) return;
    const url = urlFromDrop(e.dataTransfer);
    if (!url) return;
    e.preventDefault();
    e.stopPropagation();
    rs.classList.remove("drop-into");
    quickAddLinks(slug, url, "", "reading");
  });

  return rs;
}

// één vak: een beeld van een karakter (n), of een compacte tekstkaart als het karakter nog geen beeld heeft (n = -1).
// Onder het eerste vak van een karakter staan wie het maakte, de uitleg, de bronnen en de knoppen.
function charCell(c, gi, ki, nr, n, idx) {
  const slug = c.slug, key = `${gi}.${ki}`, ch = s => s.sections[gi].characters[ki];
  const k = ch(c), b = n >= 0 ? k.images[n] : null, first = n <= 0, src = k.sources || [];
  const search = [k.name, k.by, k.text, ...src.flat()].join(" ").toLowerCase();
  const cell = document.createElement("figure");
  cell.className = "cell" + (b ? "" : " char-card") + (first ? " char" : "") + (src.length ? " has-link" : "");
  cell.dataset.k = key;
  cell.dataset.search = search;
  if (b) cell.dataset.idx = idx;
  cell.innerHTML = `
    ${b ? `<button class="cell-x" title="Dit beeld weghalen bij dit karakter">×</button>
    <div class="cell-img" draggable="true" title="Sleep naar een ander karakter · dubbelklik om groot te bekijken"></div>` : ""}
    <figcaption><span class="char-nr">${pad(nr)}</span><span class="k-name"${first ? ` data-field="k.${key}.name" data-ph="naam…"` : ""}></span>${src.length
      ? `<button class="char-link" title="${esc(src[0][1])}\nDe eerste bron, de blauwe link onder het beeld. Klik om het adres te veranderen.">${esc(domain(src[0][1]))}</button>` : ""}</figcaption>
    ${b ? `<p class="char-credit">beeld: <span data-field="b.${key}.${n}" data-ph="van wie…"></span><button class="char-url" title="${esc(b.url || "Waar het beeld vandaan komt")}">${b.url ? esc(domain(b.url)) : "+ origineel"}</button></p>` : ""}`;
  cell.querySelectorAll(".k-name:not([data-field])").forEach(el => { el.textContent = k.name || "naam"; });
  if (first) charField(cell.querySelector(".k-name[data-field]"), slug, s => ch(s).name, (s, v) => {
    ch(s).name = v;
    document.querySelectorAll(`#sec-${CSS.escape(slug)} [data-k="${key}"] .k-name:not([data-field])`).forEach(el => { el.textContent = v || "naam"; });
  }, true);
  const lk = cell.querySelector(".char-link");
  if (lk) lk.onclick = () => editSource(slug, key, 0);

  if (b) {
    const ci = cell.querySelector(".cell-img");
    ci.appendChild(charMedia(c, b.file));
    ci.ondblclick = () => openLook(slug, idx);
    ci.addEventListener("dragstart", e => {
      dragSrc = { kind: "charimg", slug, ref: charRef(bySlug(slug), key), n };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", b.file);
      requestAnimationFrame(() => cell.classList.add("dragging"));
    });
    ci.addEventListener("dragend", () => { cell.classList.remove("dragging"); dragSrc = null; clearMarks(); });
    cell.querySelector(".cell-x").onclick = e => {
      e.stopPropagation();
      change(() => { const s = bySlug(slug); ch(s).images.splice(n, 1); syncChars(s); });
      toast("Beeld weggehaald. Bij publiceren gaat het bestand naar de prullenbak.", false, true);
    };
    charField(cell.querySelector(".char-credit [data-field]"), slug, s => ch(s).images[n].credit, (s, v) => { ch(s).images[n].credit = v; }, true);
    cell.querySelector(".char-url").onclick = () => {
      const v = prompt("Adres van het originele beeld (https://…). Laat leeg om het weg te halen:", b.url || "");
      if (v == null || fixUrl(v) === (b.url || "")) return;
      change(() => { ch(bySlug(slug)).images[n].url = fixUrl(v); });
    };
  }

  if (first) {
    cell.insertAdjacentHTML("beforeend", `
      <div class="char-text">
        <p class="char-by" data-field="k.${key}.by" data-ph="wie, wat, wanneer…"></p>
        <p class="char-body" data-field="k.${key}.text" data-ph="uitleg…"></p>
        <p class="char-src">${src.map(([, url], j) => `<span class="src" data-j="${j}"><span class="src-label" data-field="s.${key}.${j}" data-link-url="${esc(url)}" data-ph="naam…"></span><a class="src-open" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(url)}">↗</a><button class="src-url" title="${esc(url)}\nKlik om het adres te veranderen">${esc(domain(url))}</button>${j
          ? `<button class="src-up" title="Maak dit de eerste bron (de blauwe link onder het beeld)">↑</button>` : ""}<button class="src-x" title="Bron weghalen">×</button></span>`).join("")}<button type="button" class="src-add">+ bron</button></p>
        <p class="char-tools">
          <button type="button" data-act="img">+ beeld</button>
          <button type="button" data-act="left" title="Een plek naar voren">←</button>
          <button type="button" data-act="right" title="Een plek naar achteren">→</button>
          ${c.sections.length > 1 ? `<select class="char-move" aria-label="Verplaats naar een andere groep">
            <option value="">groep…</option>
            ${c.sections.map((og, oyi) => oyi === gi ? "" : `<option value="${oyi}">${esc(og.title || "Groep " + (oyi + 1))}</option>`).join("")}
          </select>` : ""}
          <button type="button" data-act="del" class="del">verwijder</button>
        </p>
      </div>`);
    const t = cell.querySelector(".char-text");
    charField(t.querySelector(".char-by"), slug, s => ch(s).by, (s, v) => { ch(s).by = v; }, true);
    charField(t.querySelector(".char-body"), slug, s => ch(s).text, (s, v) => { ch(s).text = v; });
    t.querySelectorAll(".src").forEach(el => {
      const j = +el.dataset.j;
      charField(el.querySelector(".src-label"), slug, s => ch(s).sources[j][0], (s, v) => { ch(s).sources[j][0] = v; }, true);
      el.querySelector(".src-url").onclick = () => editSource(slug, key, j);
      el.querySelector(".src-x").onclick = () => change(() => { ch(bySlug(slug)).sources.splice(j, 1); });
      const up = el.querySelector(".src-up");
      if (up) up.onclick = () => change(() => { const L = ch(bySlug(slug)).sources; L.unshift(...L.splice(j, 1)); });
    });
    // inline bron toevoegen (zonder popup)
    const addBtn = t.querySelector(".src-add");
    addBtn.onclick = () => {
      const inp = document.createElement("input");
      inp.className = "src-inline";
      inp.placeholder = "plak link… (Enter)";
      inp.spellcheck = false;
      addBtn.replaceWith(inp);
      inp.focus();
      let done = false;
      const finish = commit => {
        if (done) return;
        done = true;
        const val = commit ? inp.value.trim() : "";
        if (val) {
          const { urls } = parseQuickInput(val);
          const ref = charRef(bySlug(slug), key);
          if (urls.length) urls.forEach(u => addSource(slug, ref, u, false));
          else addSource(slug, ref, val, false);
        } else {
          inp.replaceWith(addBtn);
        }
      };
      inp.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); finish(true); }
        if (e.key === "Escape") { e.preventDefault(); finish(false); }
      });
      inp.addEventListener("blur", () => finish(true));
    };

    const mv = t.querySelector(".char-move");
    if (mv) mv.onchange = e => {
      if (e.target.value === "") return;
      const tg = +e.target.value;
      change(() => {
        const s = bySlug(slug);
        const [moved] = s.sections[gi].characters.splice(ki, 1);
        s.sections[tg].characters.push(moved);
        syncChars(s);
      });
      toast(`Verplaatst naar “${c.sections[tg].title || "groep"}”`);
    };

    t.querySelector(".char-tools").onclick = e => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act === "img") pickFiles(files => addCharFiles(slug, charRef(bySlug(slug), key), files, null));
      if (act === "left" || act === "right") moveChar(slug, gi, ki, act === "left" ? -1 : 1);
      if (act === "del") {
        change(() => { const s = bySlug(slug); s.sections[gi].characters.splice(ki, 1); syncChars(s); });
        toast(`“${k.name || "naamloos"}” weggehaald.`, false, true);
      }
    };
  }

  // slepen: beelden (van je computer, van een website of van een ander karakter) komen bij dit karakter;
  // een webpagina wordt een bron
  cell.addEventListener("dragover", e => {
    const t = e.dataTransfer.types;
    const ok = dragSrc ? (dragSrc.kind === "charimg" && dragSrc.slug === slug) || dragSrc.kind === "image" : (t.includes("Files") || t.includes("text/uri-list"));
    if (!ok) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = dragSrc ? "move" : "copy";
    clearMarks();
    if (b) {
      const r = cell.getBoundingClientRect();
      showCaret(cell, e.clientX > r.left + r.width / 2);
    } else {
      cell.classList.add("drop-into");
    }
  });
  cell.addEventListener("dragleave", e => { if (!cell.contains(e.relatedTarget)) { cell.classList.remove("drop-into"); clearMarks(); } });
  cell.addEventListener("drop", async e => {
    e.preventDefault();
    e.stopPropagation();
    cell.classList.remove("drop-into");
    const r = cell.getBoundingClientRect();
    const at = b ? n + (e.clientX > r.left + r.width / 2 ? 1 : 0) : 0;
    clearMarks();
    const src = dragSrc;
    dragSrc = null;
    const ref = charRef(bySlug(slug), key);
    if (!ref) return;
    if (src && src.kind === "charimg") return moveCharImage(slug, src, ref, at);
    if (src && src.kind === "image") return moveImages(src.slug, src.idxs, slug, at, ref);
    const files = await filesFromDrop(e.dataTransfer);
    if (files.length) return addCharFiles(slug, ref, files, at);
    const url = urlFromDrop(e.dataTransfer);
    if (url) fetchCharImage(slug, ref, url, at);
  });
  return cell;
}

// een karakter een plek opschuiven; aan het begin of eind van een groep gaat het naar de groep ervoor of erna
function moveChar(slug, gi, ki, d) {
  const G = bySlug(slug).sections;
  let tg = gi, tk = ki + d;
  if (tk < 0) { tg = gi - 1; if (tg < 0) return; tk = G[tg].characters.length; }
  else if (tk >= G[gi].characters.length) { tg = gi + 1; if (tg >= G.length) return; tk = 0; }
  change(() => {
    const s = bySlug(slug);
    const [k] = s.sections[gi].characters.splice(ki, 1);
    s.sections[tg].characters.splice(tk, 0, k);
    syncChars(s);
  });
  toast(tg === gi ? "Verschoven" : `Verschoven naar “${G[tg].title || "de volgende groep"}”`);
}

function moveCharImage(slug, src, ref, at) {
  const c = bySlug(slug), from = charAt(c, src.ref), to = charAt(c, ref);
  if (!from || !to || !from.images[src.n]) return;
  if (from === to && (at === src.n || at === src.n + 1)) return;
  change(() => {
    const s = bySlug(slug), A = charAt(s, src.ref), B = charAt(s, ref);
    const [b] = A.images.splice(src.n, 1);
    if (A === B && src.n < at) at--;
    (B.images ||= []).splice(Math.min(at, B.images.length), 0, b);
    syncChars(s);
  });
}

function editSource(slug, key, j) {
  const old = charAt(bySlug(slug), charRef(bySlug(slug), key)).sources[j];
  if (!old) return;
  const v = prompt(`Adres van “${old[0]}” (https://…). Laat leeg om de bron weg te halen:`, old[1]);
  if (v == null || fixUrl(v) === old[1]) return;
  change(() => {
    const L = charAt(bySlug(slug), charRef(bySlug(slug), key)).sources;
    if (fixUrl(v)) L[j][1] = fixUrl(v);
    else L.splice(j, 1);
  });
}

// een bron erbij; haalt op de achtergrond de echte paginatitel op
function addSource(slug, ref, url, focus = true) {
  if (url == null) url = prompt("Adres van de bron (https://…):", "");
  url = fixUrl(url);
  if (!url) return;
  let field = "";
  let pair = null;
  const placeholder = domain(url);
  change(() => {
    const s = bySlug(slug), k = charAt(s, ref);
    if (!k) return;
    pair = [placeholder, url];
    (k.sources ||= []).push(pair);
    field = `s.${keyOf(s, k)}.${k.sources.length - 1}`;
  });
  if (focus && field) focusField(slug, field, true);
  if (pair) {
    fetchMetaInBg(url, realTitle => {
      if (pair[0] !== placeholder) return;
      pair[0] = realTitle;
      scheduleSave();
      document.querySelectorAll(`[data-link-url="${CSS.escape(url)}"]`).forEach(el => {
        if (document.activeElement !== el && el.textContent === placeholder) el.textContent = realTitle;
      });
    });
  }
}

async function addCharFiles(slug, ref, files, at) {
  const c = bySlug(slug);
  if (!c || !ref) return;
  const ok = files.filter(f => isImage(f.name) || isVideo(f.name));
  if (ok.length < files.length) toast("Bij een karakter kunnen alleen beelden en video's.", true);
  const jobs = ok.map(f => ({ slug, ch: `${ref.gi}.${ref.ki}`, name: f.name, pct: 0, file: f }));
  if (!jobs.length) return;
  busy.push(...jobs);
  render();
  let pos = at;
  for (const job of jobs) {
    try {
      const r = await xhrUpload(new URLSearchParams({ folder: c.folder, sub: subFor(c), name: job.file.name }).toString(), job.file, p => { job.pct = p; updateBusy(job); });
      busy.splice(busy.indexOf(job), 1);
      const p = pos == null ? null : pos++;
      change(() => {
        const s = bySlug(slug), k = charAt(s, ref);
        if (!k) return;
        const L = (k.images ||= []);
        L.splice(p == null ? L.length : Math.min(p, L.length), 0, { file: r.entry, credit: "", url: "" });
        syncChars(s);
      });
      if (r.warning) toast(r.warning, true);
    } catch (e) {
      busy.splice(busy.indexOf(job), 1);
      render();
      toast(`${job.name}: ${e.message}`, true);
    }
  }
}

// een adres: is het een beeld, dan wordt het opgehaald (met het adres als origineel); een webpagina wordt een bron
async function fetchCharImage(slug, ref, url, at) {
  const c = bySlug(slug);
  if (!c || !ref) return;
  const job = { slug, ch: `${ref.gi}.${ref.ki}`, name: url.split(/[?#]/)[0].split("/").pop().slice(0, 40) || "beeld", pct: 1 };
  busy.push(job);
  render();
  try {
    const r = await api("fetch", { url, folder: c.folder, sub: subFor(c) });
    busy.splice(busy.indexOf(job), 1);
    change(() => {
      const s = bySlug(slug), k = charAt(s, ref);
      if (!k) return;
      const L = (k.images ||= []);
      L.splice(at == null ? L.length : Math.min(at, L.length), 0, { file: r.entry, credit: "", url });
      syncChars(s);
    });
  } catch (e) {
    busy.splice(busy.indexOf(job), 1);
    render();
    if (e.status === 415) return addSource(slug, ref, url);
    toast("Beeld ophalen mislukt: " + e.message, true);
  }
}

// ---------------------------------------------------------------- beelden (blokken zoals op de site)

const cellCache = new Map();

function cellFor(c, f, n) {
  const key = `${c.slug}|${c.folder}/${f}#${n}`;
  let el = cellCache.get(key);
  if (!el) {
    el = makeCell(c, f);
    cellCache.set(key, el);
  }
  return el;
}

function makeCell(c, f) {
  const cell = document.createElement("figure");
  cell.className = "cell";
  cell.draggable = true;
  const path = `${c.folder}/${f}`;
  let media;
  if (isHtml(f)) media = `<iframe class="floater" src="${fileUrl(path)}" loading="lazy" scrolling="no"></iframe>`;
  else if (isVideo(f)) media = `<video class="floater" src="${fileUrl(path)}" autoplay muted loop playsinline preload="metadata" draggable="false"></video>`;
  else if (isPdf(f)) media = `<img class="floater" src="${fileUrl(`${c.folder}/pages/${f.replace(/\.(pdf|ai)$/i, "")}-1.jpg`)}" alt="" loading="lazy" draggable="false">`;
  else if (isImage(f)) media = `<img class="floater" src="${fileUrl(path)}" alt="" loading="lazy" draggable="false">`;
  else media = `<span class="link-empty">${esc(f.split("/").pop())}</span>`;
  const name = f.split("/").pop();
  cell.innerHTML = `
    <button class="cell-x" title="Uit het archief halen">×</button>
    <div class="cell-img">${media}</div>
    <figcaption><span class="nr"></span>${isPdf(f) ? " · pdf" : ""}<button class="cell-link"></button><span class="fname">${esc(name)}</span></figcaption>`;
  cell.title = `${name}\nKlik om te selecteren (⇧ of ⌘ voor meer) · sleep om te verplaatsen · dubbelklik of spatie om groot te bekijken`;

  const m = cell.querySelector("img, video");
  if (m) {
    m.addEventListener("error", () => {
      cell.classList.add("missing");
      cell.querySelector(".cell-img").textContent = "ontbreekt: " + f;
    });
  }
  cell.querySelector(".cell-x").onclick = e => {
    e.stopPropagation();
    removeImage(cell.closest(".theme").dataset.slug, +cell.dataset.idx);
  };
  cell.querySelector(".cell-link").onclick = e => {
    e.stopPropagation();
    setImageLink(cell.closest(".theme").dataset.slug, +cell.dataset.idx);
  };
  cell.addEventListener("click", e => {
    if (e.target.closest(".cell-x, .cell-link")) return;
    selectCell(cell.closest(".theme").dataset.slug, +cell.dataset.idx, e);
  });
  cell.ondblclick = e => { if (!e.target.closest(".cell-x")) openLook(cell.closest(".theme").dataset.slug, +cell.dataset.idx); };
  cell.addEventListener("dragstart", e => {
    const slug = cell.closest(".theme").dataset.slug, i = +cell.dataset.idx;
    // sleep je een geselecteerd beeld, dan gaat de hele selectie mee
    if (!(sel.slug === slug && sel.idx.has(i))) clearSel();
    dragSrc = { kind: "image", slug, idxs: sel.idx.size ? selected() : [i] };
    if (dragSrc.idxs.length > 1) {
      const badge = document.createElement("div");
      badge.className = "drag-badge";
      badge.textContent = `${dragSrc.idxs.length} beelden`;
      document.body.appendChild(badge);
      e.dataTransfer.setDragImage(badge, -8, -8);
      setTimeout(() => badge.remove());
    }
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", f);
    requestAnimationFrame(() => cell.classList.add("dragging"));
  });
  cell.addEventListener("dragend", () => {
    cell.classList.remove("dragging");
    dragSrc = null;
    clearMarks();
  });
  return cell;
}

function busyCell(b) {
  const el = document.createElement("figure");
  el.className = "cell busy-cell";
  el.innerHTML = `<div class="cell-img"><span class="bn">${esc(b.name)}</span><span class="bp"></span><span class="bar-p"></span></div><figcaption>&nbsp;</figcaption>`;
  b.el = el;
  updateBusy(b);
  return el;
}

function updateBusy(b) {
  if (!b.el) return;
  b.el.querySelector(".bp").textContent = b.pct < 1 ? `uploaden ${Math.round(b.pct * 100)}%` : "verkleinen…";
  b.el.querySelector(".bar-p").style.width = Math.round(b.pct * 100) + "%";
}

// slepen in een raster (beelden of links)
function bindGalleryDrop(grid, kind) {
  grid.addEventListener("dragover", e => {
    const t = e.dataTransfer.types;
    const ok = dragSrc ? dragSrc.kind === (kind === "images" ? "image" : "link") : (t.includes("Files") || t.includes("text/uri-list"));
    if (!ok) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = dragSrc ? "move" : "copy";
    grid.classList.add("over");
    clearMarks(grid);
    const cell = e.target.closest && e.target.closest(".cell[data-idx]");
    if (cell && grid.contains(cell)) {
      const r = cell.getBoundingClientRect();
      showCaret(cell, e.clientX > r.left + r.width / 2);
    } else {
      const cells = grid.querySelectorAll(".cell[data-idx]");
      if (cells.length) showCaret(cells[cells.length - 1], true);
    }
  });
  grid.addEventListener("dragleave", e => {
    if (!grid.contains(e.relatedTarget)) { grid.classList.remove("over"); clearMarks(); }
  });
  grid.addEventListener("drop", async e => {
    e.preventDefault();
    e.stopPropagation();
    grid.classList.remove("over");
    const slug = grid.closest(".theme").dataset.slug;
    const c = bySlug(slug);
    const cell = e.target.closest && e.target.closest(".cell[data-idx]");
    const total = kind === "images" ? c.images.length : (c.links || []).length;
    let at = total;
    if (cell && grid.contains(cell)) {
      const r = cell.getBoundingClientRect();
      at = +cell.dataset.idx + (e.clientX > r.left + r.width / 2 ? 1 : 0);
    }
    clearMarks();
    const src = dragSrc;
    dragSrc = null;
    if (src && src.kind === "image" && kind === "images") {
      if (src.slug === slug) return moveWithin(slug, src.idxs, at);
      return moveImages(src.slug, src.idxs, slug, at);
    }
    if (src && src.kind === "link" && kind === "links") {
      if (src.slug === slug) return moveLink(slug, src.idx, at);
      return change(() => {
        const [l] = bySlug(src.slug).links.splice(src.idx, 1);
        bySlug(slug).links.splice(at, 0, l);
      });
    }
    const files = await filesFromDrop(e.dataTransfer);
    if (files.length) return kind === "images" ? uploadFiles(slug, files, at) : uploadDownloads(slug, files);
    const url = urlFromDrop(e.dataTransfer);
    if (url) return kind === "images" ? fetchImage(slug, url, at) : addLink(slug, url);
  });
}

function clearMarks(except) {
  document.querySelectorAll(".drop-into").forEach(el => el.classList.remove("drop-into"));
  document.querySelectorAll(".gallery.over").forEach(g => { if (g !== except) g.classList.remove("over"); });
  $("#caret").hidden = true;
}

// de knipperende streep: verticaal tussen twee blokken, horizontaal tussen twee regels
function showCaret(el, after, horizontal) {
  const c = $("#caret");
  const r = el.getBoundingClientRect();
  c.classList.toggle("h", !!horizontal);
  if (horizontal) {
    c.style.left = r.left + "px";
    c.style.width = r.width + "px";
    c.style.top = (after ? r.bottom : r.top) - 2 + "px";
    c.style.height = "";
  } else {
    const gap = parseFloat(getComputedStyle(el.parentElement).columnGap) || 24;
    c.style.left = (after ? r.right + gap / 2 : r.left - gap / 2) - 2 + "px";
    c.style.top = r.top + "px";
    c.style.height = r.height + "px";
    c.style.width = "";
  }
  c.hidden = false;
}

// idxs: één of meer beelden (op volgorde); ze komen samen op plek "to"
function moveWithin(slug, idxs, to) {
  const old = bySlug(slug).images, go = new Set(idxs);
  const next = [...old.filter((_, i) => i < to && !go.has(i)), ...idxs.map(i => old[i]), ...old.filter((_, i) => i >= to && !go.has(i))];
  if (next.every((f, i) => f === old[i])) return;
  change(() => { bySlug(slug).images = next; });
}

function moveLink(slug, from, to) {
  if (to === from || to === from + 1) return;
  change(() => {
    const L = bySlug(slug).links;
    const [x] = L.splice(from, 1);
    L.splice(to > from ? to - 1 : to, 0, x);
  });
}

function dropPages(c, f) {
  if (c.images.includes(f)) return;
  for (const k of ["pages", "imageLinks"]) {
    if (c[k] && f in c[k]) {
      delete c[k][f];
      if (!Object.keys(c[k]).length) delete c[k];
    }
  }
}

// een link op een beeld: in data.js bij "imageLinks" (per bestandsnaam); op de site wordt het beeld blauw
function setImageLink(slug, i) {
  const c = bySlug(slug), f = c && c.images[i];
  if (!f) return;
  const old = (c.imageLinks && c.imageLinks[f]) || "";
  let v = prompt("Link op dit beeld (https://…). Laat leeg om de link weg te halen:", old);
  if (v == null) return;
  v = v.trim();
  if (v && !/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v;
  if (v === old) return;
  change(() => {
    const s = bySlug(slug);
    if (v) (s.imageLinks ||= {})[f] = v;
    else if (s.imageLinks) {
      delete s.imageLinks[f];
      if (!Object.keys(s.imageLinks).length) delete s.imageLinks;
    }
  });
}

function removeImage(slug, idx) { removeImages(slug, [idx]); }

function removeImages(slug, idxs) {
  change(() => {
    const c = bySlug(slug);
    if (isChars(c)) {
      idxs.map(i => c.images[i]).forEach(f => dropCharFile(c, f));
      return syncChars(c);
    }
    [...idxs].sort((x, y) => y - x).forEach(i => {
      const [f] = c.images.splice(i, 1);
      dropPages(c, f);
    });
  });
  toast(`${idxs.length === 1 ? "Beeld" : idxs.length + " beelden"} uit het archief gehaald. Bij publiceren gaat het bestand naar de prullenbak.`, false, true);
}

// into: een karakter ({ gi, ki, name }) als het naar de karakters gaat
async function moveImages(fromSlug, idxs, toSlug, at, into) {
  const a = bySlug(fromSlug);
  const b = bySlug(toSlug);
  if (!a || !b || a === b) return;
  if (isChars(b) && !into) return toast("Bij de karakters sleep je een beeld op het karakter zelf.", true);
  const moved = [];
  for (const f of idxs.map(i => a.images[i])) {
    if (into && !isImage(f) && !isVideo(f)) { toast(`${f.split("/").pop()}: bij een karakter kunnen alleen beelden en video's`, true); continue; }
    const pages = a.pages && a.pages[f];
    const link = a.imageLinks && a.imageLinks[f];
    let entry = f;
    if (a.folder !== b.folder) {
      // andere map: daar komt een kopie. Het oude bestand blijft staan tot je publiceert, zodat ⌘Z altijd werkt.
      try {
        entry = (await api("move", { fromFolder: a.folder, rel: f, toFolder: b.folder, toSub: subFor(b), pages: isPdf(f) ? (pages || 1) : 0, copy: true })).entry;
      } catch (e) {
        toast(`${f.split("/").pop()}: verplaatsen mislukt (${e.message})`, true);
        continue;
      }
    }
    moved.push({ f, entry, pages, link });
  }
  if (!moved.length || !bySlug(fromSlug) || !bySlug(toSlug)) return;
  change(() => {
    const A = bySlug(fromSlug);
    const B = bySlug(toSlug);
    moved.forEach(m => {
      if (isChars(A)) return dropCharFile(A, m.f);
      const i = A.images.indexOf(m.f);
      if (i >= 0) A.images.splice(i, 1);
      dropPages(A, m.f);
    });
    if (isChars(A)) syncChars(A);
    if (into) {
      const k = charAt(B, into);
      if (k) (k.images ||= []).splice(at == null ? k.images.length : Math.min(at, k.images.length), 0, ...moved.map(m => ({ file: m.entry, credit: "", url: m.link || "" })));
      return syncChars(B);
    }
    B.images.splice(at == null ? (newFirst(B) ? 0 : B.images.length) : Math.min(at, B.images.length), 0, ...moved.map(m => m.entry));
    moved.forEach(m => {
      if (m.pages) (B.pages ||= {})[m.entry] = m.pages;
      if (m.link) (B.imageLinks ||= {})[m.entry] = m.link;
    });
  });
  toast(`${moved.length === 1 ? "Verplaatst" : moved.length + " beelden verplaatst"} naar “${b.title}”`, false, true);
}

// ---------------------------------------------------------------- selecteren

let sel = { slug: "", idx: new Set(), last: -1 }; // altijd binnen één sectie
const selected = () => [...sel.idx].sort((a, b) => a - b);

function clearSel() {
  if (!sel.idx.size) return;
  sel = { slug: "", idx: new Set(), last: -1 };
  paintSel();
}

function selectCell(slug, i, e) {
  if (sel.slug !== slug) sel = { slug, idx: new Set(), last: -1 };
  if (e.shiftKey && sel.last >= 0) {
    for (let k = Math.min(sel.last, i); k <= Math.max(sel.last, i); k++) sel.idx.add(k);
  } else if (e.metaKey || e.ctrlKey) {
    sel.idx.has(i) ? sel.idx.delete(i) : sel.idx.add(i);
  } else {
    sel.idx = new Set(sel.idx.size === 1 && sel.idx.has(i) ? [] : [i]);
  }
  sel.last = i;
  paintSel();
}

function paintSel() {
  document.querySelectorAll("#archief .cell.sel").forEach(el => el.classList.remove("sel"));
  const n = sel.idx.size, bar = $("#selbar"), sec = n && document.getElementById("sec-" + sel.slug);
  bar.hidden = !sec;
  if (!sec) return;
  sel.idx.forEach(i => {
    const el = sec.querySelector(`.gallery[data-kind="images"] > .cell[data-idx="${i}"]`);
    if (el) el.classList.add("sel");
  });
  $("#selCount").textContent = n === 1 ? "1 beeld" : n + " beelden";
  // "verplaats naar": alle secties van alle pagina's
  $("#selMove").innerHTML = `<option value="">verplaats naar…</option>` + pageOrder().filter(p => p !== "index").map(p => {
    const list = cols.filter(c => pageOf(c) === p && c.slug !== sel.slug);
    return list.length ? `<optgroup label="${esc(pageName(p))}">${list.map(c => `<option value="${esc(c.slug)}">${esc(c.title || c.slug)}</option>`).join("")}</optgroup>` : "";
  }).join("");
}

// ---------------------------------------------------------------- groot bekijken (dubbelklik of spatie)

let look = null; // { slug, i, p }

function openLook(slug, i) {
  look = { slug, i, p: 1 };
  if (document.activeElement) document.activeElement.blur();
  drawLook();
}

function closeLook() {
  if (!look) return;
  const { slug, i } = look;
  look = null;
  $("#look").hidden = true;
  $("#lookIn").innerHTML = ""; // video en html stoppen
  sel = { slug, idx: new Set([i]), last: i };
  paintSel();
  const el = document.querySelector("#archief .cell.sel");
  if (el) el.scrollIntoView({ block: "nearest" });
}

function drawLook() {
  const c = bySlug(look.slug), f = c && c.images[look.i];
  if (!f) return closeLook();
  const path = `${c.folder}/${f}`, url = fileUrl(path), n = (isPdf(f) && c.pages && c.pages[f]) || 1;
  $("#lookIn").innerHTML = isHtml(f) ? `<iframe src="${url}"></iframe>`
    : isVideo(f) ? `<video src="${url}" controls autoplay loop muted playsinline></video>`
    : `<img alt="" src="${isPdf(f) ? fileUrl(`${c.folder}/pages/${f.replace(/\.(pdf|ai)$/i, "")}-${look.p}.jpg`) : url}">`;
  const k = isChars(c) && charOfFile(c, f);
  $("#lookName").textContent = `${k ? (k.name || "naamloos") + " · " : ""}${f.split("/").pop()}${n > 1 ? ` · pagina ${look.p} / ${n}` : ""}`;
  $("#lookCount").textContent = `${c.title} · ${pad(look.i + 1, 3)} / ${pad(c.images.length, 3)}`;
  $("#lookOpen").onclick = () => window.open(location.origin + url, "_blank");
  $("#look").hidden = false;
}

function stepLook(d) {
  const c = bySlug(look.slug), f = c.images[look.i], n = (isPdf(f) && c.pages && c.pages[f]) || 1;
  if (look.p + d >= 1 && look.p + d <= n) look.p += d; // eerst door de pagina's van een pdf
  else {
    look.i = (look.i + d + c.images.length) % c.images.length;
    look.p = 1;
  }
  drawLook();
}

// ---------------------------------------------------------------- zoeken

function findAll(q) {
  const out = [], hit = t => (t || "").toLowerCase().includes(q);
  cols.forEach(c => {
    if (hit(c.title) || hit(c.question) || hit(c.text)) out.push({ slug: c.slug, label: c.title || c.slug, sub: pageName(pageOf(c)) });
    c.images.forEach((f, idx) => { if (hit(f.split("/").pop())) out.push({ slug: c.slug, kind: "images", idx, label: f.split("/").pop(), sub: c.title }); });
    (c.links || []).forEach((l, idx) => {
      if (hit(l.title) || hit(l.url) || hit(l.note) || hit(l.tag)) {
        out.push({ slug: c.slug, kind: isChars(c) ? "reading" : "links", idx, label: l.title || domain(l.url), sub: isChars(c) ? "Bronnen & leeslijst" : c.title });
      }
    });
    if (isChars(c)) {
      if (c.notes) (c.notes.items || []).forEach(it => {
        if (hit(it[0]) || hit(it[1])) out.push({ slug: c.slug, kind: "charsec", id: "char-notes", nav: "notes", label: it[0] || it[1], sub: c.notes.title || "Wat opvalt" });
      });
      c.sections.forEach((g, gi) => {
        if (hit(g.title) || hit(g.text)) out.push({ slug: c.slug, kind: "charsec", id: "char-grp-" + gi, nav: "g:" + gi, label: g.title || "Groep " + (gi + 1), sub: c.title });
        (g.characters || []).forEach((k, ki) => {
          const srcHit = (k.sources || []).some(([lb, u]) => hit(lb) || hit(u));
          if (hit(k.name) || hit(k.by) || hit(k.text) || srcHit) out.push({ slug: c.slug, kind: "char", key: `${gi}.${ki}`, nav: "g:" + gi, label: k.name || "naamloos", sub: g.title || c.title });
        });
        (g.links || []).forEach(l => {
          if (hit(l.title) || hit(l.url) || hit(l.note)) out.push({ slug: c.slug, kind: "charsec", id: "char-grp-" + gi, nav: "g:" + gi, label: l.title || domain(l.url), sub: (g.title || "Groep") + " · link" });
        });
      });
    }
  });
  return out;
}

function goTo(r) {
  const c = bySlug(r.slug);
  if (!c) return;
  if (r.nav && charFold.has(r.nav)) { charFold.delete(r.nav); saveCharFold(); }
  if (r.kind === "reading" && charFold.has("reading")) { charFold.delete("reading"); saveCharFold(); }
  if (page !== pageOf(c)) setPage(pageOf(c));
  else if (r.nav || r.kind === "reading") render();
  const sec = document.getElementById("sec-" + r.slug);
  const el = sec && (r.kind === "char" ? sec.querySelector(`.char[data-k="${r.key}"]`)
    : r.kind === "charsec" ? document.getElementById(r.id)
    : r.kind === "reading" ? sec.querySelector(`.char-reading-item[data-idx="${r.idx}"]`)
    : r.kind ? sec.querySelector(`.gallery[data-kind="${r.kind}"] > .cell[data-idx="${r.idx}"]`) : sec.querySelector(".theme-title"));
  if (!el) return;
  el.scrollIntoView({ block: r.kind ? "center" : "start", behavior: "instant" });
  el.classList.remove("flash");
  el.offsetWidth;
  el.classList.add("flash");
  setTimeout(() => el.classList.remove("flash"), 1800);
}

function renderResults(list, q) {
  const found = findAll(q);
  found.slice(0, 60).forEach(r => {
    const it = document.createElement("div");
    it.className = "nav-item found";
    it.innerHTML = `<span class="t">${esc(r.label)}</span><span class="n">${esc(r.sub)}</span>`;
    it.title = `${r.label}\n${r.sub}`;
    it.onclick = () => goTo(r);
    list.appendChild(it);
  });
  if (found.length !== 0 && found.length <= 60) return;
  const p = document.createElement("div");
  p.className = "nav-item add";
  p.textContent = found.length ? `en nog ${found.length - 60}…` : "niets gevonden";
  list.appendChild(p);
}

// ---------------------------------------------------------------- plakken (⌘V): een beeld of een link in de sectie die in beeld is

let mouseSec = "";
function pasteTarget() {
  if (page === "index") return "";
  if (mouseSec && onPage().some(c => c.slug === mouseSec)) return mouseSec;
  const cur = document.querySelector(".nav-item.on");
  return cur && cur.dataset.slug || (onPage()[0] || {}).slug || "";
}

function onPaste(e) {
  if (inField(e.target) || look || !$("#modal").hidden || page === NOTES_PAGE) return;
  const slug = pasteTarget();
  if (!slug) return;
  const now = new Date(), stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}.${pad(now.getMinutes())}.${pad(now.getSeconds())}`;
  const files = [...(e.clipboardData.files || [])].map((f, i) => /^image\.\w+$/.test(f.name)
    ? new File([f], `geplakt ${stamp}${i ? " " + (i + 1) : ""}.${f.name.split(".").pop()}`, { type: f.type }) : f);
  const rawText = e.clipboardData.getData("text/plain") || "";
  const { urls } = parseQuickInput(rawText);
  if (!files.length && !urls.length) return;
  e.preventDefault();
  const c = bySlug(slug);
  if (isChars(c)) {
    const ref = mouseChar && mouseChar.slug === slug && charRef(c, mouseChar.key);
    if (files.length) {
      if (!ref) return toast("Zet je muis op een karakter en plak dan: het beeld komt bij dat karakter.", true);
      toast(`Plakken bij “${ref.name || "naamloos"}”…`);
      return addCharFiles(slug, ref, files, null);
    }
    if (ref) {
      toast(`Plakken bij “${ref.name || "naamloos"}”…`);
      (async () => { for (const u of urls) await fetchCharImage(slug, ref, u, null); })();
      return;
    }
    // niet boven een specifiek karakter? plak de link(s) direct in de groep onder je muis, of het gekozen doel van de linkbalk
    const target = mouseGroup && mouseGroup.slug === slug
      ? (mouseGroup.reading ? "reading" : "g:" + mouseGroup.gi)
      : getQuickTarget(c);
    quickAddLinks(slug, rawText, "", target);
    return;
  }
  toast(`Plakken in “${c.title}”…`);
  if (files.length) return uploadFiles(slug, files, null);
  (async () => { for (const u of urls) await (isImage(u.split(/[?#]/)[0]) ? fetchImage(slug, u, newFirst(bySlug(slug)) ? 0 : null) : addLink(slug, u)); })();
}

const inField = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

// ---------------------------------------------------------------- grootte van de tegels

function setTile(v) {
  const st = document.documentElement.style;
  if (!v) {
    ["--tile", "--gap-x", "--gap-y"].forEach(k => st.removeProperty(k));
    localStorage.removeItem("archief-tile");
    return;
  }
  st.setProperty("--tile", v + "px");
  st.setProperty("--gap-x", Math.round(v * 0.17) + "px");
  st.setProperty("--gap-y", Math.round(v * 0.2) + "px");
  localStorage.setItem("archief-tile", v);
}

// ---------------------------------------------------------------- de nieuwste versie van GitHub ophalen

async function getLatest() {
  await window.flushSave();
  if (conflict) return toast("Los eerst het probleem met data.js op (bovenaan).", true);
  sheet(`<h2>Ophalen…</h2><p>De nieuwste versie van GitHub halen.</p>`, { closable: false });
  try {
    const r = await api("pull", {});
    if (r.changed) await load();
    const el = sheet(`<h2 class="ok"><span class="light"></span>${r.changed ? "Opgehaald" : "Je was al bij"}</h2>
      <p>${r.changed ? `${r.files} ${r.files === 1 ? "bestand" : "bestanden"} bijgewerkt.` : "Er stond niets nieuws op GitHub."}${r.editor ? " <b>De editor zelf is ook vernieuwd:</b> sluit de app en open hem opnieuw." : ""}</p>
      <div class="buttons"><button class="go" id="ok">Oké</button></div>`);
    el.querySelector("#ok").onclick = closeSheet;
  } catch (e) {
    const el = sheet(`<h2 class="err"><span class="light red"></span>Niet gelukt</h2><pre>${esc(e.message)}</pre><div class="buttons"><button class="go" id="ok">Oké</button></div>`);
    el.querySelector("#ok").onclick = closeSheet;
  }
  refreshGit();
}

// is data.js door het samenvoegen veranderd? Dan die versie laten zien.
async function reloadIfChanged() {
  try {
    const d = await api("data");
    if (!dirty && (d.mtime !== mtime || d.omtime !== omtime)) await load();
  } catch { /* stil */ }
}

function showHelp() {
  const rows = [["klik", "selecteer een beeld"], ["⇧ klik · ⌘ klik", "selecteer er meer"], ["⌘A", "alles in deze sectie"], ["slepen", "verplaats (de hele selectie gaat mee)"],
    ["spatie · dubbelklik", "bekijk groot, ← → om te bladeren"], ["⌫", "haal de selectie uit het archief"], ["⌘V", "plak een beeld of link in de sectie onder je muis"],
    ["⌘F", "zoek in alles"], ["⌘Z · ⇧⌘Z", "ongedaan maken · opnieuw"], ["⌘\\", "kolom verbergen"], ["esc", "selectie weg"]];
  const el = sheet(`<h2>Toetsen</h2><dl class="keys">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl><div class="buttons"><button class="go" id="ok">Oké</button></div>`);
  el.querySelector("#ok").onclick = closeSheet;
}

function pickFiles(then) {
  const inp = $("#fileInput");
  inp.value = "";
  inp.onchange = () => { if (inp.files.length) then([...inp.files].sort(byName)); };
  inp.click();
}

// bestanden (en hele mappen) uit een drop halen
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
  if (isChars(c)) return toast("Bij de karakters sleep je een beeld op het karakter zelf (of klik op “+ beeld” eronder).", true);
  const sub = subFor(c);
  let pos = at == null ? (newFirst(c) ? 0 : c.images.length) : at;
  const jobs = files.map(f => ({ slug, name: f.name, pct: 0, file: f }));
  busy.push(...jobs);
  render();
  for (const job of jobs) {
    const q = new URLSearchParams({ folder: c.folder, sub, name: job.file.name });
    try {
      const r = await xhrUpload(q.toString(), job.file, p => { job.pct = p; updateBusy(job); });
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
  if (isChars(c)) return toast("Bij de karakters sleep je een beeld op het karakter zelf.", true);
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

// ---------------------------------------------------------------- links (blokken zoals op de site)

function linkCell(c, l, i) {
  const cell = document.createElement("figure");
  cell.className = "cell link-block";
  cell.draggable = true;
  cell.dataset.idx = i;
  const file = l.download ? l.url.split("/").pop() : "";
  const where = l.download ? file : domain(l.url);
  cell.innerHTML = `
    <button class="cell-x" title="Link weghalen">×</button>
    <div class="link-slot">
      <div class="link-preview floater" title="Klik om een ander voorbeeldbeeld te kiezen (of sleep er een beeld op)">
        ${l.image ? `<img src="${fileUrl(l.image)}" alt="" loading="lazy" draggable="false">` : `<span class="link-empty">${esc(where)}</span>`}
        <span class="link-tag${isLocal(l.url) ? " toggle" : ""}" title="${isLocal(l.url) ? "Klik: link of download" : ""}">${l.download ? "Download ↓" : "Link ↗"}</span>
      </div>
    </div>
    <div class="link-meta">
      <span class="link-title" data-link="${i}" contenteditable="plaintext-only" spellcheck="false"></span>
      <span class="link-url" title="Klik om het adres te veranderen · dubbelklik om te openen">${esc(where)}</span>
    </div>`;
  const title = cell.querySelector(".link-title");
  title.textContent = l.title;
  let snap = false;
  title.addEventListener("focus", () => { snap = false; });
  title.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); title.blur(); } });
  title.addEventListener("input", () => {
    if (!snap) { pushUndo(); snap = true; }
    bySlug(c.slug).links[i].title = title.innerText.trim();
    scheduleSave();
  });
  // tekst selecteren mag niet het blok gaan slepen
  title.addEventListener("mousedown", () => { cell.draggable = false; });
  title.addEventListener("blur", () => { cell.draggable = true; });

  cell.querySelector(".cell-x").onclick = e => {
    e.stopPropagation();
    change(() => bySlug(c.slug).links.splice(i, 1));
  };
  cell.querySelector(".link-preview").onclick = e => {
    if (e.target.classList.contains("toggle")) {
      return change(() => {
        const L = bySlug(c.slug).links[i];
        if (L.download) delete L.download; else L.download = true;
      });
    }
    pickFiles(files => setLinkImage(c.slug, i, files[0]));
  };
  const url = cell.querySelector(".link-url");
  url.onclick = () => {
    const v = prompt("Webadres van deze link:", l.url);
    if (v != null && v.trim() && v.trim() !== l.url) change(() => { bySlug(c.slug).links[i].url = v.trim(); });
  };
  url.ondblclick = () => window.open(isLocal(l.url) ? location.origin + fileUrl(l.url) : l.url, "_blank");

  // een beeld op het voorbeeld laten vallen = nieuw voorbeeldbeeld
  const prev = cell.querySelector(".link-preview");
  prev.addEventListener("dragover", e => { if (!dragSrc && e.dataTransfer.types.includes("Files")) { e.preventDefault(); e.stopPropagation(); } });
  prev.addEventListener("drop", async e => {
    if (dragSrc) return;
    e.preventDefault();
    e.stopPropagation();
    const f = (await filesFromDrop(e.dataTransfer))[0];
    if (f) setLinkImage(c.slug, i, f);
  });

  cell.addEventListener("dragstart", e => {
    dragSrc = { kind: "link", slug: c.slug, idx: i };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", l.url);
    requestAnimationFrame(() => cell.classList.add("dragging"));
  });
  cell.addEventListener("dragend", () => { cell.classList.remove("dragging"); dragSrc = null; clearMarks(); });
  return cell;
}

async function addLink(slug, url) {
  if (!/^https?:\/\//i.test(url)) return toast("Begin het webadres met https://", true);
  toast("Link ophalen…");
  let title = url;
  let image = "";
  try {
    const r = await api("link", { url });
    title = r.title || url;
    image = r.image || "";
    toast(image ? "Link toegevoegd" : "Link toegevoegd, zonder voorbeeldbeeld — klik op het vak om er zelf een te kiezen.");
  } catch (e) {
    toast("De website gaf geen voorbeeld (" + e.message + "). De link is wel toegevoegd.", true);
  }
  change(() => { const s = bySlug(slug); (s.links ||= []).push({ title, url, image }); });
}

async function setLinkImage(slug, i, file) {
  if (!file) return;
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

// ---------------------------------------------------------------- secties

function bindNavDrop(it, slug) {
  it.addEventListener("dragstart", e => {
    dragSrc = { kind: "section", slug };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", slug);
  });
  it.addEventListener("dragend", () => { dragSrc = null; clearMarks(); });
  it.addEventListener("dragover", e => {
    const files = e.dataTransfer.types.includes("Files");
    if (!dragSrc && !files) return;
    if (dragSrc && dragSrc.kind === "link") return;
    e.preventDefault();
    e.stopPropagation();
    clearMarks();
    if (dragSrc && dragSrc.kind === "section") {
      const r = it.getBoundingClientRect();
      showCaret(it, e.clientY > r.top + r.height / 2, true);
    } else if (!(dragSrc && dragSrc.slug === slug)) {
      it.classList.add("drop-into");
    }
  });
  it.addEventListener("dragleave", () => it.classList.remove("drop-into"));
  it.addEventListener("drop", async e => {
    e.preventDefault();
    e.stopPropagation();
    const r = it.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    clearMarks();
    const src = dragSrc;
    dragSrc = null;
    if (src && src.kind === "section") {
      if (src.slug === slug) return;
      return change(() => {
        const from = cols.findIndex(c => c.slug === src.slug);
        const [moved] = cols.splice(from, 1);
        moved.page = pageOf(bySlug(slug));
        const to = cols.findIndex(c => c.slug === slug) + (after ? 1 : 0);
        cols.splice(to, 0, moved);
      });
    }
    if (src && src.kind === "image") return moveImages(src.slug, src.idxs, slug, null);
    const files = await filesFromDrop(e.dataTransfer);
    if (files.length) {
      scrollToSection(slug);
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

function newSection() {
  if (page === "index") return pickModel();
  if (page === NOTES_PAGE) return addBlock();
  if (onPage().length === 1 && isChars(onPage()[0])) {
    const c = onPage()[0];
    change(() => bySlug(c.slug).sections.push({ title: "", text: "", characters: [], links: [] }));
    focusField(c.slug, `g.${bySlug(c.slug).sections.length - 1}.title`);
    return;
  }
  let sec;
  let at;
  if (page === "24days") {
    const nums = cols.filter(c => pageOf(c) === "24days").flatMap(c => (c.slug.match(/\d+/g) || []).map(Number));
    const n = (nums.length ? Math.max(...nums) : 0) + 1;
    const slug = uniqueSlug("dag" + n);
    sec = { slug, page, title: "dag " + n, question: "", text: "", folder: "images/24days", images: [], links: [] };
    // nieuwste dag bovenaan, direct onder de kop van de huidige vraag
    const head = cols.findIndex(c => c.slug === "24days-2");
    at = head >= 0 ? head + 1 : cols.findIndex(c => pageOf(c) === page);
  } else {
    const title = prompt(`Naam van de nieuwe sectie op “${pageName(page)}”:`);
    if (!title || !title.trim()) return;
    const base = title.trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const slug = uniqueSlug(base || "sectie");
    sec = { slug, page, title: title.trim(), question: "", text: "", folder: "images/" + slug, images: [], links: [] };
    const last = cols.map(pageOf).lastIndexOf(page);
    at = last >= 0 ? last + 1 : cols.length;
  }
  if (at < 0) at = cols.length;
  change(() => { cols.splice(at, 0, sec); });
  requestAnimationFrame(() => {
    scrollToSection(sec.slug);
    const t = document.querySelector(`#sec-${CSS.escape(sec.slug)} .theme-title`);
    if (t) {
      t.focus();
      const r = document.createRange();
      r.selectNodeContents(t);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
    }
  });
}

function deleteSection(slug) {
  const c = bySlug(slug);
  if (!confirm(`“${c.title}” helemaal verwijderen?\n\nJe kunt dit terugzetten met ⌘Z. Bij publiceren gaan de bestanden van deze sectie naar de prullenbak.`)) return;
  change(() => { cols.splice(cols.indexOf(bySlug(slug)), 1); });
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
  if (conflict) return toast("Los eerst het probleem met data.js op (bovenaan).", true);
  let s;
  try {
    s = await api("status");
  } catch (e) {
    return toast("Kan de status niet lezen: " + e.message, true);
  }
  if (!s.changes && !s.ahead) {
    const el = sheet(`<h2 class="ok"><span class="light"></span>Alles staat al online</h2><p>Er is niets nieuws om te publiceren.</p>
      <div class="buttons">${s.live ? `<button id="live">Bekijk de site ↗</button>` : ""}<button class="go" id="ok">Oké</button></div>`);
    el.querySelector("#ok").onclick = closeSheet;
    const lv = el.querySelector("#live");
    if (lv) lv.onclick = () => window.open(s.live, "_blank");
    return;
  }
  const parts = [];
  if (s.dataChanged) parts.push("teksten en volgorde");
  if (s.add) parts.push(`${s.add} nieuw${s.add === 1 ? "" : "e"} bestand${s.add === 1 ? "" : "en"}`);
  if (s.remove) parts.push(`${s.remove} bestand${s.remove === 1 ? "" : "en"} weg`);
  const el = sheet(`
    <h2>Publiceer</h2>
    <p>${esc(parts.join(" · ") || (s.changes ? s.changes + " wijzigingen" : "Een eerdere versie die nog niet online is gekomen"))}. Het archief gaat via GitHub online (<b>${esc(s.branch)}</b>${s.branch !== "main" ? " en <b>main</b>" : ""}).${s.behind ? " Op GitHub staat ook iets nieuws; dat wordt meteen samengevoegd." : ""}</p>
    ${s.missing.length ? `<p style="color:var(--red)">Deze bestanden ontbreken op je computer — haal ze eerst uit het archief:</p><pre>${esc(s.missing.join("\n"))}</pre>` : ""}
    <label>beschrijving van deze versie<textarea id="msg" rows="2">${esc(s.message)}</textarea></label>
    <div class="buttons"><button id="cancel">Annuleer</button><button class="go" id="go" ${s.missing.length ? "disabled" : ""}>Publiceer ↑</button></div>`);
  el.querySelector("#cancel").onclick = closeSheet;
  el.querySelector("#go").onclick = async () => {
    const msg = el.querySelector("#msg").value;
    $("#publishBtn").classList.add("busy");
    sheet(`<h2>Bezig…</h2><p>Bestanden toevoegen en naar GitHub sturen. Met grote bestanden kan dit even duren.</p>`, { closable: false });
    try {
      const r = await api("publish", { message: msg });
      if (r.merged) await reloadIfChanged();
      const done = sheet(`
        <h2 class="ok"><span class="light"></span>${r.nothing ? "Niets nieuws" : "Staat online"}</h2>
        <p>${r.nothing ? esc(r.log) : `GitHub bouwt de site nu opnieuw; over ongeveer een minuut is het te zien${r.live ? ` op <a href="${esc(r.live)}" target="_blank">${esc(r.live.replace(/^https:\/\//, ""))}</a>` : ""}.`}</p>
        <div class="buttons"><button class="go" id="ok">Oké</button></div>`);
      done.querySelector("#ok").onclick = closeSheet;
    } catch (e) {
      await reloadIfChanged();
      const fail = sheet(`<h2 class="err"><span class="light red"></span>Niet gelukt</h2>
        <pre>${esc(e.message)}</pre>
        <p>${e.data && e.data.committed ? "Je wijzigingen zijn wel bewaard in git; probeer het later opnieuw." : "Er is niets verloren gegaan; je kunt het opnieuw proberen."}</p>
        <div class="buttons"><button class="go" id="ok">Oké</button></div>`);
      fail.querySelector("#ok").onclick = closeSheet;
    }
    $("#publishBtn").classList.remove("busy");
    refreshGit();
  };
}

// ---------------------------------------------------------------- algemeen

let toastTimer = 0;
function toast(msg, err, undoable) {
  const t = $("#toast");
  t.textContent = msg;
  if (undoable) {
    const n = undoStack.length, b = document.createElement("button");
    b.textContent = "zet terug";
    b.onclick = () => { t.hidden = true; if (undoStack.length === n) undo(); };
    t.append(" ", b);
  }
  t.classList.toggle("err", !!err);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, err || undoable ? 7000 : 3500);
}

function setNav(open) {
  $("#nav").hidden = !open;
  $("#showBtn").hidden = open;
  document.body.classList.toggle("nav-closed", !open);
  localStorage.setItem("archief-nav", open ? "1" : "0");
}

function bindGlobal() {
  $("#undoBtn").onclick = undo;
  $("#redoBtn").onclick = redo;
  $("#publishBtn").onclick = openPublish;
  $("#addBtn").onclick = newSection;
  $("#hideBtn").onclick = () => setNav(false);
  $("#helpBtn").onclick = showHelp;
  // selectie
  $("#selLook").onclick = () => sel.idx.size && openLook(sel.slug, selected()[0]);
  $("#selDel").onclick = () => sel.idx.size && removeImages(sel.slug, selected());
  $("#selNone").onclick = clearSel;
  $("#selMove").onchange = e => { if (e.target.value && sel.idx.size) moveImages(sel.slug, selected(), e.target.value, null); };
  document.addEventListener("click", e => { if (!e.target.closest(".cell, .selbar, .nav, .modal, .look, .toast")) clearSel(); });
  // groot bekijken
  $("#lookPrev").onclick = () => stepLook(-1);
  $("#lookNext").onclick = () => stepLook(1);
  $("#lookClose").onclick = closeLook;
  $("#look").addEventListener("click", e => { if (e.target.id === "look" || e.target.id === "lookIn") closeLook(); });
  // zoeken
  $("#search").oninput = renderNav;
  $("#search").addEventListener("keydown", e => {
    if (e.key === "Escape") { e.stopPropagation(); e.target.value = ""; e.target.blur(); renderNav(); markCurrent(); }
    if (e.key === "Enter") { const q = e.target.value.trim().toLowerCase(), r = q && findAll(q)[0]; if (r) goTo(r); }
  });
  // plakken (beforepaste: anders zet Safari "Plak" uit zolang je niet in een tekstvak staat)
  document.addEventListener("paste", onPaste);
  document.addEventListener("beforepaste", e => { if (!inField(e.target)) e.preventDefault(); });
  document.addEventListener("pointerover", e => {
    const t = e.target.closest && e.target.closest(".theme"), k = t && e.target.closest("[data-k]");
    const grp = t && e.target.closest(".char-section[data-gi]");
    const rdg = t && e.target.closest(".char-reading");
    if (t) mouseSec = t.dataset.slug || "";
    mouseChar = k ? { slug: t.dataset.slug, key: k.dataset.k } : null;
    mouseGroup = grp ? { slug: t.dataset.slug, gi: +grp.dataset.gi }
      : rdg ? { slug: t.dataset.slug, reading: true } : null;
  });
  // grootte van de tegels
  const size = $("#size"), saved = +localStorage.getItem("archief-tile");
  if (saved) { size.value = saved; setTile(saved); }
  size.oninput = () => setTile(+size.value);
  size.ondblclick = () => { setTile(0); size.value = 220; };
  // slepen langs de boven- of onderrand: de pagina schuift mee
  document.addEventListener("dragover", e => {
    const m = 90, y = e.clientY, d = y < m ? y - m : y > innerHeight - m ? y - innerHeight + m : 0;
    if (d) window.scrollBy({ top: d * 0.25, behavior: "instant" });
  });
  $("#showBtn").onclick = () => setNav(true);
  setNav(localStorage.getItem("archief-nav") !== "0");
  $("#viewBtn").onclick = () => {
    const cur = page !== "index" && document.querySelector(".nav-item.on");
    let hash = "";
    if (cur && cur.dataset.slug) hash = "#" + encodeURIComponent(cur.dataset.slug);
    else if (cur && cur.dataset.nav) {
      const n = cur.dataset.nav;
      hash = n === "notes" ? "#char-notes" : n === "reading" ? "#char-reading" : n.startsWith("g:") ? "#char-grp-" + n.slice(2) : "";
    }
    window.open(`${location.origin}/${pageFile(page)}${hash}`, "_blank");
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
    const typing = inField(e.target);
    const k = e.key.toLowerCase(), cmd = e.metaKey || e.ctrlKey;
    if (look) { // groot beeld open
      if (e.key === "Escape" || e.key === " ") { e.preventDefault(); closeLook(); }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); stepLook(e.key === "ArrowRight" ? 1 : -1); }
      return;
    }
    if (!$("#modal").hidden) {
      if (e.key === "Escape" && $("#modal").dataset.closable) closeSheet();
      if (cmd && "zfk".includes(k) && !typing) e.preventDefault();
      return;
    }
    if (cmd && (k === "f" || k === "k")) { e.preventDefault(); setNav(true); $("#search").focus(); $("#search").select(); return; }
    if (!typing && !cmd) {
      if (e.key === "Escape") clearSel();
      if (e.key === "?") showHelp();
      if (sel.idx.size && (e.key === "Backspace" || e.key === "Delete")) { e.preventDefault(); removeImages(sel.slug, selected()); }
      if (sel.idx.size && e.key === " ") { e.preventDefault(); openLook(sel.slug, sel.idx.has(sel.last) ? sel.last : selected()[0]); }
    }
    if (!cmd) return;
    if (k === "a" && !typing && sel.slug && bySlug(sel.slug)) {
      e.preventDefault();
      sel.idx = new Set(bySlug(sel.slug).images.map((_, i) => i));
      paintSel();
    }
    if (k === "s") { e.preventDefault(); saveNow(); }
    if (k === "z" && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if (k === "\\") { e.preventDefault(); setNav($("#nav").hidden); }
  });

  // nooit het bestand openen als je ernaast loslaat
  let depth = 0;
  document.addEventListener("dragover", e => e.preventDefault());
  document.addEventListener("drop", e => e.preventDefault());
  document.addEventListener("dragenter", e => {
    if (e.dataTransfer.types.includes("Files")) { depth++; document.body.classList.add("drag-files"); }
  });
  document.addEventListener("dragleave", e => {
    if (e.dataTransfer.types.includes("Files") && --depth <= 0) { depth = 0; document.body.classList.remove("drag-files"); }
  });
  document.addEventListener("drop", () => { depth = 0; document.body.classList.remove("drag-files"); }, true);

  // op de index: een .stl of .obj loslaten maakt een nieuwe pagina
  const cover = $("#dropCover");
  const dropPage = $("#dropPage");
  dropPage.onclick = pickModel;
  const takeModel = async e => {
    e.preventDefault();
    e.stopPropagation();
    cover.hidden = true;
    cover.classList.remove("over");
    dropPage.classList.remove("over");
    const f = (await filesFromDrop(e.dataTransfer))[0];
    if (f) createPage(f);
  };
  [cover, dropPage].forEach(el => {
    el.addEventListener("dragover", e => { e.preventDefault(); e.stopPropagation(); cover.classList.add("over"); dropPage.classList.add("over"); });
    el.addEventListener("drop", takeModel);
  });
  cover.addEventListener("dragleave", e => { if (!e.relatedTarget) { cover.hidden = true; cover.classList.remove("over"); dropPage.classList.remove("over"); } });
  // slepen boven de index zelf gebeurt in het iframe: dan het opvangvlak tonen
  $("#indexView").addEventListener("load", () => {
    const v = $("#indexView");
    try {
      // klik je in de kijkdoos op een object, dan opent die pagina hier in de editor
      const file = decodeURIComponent(v.contentWindow.location.pathname.replace(/^\//, "")) || "index.html";
      if (file !== "index.html") {
        const p = pageOrder().find(q => q !== "index" && pageFile(q) === file);
        v.setAttribute("src", "/index.html?t=" + Date.now());
        if (p) setPage(p);
        else window.open(`${location.origin}/${file}`, "_blank");
        return;
      }
      v.contentWindow.addEventListener("dragenter", e => {
        if (e.dataTransfer && e.dataTransfer.types.includes("Files")) cover.hidden = false;
      });
    } catch { /* ander domein: niets */ }
  });
  document.addEventListener("dragenter", e => {
    if (page === "index" && e.dataTransfer.types.includes("Files")) cover.hidden = false;
  });

  window.addEventListener("scroll", () => requestAnimationFrame(markCurrent), { passive: true });
  window.addEventListener("beforeunload", e => { if (dirty) { saveNow(); e.preventDefault(); } });
  setInterval(refreshGit, 30000);
}

async function load() {
  try {
    const r = await api("data");
    cols = r.collections;
    mtime = r.mtime;
    objs = r.objects || [];
    omtime = r.omtime;
    notesOk = !!r.notes;
    notes = r.notes || { blokken: [], rommel: [] };
    nmtime = r.nmtime;
    savedNotes = JSON.stringify(notes);
    savedCols = JSON.stringify(cols);
    savedObjs = JSON.stringify(objs);
    reloadIndexView();
    undoStack = [];
    redoStack = [];
    cellCache.clear();
    render();
    setSaveState("opgeslagen op je computer");
    refreshGit();
  } catch (e) {
    $("#archief").innerHTML = `<section class="theme"><h2 class="theme-title">De editor kan het archief niet laden</h2>
      <p class="theme-text">Open de editor via de app Archief Editor, of start hem in Terminal met
      python3 editor/server.py --open\n\n${esc(e.message)}</p></section>`;
    setSaveState("niet verbonden", true);
    $("#publishBtn").disabled = true;
  }
}

bindGlobal();
load();
