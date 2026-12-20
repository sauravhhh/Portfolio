# Portfolio — Saurabh Saha

Static portfolio: plain HTML, CSS and vanilla JS, no build step, no dependencies.
`index.html` is the home page (loader, hero notepad, doors, timeline, contact modal), with its styles in `style.css` and its JavaScript in `script.js`. App pages share `app.css` and `app.js`.
One folder per app: `artho/`, `assampedia/`, `linkup/`, `droplink/`, `railtrack/`, plus `legal/`.

## Hosting on GitHub Pages
1. `git init`, commit, push to `main`.
2. Repo Settings → Pages → Source: Deploy from a branch → `main` / root.
3. The site serves at the repo's Pages address; a custom domain can point at it.

Motion respects `prefers-reduced-motion`; dialogs use native `<dialog>` with focus restore.
