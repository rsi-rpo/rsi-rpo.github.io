# rsi-rpo.github.io

Project page for *Recursive Self-Improvement of Agentic Systems for Spacecraft Rendezvous Trajectory Design*,
served by GitHub Pages from the `main` branch: https://rsi-rpo.github.io/

Static site, no build step. Fonts: Saira, Saira Condensed and Share Tech Mono (Google Fonts).
Every chart and diagram is drawn in SVG by `static/js/main.js`; no figure from the paper is reused.

- `index.html`: page content
- `static/css/style.css`, `redesign.css`, `hero.css`: base styles, page design, title block
- `static/js/main.js`: diagrams, charts and results data; `redesign.js`: improver-variant tabs
- `static/video/overview.mp4`: overview video, rendered from HTML scenes kept outside the repo

Where the numbers come from:
- Results (`EX` in `main.js`, tables and cards in `index.html`): the paper's generated
  `paper/data/results_metrics.tex` and `paper/results/numbers.tex`.
- Validation scores in the training timeline: Haiku with Sonnet as improver, direct updates, seed 0.

Chart conventions: model colour = results of that executor (Haiku orange, Luna black, Qwen purple);
hatched = the secondary series of the same executor; grey = initial instructions; dark blue = the improver.

Preview locally with a static server that supports HTTP Range requests (needed for video seeking).

To do once available: the Paper and Code buttons (currently "soon") and the BibTeX entry.
