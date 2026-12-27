// De zwevende 3D-objecten op de index, in metaal.
// Ze drijven vrij over de pagina, om het vierkant met beelden heen, botsen op elkaar,
// en een klik erop opent hun eigen pagina.
// Nieuw object? Voeg een regel toe in objects.js (stl, obj of glb), of gebruik "+ Pagina" in de Archief Editor.

// glass: true maakt een object van glas in plaats van metaal.
// sway: true laat het wiegen in plaats van ronddraaien (voor iets dat je moet kunnen lezen).

// Gewoon script (geen module), zodat het ook werkt als je index.html direct vanuit de map opent.
(async () => {
const here = document.body.dataset.page;
const own = here !== "index"; // op een andere pagina dan de index zweeft alleen het eigen object van die pagina
// grootte van een object op het scherm (px); op een telefoon kleiner, anders zitten ze in de weg
const SIZE = Math.round(Math.min(own ? 170 : 220, Math.max(own ? 90 : 120, Math.min(innerWidth, innerHeight) * 0.3)));
const SPEED = 1.6;   // drijfsnelheid (px per frame)

// de lijst staat in objects.js (ook aan te passen in de Archief Editor)
const OBJECTS = (window.OBJECTS || []).filter(o => !own || o.link === here + ".html");

// een klik op het eigen object (code tests) opent een willekeurige test
const surprise = () => {
  const tiles = document.querySelectorAll(".cell-img:has(> iframe)");
  if (tiles.length) tiles[Math.floor(Math.random() * tiles.length)].click();
};

// Telefoon of tablet: geen 3D (verschijnt niet op elke iPhone, en je kunt er niet overheen gaan).
// Op de index staan de pagina's dan als tekstlinks onder het vierkant (app.js); hier wordt het eigen object
// een tekstknop.
if (matchMedia("(hover: none) and (pointer: coarse)").matches) {
  if (own && OBJECTS.length) {
    const b = document.createElement("button");
    b.className = "surprise";
    b.textContent = "verras me";
    b.onclick = surprise;
    document.body.appendChild(b);
  }
  return;
}

const THREE = await import("three");
const { STLLoader } = await import("three/addons/loaders/STLLoader.js");
const { OBJLoader } = await import("three/addons/loaders/OBJLoader.js");
const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

// Model laden. Stl: online via het bestand, direct vanuit de map via de kopie in .stl.js
async function loadBuffer(o) {
  try {
    const res = await fetch(encodeURI(o.model));
    if (!res.ok) throw new Error(res.status);
    return await res.arrayBuffer();
  } catch (err) {
    if (!o.fallback) throw err;
    await new Promise((ok, fail) => {
      const tag = document.createElement("script");
      tag.src = o.fallback;
      tag.onload = ok;
      tag.onerror = fail;
      document.head.appendChild(tag);
    });
    return Uint8Array.from(atob(window.CONNECTOR_STL), ch => ch.charCodeAt(0)).buffer;
  }
}

let gltfLoader = null;
async function getGLTFLoader() {
  if (!gltfLoader) {
    const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/loaders/DRACOLoader.js"),
    ]);
    const draco = new DRACOLoader();
    draco.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/");
    gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(draco);
  }
  return gltfLoader;
}

// Van bestand naar een metalen object, gecentreerd en passend in beeld
async function loadModel(o, metal, inner) {
  const buf = await loadBuffer(o);
  let obj;
  if (/\.gl(b|tf)$/i.test(o.model)) {
    const loader = await getGLTFLoader();
    const gltf = await new Promise((ok, fail) => loader.parse(buf, "", ok, fail));
    obj = gltf.scene;
    obj.traverse(m => {
      if (!m.isMesh) return;
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      m.material = metal;
    });
  } else if (/\.obj$/i.test(o.model)) {
    obj = new OBJLoader().parse(new TextDecoder().decode(buf));
    obj.traverse(m => {
      if (!m.isMesh) return;
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      m.material = metal; // eigen materialen (.mtl) worden genegeerd: alles in hetzelfde metaal
    });
  } else {
    obj = new THREE.Mesh(new STLLoader().parse(buf), metal);
  }
  // glas: onder het heldere oppervlak een binnenkant die de omgeving breekt
  if (inner) {
    const meshes = [];
    obj.traverse(m => m.isMesh && meshes.push(m));
    meshes.forEach(m => {
      const body = new THREE.Mesh(m.geometry, inner);
      body.renderOrder = 0;
      m.renderOrder = 1;
      m.add(body);
    });
  }
  obj.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(obj);
  const center = bb.getCenter(new THREE.Vector3());
  const size = bb.getSize(new THREE.Vector3());
  obj.position.sub(center);
  const holder = new THREE.Group();
  holder.add(obj);
  // past in beeld, ook als hij draait: de langste kant max. 1.6, de diagonaal max. 1.95
  holder.scale.setScalar(Math.min(1.6 / Math.max(size.x, size.y, size.z), 1.95 / size.length()));
  return holder;
}

// Een "fotostudio" voor glas: donkere vloer, lichte lucht en een paar felle lichtbakken.
// Glas laat zien wat eromheen is; op een witte pagina heb je dat contrast nodig om het te zien.
function studioScene() {
  const sc = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(10, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec3 vP;
        void main(){
          float h = vP.y;
          vec3 floorC = vec3(0.16, 0.18, 0.21), skyC = vec3(0.96, 0.97, 0.99), band = vec3(0.42, 0.46, 0.52);
          vec3 c = mix(floorC, skyC, smoothstep(-0.25, 0.35, h));
          c = mix(c, band, smoothstep(0.08, 0.0, abs(h - 0.12)) * 0.8); // donkere horizonlijn
          gl_FragColor = vec4(c, 1.0);
        }`
    })
  );
  sc.add(dome);
  const strip = (w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };
  strip(1.2, 6, 5, 2, 3);
  strip(1.2, 6, -5, 1, 2);
  strip(8, 1, 0, 6, -3);
  strip(0.6, 4, 1, 0, -6);
  return sc;
}

function makeFloater(o, i) {
  /* ---------- Element ---------- */
  const box = document.createElement("a");
  box.className = "object3d";
  box.href = o.link;
  box.setAttribute("aria-label", o.label);
  box.style.width = box.style.height = SIZE + "px";
  box.innerHTML = `<span class="object3d-label">${own ? "verras me" : o.label}</span>`;
  // op de eigen pagina: een klik opent een willekeurige test
  if (own) box.addEventListener("click", e => {
    e.preventDefault();
    surprise();
  });
  document.body.appendChild(box);

  /* ---------- Scene ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(SIZE, SIZE);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMappingExposure = 0.85;
  box.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  // omgeving voor de reflecties: daar komt de metaalglans vandaan
  const pmrem = new THREE.PMREMGenerator(renderer);
  // glas krijgt scherpere reflecties (minder vervaagd) dan metaal
  const studio = o.glass ? studioScene() : null;
  scene.environment = o.glass ? pmrem.fromScene(studio, 0).texture : pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
  camera.position.set(0, 0, 3.2);

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe6ff, 1.2); // koele rand van achteren
  rim.position.set(-3, -1, -2);
  scene.add(rim);

  // metaal, of (met glass: true) helder glas waar je doorheen kijkt
  const metal = o.glass ? new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0,
    transmission: 1,      // licht gaat erdoorheen
    thickness: 1.4,       // dik glas: buigt het licht meer
    ior: 1.75,
    dispersion: 4,        // regenboograndjes, zoals bij geslepen glas
    iridescence: 0.5,     // zachte kleurschijn op het oppervlak
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [200, 600],
    transparent: true,
    envMapIntensity: 2.6, // sterke weerspiegelingen
    clearcoat: 1,
    clearcoatRoughness: 0,
    specularIntensity: 1,
    attenuationColor: new THREE.Color(0xcfe3f0), // licht blauwig in de dikte
    attenuationDistance: 0.6,
    side: THREE.DoubleSide
  }) : new THREE.MeshPhysicalMaterial({
    color: 0xb4b9c2,     // koel zilver
    metalness: 1,
    roughness: 0.14,
    envMapIntensity: 1.3,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    side: THREE.DoubleSide
  });

  const pivot = new THREE.Group();
  scene.add(pivot);
  if (o.glass) pivot.rotation.set(0.45, -0.6, 0);
  // glas: een binnenkant die de kamer eromheen breekt, zodat je ziet dat het licht erdoor buigt
  let inner = null;
  if (o.glass) {
    const cubeRT = new THREE.WebGLCubeRenderTarget(256);
    new THREE.CubeCamera(0.1, 100, cubeRT).update(renderer, studio);
    cubeRT.texture.mapping = THREE.CubeRefractionMapping;
    inner = new THREE.MeshBasicMaterial({
      envMap: cubeRT.texture,
      refractionRatio: 0.66,
      color: 0xdde8f0,        // licht blauwgrijs glas
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false
    });
  }
  loadModel(o, metal, inner).then(m => {
    pivot.add(m);
    box.classList.add("ready");
  }).catch(err => console.warn("3D-object niet geladen:", o.model, err));

  const f = {
    box, renderer, scene, camera, pivot, hover: false, sway: !!o.sway, swayT: 0,
    x: innerWidth * o.start[0], y: innerHeight * o.start[1],
    vx: i % 2 ? -SPEED : SPEED, vy: -SPEED * 0.7,
  };
  box.addEventListener("pointerenter", () => (f.hover = true));
  box.addEventListener("pointerleave", () => (f.hover = false));
  return f;
}

const floaters = OBJECTS.map(makeFloater);
// een browser heeft maar een paar 3D-doeken: is dat van een object afgepakt, maak het dan opnieuw op dezelfde plek
function guard(f, i, tries = 0) {
  f.renderer.domElement.addEventListener("webglcontextlost", () => {
    if (tries >= 5) return;
    setTimeout(() => {
      const n = makeFloater(OBJECTS[i], i);
      Object.assign(n, { x: f.x, y: f.y, vx: f.vx, vy: f.vy, swayT: f.swayT });
      floaters[i] = n;
      f.box.remove();
      f.renderer.dispose();
      guard(n, i, tries + 1);
    }, 1500);
  }, { once: true });
}
floaters.forEach((f, i) => guard(f, i));

/* ---------- Beweging ---------- */
const square = () => document.querySelector(".pop")?.getBoundingClientRect();

function move(f, dt) {
  if (!f.hover) {
    // een beetje dwalen, zodat de baan nooit hetzelfde is
    f.vx += (Math.random() - 0.5) * 0.08 * dt;
    f.vy += (Math.random() - 0.5) * 0.08 * dt;
    const sp = Math.hypot(f.vx, f.vy) || 1;
    f.vx = (f.vx / sp) * SPEED;
    f.vy = (f.vy / sp) * SPEED;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
  }

  // binnen het scherm blijven
  const W = document.documentElement.clientWidth, H = innerHeight;
  if (f.x < 0) { f.x = 0; f.vx = Math.abs(f.vx); }
  if (f.y < 0) { f.y = 0; f.vy = Math.abs(f.vy); }
  if (f.x > W - SIZE) { f.x = W - SIZE; f.vx = -Math.abs(f.vx); }
  if (f.y > H - SIZE) { f.y = H - SIZE; f.vy = -Math.abs(f.vy); }

  // om het vierkant heen: wordt weggeduwd zodra hij het raakt
  const r = square();
  if (r) {
    const m = 16;
    const cx = f.x + SIZE / 2, cy = f.y + SIZE / 2;
    const overlapX = Math.min(f.x + SIZE, r.right + m) - Math.max(f.x, r.left - m);
    const overlapY = Math.min(f.y + SIZE, r.bottom + m) - Math.max(f.y, r.top - m);
    if (overlapX > 0 && overlapY > 0) {
      const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
      if (overlapX < overlapY) { f.x += cx < sx ? -overlapX : overlapX; f.vx = cx < sx ? -Math.abs(f.vx) : Math.abs(f.vx); }
      else { f.y += cy < sy ? -overlapY : overlapY; f.vy = cy < sy ? -Math.abs(f.vy) : Math.abs(f.vy); }
    }
  }
}

// twee objecten die elkaar raken, botsen van elkaar af
function bump(a, b) {
  const dx = (b.x - a.x), dy = (b.y - a.y);
  const d = Math.hypot(dx, dy) || 0.01, min = SIZE * 0.7;
  if (d >= min) return;
  const nx = dx / d, ny = dy / d, push = (min - d) / 2;
  if (!a.hover) { a.x -= nx * push; a.y -= ny * push; }
  if (!b.hover) { b.x += nx * push; b.y += ny * push; }
  const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny;
  if (va - vb > 0) { // naar elkaar toe: snelheden langs de botsing ruilen
    a.vx += (vb - va) * nx; a.vy += (vb - va) * ny;
    b.vx += (va - vb) * nx; b.vy += (va - vb) * ny;
  }
}

let last = performance.now();
function frame() {
  const now = performance.now();
  const dt = Math.min((now - last) / 16.67, 3);
  last = now;

  floaters.forEach(f => move(f, dt));
  for (let i = 0; i < floaters.length; i++)
    for (let j = i + 1; j < floaters.length; j++) bump(floaters[i], floaters[j]);

  floaters.forEach(f => {
    f.box.style.transform = `translate(${f.x}px, ${f.y}px)`;
    // draaien: rustig, sneller als je erover beweegt
    const spin = (f.hover ? 0.035 : 0.008) * dt;
    if (f.sway) { // wiegen: je ziet altijd de voorkant
      f.swayT += spin;
      f.pivot.rotation.set(Math.sin(f.swayT * 1.3) * 0.28, Math.sin(f.swayT * 2) * 0.75, Math.sin(f.swayT * 0.9) * 0.12);
    } else {
      f.pivot.rotation.y += spin;
      f.pivot.rotation.x += spin * 0.45;
    }
    f.renderer.render(f.scene, f.camera);
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
