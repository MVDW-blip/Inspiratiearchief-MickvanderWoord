// Bouwt de index en de archiefpagina op basis van data.js,
// plus bewerken, lightbox en de knoppen Glue, Replace, Fly, Transparent, Invert en Reset.

const all = window.COLLECTIONS || [];
const current = document.body.dataset.page; // "index", "themas", "connectors", "24days", "presearch" of "alles"
// telefoon of tablet: geen muis om ergens "overheen te gaan" of te volgen. Dan geen zwevende objecten op de index
// maar tekstlinks, en geen Glue en Heatmap (zie ook object.js en html.touch in style.css)
const TOUCH = matchMedia("(hover: none) and (pointer: coarse)").matches;
document.documentElement.classList.toggle("touch", TOUCH);
const pad = (n, l = 2) => String(n).padStart(l, "0");
const src = (c, f) => encodeURI(c.folder + "/" + f);
const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
// pdf en illustrator (.ai, pdf-compatibel): bladeren door de pagina's
const isPdf = f => /\.(pdf|ai)$/i.test(f);
// pdf's: elke pagina staat als beeld in de map "pages" (naam-1.jpg, naam-2.jpg, ...); het aantal staat in data.js bij "pages"
const pageCount = (c, f) => (c.pages && c.pages[f]) || 1;
const pageSrc = (c, f, n) => encodeURI(c.folder + "/pages/" + f.replace(/\.(pdf|ai)$/i, "") + "-" + n + ".jpg");
// wat er in het raster te zien is: bij een pdf de eerste pagina
const view = (c, f) => isPdf(f) ? pageSrc(c, f, 1) : src(c, f);
const pdfLink = (c, f) => /\.pdf$/i.test(f) ? ` <a class="pdf-link" href="${src(c, f)}" target="_blank" rel="noopener">pdf ↗</a>` : "";
const isVideo = f => /\.(mp4|webm|mov)$/i.test(f);
// eigen html (bijv. een zonsondergang in code): draait als vierkant tegeltje in het raster
const isHtml = f => /\.html?$/i.test(f);
// echte breedte/hoogte van een beeld of video
const natW = el => el.naturalWidth || el.videoWidth || 0;
const natH = el => el.naturalHeight || el.videoHeight || 0;
const domain = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
// een link op een beeld (bijv. naar het werk van de kunstenaar): in data.js bij "imageLinks", per bestandsnaam.
// Onder het nummer van zo'n beeld staat de link, in blauw.
const imageLink = (c, f) => (c.imageLinks && c.imageLinks[f]) || "";
const imgLinkTag = (c, f) => {
  const u = imageLink(c, f);
  return u ? ` <a class="img-link" href="${esc(u)}" target="_blank" rel="noopener">${esc(domain(u))}</a>` : "";
};

/* ---------- Karakters ---------- */
// Bij "sections" staat per karakter de uitleg met zijn beelden (zie data.js). Hier krijgt elk karakter zijn nummer
// en onthouden we welk beeld bij wie hoort.
const charOf = new Map(); // beeld → { k: karakter, b: beeld met credit en url }
all.filter(c => c.sections).forEach(c => {
  let nr = 0;
  c.sections.forEach(s => s.characters.forEach(k => {
    k.nr = ++nr;
    (k.images || []).forEach(b => charOf.set(c.folder + "/" + b.file, { k, b }));
  }));
});
const charHit = (c, f) => charOf.get(c.folder + "/" + f);
// een blauwe link naar buiten (zonder pijltje, net als de links onder de beelden)
const out = (url, label) => `<a class="ext-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
// tekst met links: [deelvraag 1](karakters.html) wordt een blauwe link; de rest blijft gewone tekst
const richText = t => esc(t).replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, label, url) =>
  `<a class="text-link" href="${url}"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`);

/* ---------- Eigen bewerkingen (opgeslagen in deze browser) ---------- */
const EDIT_KEY = "inspiratiearchief-edits";
// De Edit-knop is van de site gehaald: oude bewerkingen uit de browser worden niet meer toegepast,
// zodat iedereen precies de teksten uit data.js ziet.
const edits = {};

// Pas opgeslagen bewerkingen toe op de data. Sleutels: "slug.title", "slug.text", "slug.link.0"
all.forEach(c => {
  if (edits[c.slug + ".title"] != null) c.title = edits[c.slug + ".title"];
  if (edits[c.slug + ".text"] != null) c.text = edits[c.slug + ".text"];
  if (edits[c.slug + ".question"] != null) c.question = edits[c.slug + ".question"];
  (c.links || []).forEach((l, i) => {
    if (edits[`${c.slug}.link.${i}`] != null) l.title = edits[`${c.slug}.link.${i}`];
  });
});

function saveEdit(key, value, apply) {
  edits[key] = value;
  localStorage.setItem(EDIT_KEY, JSON.stringify(edits));
  apply(value);
  updateDownload();
}

// Maakt een element bewerkbaar zodra de Edit-stand aan staat
function editable(el, key, apply) {
  el.dataset.edit = key;
  el.addEventListener("blur", () => {
    const v = el.textContent.trim();
    saveEdit(key, v, apply);
  });
  el.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); el.blur(); }
  });
}

function setEditMode(on) {
  document.body.classList.toggle("editing", on);
  document.querySelectorAll("[data-edit]").forEach(el => (el.contentEditable = on ? "plaintext-only" : "false"));
  editBtn.querySelector("span").textContent = on ? "Klaar" : "Edit";
  editBtn.setAttribute("aria-pressed", on);
  updateDownload();
}

function updateDownload() {
  if (!downloadBtn) return;
  downloadBtn.disabled = !Object.keys(edits).length;
}

function downloadData() {
  const head = `// Alle inhoud van het archief.
// - title / text / links[].title kun je hier aanpassen, of op de site via de knop "Edit"
//   (daarna "Save" en vervang dit bestand door de download).
// - Nieuwe afbeelding? Zet hem in de map ("folder") en voeg de bestandsnaam toe aan "images".
// - Nieuwe link? Voeg { title, url, image } toe aan "links" (image mag leeg blijven).

window.COLLECTIONS = `;
  const blob = new Blob([head + JSON.stringify(all, null, 2) + ";\n"], { type: "text/javascript" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "data.js";
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- Hoek + werkbalk ---------- */
let editBtn, downloadBtn;

// Klein grijs linkje terug naar de index, en de vierkante werkbalk met Glue, Replace, Fly, Transparent, Invert, Reset
// en Heatmap.
// Nieuw gereedschap? Maak een knop met class "tool" en zet hem in de werkbalk.
function buildChrome() {
  document.body.insertAdjacentHTML("afterbegin", `<a class="corner" href="index.html">inspiratiearchief Mick van der Woord</a>`);
  // klein menu naar de andere pagina's, zodat je niet steeds terug hoeft naar de index
  const nav = document.createElement("nav");
  nav.className = "pages";
  nav.setAttribute("aria-label", "pagina's");
  const list = [...new Set(["themas", "24days", "connectors", "presearch", "code", ...all.map(c => c.page || "themas"), "alles", "notities"])];
  nav.innerHTML = list.map(p => {
    const name = heatNames[p + ".html"] || (all.find(c => c.page === p) || {}).title || p;
    return p === current ? `<b aria-current="page">${esc(name)}</b>` : `<a href="${encodeURI(p)}.html">${esc(name)}</a>`;
  }).join("");
  document.getElementById("archief").before(nav);
  const bar = document.createElement("div");
  bar.className = "toolbar";
  const tools = current === "notities" ? [heatBtn] // geen beelden om mee te spelen
    : [glueBtn, replaceBtn, flyBtn, transBtn, invertBtn, resetBtn, heatBtn];
  // op een aanraakscherm geen Glue en Heatmap: die volgen de muis
  bar.append(...tools.filter(b => !TOUCH || (b !== glueBtn && b !== heatBtn)));
  // rechtsonder: het schuifje (even breed als de werkbalk) met de werkbalk eronder
  const dock = document.createElement("div");
  dock.className = "dock";
  if (document.querySelector(".gallery:not(.link-gallery)")) dock.append(acrossSlider());
  if (bar.children.length) dock.append(bar);
  if (dock.children.length) document.body.append(dock);
}

function tool(label, icon, onclick) {
  const b = document.createElement("button");
  b.className = "tool";
  b.innerHTML = `<i>${icon}</i><span>${label}</span>`;
  b.onclick = onclick;
  return b;
}

/* ---------- Blokken (zoals op Are.na) ---------- */
function makeImageBlock(c, f, i, items) {
  const cell = document.createElement("figure");
  cell.className = imageLink(c, f) ? "cell has-link" : "cell";
  cell.dataset.order = i; // de oorspronkelijke plek, voor Reset
  cell.innerHTML = `
    <div class="cell-img">${isHtml(f)
      ? `<iframe class="floater" src="${src(c, f)}${c.page === "code" ? "#tegel" : ""}" title="${esc(c.title)} – ${pad(i + 1, 3)}" loading="lazy" scrolling="no"></iframe>`
      : isVideo(f)
      ? `<video class="floater" src="${src(c, f)}" muted loop playsinline preload="none" draggable="false"></video>`
      : `<img class="floater" src="${view(c, f)}" alt="" loading="lazy" draggable="false">`}</div>
    <figcaption>${c.page === "code" ? esc(testName(f)) : pad(i + 1, 3)}${pdfLink(c, f)}${imgLinkTag(c, f)}</figcaption>`;
  // een html-tegel laat de klik door (pointer-events: none), dus die vangen we op het vak eromheen
  const target = isHtml(f) ? cell.querySelector(".cell-img") : cell.querySelector(".floater");
  target.addEventListener("click", () => openLightbox(items, i));
  // ook met het toetsenbord: Tab om erheen te gaan, Enter om te openen
  target.tabIndex = 0;
  target.setAttribute("role", "button");
  target.setAttribute("aria-label", `${c.title} ${isHtml(f) && c.page === "code" ? testName(f) : pad(i + 1, 3)} – open groot`);
  target.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(items, i); } });
  if (isVideo(f)) whenVisible.observe(target);
  // een html-tegel voelt de muis niet zelf: geef door waar hij is
  if (isHtml(f)) target.addEventListener("pointermove", e => {
    const fr = cell.querySelector("iframe"), r = fr.getBoundingClientRect();
    tell(fr, { archief: "muis", x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  });
  return cell;
}

// naam van een code test: "05-wenteltrap.html" → "wenteltrap"
const testName = f => f.split("/").pop().replace(/^\d+-/, "").replace(/\.html?$/i, "").replace(/-/g, " ");
// een berichtje aan een html-tegel (zie images/code/kit.js)
function tell(frame, msg) { if (frame.contentWindow) frame.contentWindow.postMessage(msg, "*"); }
// video's spelen (en laden) alleen als ze in beeld zijn
const whenVisible = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.preload = "metadata"; e.target.play().catch(() => {}); }
  else e.target.pause();
}), { rootMargin: "200px" });

function makeLinkBlock(c, link, i) {
  const a = document.createElement("a");
  a.className = "cell link-block";
  // download: true → het bestand wordt gedownload in plaats van geopend (bijv. een script)
  const file = link.download ? link.url.split("/").pop() : "";
  a.href = link.download ? encodeURI(link.url) : link.url;
  if (link.download) a.download = file;
  else { a.target = "_blank"; a.rel = "noopener"; }
  const where = link.download ? file : domain(link.url);
  a.innerHTML = `
    <div class="link-slot">
      <div class="link-preview floater">
        ${link.image ? `<img src="${encodeURI(link.image)}" alt="" loading="lazy" draggable="false">` : `<span class="link-empty">${esc(where)}</span>`}
        <span class="link-tag">${link.download ? "Download ↓" : "Link ↗"}</span>
      </div>
    </div>
    <div class="link-meta">
      <span class="link-title">${esc(link.title)}</span>
      <span class="link-url">${esc(where)}</span>
    </div>`;
  const title = a.querySelector(".link-title");
  editable(title, `${c.slug}.link.${i}`, v => (link.title = v));
  // het voorbeeld doet mee met Glue, Replace en Fly; in de Edit-stand opent een klik de link niet
  a.addEventListener("click", e => {
    if (document.body.classList.contains("editing")) e.preventDefault();
  });
  return a;
}

/* ---------- Karakters: per groep een raster, overzichtelijk gegroepeerd met snelle navigatie ---------- */
// Onder elk beeld de naam met een blauwe link naar de bron, en daaronder de uitleg. Karakters zonder beeld
// staan als compacte tekstkaart onder het raster. Elke groep kan ook eigen links hebben, en onderaan staat
// de leeslijst als gestructureerde bronnenlijst.
function makeCharacters(c) {
  const box = document.createElement("div");
  box.className = "chars";
  // alle beelden in de volgorde van de pagina: daarmee blader je in het grote beeld
  const items = c.sections.flatMap(s => s.characters.flatMap(k => (k.images || []).map(b => ({ c, f: b.file }))));
  const links = c.links || [];

  // inhoudsopgave + filter + raster/lijst-wissel
  const bar = document.createElement("div");
  bar.className = "char-bar";
  const tocParts = [];
  if (c.notes && (c.notes.items || []).length) {
    tocParts.push(`<a href="#char-notes">${esc(c.notes.title || "Wat opvalt")}<span>${c.notes.items.length}</span></a>`);
  }
  c.sections.forEach((s, gi) => {
    const n = (s.characters || []).length + (s.links || []).length;
    tocParts.push(`<a href="#char-grp-${gi}">${esc(s.title || "Groep " + (gi + 1))}${n ? `<span>${n}</span>` : ""}</a>`);
  });
  if (links.length) {
    tocParts.push(`<a href="#char-reading">Bronnen &amp; leeslijst<span>${links.length}</span></a>`);
  }
  bar.innerHTML = `
    <nav class="char-toc" aria-label="onderdelen">${tocParts.join("")}</nav>
    <div class="char-controls">
      <input class="char-filter" type="search" placeholder="filter op naam of bron…" aria-label="Filter karakters en bronnen">
      <span class="char-seg" role="group" aria-label="weergave">
        <button type="button" data-view="grid" class="on">Raster</button>
        <button type="button" data-view="list">Lijst</button>
      </span>
      <button type="button" class="char-ctrl-btn" data-fold="toggle">Inklappen</button>
    </div>`;
  box.appendChild(bar);

  const sections = [];

  if (c.notes && (c.notes.items || []).length) {
    const ns = document.createElement("section");
    ns.className = "char-section";
    ns.id = "char-notes";
    ns.innerHTML = `
      <div class="char-sec-head">
        <button type="button" class="char-sec-toggle" aria-expanded="true" aria-label="Klap in of uit"><i>▾</i></button>
        <h3>${esc(c.notes.title)}</h3>
        <span class="char-sec-count">${c.notes.items.length}</span>
      </div>
      <div class="char-body-wrap">
        <div class="char-grid">${c.notes.items.map(([b, t]) => `<p class="char-note" data-search="${esc((b + " " + t).toLowerCase())}"><b>${esc(b)}</b> ${esc(t)}</p>`).join("")}</div>
      </div>`;
    box.appendChild(ns);
    sections.push(ns);
  }

  let order = 0;
  c.sections.forEach((s, gi) => {
    const chars = s.characters || [];
    const glinks = s.links || [];
    const withImg = chars.filter(k => (k.images || []).length > 0);
    const noImg = chars.filter(k => !(k.images || []).length);
    const countParts = [];
    if (chars.length) countParts.push(`${chars.length}`);
    if (glinks.length) countParts.push(`${glinks.length} ${glinks.length === 1 ? "link" : "links"}`);

    const sec = document.createElement("section");
    sec.className = "char-section";
    sec.id = "char-grp-" + gi;
    sec.innerHTML = `
      <div class="char-sec-head">
        <button type="button" class="char-sec-toggle" aria-expanded="true" aria-label="Klap in of uit"><i>▾</i></button>
        <h3>${esc(s.title)}</h3>
        ${countParts.length ? `<span class="char-sec-count">${esc(countParts.join(" · "))}</span>` : ""}
      </div>
      ${s.text ? `<p class="char-intro">${richText(s.text)}</p>` : ""}
      <div class="char-body-wrap"></div>`;
    const body = sec.querySelector(".char-body-wrap");

    if (withImg.length) {
      const grid = document.createElement("div");
      grid.className = "gallery";
      withImg.forEach(k => {
        (k.images || []).forEach((b, n) => grid.appendChild(charCell(c, k, n === 0 ? b : null, items, order++, b.file)));
      });
      body.appendChild(grid);
    }

    if (noImg.length) {
      const tgrid = document.createElement("div");
      tgrid.className = "char-text-grid";
      noImg.forEach(k => tgrid.appendChild(charCell(c, k, null, items, order++)));
      body.appendChild(tgrid);
    }

    if (glinks.length) {
      const lw = document.createElement("div");
      lw.className = "char-glinks";
      lw.innerHTML = `<p class="char-glinks-head">Links</p>` + glinks.map(l => {
        const search = `${l.title || ""} ${l.url || ""} ${l.note || ""}`.toLowerCase();
        return `<div class="char-glink" data-search="${esc(search)}">
          <a class="char-glink-title" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title || domain(l.url))}</a>
          <span class="char-glink-domain">${esc(domain(l.url))} ↗</span>
          ${l.note ? `<span class="char-glink-note">${esc(l.note)}</span>` : ""}
        </div>`;
      }).join("");
      body.appendChild(lw);
    }

    box.appendChild(sec);
    sections.push(sec);
  });

  // gestructureerde leeslijst & algemene bronnen
  if (links.length) {
    const tags = [...new Set(links.map(l => (l.tag || "").trim()).filter(Boolean))];
    const rs = document.createElement("section");
    rs.className = "char-section char-reading";
    rs.id = "char-reading";
    rs.innerHTML = `
      <div class="char-sec-head">
        <button type="button" class="char-sec-toggle" aria-expanded="true" aria-label="Klap in of uit"><i>▾</i></button>
        <h3>Bronnen &amp; leeslijst</h3>
        <span class="char-sec-count">${links.length}</span>
      </div>
      <div class="char-body-wrap">
        ${tags.length ? `<div class="char-reading-tags"><button type="button" class="char-tag-btn on" data-tag="">alles</button>${tags.map(t => `<button type="button" class="char-tag-btn" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
        <div class="char-reading-list"></div>
      </div>`;
    const list = rs.querySelector(".char-reading-list");
    links.forEach(l => {
      const item = document.createElement("article");
      item.className = "char-reading-item";
      item.dataset.tag = (l.tag || "").trim();
      item.dataset.search = `${l.title || ""} ${l.url || ""} ${l.tag || ""} ${l.note || ""}`.toLowerCase();
      const where = l.download ? l.url.split("/").pop() : domain(l.url);
      item.innerHTML = `
        ${l.image ? `<a class="char-reading-thumb" href="${esc(l.url)}" target="_blank" rel="noopener"><img src="${encodeURI(l.image)}" alt="" loading="lazy"></a>` : ""}
        <div class="char-reading-body">
          <a class="char-reading-title" href="${esc(l.url)}"${l.download ? ` download="${esc(where)}"` : ` target="_blank" rel="noopener"`}>${esc(l.title || where)}</a>
          <div class="char-reading-meta"><span>${esc(where)} ${l.download ? "↓" : "↗"}</span>${l.tag ? `<span class="char-reading-tag">${esc(l.tag)}</span>` : ""}</div>
          ${l.note ? `<p class="char-reading-note">${esc(l.note)}</p>` : ""}
        </div>`;
      list.appendChild(item);
    });
    let activeTag = "";
    rs.querySelectorAll(".char-tag-btn").forEach(btn => {
      btn.onclick = () => {
        activeTag = btn.dataset.tag;
        rs.querySelectorAll(".char-tag-btn").forEach(b => b.classList.toggle("on", b === btn));
        applyFilter();
      };
    });
    rs._tag = () => activeTag;
    box.appendChild(rs);
    sections.push(rs);
  }

  // inklappen / uitklappen per groep
  const foldBtn = bar.querySelector('[data-fold="toggle"]');
  const syncFoldBtn = () => {
    const allClosed = sections.every(s => s.classList.contains("collapsed"));
    foldBtn.textContent = allClosed ? "Uitklappen" : "Inklappen";
  };
  sections.forEach(sec => {
    const btn = sec.querySelector(".char-sec-toggle");
    if (!btn) return;
    btn.onclick = () => {
      const closed = sec.classList.toggle("collapsed");
      btn.setAttribute("aria-expanded", !closed);
      syncFoldBtn();
    };
  });
  foldBtn.onclick = () => {
    const close = !sections.every(s => s.classList.contains("collapsed"));
    sections.forEach(s => {
      s.classList.toggle("collapsed", close);
      const b = s.querySelector(".char-sec-toggle");
      if (b) b.setAttribute("aria-expanded", !close);
    });
    syncFoldBtn();
  };

  // klik op inhoudsopgave: klap die groep automatisch open als hij ingeklapt was
  bar.querySelectorAll(".char-toc a").forEach(a => {
    a.addEventListener("click", () => {
      const target = box.querySelector(a.getAttribute("href"));
      if (target && target.classList.contains("collapsed")) {
        target.classList.remove("collapsed");
        const b = target.querySelector(".char-sec-toggle");
        if (b) b.setAttribute("aria-expanded", "true");
        syncFoldBtn();
      }
    });
  });

  // raster vs lijst
  bar.querySelectorAll("[data-view]").forEach(btn => {
    btn.onclick = () => {
      box.classList.toggle("view-list", btn.dataset.view === "list");
      bar.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("on", b === btn));
    };
  });

  // filteren op tekst en leeslijst-tag
  const filterInp = bar.querySelector(".char-filter");
  const emptyMsg = document.createElement("p");
  emptyMsg.className = "char-empty-filter char-hidden";
  emptyMsg.textContent = "Niets gevonden voor deze filter.";
  box.appendChild(emptyMsg);

  function applyFilter() {
    const q = filterInp.value.trim().toLowerCase();
    let anyVisible = false;
    sections.forEach(sec => {
      if (sec.classList.contains("char-reading")) {
        const tag = sec._tag ? sec._tag() : "";
        let shown = 0;
        sec.querySelectorAll(".char-reading-item").forEach(it => {
          const ok = (!tag || it.dataset.tag === tag) && (!q || it.dataset.search.includes(q));
          it.classList.toggle("char-hidden", !ok);
          if (ok) shown++;
        });
        sec.classList.toggle("char-hidden", !!q && !shown);
        if (shown) anyVisible = true;
        return;
      }
      const items = sec.querySelectorAll("[data-search]");
      if (!q) {
        items.forEach(el => el.classList.remove("char-hidden"));
        sec.classList.remove("char-hidden");
        anyVisible = true;
        return;
      }
      let shown = 0;
      const headMatch = (sec.querySelector("h3")?.textContent || "").toLowerCase().includes(q)
        || (sec.querySelector(".char-intro")?.textContent || "").toLowerCase().includes(q);
      items.forEach(el => {
        const ok = headMatch || el.dataset.search.includes(q);
        el.classList.toggle("char-hidden", !ok);
        if (ok) shown++;
      });
      sec.classList.toggle("char-hidden", !headMatch && !shown);
      if (headMatch || shown) {
        sec.classList.remove("collapsed");
        anyVisible = true;
      }
    });
    emptyMsg.classList.toggle("char-hidden", !q || anyVisible);
  }
  filterInp.addEventListener("input", applyFilter);

  return box;
}

// first: het (eerste) beeld met de uitleg eronder; file zonder first: een extra beeld van hetzelfde karakter
function charCell(c, k, first, items, order, file = first && first.file) {
  const [src0, ...more] = k.sources || [];
  const search = [k.name, k.by, k.text, ...(k.sources || []).flat()].join(" ").toLowerCase();
  let cell;
  if (file) {
    cell = makeImageBlock(c, file, items.findIndex(it => it.f === file), items);
    cell.querySelector(".floater").setAttribute("aria-label", `${k.name} – open groot`);
  } else {
    cell = document.createElement("figure");
    cell.className = "cell char-card";
    cell.innerHTML = `<figcaption></figcaption>`;
  }
  cell.dataset.order = order;
  cell.dataset.search = search;
  if (src0) cell.classList.add("has-link");
  cell.querySelector("figcaption").innerHTML = `<span class="char-nr">${pad(k.nr)}</span> ${esc(k.name)}${src0 ? ` <a class="img-link" href="${esc(src0[1])}" target="_blank" rel="noopener">${esc(domain(src0[1]))}</a>` : ""}`;
  if (first || !file) {
    cell.id = "karakter-" + k.nr;
    cell.classList.add("char");
    cell.insertAdjacentHTML("beforeend", `
      <div class="char-text">
        ${k.by ? `<p class="char-by">${esc(k.by)}</p>` : ""}
        ${k.text ? `<p>${esc(k.text)}</p>` : ""}
        ${more.length ? `<p class="char-src">${more.map(([label, url]) => out(url, label)).join("")}</p>` : ""}
      </div>`);
  }
  return cell;
}

/* ---------- Index: één vierkant, beelden die na elkaar opploppen ---------- */
const INTERVAL = 140; // milliseconden per beeld — lager is sneller
const POP = 24;       // hoeveel beelden er per bezoek meedoen — meer is afwisselender maar laadt langer

function buildIndex() {
  const home = document.getElementById("home");
  // het vierkant toont de archief-thema's; connectors heeft zijn eigen zwevende 3D-object
  const items = all.filter(c => (c.page || "themas") === "themas")
    .flatMap(c => c.images.map((f, i) => ({ c, f, n: i + 1 })))
    .filter(it => !isVideo(it.f) && !isHtml(it.f)); // het vierkant toont alleen stilstaande beelden

  home.innerHTML = `
    <span class="corner">inspiratiearchief Mick van der Woord</span>
    <figure class="pop">
      <span class="pop-name">thema's</span>
      <a class="pop-frame frost" href="themas.html"><img alt="" draggable="false"></a>
      <figcaption><span class="pop-num"></span></figcaption>
    </figure>`;

  const frame = home.querySelector(".pop-frame");
  const img = frame.querySelector("img");
  const num = home.querySelector(".pop-num");

  // elk bezoek een andere greep uit het archief: alles vooraf laden duurde veel te lang (tientallen MB).
  // Een beeld doet mee zodra het binnen is, zodat het altijd meteen verschijnt.
  const ready = [];
  items.slice().sort(() => Math.random() - 0.5).slice(0, POP).forEach(it => {
    const im = new Image();
    im.onload = () => { ready.push(it); if (ready.length === 1) next(); };
    im.src = src(it.c, it.f);
  });

  // willekeurige volgorde, elk beeld één keer per ronde
  let bag = [];
  let last = null;
  const next = () => {
    if (!ready.length) return;
    if (!bag.length) bag = ready.slice().sort(() => Math.random() - 0.5);
    let it = bag.pop();
    if (it === last && bag.length) { bag.unshift(it); it = bag.pop(); }
    last = it;
    img.src = src(it.c, it.f);
    frame.href = (it.c.page || "themas") + ".html#" + it.c.slug;
    num.textContent = pad(it.n, 3);
    frame.classList.remove("popped");
    frame.offsetWidth; // animatie opnieuw starten
    frame.classList.add("popped");
  };
  // wie rust wil (systeeminstelling "verminder beweging") krijgt geen geflikker
  setInterval(next, matchMedia("(prefers-reduced-motion: reduce)").matches ? 2500 : INTERVAL);

  // op een telefoon: gewone tekstlinks onder het vierkant (pas als objects.js er ook is)
  if (TOUCH) return document.addEventListener("DOMContentLoaded", indexLinks);
  // zwevende tekstlinks naar losse pagina's
  // presearch (1 en 2): een wazig stoplicht, rood; groen zodra je erover gaat
  drift("presearch", "presearch.html", 0.9, true);
}

/* ---------- Index op een telefoon: tekstlinks in plaats van zwevende dingen ---------- */
// De 3D-objecten, het stoplicht en het gele briefje vragen om een muis (en de 3D-objecten verschijnen niet op
// elke iPhone). Op een aanraakscherm staan dezelfde pagina's daarom als tekst onder het vierkant.
function indexLinks() {
  const list = [
    ...(window.OBJECTS || []).map(o => [o.label, o.link]),
    ["presearch", "presearch.html"],
    ...(window.NOTES ? [["notities", "notities.html"]] : []),
  ];
  const nav = document.createElement("nav");
  nav.className = "index-links";
  nav.setAttribute("aria-label", "pagina's");
  nav.innerHTML = list.map(([label, href]) => `<a href="${encodeURI(href)}">${esc(label)}</a>`).join("");
  document.querySelector(".pop").append(nav);
}

/* ---------- Notities (notities.html) ---------- */
// Voor nu alleen "rommel": losse teksten onder elkaar, met de datum erbij. De inhoud staat in
// notes.js; schrijven doe je in de Archief Editor. (De "blokken" met structuur staan ook in notes.js,
// maar worden even niet getoond: zet NOTES_STRUCTUUR op true om ze terug te halen.)
const NOTES_STRUCTUUR = false;
function buildNotes() {
  const N = window.NOTES || {}, V = window.NotesView;
  const blokken = NOTES_STRUCTUUR ? N.blokken || [] : [], rommel = N.rommel || [];
  const wrap = document.getElementById("archief");
  wrap.innerHTML = `
    <section class="theme notes">
      <h2 class="theme-title">notities</h2>
      ${blokken.length ? `<div class="notes-part" id="structuur">
        <h3 class="notes-kop">structuur <span>${blokken.length}</span></h3>
        <div class="note-grid">${blokken.map((b, i) => `
          <article class="note">
            <div class="note-head"><span class="note-nr">${pad(i + 1, 2)}</span></div>
            <h3 class="note-title">${V.esc(b.title)}</h3>
            <div class="note-body">${V.lines(b.text)}</div>
          </article>`).join("")}
        </div>
      </div>` : ""}
      <div class="notes-part" id="rommel">
        <h3 class="notes-kop">rommel <span>${rommel.length}</span></h3>
        <div class="junk">${rommel.map(r => `
          <div class="junk-item"><time>${V.esc(V.when(r.date))}</time><div class="junk-t">${V.linkify(r.text)}</div></div>`).join("")
          || `<p class="junk-empty">nog niets</p>`}
        </div>
      </div>
    </section>`;
}

/* ---------- Geel briefje op de index: vliegt rond, plakt vast als je erop komt ---------- */
// Het fladdert door het bord (om het vierkant heen, net als de zwevende links). Kom je er met de
// muis op, dan wordt het met een klap vastgeplakt; ga je eraf, dan laat het na even los en vliegt
// het verder. Een klik gaat naar de notities. Wie "verminder beweging" aan heeft: het blijft plakken.
function indexNote() {
  const N = window.NOTES;
  if (!N) return;
  const a = document.createElement("a");
  a.className = "index-note";
  a.href = "notities.html";
  a.setAttribute("aria-label", "notities");
  a.innerHTML = `<span class="index-note-paper">${scribbles()}</span><span class="index-note-label">notities</span>`;
  const paper = a.firstElementChild;
  document.body.append(a);

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speed = 1.1;
  let x = innerWidth * (0.6 + Math.random() * 0.25), y = innerHeight * (0.08 + Math.random() * 0.2);
  let ang = Math.random() * Math.PI * 2, vx = Math.cos(ang) * speed, vy = Math.sin(ang) * speed;
  let rot = rand(-12, 12), lift = calm ? 0 : 1, lv = 0; // lift: 1 = in de lucht, 0 = plat op het bord
  let stuck = calm, stuckRot = rand(-4, 4), loose = 0, t = Math.random() * 100, prev = performance.now();

  a.addEventListener("pointerenter", () => {
    clearTimeout(loose);
    if (stuck) return;
    stuck = true;
    stuckRot = rot * 0.25 + rand(-2, 2);
    lv = -0.09; // de klap: even dieper dan plat, en dan terug
    a.classList.add("stuck");
  });
  a.addEventListener("pointerleave", () => {
    if (calm) return;
    clearTimeout(loose);
    loose = setTimeout(() => { stuck = false; a.classList.remove("stuck"); }, 1400);
  });
  if (calm) a.classList.add("stuck");

  const step = now => {
    const dt = Math.min((now - prev) / 16.67, 3);
    prev = now;
    t += 0.03 * dt;
    const w = paper.offsetWidth, h = paper.offsetHeight;
    if (!stuck) {
      vx += (Math.random() - 0.5) * 0.08 * dt;
      vy += (Math.random() - 0.5) * 0.08 * dt;
      const sp = Math.hypot(vx, vy) || 1;
      vx = vx / sp * speed; vy = vy / sp * speed;
      // fladderen: een beetje op en neer, zoals papier in de wind
      x += vx * dt;
      y += (vy + Math.sin(t * 2.3) * 0.35) * dt;
      rot += (vx * 9 + Math.sin(t * 1.7) * 7 - rot) * 0.04 * dt;
    } else {
      rot += (stuckRot - rot) * 0.25 * dt;
    }
    // optillen of plat drukken (een veertje, zodat de klap even doorveert)
    lv += ((stuck ? 0 : 1) - lift) * 0.12 * dt;
    lv *= Math.pow(0.78, dt);
    lift += lv * dt;

    const W = document.documentElement.clientWidth, H = innerHeight;
    if (x < 0) { x = 0; vx = Math.abs(vx); }
    if (y < 0) { y = 0; vy = Math.abs(vy); }
    if (x > W - w) { x = W - w; vx = -Math.abs(vx); }
    if (y > H - h) { y = H - h; vy = -Math.abs(vy); }
    const r = document.querySelector(".pop")?.getBoundingClientRect();
    if (r && !stuck) {
      const m = 16;
      const ox = Math.min(x + w, r.right + m) - Math.max(x, r.left - m);
      const oy = Math.min(y + h, r.bottom + m) - Math.max(y, r.top - m);
      if (ox > 0 && oy > 0) {
        const left = x + w / 2 < r.left + r.width / 2, above = y + h / 2 < r.top + r.height / 2;
        if (ox < oy) { x += left ? -ox : ox; vx = left ? -Math.abs(vx) : Math.abs(vx); }
        else { y += above ? -oy : oy; vy = above ? -Math.abs(vy) : Math.abs(vy); }
      }
    }
    // het briefje draait en komt los; de naam eronder blijft recht, net als bij de objecten
    a.style.transform = `translate(${x}px, ${y}px)`;
    paper.style.transform = `rotate(${rot}deg) scale(${1 + lift * 0.07})`;
    a.style.setProperty("--lift", Math.max(0, lift).toFixed(3));
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// gekriebelde regels (handschrift dat je niet kunt lezen), met een getekende smiley aan het eind
// van de laatste regel; elk bezoek anders
function scribbles() {
  const r = n => n.toFixed(1);
  const rows = 5, lh = 16;
  let d = "", endLast = 0, yLast = 0;
  for (let i = 0; i < rows; i++) {
    const y = 13 + i * lh;
    const end = i === rows - 1 ? rand(30, 50) : rand(72, 94); // de laatste regel is korter: daar komt de smiley
    let x = i === 0 ? rand(2, 6) : rand(0, 4);
    d += `M${r(x)} ${r(y + rand(-1, 1))}`;
    while (x < end) {
      // kleine lusjes en golfjes, af en toe een gat (een nieuw woord)
      const step = rand(3, 6), up = rand(3, 7);
      if (Math.random() < 0.12 && x > 10) { x += rand(4, 7); d += ` M${r(x)} ${r(y + rand(-1, 1))}`; continue; }
      d += Math.random() < 0.35
        ? ` c${r(step * 0.9)} ${r(-up)} ${r(-step * 0.3)} ${r(-up)} ${r(step)} 0`
        : ` q${r(step / 2)} ${r(-up * rand(0.4, 1))} ${r(step)} ${r(rand(-0.8, 0.8))}`;
      x += step;
    }
    endLast = x;
    yLast = y;
  }
  // smiley op de regel: een net niet ronde cirkel (overlapt een beetje bij het sluiten), oogjes en een lach
  const R = 6.5, cx = endLast + rand(9, 13), cy = yLast - 3;
  const start = rand(0, Math.PI * 2);
  let face = "";
  for (let k = 0; k <= 26; k++) {
    const t = start + (k / 24) * Math.PI * 2, rr = R + Math.sin(t * 3 + start) * 0.4;
    face += `${k ? " L" : "M"}${r(cx + Math.cos(t) * rr)} ${r(cy + Math.sin(t) * rr * 0.95)}`;
  }
  const eyes = `M${r(cx - 2.4)} ${r(cy - 2.4)} l0.2 1.3 M${r(cx + 2.2)} ${r(cy - 2.6)} l0.2 1.3`;
  const smile = `M${r(cx - 3.6)} ${r(cy + 1)} Q${r(cx)} ${r(cy + 5.2)} ${r(cx + 3.8)} ${r(cy + 0.6)}`;
  return `<svg class="index-note-scribble" viewBox="0 0 100 ${13 + (rows - 1) * lh + 8}" aria-hidden="true"><path d="${d}"/><path d="${face} ${eyes} ${smile}"/></svg>`;
}

/* ---------- Zwevende tekstlink op de index (drijft om het vierkant heen) ---------- */
function drift(label, href, speed = 0.9, dot = false) {
  const a = document.createElement("a");
  a.className = "drift" + (dot ? " drift-dot" : "");
  a.href = href;
  if (dot) {
    a.setAttribute("aria-label", label);
    a.innerHTML = `<span class="light"></span><span class="drift-label">${esc(label)}</span>`;
  } else a.textContent = label;
  document.body.appendChild(a);

  let x = innerWidth * (0.55 + Math.random() * 0.3), y = innerHeight * (0.1 + Math.random() * 0.2);
  let ang = Math.random() * Math.PI * 2, vx = Math.cos(ang) * speed, vy = Math.sin(ang) * speed;
  let hover = false, last = performance.now();
  a.addEventListener("pointerenter", () => (hover = true));
  a.addEventListener("pointerleave", () => (hover = false));

  const step = () => {
    const now = performance.now(), dt = Math.min((now - last) / 16.67, 3);
    last = now;
    const w = a.offsetWidth, h = a.offsetHeight;
    if (!hover) {
      vx += (Math.random() - 0.5) * 0.06 * dt;
      vy += (Math.random() - 0.5) * 0.06 * dt;
      const sp = Math.hypot(vx, vy) || 1;
      vx = vx / sp * speed; vy = vy / sp * speed;
      x += vx * dt; y += vy * dt;
    }
    const W = document.documentElement.clientWidth, H = innerHeight;
    if (x < 0) { x = 0; vx = Math.abs(vx); }
    if (y < 0) { y = 0; vy = Math.abs(vy); }
    if (x > W - w) { x = W - w; vx = -Math.abs(vx); }
    if (y > H - h) { y = H - h; vy = -Math.abs(vy); }
    // om het vierkant heen
    const r = document.querySelector(".pop")?.getBoundingClientRect();
    if (r) {
      const m = 12;
      const ox = Math.min(x + w, r.right + m) - Math.max(x, r.left - m);
      const oy = Math.min(y + h, r.bottom + m) - Math.max(y, r.top - m);
      if (ox > 0 && oy > 0) {
        const left = x + w / 2 < r.left + r.width / 2, above = y + h / 2 < r.top + r.height / 2;
        if (ox < oy) { x += left ? -ox : ox; vx = left ? -Math.abs(vx) : Math.abs(vx); }
        else { y += above ? -oy : oy; vy = above ? -Math.abs(vy) : Math.abs(vy); }
      }
    }
    a.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Schuifje boven de werkbalk: hoeveel beelden naast elkaar ---------- */
// Geldt voor alle rasters op de pagina. De vakken blijven vierkant; ze worden groter of kleiner
// zodat er zoveel naast elkaar passen (tot ACROSS_MAX). Zonder keuze past het raster er vanzelf
// zoveel in als er passen. Blijft per pagina in dit tabblad (sessionStorage).
// Dubbelklik op het schuifje: weer vanzelf.
const ACROSS_KEY = "archief-across", ACROSS_MAX = 40;
let acrossStore;
try { acrossStore = JSON.parse(sessionStorage.getItem(ACROSS_KEY)) || {}; } catch { acrossStore = {}; }

function acrossSlider() {
  const wrap = document.createElement("label");
  wrap.className = "across";
  wrap.title = "Hoeveel beelden naast elkaar · dubbelklik: vanzelf";
  wrap.innerHTML = `<input type="range" min="1" max="${ACROSS_MAX}" step="1" aria-label="Aantal beelden naast elkaar"><span class="across-n" aria-hidden="true"></span>`;
  const r = wrap.querySelector("input"), n = wrap.querySelector(".across-n");
  let val = acrossStore[current] || null;
  const sync = () => {
    const b = document.body;
    b.classList.toggle("across-set", !!val);
    b.classList.toggle("across-tiny", val >= 16); // nummers onder piepkleine vakjes vallen over elkaar
    if (val) b.style.setProperty("--across", val); else b.style.removeProperty("--across");
    const g = document.querySelector(".gallery:not(.link-gallery)");
    r.value = val || (g ? getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length : 1);
    n.textContent = r.value;
    // de vulling van de lijn tot aan het bolletje
    r.style.setProperty("--fill", ((r.value - 1) / (ACROSS_MAX - 1)) * 100 + "%");
  };
  const set = v => {
    val = v;
    sync();
    if (v) acrossStore[current] = v; else delete acrossStore[current];
    try { sessionStorage.setItem(ACROSS_KEY, JSON.stringify(acrossStore)); } catch { /* geblokkeerd */ }
    bodies.forEach(measure);
  };
  r.addEventListener("input", () => set(+r.value));
  r.addEventListener("dblclick", () => set(null));
  addEventListener("resize", sync);
  requestAnimationFrame(sync); // pas als het raster op de pagina staat weet je hoeveel er vanzelf passen
  return wrap;
}

/* ---------- Archief: alles op één pagina ---------- */
function buildArchief() {
  const wrap = document.getElementById("archief");

  all.filter(c => (c.page || "themas") === current).forEach((c, ci) => {
    const items = c.images.map(f => ({ c, f }));
    const links = c.links || [];

    const sec = document.createElement("section");
    sec.className = "theme";
    sec.id = c.slug;
    sec.innerHTML = `
      <h2 class="theme-title"></h2>
      <p class="theme-q"></p>
      <p class="theme-text"></p>
      <div class="gallery"></div>`;
    const h = sec.querySelector(".theme-title");
    const p = sec.querySelector(".theme-text");
    h.textContent = c.title;
    p.innerHTML = richText(c.text || "");
    const q = sec.querySelector(".theme-q");
    q.innerHTML = richText(c.question || "");
    editable(q, c.slug + ".question", v => (c.question = v));
    editable(h, c.slug + ".title", v => (c.title = v));
    editable(p, c.slug + ".text", v => (c.text = v));

    const grid = sec.querySelector(".gallery");
    if (c.sections) grid.replaceWith(makeCharacters(c)); // de karakters: per groep een raster met uitleg
    else items.forEach((it, i) => grid.appendChild(makeImageBlock(c, it.f, i, items)));
    // eigen html-werk (bijv. een test-out): draait gewoon in de pagina, na de beelden.
    // Geen tekst eronder, alleen "open ↗"; de titel is er alleen voor schermlezers.
    if (c.embeds && c.embeds.length) {
      const eg = document.createElement("div");
      eg.className = "embed-gallery";
      c.embeds.forEach(e => {
        const fig = document.createElement("figure");
        fig.className = "embed";
        fig.innerHTML = `
          <div class="embed-frame"><iframe src="${encodeURI(e.url)}" title="${esc(e.title)}" loading="lazy" allowfullscreen></iframe></div>
          <figcaption><a href="${encodeURI(e.url)}" target="_blank" rel="noopener" aria-label="${esc(e.title)} – open los">open ↗</a></figcaption>`;
        eg.appendChild(fig);
      });
      sec.appendChild(eg);
    }
    // websites onderaan het thema, in een eigen rij (bij karakters staan ze al gestructureerd in makeCharacters)
    if (links.length && !c.sections) {
      const linkGrid = document.createElement("div");
      linkGrid.className = "gallery link-gallery";
      links.forEach((l, i) => linkGrid.appendChild(makeLinkBlock(c, l, i)));
      sec.appendChild(linkGrid);
    }
    wrap.appendChild(sec);
  });
}

/* ---------- Glue, Replace, Fly, Transparent, Invert en Reset ---------- */
// Slepen kan niet meer. Op elke archiefpagina staan zes knoppen:
//   Glue        – alle beelden plakken aan de cursor (nog eens drukken: terug in het raster)
//   Replace     – de beelden wisselen van plek binnen het raster; elke klik een andere volgorde
//   Fly         – alle beelden gaan zweven (nog eens drukken, "Land": terug in het raster)
//   Transparent – alle beelden half doorzichtig (50%); nog eens drukken: weer dicht
//   Invert      – alle beelden in negatief (kleuren omgedraaid); nog eens drukken: weer normaal
//   Reset       – alles terug op de oorspronkelijke plek en volgorde, en Transparent en Invert uit
// Van de ene stand kun je meteen naar de andere; Esc zet alles terug in het raster.
const bodies = new Map();
let rafId = null, lastFrame = 0, mode = null, returning = false, topZ = 10;
const rand = (a, b) => a + Math.random() * (b - a);
const viewW = () => document.documentElement.clientWidth;
const ease = t => 1 - Math.pow(1 - t, 3);
const clamp01 = t => Math.min(Math.max(t, 0), 1);
const upright = r => ((r % 360) + 540) % 360 - 180; // kortste draai terug naar rechtop

const glueBtn = tool("Glue", "✣", () => setMode(mode === "glue" ? null : "glue"));
const replaceBtn = tool("Replace", "⇄", () => reorder("random"));
const flyBtn = tool("Fly", "⁂", () => setMode(mode === "fly" ? null : "fly"));
const transBtn = tool("Trans\u00ADparent", "◌", () => setLook("transparent", !document.body.classList.contains("look-transparent")));
const invertBtn = tool("Invert", "◐", () => setLook("invert", !document.body.classList.contains("look-invert")));
const resetBtn = tool("Reset", "↺", () => { setLook("transparent", false); setLook("invert", false); reorder("original"); });

// Transparent en Invert: een klasse op de body, de css doet de rest (zie style.css)
function setLook(name, on) {
  document.body.classList.toggle("look-" + name, on);
  (name === "transparent" ? transBtn : invertBtn).setAttribute("aria-pressed", on);
}
transBtn.setAttribute("aria-pressed", false);
invertBtn.setAttribute("aria-pressed", false);

function setMode(m) {
  if (returning) return;
  if (!m) {
    if (!mode) return;
    mode = null;
    updateButtons();
    return stopChaos();
  }
  cancelAnimationFrame(rafId);
  settleCells(); // een Replace-animatie die nog loopt eerst afmaken
  mode = m;
  updateButtons();
  lift();
  if (m === "fly") startFly();
  else startGlue();
}

function updateButtons() {
  glueBtn.querySelector("span").textContent = mode === "glue" ? "Unglue" : "Glue";
  flyBtn.querySelector("span").textContent = mode === "fly" ? "Land" : "Fly";
  glueBtn.setAttribute("aria-pressed", mode === "glue");
  flyBtn.setAttribute("aria-pressed", mode === "fly");
  document.body.classList.toggle("glued", mode === "glue");
  document.body.classList.toggle("flying", mode === "fly");
}

// (capture: dit loopt vóór de lightbox, zodat Esc eerst alleen de lightbox sluit)
addEventListener("keydown", e => {
  if (e.key === "Escape" && mode && !(lb && lb.classList.contains("show"))) setMode(null);
}, true);

function place(b) {
  b.el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.r}deg)`;
}

function measure(b) {
  b.w = b.el.offsetWidth;
  b.h = b.el.offsetHeight || b.w;
}

// Haal elk beeld uit het raster, precies vanaf zijn eigen plek, zodat het vrij kan bewegen.
// Zweeft het al (je komt uit een andere stand), dan gaat het gewoon verder vanaf waar het is.
function lift() {
  // html-tegels (de code tests) komen bovenop, anders verdwijnen ze onder de linkbeelden
  const html = el => el.tagName === "IFRAME";
  [...document.querySelectorAll(".floater")].sort((a, b) => html(a) - html(b)).forEach(img => {
    if (bodies.has(img)) return;
    let r = img.getBoundingClientRect();
    if (!r.width) r = img.parentElement.getBoundingClientRect();
    const aspect = natW(img) ? natH(img) / natW(img) : r.height / r.width || 1;
    if (img.tagName === "IMG") img.loading = "eager";
    img.classList.add("floating");
    img.style.width = r.width + "px";
    img.style.zIndex = ++topZ;
    const b = { el: img, x: r.left, y: r.top, w: r.width, h: r.width * aspect, aspect, r: 0 };
    const fix = () => { b.aspect = natH(img) / natW(img) || b.aspect; b.h = b.w * b.aspect; };
    if (img.tagName === "IMG" && !img.complete) img.addEventListener("load", fix, { once: true });
    if (img.tagName === "VIDEO" && !img.videoWidth) img.addEventListener("loadedmetadata", fix, { once: true });
    bodies.set(img, b);
    place(b);
  });
}

/* Fly: alles gaat zweven */
function startFly() {
  const W = viewW(), H = innerHeight, now = performance.now();
  bodies.forEach(b => {
    const toW = rand(110, Math.min(300, W * 0.35));
    b.vx = rand(-3, 3); b.vy = rand(-3, 3); b.vr = rand(-0.25, 0.25);
    // eerst vliegt elk beeld naar een willekeurige plek, daarna gaat het zweven
    b.intro = {
      t0: now + rand(0, 250), dur: rand(900, 1500),
      x0: b.x, y0: b.y, w0: b.w,
      x1: rand(0, Math.max(0, W - toW)), y1: rand(0, Math.max(0, H - toW * b.aspect)), w1: toW
    };
  });
  lastFrame = now;
  rafId = requestAnimationFrame(flyTick);
}

// een zwevende html-tegel laat klikken door (anders gaan ze naar de html zelf): zoek zelf welke er onder de muis hangt
addEventListener("click", e => {
  if (mode !== "fly" || !e.isTrusted || (lb && lb.classList.contains("show")) || e.target.closest("button, nav, .pages")) return;
  const over = e.target.closest(".floating"), z = el => +el.style.zIndex || 0;
  let hit = null;
  bodies.forEach(b => {
    if (b.el.tagName !== "IFRAME" || (over && z(over) > z(b.el)) || (hit && z(hit) > z(b.el))) return;
    const a = -b.r * Math.PI / 180, dx = e.clientX - b.x - b.w / 2, dy = e.clientY - b.y - b.h / 2;
    if (Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < b.w / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < b.h / 2) hit = b.el;
  });
  if (!hit) return;
  e.preventDefault();
  e.stopPropagation();
  hit.parentElement.click();
}, true);

function flyTick() {
  const now = performance.now();
  const dt = Math.min((now - lastFrame) / 16.67, 3); // 1 = één frame op 60fps
  lastFrame = now;
  const W = viewW(), H = innerHeight;

  bodies.forEach(b => {
    if (b.intro) {
      const it = b.intro;
      const t = clamp01((now - it.t0) / it.dur), e = ease(t);
      b.x = it.x0 + (it.x1 - it.x0) * e;
      b.y = it.y0 + (it.y1 - it.y0) * e;
      b.w = it.w0 + (it.w1 - it.w0) * e;
      b.h = b.w * b.aspect;
      b.r += b.vr * dt * e;
      b.el.style.width = b.w + "px";
      if (t >= 1) { b.intro = null; measure(b); }
      place(b);
      return;
    }

    // een beetje dwalen, zodat niets ooit stil ligt of rechtdoor gaat
    b.vx += rand(-0.06, 0.06) * dt;
    b.vy += rand(-0.06, 0.06) * dt;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > 2.2) { b.vx *= 0.985; b.vy *= 0.985; }
    if (sp < 0.4) { b.vx *= 1.05; b.vy *= 1.05; }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.r += b.vr * dt;

    if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }
    if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }
    if (b.x > W - b.w) { b.x = Math.max(0, W - b.w); b.vx = -Math.abs(b.vx); }
    if (b.y > H - b.h) { b.y = Math.max(0, H - b.h); b.vy = -Math.abs(b.vy); }
    place(b);
  });
  rafId = requestAnimationFrame(flyTick);
}

/* Glue: alle beelden plakken aan de cursor */
const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });

function startGlue() {
  // hoe meer beelden, hoe groter de tros rond de cursor
  const spread = Math.min(280, 60 + bodies.size * 7);
  bodies.forEach(b => {
    const angle = rand(0, Math.PI * 2), dist = Math.sqrt(Math.random()) * spread;
    b.ox = Math.cos(angle) * dist; b.oy = Math.sin(angle) * dist; // vaste plek in de tros
    b.w1 = rand(70, 150);                                       // maat aan de cursor
    b.k = rand(0.05, 0.22);                                     // hoe strak hij volgt
    b.tilt = rand(-12, 12);
  });
  lastFrame = performance.now();
  rafId = requestAnimationFrame(glueTick);
}

function glueTick() {
  const now = performance.now();
  const dt = Math.min((now - lastFrame) / 16.67, 3);
  lastFrame = now;

  bodies.forEach(b => {
    const f = 1 - Math.pow(1 - b.k, dt); // zelfde gevoel bij elke framerate
    b.w += (b.w1 - b.w) * (1 - Math.pow(0.88, dt));
    b.h = b.w * b.aspect;
    b.el.style.width = b.w + "px";
    const tx = mouse.x + b.ox - b.w / 2, ty = mouse.y + b.oy - b.h / 2;
    const dx = (tx - b.x) * f;
    b.x += dx;
    b.y += (ty - b.y) * f;
    // kantelt mee met de beweging, als iets dat aan een touwtje hangt
    b.r += (b.tilt + Math.max(-25, Math.min(25, dx * 0.6)) - b.r) * 0.15;
    place(b);
  });
  rafId = requestAnimationFrame(glueTick);
}

// De plek (en maat) die een beeld in het raster inneemt, in schermcoördinaten
function homeRect(img) {
  const p = img.parentElement.getBoundingClientRect();
  if (img.tagName !== "IMG" && img.tagName !== "VIDEO") return { x: p.left, y: p.top, w: p.width }; // linkblok vult zijn vak
  const nw = natW(img) || p.width, nh = natH(img) || p.height;
  const k = Math.min(p.width / nw, p.height / nh, 1);
  const w = nw * k, h = nh * k;
  return { x: p.left + (p.width - w) / 2, y: p.top + (p.height - h) / 2, w };
}

// Terug in het raster (vanuit welke stand dan ook)
function stopChaos() {
  cancelAnimationFrame(rafId);
  returning = true;
  const start = performance.now();

  bodies.forEach(b => {
    b.intro = null;
    b.back = { t0: start + rand(0, 200), dur: rand(800, 1100), x0: b.x, y0: b.y, w0: b.w, r0: b.r };
  });

  // aangekomen: terug in het gewone raster
  const finish = () => {
    if (!returning) return;
    cancelAnimationFrame(rafId);
    bodies.forEach(b => {
      const img = b.el;
      img.style.transition = "none"; // geen sprong door de hover-animatie bij het omschakelen
      img.classList.remove("floating");
      img.style.width = img.style.transform = img.style.zIndex = "";
    });
    document.body.offsetWidth; // eerst de nieuwe plek vastleggen
    bodies.forEach(b => (b.el.style.transition = ""));
    bodies.clear();
    returning = false;
  };
  const ends = [...bodies.values()].map(b => b.back.t0 + b.back.dur - start);
  setTimeout(finish, (ends.length ? Math.max(...ends) : 0) + 100); // vangnet, ook als de animatie hapert

  const step = () => {
    const now = performance.now();
    let busy = false;
    bodies.forEach(b => {
      const bk = b.back;
      const t = clamp01((now - bk.t0) / bk.dur), e = ease(t);
      const home = homeRect(b.el); // elke frame opnieuw, zodat scrollen niet uitmaakt
      b.x = bk.x0 + (home.x - bk.x0) * e;
      b.y = bk.y0 + (home.y - bk.y0) * e;
      b.w = bk.w0 + (home.w - bk.w0) * e;
      b.r = upright(bk.r0) * (1 - e);
      b.el.style.width = b.w + "px";
      place(b);
      if (t < 1) busy = true;
    });
    if (busy) rafId = requestAnimationFrame(step);
    else finish();
  };
  rafId = requestAnimationFrame(step);
}

addEventListener("resize", () => bodies.forEach(measure));

/* Replace en Reset: een andere (of de oorspronkelijke) volgorde binnen het raster */
function reorder(how) {
  const loose = !!mode || returning; // zweven ze, dan vliegen ze straks naar hun nieuwe vak
  if (!loose) settleCells();
  document.querySelectorAll(".gallery:not(.link-gallery)").forEach(g => {
    // een iframe dat verhuist begint opnieuw: in een raster met html wisselt alleen de volgorde in css
    const still = !!g.querySelector("iframe");
    const cells = [...g.children].filter(el => el.classList.contains("cell"));
    if (still) cells.sort((a, b) => a.style.order - b.style.order);
    if (cells.length < 2) return;
    let next;
    if (how === "original") next = cells.slice().sort((a, b) => a.dataset.order - b.dataset.order);
    else {
      // husselen, en zorgen dat het echt een andere volgorde is
      for (let tries = 0; tries < 5; tries++) {
        next = cells.slice();
        for (let i = next.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [next[i], next[j]] = [next[j], next[i]];
        }
        if (next.some((c, i) => c !== cells[i])) break;
      }
    }
    if (next.every((c, i) => c === cells[i])) return;
    const before = loose ? null : new Map(cells.map(c => [c, c.getBoundingClientRect()]));
    next.forEach((c, i) => still ? (c.style.order = i) : g.appendChild(c));
    if (before) glide(cells, before);
  });
  if (mode) setMode(null);
}

// elk vak glijdt van zijn oude naar zijn nieuwe plek
function glide(cells, before) {
  const moving = [];
  cells.forEach(c => {
    const a = before.get(c), b = c.getBoundingClientRect();
    const dx = a.left - b.left, dy = a.top - b.top;
    if (!dx && !dy) return;
    c.style.transition = "none";
    c.style.transform = `translate(${dx}px, ${dy}px)`;
    moving.push(c);
  });
  document.body.offsetWidth; // beginstand vastleggen
  moving.forEach(c => {
    c.style.transition = `transform ${rand(0.7, 1).toFixed(2)}s cubic-bezier(0.2, 0.7, 0.2, 1) ${rand(0, 0.15).toFixed(2)}s`;
    c.style.transform = "";
    c.addEventListener("transitionend", () => (c.style.transition = ""), { once: true });
  });
}

// een glijdend vak direct op zijn plek zetten (anders kloppen de maten niet als de beelden loskomen)
function settleCells() {
  document.querySelectorAll(".gallery > .cell").forEach(c => {
    if (!c.style.transform && !c.style.transition) return;
    c.style.transition = "none";
    c.style.transform = "";
    c.offsetWidth;
    c.style.transition = "";
  });
}

/* ---------- Lightbox ---------- */
let lb, lbImg, lbVid, lbFrame, lbCount, lbCap, lbPage, lbItems, lbIndex, lbP = 1, lbBack = null;

// html in de lightbox: steeds een vers iframe. Zo stopt de vorige echt (ook een webcam) en blijft de
// terug-knop van de browser gewoon werken.
function lbShowHtml(url) {
  if (lbFrame.dataset.url === url) return;
  const f = document.createElement("iframe");
  f.dataset.url = url;
  f.hidden = !url;
  f.title = url ? testName(url) : "";
  if (url) {
    f.src = url;
    f.addEventListener("load", () => {
      try {
        // Esc en de pijltjes blijven werken als je in de html hebt geklikt
        f.contentWindow.addEventListener("keydown", e => {
          if (e.key === "Escape") closeLightbox();
          if (e.target.matches && e.target.matches("input")) return; // pijltjes op een schuifje zijn voor het schuifje
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        });
        f.contentWindow.focus();
      } catch { /* direct vanuit de map geopend: dan mag het niet */ }
    });
  }
  lbFrame.replaceWith(f);
  lbFrame = f;
}

function openLightbox(items, i) {
  if (!lb) {
    lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "groot beeld");
    lb.tabIndex = -1;
    lb.innerHTML = `
      <button class="lb-close">Close ×</button>
      <button class="lb-prev" aria-label="Previous">←</button>
      <img alt="">
      <video controls loop playsinline hidden></video>
      <iframe hidden title="" data-url=""></iframe>
      <button class="lb-next" aria-label="Next">→</button>
      <div class="lb-foot"><span class="lb-cap"></span><span class="lb-page"></span><span class="lb-count"></span></div>`;
    document.body.appendChild(lb);
    lbImg = lb.querySelector("img");
    lbVid = lb.querySelector("video");
    lbFrame = lb.querySelector("iframe");
    lbCount = lb.querySelector(".lb-count");
    lbCap = lb.querySelector(".lb-cap");
    lbPage = lb.querySelector(".lb-page");
    // klik op een pdf-pagina: volgende pagina
    lbImg.addEventListener("click", () => { if (isPdf(lbItems[lbIndex].f)) step(1); });
    lb.querySelector(".lb-close").onclick = closeLightbox;
    lb.querySelector(".lb-prev").onclick = () => step(-1);
    lb.querySelector(".lb-next").onclick = () => step(1);
    lb.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
    // op een telefoon: vegen naar het volgende beeld
    let tx = null, ty = 0;
    lb.addEventListener("touchstart", e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; ty = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", e => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      tx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    });
    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("show")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }
  lbItems = items;
  lbIndex = i;
  lbP = 1;
  showLightbox();
  lbBack = document.activeElement;
  lb.classList.add("show");
  if (!isHtml(items[i].f)) lb.focus({ preventScroll: true });
  document.body.style.overflow = "hidden";
  // wat erachter zit hoeft even niet te draaien
  document.querySelectorAll(".cell-img > iframe").forEach(fr => tell(fr, { archief: "pauze", aan: true }));
}

function showLightbox() {
  const it = lbItems[lbIndex];
  const vid = isVideo(it.f), html = isHtml(it.f);
  lbImg.hidden = vid || html;
  lbVid.hidden = !vid;
  lbShowHtml(html ? src(it.c, it.f) : "");
  if (vid) { lbVid.src = src(it.c, it.f); lbVid.play().catch(() => {}); }
  else { lbVid.pause(); lbVid.removeAttribute("src"); if (!html) lbImg.src = isPdf(it.f) ? pageSrc(it.c, it.f, lbP) : src(it.c, it.f); }
  const pages = isPdf(it.f) ? pageCount(it.c, it.f) : 0;
  lbPage.textContent = pages ? `pagina ${lbP} / ${pages}` : "";
  lbImg.classList.toggle("lb-pdf", pages > 1);
  // volgende pagina alvast laden
  if (pages && lbP < pages) new Image().src = pageSrc(it.c, it.f, lbP + 1);
  const hit = charHit(it.c, it.f);
  lbCap.innerHTML = hit
    ? `<b>${esc(hit.k.name)}</b> ${esc(hit.k.by)}${hit.b.credit || hit.b.url ? `<br>beeld: ${esc(hit.b.credit || "")} ${hit.b.url ? out(hit.b.url, "origineel") : ""}` : ""}`
    : esc(it.c.page === "code" && html ? testName(it.f) : it.c.title) + pdfLink(it.c, it.f) + imgLinkTag(it.c, it.f)
    + (html ? ` <a class="pdf-link" href="${src(it.c, it.f)}" target="_blank" rel="noopener">open los ↗</a>` : "");
  // de buren alvast laden, zodat bladeren meteen gaat
  [1, -1].forEach(d => {
    const nb = lbItems[(lbIndex + d + lbItems.length) % lbItems.length];
    if (!isVideo(nb.f) && !isHtml(nb.f)) new Image().src = view(nb.c, nb.f);
  });
  lbCount.textContent = it.c.page === "code" ? "" : `${pad(lbIndex + 1, 3)} / ${pad(lbItems.length, 3)}`;
}

// pijltjes: eerst door de pagina's van een pdf, daarna naar het volgende item
function step(d) {
  const it = lbItems[lbIndex];
  const pages = isPdf(it.f) ? pageCount(it.c, it.f) : 1;
  if (lbP + d >= 1 && lbP + d <= pages) { lbP += d; return showLightbox(); }
  const n = lbItems.length;
  lbIndex = (lbIndex + d + n) % n;
  const nx = lbItems[lbIndex];
  lbP = d < 0 && isPdf(nx.f) ? pageCount(nx.c, nx.f) : 1;
  showLightbox();
}

function closeLightbox() {
  lb.classList.remove("show");
  lbVid.pause();
  lbShowHtml("");
  document.body.style.overflow = "";
  document.querySelectorAll(".cell-img > iframe").forEach(fr => tell(fr, { archief: "pauze", aan: false }));
  if (lbBack && lbBack.isConnected) lbBack.focus({ preventScroll: true });
}

/* ---------- Alle beelden van de hele site op één pagina ---------- */
function buildAlles() {
  const wrap = document.getElementById("archief");
  const items = all.filter(c => c.page !== "code").flatMap(c => c.images.map(f => ({ c, f })));
  const sec = document.createElement("section");
  sec.className = "theme";
  sec.id = "alles";
  sec.innerHTML = `
    <h2 class="theme-title">alle beelden</h2>
    <p class="theme-text">${items.length} beelden uit het hele archief</p>
    <div class="gallery"></div>`;
  const grid = sec.querySelector(".gallery");
  items.forEach((it, i) => grid.appendChild(makeImageBlock(it.c, it.f, i, items)));
  wrap.appendChild(sec);
}

/* ---------- Heatmap: waar je muis is geweest, sinds je de site binnenkwam ---------- */
// Op elke pagina wordt bijgehouden waar de muis is: een beetje bij het bewegen, meer waar hij stil blijft
// staan. Dat blijft in je eigen browser (sessionStorage) en verdwijnt als je het tabblad sluit.
// De knop "Heatmap" laat het zien als een warmtebeeld; aan blijft aan, ook op de volgende pagina,
// en linksonder staat dan je route door de site.
const HEAT_KEY = "inspiratiearchief-heatmap";
const HEAT_CELL = 8;      // px: zo fijn wordt de muis bijgehouden
const HEAT_R = 36;        // px: straal van een warme vlek
const HEAT_SCALE = 0.5;   // tekenresolutie; wazig is juist goed
const heatPage = location.pathname.split("/").pop() || "index.html";
const heatNames = { "index.html": "index", "themas.html": "thema's", "connectors.html": "overige connecties",
  "24days.html": "24 days challenge", "presearch.html": "presearch", "alles.html": "alle beelden", "code.html": "code tests", "karakters.html": "karakters",
  "notities.html": "notities" };

let heatStore = {};
try { heatStore = JSON.parse(sessionStorage.getItem(HEAT_KEY)) || {}; } catch { heatStore = {}; }
heatStore.pages = heatStore.pages || {};
heatStore.route = heatStore.route || [];
if (heatStore.route[heatStore.route.length - 1] !== heatPage) heatStore.route.push(heatPage);
// cellen: sleutel = rij * 4096 + kolom (in pagina-coördinaten), waarde = warmte
const heatCells = new Map(Object.entries(heatStore.pages[heatPage] || {}).map(([k, v]) => [+k, v]));
let heatDirty = true;

function heatSave() {
  if (!heatDirty) return;
  const obj = {};
  heatCells.forEach((w, k) => (obj[k] = Math.round(w * 10) / 10));
  heatStore.pages[heatPage] = obj;
  try { sessionStorage.setItem(HEAT_KEY, JSON.stringify(heatStore)); heatDirty = false; } catch { /* vol of geblokkeerd */ }
}
setInterval(heatSave, 2000);
addEventListener("pagehide", heatSave);
document.addEventListener("visibilitychange", () => { if (document.hidden) heatSave(); });

function heatAdd(docX, docY, w) {
  const cx = Math.floor(docX / HEAT_CELL), cy = Math.floor(docY / HEAT_CELL);
  if (cx < 0 || cy < 0 || cx >= 4096) return;
  const k = cy * 4096 + cx;
  heatCells.set(k, Math.min(80, (heatCells.get(k) || 0) + w));
  heatDirty = true;
}

// muis volgen: bij bewegen een spoor (ook tussen twee metingen in), bij stilstaan steeds warmer
let heatX = null, heatY = null, heatInside = false, heatMoved = false;
addEventListener("pointermove", e => {
  const x = e.clientX + scrollX, y = e.clientY + scrollY;
  if (heatInside && heatX !== null) {
    const px = heatX + scrollX, py = heatY + scrollY, d = Math.hypot(x - px, y - py);
    for (let t = 16; t < d; t += 16) heatAdd(px + (x - px) * t / d, py + (y - py) * t / d, 0.3);
  }
  heatAdd(x, y, 0.3);
  heatX = e.clientX; heatY = e.clientY; heatInside = true; heatMoved = true;
  heatRequest();
}, { passive: true });
document.documentElement.addEventListener("mouseleave", () => (heatInside = false));
addEventListener("blur", () => (heatInside = false));
setInterval(() => {
  if (heatInside && heatX !== null && !heatMoved) { heatAdd(heatX + scrollX, heatY + scrollY, 1); heatRequest(); }
  heatMoved = false;
}, 100);

// tekenen: eerst grijze vlekken op elkaar, dan inkleuren als een warmtebeeld
let heatCanvas = null, heatCtx, heatShadow, heatSctx, heatSprite, heatPalette, heatRoute;
let heatQueued = false, heatLast = 0;

function heatSetup() {
  heatCanvas = document.createElement("canvas");
  heatCanvas.id = "heatmap";
  heatCanvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(heatCanvas);
  heatCtx = heatCanvas.getContext("2d");
  heatShadow = document.createElement("canvas");
  heatSctx = heatShadow.getContext("2d", { willReadFrequently: true });
  // één zachte vlek, die steeds opnieuw gestempeld wordt
  const r = HEAT_R * HEAT_SCALE;
  heatSprite = document.createElement("canvas");
  heatSprite.width = heatSprite.height = Math.ceil(r * 2);
  const g = heatSprite.getContext("2d"), grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, "rgba(0,0,0,1)");
  grd.addColorStop(0.35, "rgba(0,0,0,0.7)");
  grd.addColorStop(0.7, "rgba(0,0,0,0.22)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, r * 2, r * 2);
  // kleuren van een warmtecamera: van koud paars via rood en oranje naar witgeel
  const p = document.createElement("canvas");
  p.width = 256; p.height = 1;
  const pg = p.getContext("2d"), lin = pg.createLinearGradient(0, 0, 256, 0);
  [[0, "#120a30"], [0.2, "#3b0f6f"], [0.4, "#8c2981"], [0.58, "#de4968"], [0.74, "#fe9f6d"], [0.88, "#fcd25a"], [1, "#fcfdbf"]]
    .forEach(([t, c]) => lin.addColorStop(t, c));
  pg.fillStyle = lin;
  pg.fillRect(0, 0, 256, 1);
  heatPalette = pg.getImageData(0, 0, 256, 1).data;
  for (let i = 0; i < 256; i++) heatPalette[i * 4 + 3] = Math.round(Math.min(1, (i / 255) * 2.4) * 225);
  // route door de site
  heatRoute = document.createElement("nav");
  heatRoute.className = "heat-route";
  document.body.appendChild(heatRoute);
  addEventListener("scroll", heatRequest, { passive: true });
  addEventListener("resize", heatRequest);
}

function heatRequest() {
  if (!heatStore.on || heatQueued) return;
  heatQueued = true;
  requestAnimationFrame(() => {
    heatQueued = false;
    const now = performance.now();
    if (now - heatLast < 60) return void setTimeout(heatRequest, 60 - (now - heatLast));
    heatLast = now;
    heatRender();
  });
}

function heatRender() {
  const W = Math.ceil(innerWidth * HEAT_SCALE), H = Math.ceil(innerHeight * HEAT_SCALE);
  if (heatCanvas.width !== W || heatCanvas.height !== H) {
    heatCanvas.width = heatShadow.width = W;
    heatCanvas.height = heatShadow.height = H;
  }
  heatSctx.clearRect(0, 0, W, H);
  const r = HEAT_R * HEAT_SCALE, d = r * 2;
  const left = scrollX - HEAT_R, top = scrollY - HEAT_R;
  const right = scrollX + innerWidth + HEAT_R, bottom = scrollY + innerHeight + HEAT_R;
  heatCells.forEach((w, k) => {
    const x = (k % 4096 + 0.5) * HEAT_CELL, y = (Math.floor(k / 4096) + 0.5) * HEAT_CELL;
    if (x < left || x > right || y < top || y > bottom) return;
    heatSctx.globalAlpha = 1 - Math.exp(-w * 0.35);
    heatSctx.drawImage(heatSprite, (x - scrollX) * HEAT_SCALE - r, (y - scrollY) * HEAT_SCALE - r, d, d);
  });
  const img = heatSctx.getImageData(0, 0, W, H), px = img.data;
  for (let i = 0; i < px.length; i += 4) {
    const o = px[i + 3] * 4;
    px[i] = heatPalette[o]; px[i + 1] = heatPalette[o + 1]; px[i + 2] = heatPalette[o + 2]; px[i + 3] = heatPalette[o + 3];
  }
  heatCtx.putImageData(img, 0, 0);
}

function heatRouteRender() {
  const r = heatStore.route.slice(-12);
  heatRoute.innerHTML = `<span>route</span> ` + (heatStore.route.length > 12 ? "… → " : "") +
    r.map((p, i) => i === r.length - 1
      ? `<b>${esc(heatNames[p] || p)}</b>`
      : `<a href="${encodeURI(p)}">${esc(heatNames[p] || p)}</a>`).join(" → ");
}

function setHeat(on) {
  heatStore.on = on;
  heatDirty = true;
  heatSave();
  if (on && !heatCanvas) heatSetup();
  if (heatCanvas) {
    heatCanvas.hidden = !on;
    heatRoute.hidden = !on;
  }
  heatBtn.setAttribute("aria-pressed", on);
  if (on) { heatRouteRender(); heatRender(); }
}

const heatBtn = tool("Heatmap", "◉", () => setHeat(!heatStore.on));

/* ---------- Start ---------- */
if (current === "index") {
  buildIndex();
  if (!TOUCH) indexNote();
}
if (current === "index" && !TOUCH) {
  // op de index alleen de Heatmap-knop (er is daar geen raster om mee te spelen)
  const bar = document.createElement("div");
  bar.className = "toolbar";
  bar.append(heatBtn);
  const dock = document.createElement("div");
  dock.className = "dock";
  dock.append(bar);
  document.body.append(dock);
}
// elke andere pagina (ook nieuwe, gemaakt in de Archief Editor) is een archiefpagina
if (current && !["index", "alles", "notities"].includes(current)) {
  buildArchief();
  buildChrome();
  // de blokken worden pas hier gemaakt: een link als karakters.html#karakter-12 alsnog opzoeken
  if (current === "karakters" && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if (current === "alles") {
  buildAlles();
  buildChrome();
}
if (current === "notities") {
  buildNotes();
  buildChrome();
}

// stond de heatmap aan op de vorige pagina, dan staat hij hier ook aan
setHeat(!TOUCH && !!heatStore.on);
