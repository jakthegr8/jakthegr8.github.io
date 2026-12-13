# jakthegr8.github.io

Personal site of Arun Kumar Jayakodi — https://akj.is-a.dev (also https://jakthegr8.github.io, which redirects)

The custom domain comes from the `CNAME` file and the is-a.dev record in [is-a-dev/register](https://github.com/is-a-dev/register/blob/main/domains/akj.json).

Plain HTML, CSS and JavaScript, no framework. One script writes the page; nothing else is built.

- `scripts/build-page.mjs` — writes `index.html`: the text, the isometric drawings and the experience map. Edit the page here, not in `index.html`, then run `node scripts/build-page.mjs && node scripts/stamp-assets.mjs`
- `css/main.css`, `js/main.js` — the static rules, and the script that fills the activity heatmaps from `data/`. Plus Jakarta Sans + JetBrains Mono from Google Fonts, a cobalt accent
- `img/logo-*` — marks of the institutes and companies named under Credentials. They belong to their owners; the page uses them only to name those places
- `scripts/stamp-assets.mjs` — run after editing `css/` or `js/`; it versions the asset links in `index.html` so browsers never mix new HTML with cached CSS/JS
- `llms.txt`, `llms-full.txt` — the same profile as text, for AI agents: a short index and the full profile in Markdown. Written by hand. The page build stops if a key fact on the page is missing from `llms-full.txt`, or the other way round, so the two versions cannot drift apart
- `robots.txt`, `sitemap.xml` — every crawler may read everything; the sitemap lists the page and the two text files
- `data/feed.json` — Medium posts, Blogspot posts and GitHub repos, rebuilt daily by `.github/workflows/feeds.yml` via `scripts/fetch-feeds.mjs`

Run locally:

```bash
python3 -m http.server 4173
```

Refresh the feed by hand:

```bash
node scripts/fetch-feeds.mjs
```

## How AI agents find the text version

GitHub Pages serves static files, so the site cannot send a different page to an AI agent. Agents find the text version by convention instead: `/llms.txt`, a `<link rel="alternate">` and schema.org data in the page's head, a link at the top of the page for programs and one in the footer for people.
