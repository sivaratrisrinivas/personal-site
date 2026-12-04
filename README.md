# Personal site

One page, plain HTML, CSS and JavaScript, no build step:

- **Home (`index.html`)**: a narrow, single-column page in Inter with light and dark themes (system setting by default, toggle persists). Intro and ask, Work, Open source, About and Contact. Styles in `css/home.css`, behaviour in `js/home.js`.
- **Library**: hidden. The section and its data (`js/favourites.js`) stay in the repo; see `docs/library.md` to show it again.
- **404 (`404.html`)**: a plain page with a link back to the work.
- **Analytics**: `js/track.js` and `api/hit.js`; see `docs/analytics.md` and `docs/tagged-links.md`.
- Inter is self-hosted (`assets/fonts/InterVariable.woff2`, Latin subset, OFL; see `assets/fonts/LICENSE.txt`).
- Résumé: edit `resume/Srinivas_Sivaratri_Resume.yaml`, run `rendercv render` (RenderCV 2.8) in `resume/`, copy `rendercv_output/Srinivas_Sivaratri_Resume.pdf` to `assets/srinivas-sivaratri-resume.pdf`.

## Tests

```bash
node --test
```

## Run it

```bash
python -m http.server 8000
# visit http://localhost:8000
```

## Deploy

Vercel deploys `main` to production.
