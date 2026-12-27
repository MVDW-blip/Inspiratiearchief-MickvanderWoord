#!/usr/bin/env python3
"""Archief Editor — lokale server.

Draait alleen op je eigen computer (127.0.0.1). Hij serveert de site, leest en schrijft data.js,
verwerkt bestanden die je in de editor sleept (verkleinen, video zonder geluid, pdf-pagina's)
en zet het archief met één knop online via git (commit + push naar GitHub).

Starten zonder app:  python3 editor/server.py --open
"""
import datetime
import html
import json
import mimetypes
import os
import posixpath
import re
import secrets
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import unicodedata
import urllib.parse
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EDITOR = ROOT / "editor"
BIN = EDITOR / "bin"
TOOLS = EDITOR / "tools"
DATA = ROOT / "data.js"
MARK = "window.COLLECTIONS = "
OBJECTS = ROOT / "objects.js"   # de zwevende 3D-objecten op de index
OMARK = "window.OBJECTS = "
NOTES = ROOT / "notes.js"       # de notities (notities.html)
NMARK = "window.NOTES = "
PAGE_TEMPLATE = ROOT / "connectors.html"  # een nieuwe pagina is een kopie hiervan
RESERVED_PAGES = {"index", "alles", "presentatie", "editor", "themas", "24days", "connectors", "presearch"}
TOKEN = secrets.token_urlsafe(24)
TRASH = Path.home() / ".Trash" / "archief-editor"
DATA_LOCK = threading.Lock()
GIT_LOCK = threading.Lock()
TOOL_LOCK = threading.Lock()

PATH_EXTRA = ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin", "/usr/sbin", "/sbin"]
ENV = dict(os.environ)
ENV["PATH"] = ":".join(PATH_EXTRA + [p for p in ENV.get("PATH", "").split(":") if p and p not in PATH_EXTRA])
ENV["GIT_TERMINAL_PROMPT"] = "0"  # nooit blijven hangen op een wachtwoordvraag

IMAGE_MAX = 1600       # langste zijde van foto's
IMAGE_KEEP_BYTES = 700_000
LINK_IMAGE_MAX = 900
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/17.0 Safari/605.1.15")

mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("model/gltf-binary", ".glb")
mimetypes.add_type("text/plain", ".obj")
mimetypes.add_type("text/plain", ".mtl")


# ---------------------------------------------------------------- hulpjes

def run(args, input=None, check=False):
    r = subprocess.run(args, cwd=ROOT, env=ENV, input=input, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout or "").strip() or f"{args[0]} mislukt")
    return r


def git(*args, input=None, check=False):
    return run(["git", *args], input=input, check=check)


class ApiError(Exception):
    def __init__(self, msg, status=400, extra=None):
        super().__init__(msg)
        self.status = status
        self.extra = extra or {}


def rel_ok(rel, must_start="images/"):
    """Een pad binnen de repo (en binnen images/), zonder .. of absolute paden."""
    if not isinstance(rel, str) or not rel or "\x00" in rel:
        raise ApiError("ongeldig pad")
    norm = posixpath.normpath(rel.replace("\\", "/")).lstrip("/")
    if norm.startswith("..") or "/../" in "/" + norm + "/":
        raise ApiError("ongeldig pad")
    if must_start and not (norm + "/").startswith(must_start):
        raise ApiError("alleen bestanden in de map images/ kunnen bewerkt worden")
    full = (ROOT / norm).resolve()
    if ROOT.resolve() not in full.parents and full != ROOT.resolve():
        raise ApiError("ongeldig pad")
    return norm


def clean_name(name):
    name = unicodedata.normalize("NFC", os.path.basename(name or "").replace("­", "_"))
    name = re.sub(r'[\\/:*?"<>|\x00-\x1f#%]', "_", name).strip(" .")
    m = re.match(r"WhatsApp (Image|Video) (\S+) at (\S+?)(?: \((\d+)\))?\.(\w+)$", name)
    if m:
        name = f"WhatsApp_{m[2]}_{m[3]}" + (f"_{int(m[4]):02d}" if m[4] else "") + "." + m[5]
    return name or "bestand"


def unique(path: Path):
    if not path.exists():
        return path
    stem, ext = path.stem, path.suffix
    i = 2
    while (path.parent / f"{stem}-{i}{ext}").exists():
        i += 1
    return path.parent / f"{stem}-{i}{ext}"


def to_trash(path: Path, sub="verwijderd"):
    if not path.exists():
        return
    dest = TRASH / f"{sub}-{datetime.date.today().isoformat()}"
    dest.mkdir(parents=True, exist_ok=True)
    shutil.move(str(path), str(unique(dest / path.name)))


def keep_original(path: Path):
    dest = TRASH / f"originelen-{datetime.date.today().isoformat()}"
    dest.mkdir(parents=True, exist_ok=True)
    shutil.copy2(str(path), str(unique(dest / path.name)))


def slugify(s, fallback="link"):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return (s[:60].strip("-")) or fallback


# ---------------------------------------------------------------- data.js

def split_data(text):
    i = text.index(MARK)
    return text[: i + len(MARK)], json.loads(text[i + len(MARK):].rstrip().rstrip(";"))


def read_data():
    text = DATA.read_text(encoding="utf-8")
    head, cols = split_data(text)
    return head, cols, str(DATA.stat().st_mtime_ns)  # als tekst: te groot getal voor JavaScript


def write_data(head, cols):
    out = head + json.dumps(cols, ensure_ascii=False, indent=2) + ";\n"
    tmp = DATA.with_suffix(".js.tmp")
    tmp.write_text(out, encoding="utf-8")
    os.replace(tmp, DATA)
    return str(DATA.stat().st_mtime_ns)


def read_objects():
    if not OBJECTS.exists():
        return "", [], ""
    text = OBJECTS.read_text(encoding="utf-8")
    i = text.index(OMARK)
    return text[: i + len(OMARK)], json.loads(text[i + len(OMARK):].rstrip().rstrip(";")), str(OBJECTS.stat().st_mtime_ns)


def write_objects(head, objs):
    out = head + json.dumps(objs, ensure_ascii=False, indent=2) + ";\n"
    tmp = OBJECTS.with_suffix(".js.tmp")
    tmp.write_text(out, encoding="utf-8")
    os.replace(tmp, OBJECTS)
    return str(OBJECTS.stat().st_mtime_ns)


def read_notes():
    if not NOTES.exists():
        return "", {"blokken": [], "rommel": []}, ""
    text = NOTES.read_text(encoding="utf-8")
    i = text.index(NMARK)
    return text[: i + len(NMARK)], json.loads(text[i + len(NMARK):].rstrip().rstrip(";")), str(NOTES.stat().st_mtime_ns)


NOTES_HEAD = """// Notities (de pagina notities.html). Schrijf ze in de Archief Editor → "notities", of hier.
// - blokken: het deel met structuur. Elk blok heeft een titel en tekst; in de tekst is
//     een regel = een punt, twee spaties ervoor = een punt eronder, "# iets" = een kopje,
//     "[ ] iets" / "[x] iets" = afvinken, een lege regel = wat ruimte.
// - rommel: losse teksten onder elkaar, met de datum erbij (nieuwste onderaan).

""" + NMARK


def write_notes(head, notes):
    out = (head or NOTES_HEAD) + json.dumps(notes, ensure_ascii=False, indent=2) + ";\n"
    tmp = NOTES.with_suffix(".js.tmp")
    tmp.write_text(out, encoding="utf-8")
    os.replace(tmp, NOTES)
    return str(NOTES.stat().st_mtime_ns)


def validate_notes(notes):
    if not isinstance(notes, dict):
        raise ApiError("notities kloppen niet")
    for key, fields in (("blokken", ("title", "text")), ("rommel", ("date", "text"))):
        items = notes.get(key)
        if not isinstance(items, list):
            raise ApiError(f"notities: '{key}' moet een lijst zijn")
        for it in items:
            if not isinstance(it, dict) or not all(isinstance(it.get(f), str) for f in fields):
                raise ApiError(f"notities: iets in '{key}' klopt niet")


def validate_objects(objs):
    if not isinstance(objs, list):
        raise ApiError("objects moet een lijst zijn")
    for o in objs:
        if not isinstance(o, dict) or not isinstance(o.get("model"), str) or not isinstance(o.get("link"), str):
            raise ApiError("een object mist model of link")


def validate(cols):
    if not isinstance(cols, list):
        raise ApiError("collections moet een lijst zijn")
    slugs = set()
    for c in cols:
        if not isinstance(c, dict):
            raise ApiError("ongeldige sectie")
        for k in ("slug", "page", "title", "folder"):
            if not isinstance(c.get(k), str):
                raise ApiError(f"sectie mist '{k}'")
        if c["slug"] in slugs:
            raise ApiError(f"slug '{c['slug']}' komt twee keer voor")
        slugs.add(c["slug"])
        if not isinstance(c.get("images", []), list) or not all(isinstance(x, str) for x in c.get("images", [])):
            raise ApiError(f"images van '{c['slug']}' klopt niet")


def is_local(url):
    return bool(url) and not re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I) and not url.startswith("//")


def refs(cols, objs=()):
    """Alle bestanden waar het archief naar verwijst (repo-relatief)."""
    out = set()
    for o in objs:
        for u in (o.get("model"), o.get("fallback")):
            if is_local(u):
                out.add(posixpath.normpath(u))
    for c in cols:
        folder = c.get("folder", "")
        for f in c.get("images", []):
            out.add(posixpath.normpath(f"{folder}/{f}"))
            if re.search(r"\.(pdf|ai)$", f, re.I):
                n = (c.get("pages") or {}).get(f, 1)
                base = re.sub(r"\.(pdf|ai)$", "", f, flags=re.I)
                for k in range(1, int(n) + 1):
                    out.add(posixpath.normpath(f"{folder}/pages/{base}-{k}.jpg"))
        for l in c.get("links", []) or []:
            for u in (l.get("image"), l.get("url")):
                if is_local(u):
                    out.add(posixpath.normpath(u))
        for g in c.get("sections", []) or []:
            for l in g.get("links", []) or []:
                for u in (l.get("image"), l.get("url")):
                    if is_local(u):
                        out.add(posixpath.normpath(u))
        for e in c.get("embeds", []) or []:
            if is_local(e.get("url")):
                out.add(posixpath.normpath(e["url"]))
    return {p for p in out if p.startswith("images/")}


# ---------------------------------------------------------------- tools (Swift)

def tool(name):
    """Compileert editor/tools/<name>.swift naar editor/bin/<name> als dat nodig is."""
    with TOOL_LOCK:
        src, out = TOOLS / f"{name}.swift", BIN / name
        if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            return str(out)
        BIN.mkdir(exist_ok=True)
        r = run(["swiftc", "-O", "-o", str(out), str(src)])
        if r.returncode != 0 or not out.exists():
            raise ApiError(f"kon {name} niet bouwen (zijn de Xcode command line tools geïnstalleerd?)\n{r.stderr[-800:]}", 500)
        return str(out)


def warm_tools():
    for n in ("shrink", "pdfpages", "alpha"):
        try:
            tool(n)
        except Exception as e:  # noqa: BLE001
            print("tool", n, e, file=sys.stderr)


def image_size(path):
    r = run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", "-g", "hasAlpha", str(path)])
    w = re.search(r"pixelWidth: (\d+)", r.stdout)
    h = re.search(r"pixelHeight: (\d+)", r.stdout)
    a = re.search(r"hasAlpha: (\w+)", r.stdout)
    return (int(w[1]) if w else 0, int(h[1]) if h else 0, bool(a and a[1] == "yes"))


def process(path: Path):
    """Maakt een binnengesleept bestand klaar voor de site. Geeft (nieuw pad, aantal pdf-pagina's, waarschuwing)."""
    ext = path.suffix.lower()
    warn = ""
    if ext in (".png", ".heic", ".heif", ".tif", ".tiff", ".bmp", ".webp", ".jpg", ".jpeg"):
        w, h, alpha = image_size(path)
        if alpha:
            alpha = run([tool("alpha"), str(path)]).stdout.strip() == "1"
        if ext in (".jpg", ".jpeg") and max(w, h) <= IMAGE_MAX and path.stat().st_size <= IMAGE_KEEP_BYTES:
            return path, 0, ""
        if ext == ".png" and alpha and max(w, h) <= IMAGE_MAX and path.stat().st_size <= IMAGE_KEEP_BYTES:
            return path, 0, ""  # kleine png met doorzichtigheid (bijv. een uitsnede): zo laten
        keep_original(path)
        out = path if ext in (".jpg", ".jpeg") else unique(path.with_suffix(".jpg"))
        if alpha:
            # doorzichtig (bijv. de schaduw van een venster-screenshot): op wit zetten, net als de site
            r = run([tool("alpha"), str(path), "--flatten", str(out), str(IMAGE_MAX)])
        else:
            args = ["sips", "-s", "format", "jpeg", "-s", "formatOptions", "82"]
            if max(w, h) > IMAGE_MAX:  # let op: -Z vergroot kleine beelden ook, dus alleen bij te grote
                args += ["-Z", str(IMAGE_MAX)]
            r = run(args + [str(path), "--out", str(out)])
        if r.returncode != 0 or not out.exists():
            return path, 0, f"{path.name}: kon niet omzetten, origineel gebruikt"
        if out != path:
            path.unlink()
        return out, 0, ""
    if ext in (".mov", ".mp4", ".m4v"):
        keep_original(path)
        out = unique(path.with_suffix(".mp4")) if ext != ".mp4" else path
        tmp = path.with_name(path.stem + ".tmp-editor.mp4")
        r = run([tool("shrink"), str(path), str(tmp)])
        for junk in path.parent.glob("*.sb-*"):
            junk.unlink(missing_ok=True)
        if r.returncode != 0 or not tmp.exists() or tmp.stat().st_size == 0:
            tmp.unlink(missing_ok=True)
            return path, 0, f"{path.name}: video kon niet verkleind worden — het geluid zit er mogelijk nog in"
        path.unlink()
        os.replace(tmp, out)
        return out, 0, warn
    return path, 0, ""


def render_pdf(pdf: Path, folder: str, rel: str):
    base = re.sub(r"\.(pdf|ai)$", "", rel, flags=re.I)
    out_base = ROOT / folder / "pages" / base
    out_base.parent.mkdir(parents=True, exist_ok=True)
    r = run([tool("pdfpages"), str(pdf), str(out_base)])
    try:
        return int(r.stdout.strip().splitlines()[-1])
    except (ValueError, IndexError):
        raise ApiError(f"pdf kon niet gelezen worden: {r.stderr[-300:]}")


def place_file(folder, sub, name, write):
    """Schrijft een nieuw bestand in folder/sub, verwerkt het en geeft de entry voor data.js terug."""
    folder = rel_ok(folder)
    sub = posixpath.normpath(sub).strip("/") if sub else ""
    if sub in (".", ""):
        sub = ""
    elif sub.startswith("..") or "/../" in f"/{sub}/":
        raise ApiError("ongeldige submap")
    target_dir = ROOT / folder / sub if sub else ROOT / folder
    target_dir.mkdir(parents=True, exist_ok=True)
    dest = unique(target_dir / clean_name(name))
    try:
        dest = write(dest) or dest
    except BaseException:
        dest.unlink(missing_ok=True)
        raise
    final, _, warn = process(dest)
    entry = f"{sub}/{final.name}" if sub else final.name
    pages = 0
    if final.suffix.lower() in (".pdf", ".ai"):
        pages = render_pdf(final, folder, entry)
    return {"entry": entry, "path": f"{folder}/{entry}", "pages": pages, "warning": warn}


# ---------------------------------------------------------------- links

def curl(url, dest, max_time=25):
    r = run(["curl", "-sSL", "--max-time", str(max_time), "--max-filesize", "60000000", "-A", UA,
             "-H", "Accept-Language: nl,en;q=0.8", "-o", str(dest), "-w", "%{url_effective}\n%{content_type}\n%{http_code}", url])
    if r.returncode != 0:
        raise ApiError(f"kon {url} niet ophalen ({r.stderr.strip()[:200]})")
    lines = r.stdout.strip().split("\n")
    code = int(lines[2]) if len(lines) > 2 and lines[2].isdigit() else 0
    if code >= 400:
        raise ApiError(f"de website gaf foutcode {code}" + (" (de site blokkeert waarschijnlijk automatische bezoekers)" if code in (401, 403, 429) else ""))
    return (lines[0] if lines else url), (lines[1] if len(lines) > 1 else "")


def meta_tags(doc):
    out = {}
    for tag in re.findall(r"<meta\b[^>]*>", doc, re.I):
        attrs = {m[0].lower(): html.unescape(m[2] or m[3] or m[4] or "")
                 for m in re.findall(r"([\w:.-]+)\s*=\s*(\"([^\"]*)\"|'([^']*)'|([^\s>]+))", tag)}
        key = (attrs.get("property") or attrs.get("name") or "").lower()
        if key and "content" in attrs and key not in out:
            out[key] = attrs["content"].strip()
    return out


def link_preview(url, fetch_image=True):
    if not re.match(r"^https?://", url or "", re.I):
        raise ApiError("dat is geen webadres (begin met https://)")
    with tempfile.TemporaryDirectory() as td:
        page = Path(td) / "page.html"
        final, ctype = curl(url, page, max_time=15 if not fetch_image else 25)
        title, desc, img = "", "", ""
        if "html" in ctype or not ctype:
            doc = page.read_bytes()[:3_000_000].decode("utf-8", "replace")
            m = meta_tags(doc)
            title = m.get("og:title") or m.get("twitter:title") or ""
            if not title:
                t = re.search(r"<title[^>]*>(.*?)</title>", doc, re.I | re.S)
                title = html.unescape(re.sub(r"\s+", " ", t[1])).strip() if t else ""
            desc = m.get("og:description") or m.get("twitter:description") or m.get("description") or ""
            if fetch_image:
                img = m.get("og:image") or m.get("og:image:url") or m.get("twitter:image") or m.get("twitter:image:src") or ""
                if not img:
                    ln = re.search(r"<link[^>]+rel=[\"']image_src[\"'][^>]*href=[\"']([^\"']+)", doc, re.I)
                    img = html.unescape(ln[1]) if ln else ""
                wiki = re.match(r"https?://([a-z\-]+)\.(?:m\.)?wikipedia\.org/wiki/([^?#]+)", final)
                if not img and wiki:
                    # Wikipedia heeft niet altijd og:image; de samenvatting heeft wel het hoofdbeeld
                    sj = Path(td) / "summary.json"
                    try:
                        curl(f"https://{wiki[1]}.wikipedia.org/api/rest_v1/page/summary/{wiki[2]}", sj)
                        info = json.loads(sj.read_text(encoding="utf-8"))
                        img = (info.get("originalimage") or info.get("thumbnail") or {}).get("source", "")
                    except (ApiError, ValueError):
                        pass
                if not img:
                    # laatste redmiddel: het eerste grote beeld op de pagina
                    for tag in re.findall(r"<img\b[^>]*>", doc, re.I):
                        w = re.search(r"\bwidth=[\"']?(\d+)", tag)
                        s = re.search(r"\bsrc=[\"']([^\"']+)", tag)
                        if s and w and int(w[1]) >= 300 and not s[1].startswith("data:"):
                            img = html.unescape(s[1])
                            break
        elif ctype.startswith("image/") and fetch_image:
            img = final
        image = ""
        if fetch_image and img:
            img = urllib.parse.urljoin(final, img)
            raw = Path(td) / "img"
            try:
                curl(img, raw)
                name = slugify(title or urllib.parse.urlparse(final).netloc)
                out = unique(ROOT / "images" / "links" / f"{name}.jpg")
                out.parent.mkdir(parents=True, exist_ok=True)
                lw, lh, _ = image_size(raw)
                size = ["-Z", str(LINK_IMAGE_MAX)] if max(lw, lh) > LINK_IMAGE_MAX else []
                r = run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "82", *size, str(raw), "--out", str(out)])
                if r.returncode == 0 and out.exists():
                    image = out.relative_to(ROOT).as_posix()
            except ApiError:
                pass
        return {"title": title, "description": desc[:240], "image": image, "url": url}


# ---------------------------------------------------------------- git

def head_cols():
    r = git("show", "HEAD:data.js")
    if r.returncode != 0:
        return []
    try:
        return split_data(r.stdout)[1]
    except Exception:  # noqa: BLE001
        return []


def head_objects():
    r = git("show", "HEAD:objects.js")
    if r.returncode != 0:
        return []
    try:
        return json.loads(r.stdout[r.stdout.index(OMARK) + len(OMARK):].rstrip().rstrip(";"))
    except Exception:  # noqa: BLE001
        return []


def page_files(objs):
    """De html-pagina's waar de objecten op de index naartoe linken."""
    return {o["link"] for o in objs if is_local(o.get("link")) and re.fullmatch(r"[\w.-]+\.html", o["link"])}


def porcelain():
    r = git("status", "--porcelain=v1", "-z", "--untracked-files=all", "--", "data.js", "objects.js", "notes.js", "images", "*.html")
    items = {}
    parts = r.stdout.split("\x00")
    i = 0
    while i < len(parts):
        e = parts[i]
        i += 1
        if len(e) < 4:
            continue
        code, path = e[:2], e[3:]
        if code[0] in "RC":
            i += 1  # oud pad overslaan
        items[path] = code
    return items


def describe(old, new, old_objs=(), objs=(), notes=False):
    o = {c["slug"]: c for c in old}
    names = ["notities"] if notes else []
    old_links = {x.get("link") for x in old_objs}
    names += [f"nieuwe pagina {x.get('label', x['link'])}" for x in objs if x.get("link") not in old_links]
    if list(old_objs) != list(objs) and not names:
        names.append("index")
    for c in new:
        p = o.get(c["slug"])
        if p is None:
            names.append(f"{c['title']} (nieuw)")
        elif p != c:
            names.append(c["title"])
    gone = [c["title"] for c in old if c["slug"] not in {x["slug"] for x in new}]
    names += [f"{t} (weg)" for t in gone]
    if not names:
        return "Archief bijgewerkt"
    if len(names) > 6:
        names = names[:6] + [f"en {len(names) - 6} meer"]
    return "Archief bijgewerkt: " + ", ".join(names)


def plan():
    _, cols, _ = read_data()
    _, objs, _ = read_objects()
    old, old_objs = head_cols(), head_objects()
    now_refs, old_refs = refs(cols, objs), refs(old, old_objs)
    st = porcelain()
    pages = page_files(objs)
    add = sorted(p for p in now_refs | pages if p in st and (ROOT / p).exists())
    missing = sorted(p for p in now_refs | pages if not (ROOT / p).exists())
    remove = sorted(p for p in old_refs - now_refs if (ROOT / p).exists())
    tracked_changed = sorted(p for p, code in st.items() if p.startswith("images/") and code[0] != "?" and p not in add)
    data_changed = "data.js" in st or "objects.js" in st or "notes.js" in st
    changes = len(add) + len(remove) + len(tracked_changed) + sum(1 for f in ("data.js", "objects.js", "notes.js") if f in st)
    return {
        "cols": cols, "old": old, "objs": objs, "old_objs": old_objs, "add": add, "remove": remove, "missing": missing,
        "tracked": tracked_changed, "data": data_changed, "changes": changes, "notes": "notes.js" in st,
    }


def live_url():
    r = git("remote", "get-url", "origin")
    m = re.search(r"github\.com[:/]([^/]+)/([^/.]+)", r.stdout)
    return f"https://{m[1].lower()}.github.io/{m[2]}/" if m else ""


def count(rng):
    r = git("rev-list", "--count", rng)
    return int(r.stdout.strip()) if r.returncode == 0 and r.stdout.strip().isdigit() else 0


_last_fetch = 0.0


def fetch_soon():
    """Kijkt af en toe op de achtergrond of er op GitHub iets nieuws staat."""
    global _last_fetch
    if time.time() - _last_fetch < 180:
        return
    _last_fetch = time.time()
    threading.Thread(target=lambda: git("fetch", "-q", "origin"), daemon=True).start()


def sync(targets):
    """Haalt op wat er op GitHub nieuw is en voegt het samen met wat hier staat.
    Lukt dat niet vanzelf, dan blijft alles precies zoals het was. Geeft True als er iets bij is gekomen."""
    r = git("fetch", "-q", "origin")
    if r.returncode != 0:
        raise ApiError("GitHub is niet bereikbaar. Heb je internet?\n\n" + (r.stderr or r.stdout).strip(), extra={"committed": True})
    changed = False
    for t in targets:
        ref = f"origin/{t}"
        if git("rev-parse", "-q", "--verify", ref).returncode != 0:
            continue  # staat nog niet op GitHub
        if git("merge-base", "--is-ancestor", ref, "HEAD").returncode == 0:
            continue  # dat hebben we al
        before = git("rev-parse", "HEAD").stdout.strip()
        with DATA_LOCK:
            r = git("merge", "-q", "--no-edit", ref)
            if r.returncode != 0:
                git("merge", "--abort")
                raise ApiError("Op GitHub staat een nieuwere versie waarin dezelfde plek is veranderd als hier. "
                               "Samenvoegen lukte niet vanzelf; er is niets veranderd of verloren.\n\n" + (r.stdout + r.stderr).strip()[-600:],
                               extra={"committed": True})
            try:  # nooit een kapot archief online zetten
                validate(read_data()[1])
                validate_objects(read_objects()[1])
            except Exception as e:  # noqa: BLE001
                git("reset", "-q", "--merge", before)
                raise ApiError(f"De versie op GitHub past niet bij deze ({e}). Er is niets veranderd.", extra={"committed": True}) from e
        changed = True
    return changed


def status():
    fetch_soon()
    p = plan()
    branch = git("rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
    return {
        "changes": p["changes"], "add": len(p["add"]), "remove": len(p["remove"]),
        "missing": p["missing"], "dataChanged": p["data"], "branch": branch,
        "message": describe(p["old"], p["cols"], p["old_objs"], p["objs"], p["notes"]), "live": live_url(),
        "ahead": count("origin/main..HEAD"),   # wel bewaard, maar nog niet op GitHub
        "behind": count("HEAD..origin/main"),  # wel op GitHub, maar nog niet hier
    }


def publish(message):
    with GIT_LOCK:
        p = plan()
        if p["missing"]:
            raise ApiError("Deze bestanden staan in het archief maar zijn niet (meer) op je computer:\n" + "\n".join(p["missing"][:20]))
        # ook versies meenemen die eerder wel bewaard zijn maar niet online kwamen (geen internet, GitHub was verder)
        if not p["changes"] and not count("origin/main..HEAD"):
            return {"ok": True, "nothing": True, "log": "Er was niets nieuws om online te zetten."}
        log = []
        if p["changes"]:
            commit(p, message, log)
        branch = git("rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
        targets = [branch] + (["main"] if branch != "main" else [])
        merged = sync(targets)
        if merged:
            log.append("Samengevoegd met de nieuwere versie op GitHub")
        for t in targets:
            r = git("push", "-q", "origin", f"HEAD:{t}")
            if r.returncode != 0:
                raise ApiError(f"Online zetten naar '{t}' mislukt (je wijzigingen zijn wel lokaal opgeslagen):\n" + (r.stderr or r.stdout).strip(),
                               extra={"committed": True, "merged": merged})
            log.append(f"Gepusht naar {t}")
        return {"ok": True, "log": "\n".join(log), "live": live_url(), "merged": merged}


def commit(p, message, log):
    """Zet alle wijzigingen in git (nog niet online)."""
    for rel in p["remove"]:
        to_trash(ROOT / rel)
    git("add", "--", "data.js", *(["objects.js"] if OBJECTS.exists() else []), *(["notes.js"] if NOTES.exists() else []), check=True)
    git("add", "-u", "--", "images", check=True)
    if p["add"]:
        git("add", "--pathspec-from-file=-", "--pathspec-file-nul", input="\x00".join(p["add"]), check=True)
    msg = (message or "").strip() or describe(p["old"], p["cols"], p["old_objs"], p["objs"], p["notes"])
    r = git("commit", "-q", "-m", msg + "\n\n(via Archief Editor)")
    if r.returncode != 0 and "nothing to commit" not in (r.stdout + r.stderr):
        raise ApiError("commit mislukt:\n" + (r.stderr or r.stdout))
    log.append("Opgeslagen in git: " + msg)


def pull():
    """Haalt de nieuwste versie van GitHub op (zonder zelf iets online te zetten)."""
    with GIT_LOCK:
        if plan()["changes"]:
            raise ApiError("Je hebt nog wijzigingen die niet online staan. Klik op Publiceer: die haalt de nieuwe versie meteen mee op.")
        before = git("rev-parse", "HEAD").stdout.strip()
        changed = sync(["main"])
        files = git("diff", "--name-only", before, "HEAD").stdout.splitlines() if changed else []
        return {"ok": True, "changed": changed, "files": len(files), "editor": any(f.startswith("editor/") for f in files)}


# ---------------------------------------------------------------- http

class Handler(BaseHTTPRequestHandler):
    server_version = "ArchiefEditor/1"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):  # stil
        pass

    # -- beveiliging: alleen localhost, en de API alleen met het geheime token
    def host_ok(self):
        host = (self.headers.get("Host") or "").split(":")[0]
        return host in ("127.0.0.1", "localhost")

    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 20_000_000:
            raise ApiError("te groot")
        return json.loads(self.rfile.read(n) or b"{}")

    def do_HEAD(self):
        self.do_GET(head=True)

    def do_GET(self, head=False):
        if not self.host_ok():
            return self.send_error(403)
        url = urllib.parse.urlsplit(self.path)
        if url.path.startswith("/api/"):
            return self.api("GET", url)
        self.static(urllib.parse.unquote(url.path), head)

    def do_POST(self):
        if not self.host_ok():
            return self.send_error(403)
        url = urllib.parse.urlsplit(self.path)
        if not url.path.startswith("/api/"):
            return self.send_error(404)
        self.api("POST", url)

    def static(self, path, head):
        rel = path.lstrip("/") or "index.html"
        if rel.endswith("/"):
            rel += "index.html"
        norm = posixpath.normpath(rel)
        if norm.startswith("..") or norm.split("/")[0] in (".git",):
            return self.send_error(404)
        full = ROOT / norm
        if full.is_dir():
            full = full / "index.html"
        if not full.is_file():
            return self.send_error(404)
        size = full.stat().st_size
        ctype = mimetypes.guess_type(str(full))[0] or "application/octet-stream"
        start, end = 0, size - 1
        rng = self.headers.get("Range")
        status = 200
        if rng:
            m = re.match(r"bytes=(\d*)-(\d*)$", rng.strip())
            if m and (m[1] or m[2]):
                if m[1]:
                    start = int(m[1])
                    end = min(int(m[2]), size - 1) if m[2] else size - 1
                else:
                    start = max(0, size - int(m[2]))
                if start > end or start >= size:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                status = 206
        self.send_response(status)
        self.send_header("Content-Type", ctype + ("; charset=utf-8" if ctype.startswith("text/") else ""))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(end - start + 1))
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        if head:
            return
        try:
            with open(full, "rb") as fh:
                fh.seek(start)
                left = end - start + 1
                while left > 0:
                    chunk = fh.read(min(1 << 16, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def api(self, method, url):
        if self.headers.get("X-Token") != TOKEN:
            return self.send_json({"error": "geen toegang"}, 403)
        name = url.path[len("/api/"):]
        q = dict(urllib.parse.parse_qsl(url.query))
        try:
            fn = getattr(self, f"api_{method.lower()}_{name}", None)
            if not fn:
                return self.send_json({"error": "onbekend"}, 404)
            self.send_json(fn(q))
        except ApiError as e:
            self.send_json({"error": str(e), **e.extra}, e.status)
        except Exception as e:  # noqa: BLE001
            import traceback
            traceback.print_exc()
            self.send_json({"error": f"{type(e).__name__}: {e}"}, 500)

    # -- API
    def api_get_data(self, q):
        with DATA_LOCK:
            head, cols, mtime = read_data()
            _, objs, omtime = read_objects()
            _, notes, nmtime = read_notes()
        return {"collections": cols, "mtime": mtime, "objects": objs, "omtime": omtime, "notes": notes, "nmtime": nmtime}

    def api_post_notes(self, q):
        body = self.read_json()
        notes = body.get("notes")
        validate_notes(notes)
        with DATA_LOCK:
            head, _, mtime = read_notes()
            if not body.get("force") and str(body.get("mtime")) != mtime:
                raise ApiError("notes.js is ondertussen buiten de editor veranderd", 409)
            return {"mtime": write_notes(head, notes)}

    def api_post_objects(self, q):
        body = self.read_json()
        objs = body.get("objects")
        validate_objects(objs)
        with DATA_LOCK:
            head, _, mtime = read_objects()
            if not head:
                raise ApiError("objects.js ontbreekt")
            if not body.get("force") and str(body.get("mtime")) != mtime:
                raise ApiError("objects.js is ondertussen buiten de editor veranderd", 409)
            return {"mtime": write_objects(head, objs)}

    def api_post_newpage(self, q):
        """Maakt een nieuwe pagina (een kopie van connectors.html met een eigen naam)."""
        body = self.read_json()
        slug = body.get("slug", "")
        label = (body.get("label") or slug).strip()
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,40}", slug or "") or slug in RESERVED_PAGES:
            raise ApiError("ongeldige naam voor een pagina")
        dest = ROOT / f"{slug}.html"
        if dest.exists():
            raise ApiError(f"{slug}.html bestaat al")
        t = PAGE_TEMPLATE.read_text(encoding="utf-8")
        t = re.sub(r"<title>.*?</title>", f"<title>{html.escape(label)} — Inspiratiearchief</title>", t, count=1, flags=re.S)
        t = re.sub(r'<body data-page="[^"]*">', f'<body data-page="{slug}">', t, count=1)
        dest.write_text(t, encoding="utf-8")
        return {"file": dest.name}

    def api_post_data(self, q):
        body = self.read_json()
        cols = body.get("collections")
        validate(cols)
        with DATA_LOCK:
            head, _, mtime = read_data()
            if not body.get("force") and str(body.get("mtime")) != mtime:
                raise ApiError("data.js is ondertussen buiten de editor veranderd", 409)
            return {"mtime": write_data(head, cols)}

    def api_get_status(self, q):
        with GIT_LOCK:
            return status()

    def api_post_publish(self, q):
        return publish(self.read_json().get("message", ""))

    def api_post_pull(self, q):
        return pull()

    def api_post_upload(self, q):
        n = int(self.headers.get("Content-Length") or 0)

        def write(dest):
            left = n
            with open(dest, "wb") as fh:
                while left > 0:
                    chunk = self.rfile.read(min(1 << 20, left))
                    if not chunk:
                        break
                    fh.write(chunk)
                    left -= len(chunk)
            if left:
                dest.unlink(missing_ok=True)
                raise ApiError("upload afgebroken")

        return place_file(q.get("folder", ""), q.get("sub", ""), q.get("name", "bestand"), write)

    def api_post_fetch(self, q):
        """Een beeld van internet (naar de editor gesleept uit een browser) ophalen."""
        body = self.read_json()
        url = body.get("url", "")
        if not re.match(r"^https?://", url, re.I):
            raise ApiError("geen webadres")
        name = clean_name(urllib.parse.unquote(urllib.parse.urlparse(url).path.split("/")[-1]) or "beeld")

        def write(dest):
            _, ctype = curl(url, dest)
            if not ctype.startswith(("image/", "video/", "application/pdf")):
                dest.unlink(missing_ok=True)
                raise ApiError("dit is geen beeld maar een webpagina", 415)
            ext = {"image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp"}.get(ctype.split(";")[0].strip())
            if ext and dest.suffix.lower() not in (ext, ".jpeg"):
                new = unique(dest.with_suffix(ext))
                dest.rename(new)
                return new

        return place_file(body.get("folder", ""), body.get("sub", ""), name, write)

    def api_post_link(self, q):
        b = self.read_json()
        return link_preview(b.get("url", "").strip(), fetch_image=not b.get("metaOnly"))

    def api_post_move(self, q):
        """Verplaatst (of kopieert) een beeld naar de map van een andere sectie."""
        b = self.read_json()
        src_folder, rel = rel_ok(b["fromFolder"]), b["rel"]
        dst_folder = rel_ok(b["toFolder"])
        sub = (b.get("toSub") or "").strip("/")
        rel_ok(f"{dst_folder}/{sub}" if sub else dst_folder)
        src = ROOT / rel_ok(f"{src_folder}/{rel}")
        if not src.exists():
            raise ApiError(f"{rel} bestaat niet")
        dst_dir = ROOT / dst_folder / sub if sub else ROOT / dst_folder
        dst_dir.mkdir(parents=True, exist_ok=True)
        dst = unique(dst_dir / src.name)
        (shutil.copy2 if b.get("copy") else shutil.move)(str(src), str(dst))
        entry = f"{sub}/{dst.name}" if sub else dst.name
        pages = int(b.get("pages") or 0)
        if pages:
            ob = re.sub(r"\.(pdf|ai)$", "", rel, flags=re.I)
            nb = re.sub(r"\.(pdf|ai)$", "", entry, flags=re.I)
            for k in range(1, pages + 1):
                ps = ROOT / src_folder / "pages" / f"{ob}-{k}.jpg"
                pd = ROOT / dst_folder / "pages" / f"{nb}-{k}.jpg"
                if ps.exists():
                    pd.parent.mkdir(parents=True, exist_ok=True)
                    (shutil.copy2 if b.get("copy") else shutil.move)(str(ps), str(pd))
        return {"entry": entry}


def free_port(pref=8765):
    for p in range(pref, pref + 20):
        with socket.socket() as s:
            try:
                s.bind(("127.0.0.1", p))
                return p
            except OSError:
                continue
    return 0


def main():
    port = free_port()
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/editor/?token={TOKEN}"
    threading.Thread(target=warm_tools, daemon=True).start()
    if "--app" in sys.argv:
        # gestart door de app: stoppen zodra de app weg is
        def watch():
            try:
                sys.stdin.read()
            finally:
                os._exit(0)
        threading.Thread(target=watch, daemon=True).start()
    print("READY " + url, flush=True)
    if "--open" in sys.argv:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
