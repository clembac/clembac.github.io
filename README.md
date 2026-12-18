# clembac.github.io

Personal site of Clément Baccar, built with Jekyll and served by GitHub Pages.
Hand-drawn look: [rough.js](https://roughjs.com/) sketches every outline at load time, with the Virgil font.

## Run locally

```bash
docker compose up
```

Then open http://localhost:4000.

## Where things live

| Path | What it holds |
|---|---|
| `index.html` | Page front matter (title, description, redirects) and the order of sections |
| `_layouts/arcade.html` | Page shell: head include, content, scripts |
| `_includes/head.html` | Meta tags, jekyll-seo-tag, icons, stylesheet |
| `_includes/schema-person.html` | ProfilePage + Person structured data |
| `_includes/sections/` | One file per section: hero, summary, talks, press, community, experience, footer |
| `_data/talks.json` | Every talk: video, date, titles, descriptions, FAQ (EN/FR) |
| `_includes/talks/<slug>/` | The write-up body in `en.html` and `fr.html` |
| `_includes/talks/card.html` | Short version under the home page carousel |
| `_talks/` + `_layouts/talk.html` | One page per talk and language: `/talks/<slug>/` and `/fr/talks/<slug>/` |
| `assets/css/main.css` | All styles |
| `assets/js/slider.js` | Video carousel; shows the write-up for the current talk |
| `assets/js/sketch.js` | rough.js drawings: boxes, TV, badges, diagram, doodles, portrait, drag |
| `assets/js/articles.js` | EN/FR switch and "Read more" on write-ups |
| `assets/js/contact.js` | Builds the email link at runtime |
| `assets/js/confetti.js` | Confetti on first visit |
| `assets/img/` | Favicons, social card, school/company logos, talk slides |
| `llms.txt` | Plain-text summary for AI assistants |
| `robots.txt` | Crawl rules and sitemap link |

## Adding a talk

1. Add a slide with the YouTube embed in `_includes/sections/talks.html` (`data-video-index="N"`).
2. Add an entry to `_data/talks.json` with `index: N`, and write `_includes/talks/<slug>/en.html` and `fr.html`.
3. Add `{% include talks/card.html slug="<slug>" %}` in the `video-articles` block.
4. Copy two files in `_talks/` (`<slug>.en.html`, `<slug>.fr.html`) and change the front matter.
5. Add it to `llms.txt`.
