# hirschler.cc

My portfolio website, built with [Astro](https://astro.build). The project pages are made from the READMEs of my public GitHub repositories.

## Projects

- **Add:** give the repository the topic `portfolio` (repo page > gear next to "About" > Topics).
- **Hide:** remove the topic.
- **Reorder:** edit `featured` in [src/portfolio.config.ts](src/portfolio.config.ts). Projects that are not listed follow, last push first.
- **Change the cover:** the first image in the README is used. Another one can be set under `covers` in the same file.
- **CV and LinkedIn:** fill in `cvUrl` and `linkedInUrl` in the same file. Empty means hidden. A CV goes into `public/`.

| On the site | From GitHub |
|---|---|
| Title | First heading (`# ...`) in the README, otherwise the repo name |
| Summary | Repo description |
| Tags | Topics, except `portfolio` |
| Page | README |

Changes show up with the next build: daily, or right away with Actions > Daily rebuild > Run workflow. A renamed repository gets a new address, so add a line to `public/_redirects`.

## Home page text

English and German are both in [src/home-text.ts](src/home-text.ts). The flag in the top bar switches between `/` and `/de/`. Project texts come from GitHub and stay as they are.

## Run locally

Needs the Node version in `.nvmrc`.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # type check and production build into dist/
npm run preview   # serve the production build
```

GitHub allows 60 requests per hour without a token, and a build needs about 10. To raise the limit, put `GITHUB_TOKEN=...` into `.env`, which git ignores.

## Deploy

Cloudflare Pages builds every push to `main` with `npm run build` and publishes `dist`.

| Name | Where | Purpose |
|---|---|---|
| `GITHUB_TOKEN` | Cloudflare, build variable (secret) | Higher GitHub limit. Needs no permissions |
| `DEPLOY_HOOK` | GitHub, Actions secret | Lets the daily workflow start a Cloudflare build |

If GitHub can't be reached, the build fails and the published site stays as it is.

Response headers are in `public/_headers`. The maths font is STIX Two Math, [licence](public/fonts/STIXTwoMath-OFL.txt).
