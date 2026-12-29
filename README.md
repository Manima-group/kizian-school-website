# Kidzian Malkajgiri website

The website of Kidzian pre-school, Malkajgiri, Secunderabad. A small Python script turns the files here into a plain, fast website that any host can serve.

## Build and view it

```sh
pip install -r requirements.txt
python build.py --serve
```

Then open http://localhost:8000. The finished website is written to `dist/`. Upload that folder to publish it.

## Change something

| To change | Edit |
|---|---|
| Phones, WhatsApp number, address, hours, session, domain | `data/school.json` |
| Classes, ages and timings | `data/programs.json` |
| Photos and videos | `data/gallery.json` |
| Parent reviews | `data/reviews.json` |
| Admissions questions | `data/faq.json` |
| What Kiddo says on each page | `data/kiddo.json` |
| Page titles, headings and descriptions for Google | `data/pages.json` |
| Other text and layout | `templates/` |
| Colours and styles | `static/css/` |

Run `python build.py` after every change. A few sentences also mention ages and timings: check `data/faq.json` and `data/kiddo.json` when those change.

**Add a photo:** put the full photo in `static/gallery/` and a small copy (about 420 px wide) in `static/img/gallery/`, then add an entry to `data/gallery.json`. Publish only photos the parents have agreed to. This repository is public, so never add a photo that shows pupils' names.

**Set the domain:** put it in `site_url` in `data/school.json`, for example `https://www.example.com`. The build then adds the sitemap, page addresses for Google and the preview picture for shared links.

## How enquiries work

The form opens WhatsApp with the parent's details filled in, and the parent taps Send. The website stores nothing.
