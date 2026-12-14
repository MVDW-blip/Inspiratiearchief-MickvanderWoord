// Notities tekenen: gedeeld door de site (notities.html) en de Archief Editor.
// Een blok is gewone tekst; zo krijgt het structuur:
//   een regel            → een punt
//   twee spaties ervoor  → een punt eronder (tot drie diep)
//   # kopje              → een kopje binnen het blok
//   [ ] iets / [x] iets  → afvinken
//   een lege regel       → wat ruimte
// Webadressen worden vanzelf links.
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const linkify = s => esc(s).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)"']/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
  const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const two = n => String(n).padStart(2, "0");

  function lines(text) {
    const out = [];
    String(text || "").replace(/\s+$/, "").split("\n").forEach((raw, i) => {
      if (!raw.trim()) { out.push(`<li class="nl-gap" aria-hidden="true"></li>`); return; }
      const lead = raw.match(/^[ \t]*/)[0].replace(/\t/g, "  ").length;
      const indent = Math.min(3, Math.floor(lead / 2));
      let t = raw.trim();
      if (/^#+\s*/.test(t)) {
        out.push(`<li class="nl-head" data-line="${i}">${linkify(t.replace(/^#+\s*/, ""))}</li>`);
        return;
      }
      t = t.replace(/^[-*•–]\s+/, "");
      const box = t.match(/^\[( |x|X)\]\s*/);
      let cls = "nl", pre = "";
      if (box) {
        const on = box[1] !== " ";
        cls += on ? " nl-done" : " nl-todo";
        pre = `<span class="nl-box" role="checkbox" aria-checked="${on}" aria-label="afvinken"></span>`;
        t = t.slice(box[0].length);
      }
      out.push(`<li class="${cls}" data-line="${i}" style="--in:${indent}">${pre}<span class="nl-t">${linkify(t)}</span></li>`);
    });
    return `<ul class="note-lines">${out.join("")}</ul>`;
  }

  // [ ] ↔ [x] op regel i
  function toggle(text, i) {
    const ls = String(text || "").split("\n");
    if (ls[i] != null) ls[i] = ls[i].replace(/\[( |x|X)\]/, m => (m === "[ ]" ? "[x]" : "[ ]"));
    return ls.join("\n");
  }

  // "2026-12-14T15:20" → "14 dec 2026 · 15:20"
  function when(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return String(iso || "");
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} · ${two(d.getHours())}:${two(d.getMinutes())}`;
  }

  function now() {
    const d = new Date();
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
  }

  window.NotesView = { esc, linkify, lines, toggle, when, now };
})();
