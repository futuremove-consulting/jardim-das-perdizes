"""Audit the Next static export and package only static files for Vercel v3."""
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import shutil
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / "out"
OUTPUT = ROOT / ".vercel" / "output"
BANNER = "Versão de validação interna. Sem atendimento ou coleta de dados."
FORBIDDEN = re.compile(
    r"wa\.me|api\.whatsapp|whatsapp://|googletagmanager|google-analytics|/rest/v1/leads|"
    r"mailto:|tel:\d|jardimdasperdizesbroker\.com\.br|#conversao|Solicitação recebida|"
    r"Enviar solicitação|Fale com um especialista|/assets/|og-image\.jpg|fonts\.googleapis|waze\.com|google\.com/maps", re.I,
)


class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta_robots = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        assert tag not in {"form", "input", "textarea", "iframe", "img", "picture", "video", "audio"}, tag
        if tag == "meta" and attrs.get("name") == "robots":
            self.meta_robots.append(attrs.get("content", ""))
        if tag == "a":
            href = attrs.get("href", "")
            assert not href.startswith(("http:", "https:", "//")), href
            self.links.append(href)


def check_html(path):
    body = path.read_text(encoding="utf-8")
    assert BANNER in body, path
    assert not FORBIDDEN.search(body), path
    parser = Audit()
    parser.feed(body)
    assert any("noindex" in r and "nofollow" in r for r in parser.meta_robots), path
    assert all("noindex" in r for r in parser.meta_robots), path
    assert "/para-morar/" in parser.links and "/condominios/" in parser.links, path


assert not OUTPUT.exists(), f"Use a clean build folder; refusing to overwrite {OUTPUT}"
assert not (STATIC / "api").exists(), "API routes not allowed in validation"
assert (STATIC / "robots.txt").is_file() and "Sitemap:" not in (STATIC / "robots.txt").read_text()
assert not list(ET.parse(STATIC / "sitemap.xml").getroot()), "Sitemap must contain no URLs"
for f in STATIC.rglob("*"):
    assert not f.is_symlink(), f
    if f.is_file() and f.name != "llms.txt" and f.suffix in {".js", ".json", ".txt", ".webmanifest"}:
        assert not FORBIDDEN.search(f.read_text(encoding="utf-8")), f

all_pages = sorted(STATIC.rglob("*.html"))
pages = [f for f in all_pages if f.relative_to(STATIC).as_posix() not in {"404.html", "404/index.html", "_not-found/index.html"}]
assert len(pages) == 35 and all(f.name == "index.html" for f in pages), len(pages)
assert (STATIC / "404.html") in all_pages
for f in all_pages:
    check_html(f)

OUTPUT.mkdir(parents=True)
# Emit only audited editorial output, framework js/css, and our simple drawn icon.
for f in STATIC.rglob("*"):
    if not f.is_file():
        continue
    rel = f.relative_to(STATIC)
    if not (f.suffix in {".html", ".js", ".css", ".txt", ".xml"} or rel.as_posix() == "validation-icon.svg"):
        continue
    if rel.parts[0] == "assets" or f.name == "llms.txt":
        continue
    dst = OUTPUT / "static" / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(f, dst)
headers = {
    "X-Robots-Tag": "noindex, nofollow",
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; "
    "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; "
    "font-src 'self'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    "Referrer-Policy": "no-referrer",
}
routes = [{"src": "/(.*)", "headers": headers, "continue": True}]
for f in pages:
    target = f.relative_to(STATIC).as_posix()
    page = target.removesuffix("index.html").rstrip("/")
    src = rf"^/{re.escape(page)}/?$" if page else r"^/$"
    routes.append({"src": src, "dest": "/" + target})
routes.extend([{"handle": "filesystem"}, {"src": "/(.*)", "dest": "/404.html", "status": 404, "headers": headers}])
(OUTPUT / "config.json").write_text(json.dumps({"version": 3, "routes": routes}, indent=2) + "\n")
files = sorted(f for f in OUTPUT.rglob("*") if f.is_file())
manifest = {"pages": ["/" + f.relative_to(STATIC).as_posix().removesuffix("index.html") for f in pages],
            "notFound": 404, "functions": 0,
            "files": [{"path": f.relative_to(OUTPUT).as_posix(), "bytes": f.stat().st_size,
                       "sha256": sha256(f.read_bytes()).hexdigest()} for f in files]}
print(json.dumps(manifest, indent=2))
