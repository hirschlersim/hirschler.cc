# hirschler.cc

My portfolio website, built with [Astro](https://astro.build) as a static site.

## Run locally

Needs the Node version in `.nvmrc`.

```bash
npm install
npm run dev       # http://localhost:4321, shows drafts too
npm run build     # type check and production build into dist/
npm run preview   # serve the production build
```

GitHub data on the cards (language, stars, last push) is fetched once per build. This works without a token, up to GitHub's limit for anonymous requests. To raise it, put `GITHUB_TOKEN=...` in `.env`; a token without any scopes is enough. If GitHub can't be reached, the build still succeeds and the cards leave the data out.

## Add a project

Create a folder in `src/content/projects/`. Its name becomes the URL. Put the images next to `index.md`:

```
src/content/projects/my-project/
  index.md
  cover.png
```

```markdown
---
title: My project
summary: One sentence for the card, 200 characters at most.
tags: [Python, Signal processing]
cover: ./cover.png
coverAlt: What the image shows
repo: hirschlersim/my-project   # optional
featured: true
order: 5
draft: false
---

The write-up, in Markdown. Images: ![Description](./plot.png)
```

- `order`: lowest number first.
- `featured`: `true` shows a card on the home page, `false` a line under "More projects".
- `draft`: `true` keeps the project out of the production build.
- Covers are cropped to 16:10 on the cards, keeping the top edge.

The build fails with a clear message if a field is missing or misspelled.

## Deploy

Cloudflare Pages builds and publishes every push to `main`. Settings:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable (optional) | `GITHUB_TOKEN`, as a secret |

GitHub data on the cards is refreshed with each deployment.
