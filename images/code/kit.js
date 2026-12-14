// kit.js — het gereedschap onder alle code tests. Geen bibliotheken, geen installatie.
// Een test meenemen naar een andere site? Kopieer het .html-bestand, dit bestand en (als de test
// beelden gebruikt) de map assets/. Meer is er niet nodig. De beeldtests kiezen uit het hele archief (Kit.archief);
// zonder ../../data.js gebruiken ze hun eigen lijstje uit assets/.
//
//   Kit.loop((t, dt) => …)      tekent alleen als de test in beeld is (en niet op pauze staat)
//   Kit.pointer                 { x, y, dx, dy, down, real } van 0 tot 1; beweegt uit zichzelf als niemand iets doet
//   Kit.canvas() / Kit.webgl()  een doek dat altijd het hele venster vult
//   Kit.hint / knop / schuif    de kleine grijze tekst en knoppen
"use strict";

window.Kit = (() => {
  const embedded = window.parent !== window;
  // een tegel in het raster: kleiner, zonder tekst en knoppen
  const tile = location.hash === "#tegel" || (embedded && innerWidth > 0 && Math.max(innerWidth, innerHeight) <= 480);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches; // telefoon of tablet
  document.documentElement.classList.toggle("tegel", tile);

  const css = document.createElement("style");
  css.textContent = `
    html, body { margin: 0; height: 100%; overflow: hidden; background: #000; color: #a0a0a0; overscroll-behavior: none;
      font: 11px/1.4 "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: 0.04em;
      -webkit-user-select: none; user-select: none; -webkit-font-smoothing: antialiased; }
    body { touch-action: none; }
    .doek { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
    .hint { position: fixed; z-index: 5; left: 16px; top: 16px; max-width: 60vw; padding: 4px 8px;
      background: rgba(0, 0, 0, 0.7); pointer-events: none; transition: opacity 1.2s; }
    .hint.weg { opacity: 0; }
    .knoppen { position: fixed; z-index: 6; left: 16px; bottom: 56px; display: flex; flex-wrap: wrap; gap: 2px; align-items: stretch; }
    .knoppen button, .knoppen label { font: inherit; font-size: 10px; letter-spacing: inherit; color: #b0b0b0; background: rgba(0, 0, 0, 0.78);
      border: 0; padding: 9px 11px; cursor: pointer; display: flex; gap: 8px; align-items: center; }
    .knoppen button:hover { background: #222; color: #fff; }
    .knoppen button:focus-visible, .knoppen input:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }
    .knoppen input { width: 84px; accent-color: #b0b0b0; margin: 0; }
    .melding { position: fixed; inset: 0; display: grid; place-items: center; text-align: center; padding: 24px; }
    html.tegel .hint, html.tegel .knoppen { display: none; }`;
  document.head.appendChild(css);

  /* ---------- muis en vingers ---------- */
  const pointer = { x: 0.5, y: 0.5, dx: 0, dy: 0, down: false, real: false };
  let px = 0.5, py = 0.5, lastReal = -1e9, start = null;
  const taps = [];
  const onUi = e => e.target.closest && e.target.closest(".knoppen, a");

  function real(x, y) {
    pointer.x = x;
    pointer.y = y;
    // na een stilte (of een nieuwe vinger) niet in één keer over het hele scherm vegen
    if (!pointer.real) { px = x; py = y; }
    pointer.real = true;
    lastReal = performance.now();
    kick();
  }
  addEventListener("pointermove", e => real(e.clientX / innerWidth, e.clientY / innerHeight));
  addEventListener("pointerdown", e => {
    if (onUi(e)) return;
    if (e.pointerType !== "mouse") pointer.real = false;
    real(e.clientX / innerWidth, e.clientY / innerHeight);
    pointer.down = true;
    start = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", e => {
    pointer.down = false;
    lastReal = performance.now();
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8 && performance.now() - start.t < 400) taps.forEach(f => f(pointer));
    start = null;
  });
  ["pointercancel", "blur"].forEach(n => addEventListener(n, () => { pointer.down = false; start = null; }));
  document.addEventListener("contextmenu", e => e.preventDefault());

  // de site stuurt door waar de muis is als je over een tegel gaat, en zet tegels op pauze
  let paused = false, lost = false, release = null, away = 0;
  addEventListener("message", e => {
    if (!embedded || e.source !== window.parent || !e.data) return;
    const m = e.data;
    if (m.archief === "muis" && Number.isFinite(m.x) && Number.isFinite(m.y)) real(m.x, m.y);
    if (m.archief === "pauze") { paused = !!m.aan; if (!paused) revive(); kick(); }
  });

  /* ---------- de klok ---------- */
  let fn = null, raf = 0, last = 0, t = 0, visible = true;

  function frame(now) {
    raf = 0;
    if (!fn || !visible || paused || document.hidden) return;
    const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.05);
    last = now;
    t += dt;
    const quiet = !pointer.down && now - lastReal > 2600; // ingedrukt houden zonder bewegen is ook iets doen
    if (quiet && !calm) {
      // niemand doet iets: de test speelt met zichzelf
      pointer.real = pointer.down = false;
      const ax = 0.5 + 0.3 * Math.sin(t * 0.9) * Math.cos(t * 0.23), ay = 0.5 + 0.28 * Math.sin(t * 1.27 + 1);
      const k = 1 - Math.exp(-dt * 2.5);
      pointer.x += (ax - pointer.x) * k;
      pointer.y += (ay - pointer.y) * k;
    }
    pointer.dx = pointer.x - px;
    pointer.dy = pointer.y - py;
    px = pointer.x;
    py = pointer.y;
    try {
      fn(t, dt);
    } catch (err) {
      console.error(err);
      fn = null;
      return melding("Deze test liep vast. Herlaad de pagina om het opnieuw te proberen.");
    }
    // wie rust wil (systeeminstelling "verminder beweging") krijgt een stilstaande tegel
    if (calm && tile && t > 1.5 && quiet) return;
    if (!raf) raf = requestAnimationFrame(frame); // een test die in zijn eigen beeld kick() roept, mag er geen tweede klok bij krijgen
  }
  // telefoons geven maar een paar WebGL-doeken tegelijk: is dit doek afgepakt, dan begint de test opnieuw zodra hij weer in beeld komt
  function revive() { if (lost && visible && !paused) location.reload(); }
  function kick() {
    if (raf || !fn) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function loop(f) {
    fn = f;
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting;
      // een tegel die even uit beeld is geeft zijn WebGL-doek terug (een browser heeft er maar zestien)
      clearTimeout(away);
      if (!visible && tile && release) away = setTimeout(release, 3000);
      revive();
      kick();
    }).observe(document.documentElement);
    kick();
  }
  document.addEventListener("visibilitychange", kick);

  /* ---------- doek ---------- */
  // max: hoeveel pixels per schermpunt (hoger = scherper en zwaarder)
  function canvas({ max = 2, onresize } = {}) {
    const el = document.createElement("canvas");
    el.className = "doek";
    document.body.prepend(el);
    const c = { el, w: 2, h: 2, dpr: 1 };
    c.fit = () => {
      c.dpr = Math.min(devicePixelRatio || 1, tile ? Math.min(max, 1.5) : max);
      c.w = Math.max(2, Math.round(innerWidth * c.dpr));
      c.h = Math.max(2, Math.round(innerHeight * c.dpr));
      if (el.width === c.w && el.height === c.h) return;
      el.width = c.w;
      el.height = c.h;
      if (c.onresize) c.onresize(c);
    };
    c.fit();
    c.onresize = onresize;
    addEventListener("resize", () => { c.fit(); kick(); });
    return c;
  }

  /* ---------- WebGL ---------- */
  const VS = `#version 300 es
    out vec2 uv;
    void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const HEAD = `#version 300 es
    precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp usampler2D;`;
  const LIB = `
    in vec2 uv; out vec4 uit;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 17.31)); }
    float ruis(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    // beeldvullend, zonder te vervormen (zoals object-fit: cover)
    vec2 cover(vec2 p, float doek, float beeld) { vec2 s = doek > beeld ? vec2(1.0, beeld / doek) : vec2(doek / beeld, 1.0); return (p - 0.5) * s + 0.5; }
    // de kleuren van de Heatmap-knop
    vec3 warmte(float t) { t = clamp(t, 0.0, 1.0);
      vec3 c = mix(vec3(0.07, 0.04, 0.19), vec3(0.23, 0.06, 0.44), smoothstep(0.0, 0.2, t));
      c = mix(c, vec3(0.55, 0.16, 0.51), smoothstep(0.2, 0.4, t)); c = mix(c, vec3(0.87, 0.29, 0.41), smoothstep(0.4, 0.58, t));
      c = mix(c, vec3(1.0, 0.62, 0.43), smoothstep(0.58, 0.74, t)); c = mix(c, vec3(0.99, 0.82, 0.35), smoothstep(0.74, 0.88, t));
      return mix(c, vec3(0.99, 0.99, 0.75), smoothstep(0.88, 1.0, t)); }`;

  function webgl(opts = {}) {
    const c = canvas(opts);
    const gl = c.el.getContext("webgl2", { alpha: false, antialias: !!opts.antialias, depth: !!opts.depth, powerPreference: "high-performance" });
    if (!gl) {
      melding("Deze test heeft WebGL2 nodig; deze browser heeft dat niet.");
      throw new Error("geen WebGL2");
    }
    const full = !!gl.getExtension("EXT_color_buffer_float");
    const half = full || !!gl.getExtension("EXT_color_buffer_half_float");
    const smooth = !!gl.getExtension("OES_texture_float_linear");
    c.el.addEventListener("webglcontextlost", e => { 
      e.preventDefault();
      fn = null;
      lost = true;
      // gebeurt het terwijl je kijkt, dan ook opnieuw; hooguit tien keer, anders pakken tegels elkaars doek af
      const keer = +window.name || 0;
      if (keer < 10) setTimeout(() => { if (visible && !paused) window.name = keer + 1; revive(); }, 500 + Math.random() * 700);
    });
    c.el.addEventListener("webglcontextrestored", () => location.reload());

    release = () => { const x = gl.getExtension("WEBGL_lose_context"); if (x && !visible && !gl.isContextLost()) x.loseContext(); };

    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + "\n" + src.split("\n").map((l, i) => i + 1 + " " + l).join("\n"));
      return s;
    }
    function program(fs, vs) {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vs ? HEAD + vs : VS));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, HEAD + (vs ? "" : LIB) + fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i);
        u[a.name.replace("[0]", "")] = { loc: gl.getUniformLocation(p, a.name), type: a.type };
      }
      return { p, u };
    }
    function use(prog, values = {}) {
      gl.useProgram(prog.p);
      let unit = 0;
      for (const k in values) {
        const u = prog.u[k], v = values[k];
        if (!u) continue; // door de compiler weggelaten
        switch (u.type) {
          case gl.FLOAT: v.length ? gl.uniform1fv(u.loc, v) : gl.uniform1f(u.loc, v); break;
          case gl.FLOAT_VEC2: gl.uniform2fv(u.loc, v); break;
          case gl.FLOAT_VEC3: gl.uniform3fv(u.loc, v); break;
          case gl.FLOAT_VEC4: gl.uniform4fv(u.loc, v); break;
          case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.loc, false, v); break;
          case gl.INT: case gl.BOOL: gl.uniform1i(u.loc, v); break;
          default: // een beeld
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(v.kind || gl.TEXTURE_2D, v.tex);
            gl.uniform1i(u.loc, unit++);
        }
      }
    }
    function into(target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
      gl.viewport(0, 0, target ? target.w : c.w, target ? target.h : c.h);
    }
    function draw(prog, values, target) {
      into(target);
      use(prog, values);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // een onzichtbaar doek om mee te rekenen
    function target(w, h, { precise = false, filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE } = {}) {
      w = Math.max(2, Math.round(w));
      h = Math.max(2, Math.round(h));
      const tex = gl.createTexture(), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      const f32 = precise && full;
      if (!half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, f32 ? gl.RGBA32F : gl.RGBA16F, w, h, 0, gl.RGBA, f32 ? gl.FLOAT : gl.HALF_FLOAT, null);
      const fl = f32 && !smooth ? gl.NEAREST : filter;
      [[gl.TEXTURE_MIN_FILTER, fl], [gl.TEXTURE_MAG_FILTER, fl], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]
        .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb, w, h, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); } };
    }
    // twee doeken die elkaar afwisselen: lezen van de een, schrijven naar de ander
    function pair(w, h, o) {
      let a = target(w, h, o), b = target(w, h, o);
      return {
        w: a.w, h: a.h,
        get read() { return a; },
        pass(prog, values) { draw(prog, values, b); [a, b] = [b, a]; },
        free() { a.free(); b.free(); }
      };
    }
    function texture(img, { mip = true, wrap = gl.CLAMP_TO_EDGE, tex = gl.createTexture() } = {}) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      const put = src => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      try { put(img); } catch { img = stand(); put(img); } // direct vanuit de map geopend: de browser blokkeert het beeld
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      const iw = img.naturalWidth || img.videoWidth || img.width, ih = img.naturalHeight || img.videoHeight || img.height;
      return { tex, w: iw, h: ih, asp: iw / ih };
    }
    // de beelden van het archief als stapel (één laag per beeld van atlasMaat × atlasMaat)
    async function atlas() {
      const A = window.ATLAS, Z = atlasMaat, img = await image(atlasBeeld), S = img.width / A.cols, tex = gl.createTexture(), kind = gl.TEXTURE_2D_ARRAY;
      const cut = document.createElement("canvas");
      cut.width = cut.height = Z;
      const g = cut.getContext("2d");
      gl.bindTexture(kind, tex);
      gl.texStorage3D(kind, Math.log2(Z) + 1, gl.RGBA8, Z, Z, A.n);
      for (let i = 0; i < A.n; i++) {
        g.setTransform(1, 0, 0, -1, 0, Z); // rechtop in WebGL
        g.drawImage(img, (i % A.cols) * S, Math.floor(i / A.cols) * S, S, S, 0, 0, Z, Z);
        try { gl.texSubImage3D(kind, 0, 0, 0, i, Z, Z, 1, gl.RGBA, gl.UNSIGNED_BYTE, cut); } catch { break; }
      }
      gl.generateMipmap(kind);
      gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(kind, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension("EXT_texture_filter_anisotropic");
      if (an) gl.texParameterf(kind, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return { tex, kind, n: A.n };
    }
    // een 3D-model klaarzetten: const m = mesh(await Kit.model("kasteel")); daarna use(…) en m.draw()
    function mesh(m) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      [[m.pos, 3, gl.SHORT, 8], [m.nor, 3, gl.BYTE, 4]].forEach(([d, n, type, stap], i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, type, true, stap, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { ...m, draw() { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); } };
    }
    return { gl, c, program, use, into, draw, target, pair, texture, atlas, mesh };
  }

  /* ---------- beelden ---------- */
  // een tegel (en een telefoon) heeft genoeg aan de kleine atlas
  const atlasMaat = tile || touch ? 128 : 256, atlasBeeld = atlasMaat === 128 ? "atlas.jpg" : "atlas-groot.jpg";
  function stand() { // als een beeld niet geladen kan worden
    const s = document.createElement("canvas");
    s.width = s.height = 512;
    const g = s.getContext("2d"), l = g.createLinearGradient(0, 0, 512, 512);
    [["0", "#f2f2f2"], ["0.4", "#ff9f6d"], ["0.7", "#8c2981"], ["1", "#120a30"]].forEach(([a, k]) => l.addColorStop(+a, k));
    g.fillStyle = l;
    g.fillRect(0, 0, 512, 512);
    return s;
  }
  // een naam ("lamp.jpg", "werk/kaart.jpg") komt uit assets/; een pad uit Kit.archief() ("../../images/…") gaat zoals het is
  function image(name) {
    return new Promise(res => {
      const i = new Image();
      i.decoding = "async";
      i.onload = () => res(i);
      i.onerror = () => res(stand());
      i.src = /^(\.\.\/|\/|https?:|data:|blob:)/.test(name) ? name : "assets/" + name;
    });
  }
  // alle stilstaande beelden van het hele archief, elke keer door elkaar. Live uit ../../data.js (dus wat je toevoegt
  // komt vanzelf mee), anders uit assets/atlas.js; los meegenomen zonder die twee: de eigen lijst van de test.
  function archief(eigen = []) {
    const weg = s => s.split("/").map(encodeURIComponent).join("/");
    let l = [];
    try {
      (window.COLLECTIONS || []).forEach(s => {
        if (s.page === "code" || !s.folder) return;
        (s.images || []).forEach(f => { if (/\.(jpe?g|png|webp|gif)$/i.test(f)) l.push("../../" + weg(s.folder + "/" + f)); });
      });
    } catch { l = []; }
    if (!l.length && window.ATLAS && window.ATLAS.bron) l = window.ATLAS.bron.map(p => "../../" + weg(p.replace(/^\.\.\/\.\.\//, "")));
    if (!l.length) return eigen.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  /* ---------- 3D ---------- */
  // een model uit assets/modellen (plekken en normalen als hele getallen; past altijd in een bol met straal 1)
  async function model(naam) {
    try {
      const haal = async () => { const r = await fetch("assets/modellen/" + naam + ".bin"); if (!r.ok) throw r; return r.arrayBuffer(); };
      const b = await haal().catch(e => location.protocol === "file:" ? Promise.reject(e) : new Promise(r => setTimeout(r, 700)).then(haal)), [v, f] = new Uint32Array(b, 0, 2);
      return { pos: new Int16Array(b, 8, v * 4), nor: new Int8Array(b, 8 + v * 8, v * 4), idx: new Uint16Array(b, 8 + v * 12, f * 3), v };
    } catch { // direct vanuit de map geopend: dan wordt het een bol
      const n = 24, pos = [], nor = [], idx = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
        const a = j / n * Math.PI, o = i / n * 2 * Math.PI, p = [Math.sin(a) * Math.cos(o), Math.cos(a), Math.sin(a) * Math.sin(o)];
        pos.push(...p.map(x => x * 23000), 0);
        nor.push(...p.map(x => x * 127), 0);
        if (i < n && j < n) { const q = j * (n + 1) + i; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
      }
      return { pos: new Int16Array(pos), nor: new Int8Array(nor), idx: new Uint16Array(idx), v: pos.length / 4 };
    }
  }
  // een camera die om het midden draait: m = alles in één (voor gl_Position), r = alleen de draaiing (voor licht)
  function camera({ om = 0, op = 0, ver = 3, asp = 1, hoek = 0.75, hoogte = 0 }) {
    const c = Math.cos(om), s = Math.sin(om), d = Math.cos(op), e = Math.sin(op), f = 1 / Math.tan(hoek / 2) * Math.min(1, asp * 1.18), // op een staand scherm iets dichterbij
       n = 0.05, v = 60, A = -(v + n) / (v - n), B = -2 * v * n / (v - n);
    const x = [c, 0, s, 0], y = [e * s, d, -e * c, -d * hoogte], z = [-d * s, e, d * c, -e * hoogte - ver];
    const m = new Float32Array(16), r = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      m[i * 4] = x[i] * f / asp;
      m[i * 4 + 1] = y[i] * f;
      m[i * 4 + 2] = z[i] * A + (i === 3 ? B : 0);
      m[i * 4 + 3] = -z[i];
      if (i < 3) { r[i * 4] = x[i]; r[i * 4 + 1] = y[i]; r[i * 4 + 2] = z[i]; }
    }
    r[15] = 1;
    return { m, r, x, y, z, f, asp };
  }

  /* ---------- tekst en knoppen ---------- */
  function hint(text) {
    const d = document.createElement("div");
    d.className = "hint";
    d.textContent = !touch ? text : text.replace(/ — scroll[^—]*$/, "").replace("scroll of sleep", "sleep").replace(/\bklik\b/g, "tik").replace(/\bmuis\b/g, "vinger").replace(/^beweeg\b/, "veeg");
    document.body.appendChild(d);
    // begonnen? dan gaat de uitleg na een tijdje uit de weg
    const los = () => setTimeout(() => d.classList.add("weg"), 6000);
    ["pointermove", "pointerdown", "wheel", "keydown"].forEach(n => addEventListener(n, los, { once: true, passive: true }));
    return d;
  }
  let bar = null;
  const add = el => {
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "knoppen";
      document.body.appendChild(bar);
    }
    bar.appendChild(el);
    return el;
  };
  function knop(label, f) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => { f(b); kick(); };
    return add(b);
  }
  function schuif(label, min, max, value, f) {
    const l = document.createElement("label");
    l.innerHTML = `<span></span><input type="range" min="${min}" max="${max}" step="${(max - min) / 200}" value="${value}">`;
    l.firstChild.textContent = label;
    l.lastChild.oninput = e => { f(+e.target.value); kick(); };
    f(value);
    return add(l);
  }
  function melding(text) {
    const d = document.createElement("div");
    d.className = "melding";
    d.textContent = text;
    document.body.appendChild(d);
  }

  return { tile, calm, touch, embedded, atlasMaat, atlasBeeld, pointer, loop, canvas, webgl, image, archief, model, camera, hint, knop, schuif, melding, onTap: f => taps.push(f), kick };
})();
