# Bouwt images/code/assets/atlas.jpg, atlas-groot.jpg en atlas.js uit alle beelden van data.js.
import json, os, sys, base64, random, math
import numpy as np
from PIL import Image, ImageOps

ROOT = sys.argv[1]
os.chdir(ROOT)
s = open("data.js", encoding="utf-8").read()
s = s[s.index("window.COLLECTIONS") + len("window.COLLECTIONS = "):]
C = json.loads(s[: s.rfind("]") + 1])

paden = []
for c in C:
    if c["page"] == "code":
        continue
    for i in c.get("images", []):
        if i.rsplit(".", 1)[-1].lower() in ("jpg", "jpeg", "png", "webp", "gif"):
            p = c["folder"] + "/" + i
            if os.path.exists(p) and p not in paden:
                paden.append(p)

N = len(paden)
COLS = math.ceil(math.sqrt(N))
G = 24
print(N, "beelden,", COLS, "kolommen")

def vierkant(p, z):
    im = Image.open(p)
    try:
        im.seek(0)
    except Exception:
        pass
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        im = bg
    im = im.convert("RGB")
    return ImageOps.fit(im, (z, z), Image.LANCZOS, centering=(0.5, 0.5))

groot = Image.new("RGB", (COLS * 256, COLS * 256), (0, 0, 0))
klein = Image.new("RGB", (COLS * 128, COLS * 128), (0, 0, 0))
cellen, gem, sat, rand = [], [], [], []
for k, p in enumerate(paden):
    v = vierkant(p, 256)
    x, y = (k % COLS), (k // COLS)
    groot.paste(v, (x * 256, y * 256))
    w = v.resize((128, 128), Image.LANCZOS)
    klein.paste(w, (x * 128, y * 128))
    a = np.asarray(v.resize((G, G), Image.BOX), dtype=np.float32) / 255
    cellen.append(a)
    gem.append(a.reshape(-1, 3).mean(0))
    f = np.asarray(v.resize((64, 64), Image.BOX), dtype=np.float32) / 255
    mx, mn = f.max(2), f.min(2)
    sat.append(float(((mx - mn) / (mx + 1e-4)).mean() * mx.mean()))
    b = np.concatenate([f[:3].reshape(-1, 3), f[-3:].reshape(-1, 3), f[:, :3].reshape(-1, 3), f[:, -3:].reshape(-1, 3)])
    licht = b.mean(1)
    rand.append(float((licht > 0.9).mean()))

groot.save("images/code/assets/atlas-groot.jpg", quality=82, optimize=True, progressive=True)
klein.save("images/code/assets/atlas.jpg", quality=84, optimize=True, progressive=True)

# voor elk vakje van elk beeld: een ander beeld dat qua kleur past (uit de drie beste, voor afwisseling)
gem = np.array(gem)
rng = random.Random(7)
tabel = np.zeros((N, G * G), dtype=np.uint16)
for b in range(N):
    vak = cellen[b].reshape(-1, 3)
    d = ((vak[:, None, :] - gem[None, :, :]) ** 2).sum(2)
    d[:, b] = 1e9
    top = np.argsort(d, 1)[:, :3]
    for i in range(G * G):
        tabel[b, i] = top[i, rng.randrange(3)]
match = base64.b64encode(tabel.astype("<u2").tobytes()).decode()

orde = sorted(range(N), key=lambda i: -sat[i])
kleur = sorted(orde[: max(20, N // 5)])
muur = [i for i in range(N) if rand[i] < 0.03]
bron = ["../../" + p for p in paden]

js = (
    f"// Gemaakt uit alle beelden van het archief: atlas.jpg heeft {N} beelden van 128 px (atlas-groot.jpg: 256 px), {COLS} per rij.\n"
    f"// match (in atlas-match.js): voor elk beeld {G} x {G} vakjes, met het nummer van het beeld dat daar qua kleur past.\n"
    "// kleur: de bontste beelden. muur: beelden zonder witte rand. bron: waar elk beeld in het archief staat.\n"
    f"window.ATLAS = {{ n: {N}, cols: {COLS}, size: 128, grid: {G}, bytes: 2,\n"
    f"  kleur: {json.dumps(kleur)},\n  muur: {json.dumps(muur)},\n"
    f"  bron: {json.dumps(bron, ensure_ascii=False)} }};\n"
)
open("images/code/assets/atlas-match.js", "w").write(
    f"// Bij atlas.js: voor elk beeld {G} x {G} vakjes, met het nummer van het beeld dat daar qua kleur past (twee bytes per vakje). Alleen voor oneindig archief.\n"
    f"window.ATLAS.match = \"{match}\";\n")
open("images/code/assets/atlas.js", "w", encoding="utf-8").write(js)
print("kleur", len(kleur), "muur", len(muur), "js", len(js))
