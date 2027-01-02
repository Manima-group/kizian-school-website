"""Build the Kidzian website into dist/.

    pip install -r requirements.txt
    python build.py            build once
    python build.py --serve    build, then view it at http://localhost:8000

Text lives in data/, page layouts in templates/, and photos, styles and scripts in static/.
"""
import argparse
import functools
import hashlib
import http.server
import json
import os
import re
import shutil
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).parent
DIST = ROOT / "dist"

# Read by Cloudflare: browsers keep photos, styles and fonts for a year.
# That is safe because add_versions() gives a file a new address whenever it changes.
HEADERS = """\
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/assets/*
  Cache-Control: public, max-age=31536000, immutable
"""


def add_versions(html, where):
    """Turn assets/img/a.webp into assets/img/a.webp?v=1a2b3c4d, from the file's contents."""
    def version(match):
        file = where / match[2]
        return f"{match[1]}{match[2]}?v={hashlib.sha256(file.read_bytes()).hexdigest()[:8]}{match[3]}"

    return re.sub(r'(="assets/)([^"?]+)(")', version, html)


def load(name):
    return json.loads((ROOT / "data" / f"{name}.json").read_text(encoding="utf-8"))


def fill(value, words):
    """Replace {phone1}, {session} and so on inside any text in the data files."""
    if isinstance(value, str):
        for key, word in words.items():
            value = value.replace("{" + key + "}", word)
        return value
    if isinstance(value, list):
        return [fill(v, words) for v in value]
    if isinstance(value, dict):
        return {k: fill(v, words) for k, v in value.items()}
    return value


def load_gallery():
    gallery = load("gallery")
    names = {e["id"]: e["name"] for e in gallery["events"]}
    photos = []
    for item in gallery["items"]:
        for path in (ROOT / "static/gallery" / item["file"], ROOT / "static/img/gallery" / item["thumb"]):
            if not path.exists():
                raise SystemExit(f"data/gallery.json names a missing file: {path.relative_to(ROOT)}")
        photos.append({"length_label": None, **item, "event_name": names[item["event"]]})
    return gallery["events"], photos


def school_schema(school, address, site_url):
    """Details that search engines read."""
    data = {
        "@context": "https://schema.org",
        "@type": "Preschool",
        "name": school["name"],
        "slogan": school["tagline"],
        "telephone": [p["dial"] for p in school["phones"]],
        "address": {
            "@type": "PostalAddress",
            "streetAddress": address["street"],
            "addressLocality": address["city"],
            "addressRegion": address["state"],
            "postalCode": address["pin"],
            "addressCountry": "IN",
        },
        "geo": {"@type": "GeoCoordinates", **school["geo"]},
        "hasMap": school["map_url"],
        "sameAs": school["social"],
        "openingHours": f"Mo-Sa {school['hours']['opens']}-{school['hours']['closes']}",
        "founder": {"@type": "Person", "name": school["founder"]},
    }
    if site_url:
        data |= {"url": f"{site_url}/", "logo": f"{site_url}/assets/img/logo.webp", "image": f"{site_url}/assets/img/share.jpg"}
    return data


def breadcrumb_schema(trail, site_url):
    """The Home > Programs > Nursery path, for search engines."""
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": p["label"], "item": f"{site_url}/{page_path(p)}"}
            for i, p in enumerate(trail, 1)
        ],
    }


def page_path(page):
    return page["url"].removesuffix(".html").replace("index", "")


def load_program_pages(pages, programs, photos):
    """Text for the pages about one program, with its classes and photos looked up."""
    classes, by_file = {p["id"]: p for p in programs}, {p["file"]: p for p in photos}
    info = load("program_pages")
    for item in info.values():
        item["classes"] = [classes[i] for i in item["programs"]]
        item["photo"] = by_file[item["photo"]]
        item["photos"] = [by_file[f] for f in item["photos"]]
    return info, [{**p, "programs": info[p["url"]]["programs"]} for p in pages if p["url"] in info]


def short_links(html):
    """Link to /about instead of /about.html, the address Cloudflare serves, so visitors skip a redirect."""
    html = re.sub(r'href="index\.html(["#?])', r'href="./\1', html)
    return re.sub(r'href="([a-z0-9-]+)\.html(["#?])', r'href="\1\2', html)


def build(local=False):
    school = load("school")
    school["address"] = address = fill(school["address"], {"landmark": school["address"]["landmark"]})
    site_url = os.environ.get("SITE_URL", school["site_url"]).rstrip("/")
    words = {"phone1": school["phones"][0]["label"], "phone2": school["phones"][1]["label"], "session": school["session"],
             "landmark": address["landmark"], "hours": school["hours"]["text"]}
    pages, kiddo, faq = (fill(load(n), words) for n in ("pages", "kiddo", "faq"))
    programs = load("programs")
    events, photos = load_gallery()
    info, program_pages = load_program_pages(pages, programs, photos)
    by_url = {p["url"]: p for p in pages}

    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / "static", DIST / "assets")
    # Styles name the fonts and scripts name Kiddo's pictures, so a change to any of these gives all of them a new address
    linked = sorted(p for p in (ROOT / "static").rglob("*") if p.suffix in {".css", ".js", ".woff2"} or p.parent.name == "kiddo")
    version = hashlib.sha256(b"".join(p.read_bytes() for p in linked)).hexdigest()[:8]
    for sheet in (DIST / "assets/css").glob("*.css"):
        sheet.write_text(sheet.read_text(encoding="utf-8").replace(".woff2)", f".woff2?v={version})"), encoding="utf-8")

    env = Environment(loader=FileSystemLoader(ROOT / "templates"), autoescape=True, undefined=StrictUndefined)
    env.globals.update(
        icon=env.get_template("icons.html").module,
        school=school,
        full_address=f"{address['street']}, {address['city']}, {address['state']} {address['pin']}",
        programs=programs,
        finder=[{k: p[k] for k in ("id", "name", "ages", "time", "from_age")} for p in programs],
        reviews=load("reviews"),
        faq=faq,
        program_pages=program_pages,
        events=events,
        photos=photos,
        nav=[p for p in pages if p.get("menu")],
        schema=school_schema(school, address, site_url),
        site_url=site_url,
        base_path=(urlsplit(site_url).path.rstrip("/") + "/") if site_url else "/",
        version=version,
        year=date.today().year,
    )
    for page in pages:
        page = {"hidden": False, "heading": None, "parent": None, "path": page_path(page), **page}
        name = page["url"].removesuffix(".html")
        parent = by_url.get(page["parent"])
        html = env.get_template("program-page.html" if page["url"] in info else page["url"]).render(
            page=page, parent=parent, info=info.get(page["url"]), kiddo=kiddo.get(name), has_gallery=name in ("index", "gallery"),
            crumbs=breadcrumb_schema([by_url["index.html"], parent, page], site_url) if parent and site_url else None)
        html = add_versions(html, DIST / "assets")
        (DIST / page["url"]).write_text(html if local else short_links(html), encoding="utf-8")

    (DIST / ".nojekyll").touch()
    (DIST / "_headers").write_text(HEADERS)
    # Google Search Console's proof that the school owns the site: keep it, or the ownership is lost.
    # The _redirects line makes Cloudflare serve it at its .html address, without its usual redirect.
    if token := school["google_verification"]:
        (DIST / f"{token}.html").write_text(f"google-site-verification: {token}.html\n")
        (DIST / "_redirects").write_text(f"/{token}.html /{token} 200\n")
    robots = "User-agent: *\nAllow: /\n"
    if site_url:
        urls = "".join(f"<url><loc>{site_url}/{page_path(p)}</loc></url>" for p in pages if not p.get("hidden"))
        (DIST / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
        robots += f"Sitemap: {site_url}/sitemap.xml\n"
    (DIST / "robots.txt").write_text(robots)
    print(f"Built {len(pages)} pages in {DIST}" + ("" if site_url else " (no site_url in data/school.json yet)"))


def main():
    parser = argparse.ArgumentParser(description="Build the Kidzian website")
    parser.add_argument("--serve", action="store_true", help="view the site at http://localhost:8000 after building")
    args = parser.parse_args()
    build(local=args.serve)
    if args.serve:
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=DIST)
        print("Open http://localhost:8000 (Ctrl+C to stop)")
        http.server.ThreadingHTTPServer(("127.0.0.1", 8000), handler).serve_forever()


if __name__ == "__main__":
    main()
