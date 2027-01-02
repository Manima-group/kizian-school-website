# Kidzian Malkajgiri website

The website of Kidzian pre-school, Malkajgiri, Secunderabad. A small Python script turns the files here into a plain, fast website that any host can serve.

## Build and view it

```sh
pip install -r requirements.txt
python build.py --serve
```

Then open http://localhost:8000. The finished website is written to `dist/`.

## Change something

| To change | Edit |
|---|---|
| Phones, WhatsApp number, address, hours, session, domain | `data/school.json` |
| Classes, ages and timings | `data/programs.json` |
| Photos and videos | `data/gallery.json` |
| Parent reviews | `data/reviews.json` |
| Admissions questions | `data/faq.json` |
| What Kiddo says on each page | `data/kiddo.json` |
| The play school, nursery and LKG/UKG pages | `data/program_pages.json` |
| Page titles, headings and descriptions for Google | `data/pages.json` |
| Other text and layout | `templates/` |
| Colours and styles | `static/css/` |

Run `python build.py` after every change. A few sentences also mention ages and timings: check `data/faq.json` and `data/kiddo.json` when those change.

**Add a photo:** put the full photo in `static/gallery/` and a small copy (about 420 px wide) in `static/img/gallery/`, then add an entry to `data/gallery.json`. Publish only photos the parents have agreed to. This repository is public, so never add a photo that shows pupils' names.

## Hosting on Cloudflare

The website runs on Cloudflare at https://kidzianmalkajgiri.in. `wrangler.jsonc` holds the settings. When this repository is connected to Cloudflare, every change merged into `main` is built and published by itself.

- Production branch: `main`
- Build command: `pip install -r requirements.txt && python build.py`
- Deploy command: `npx wrangler deploy`

The domain is `site_url` in `data/school.json`. The `demo` branch holds a built copy for the older GitHub Pages link. Build that copy with `SITE_URL=https://manima-group.github.io/kizian-school-website python build.py`.

## How enquiries work

The form opens WhatsApp with the parent's details filled in, and the parent taps Send. The website stores nothing.
