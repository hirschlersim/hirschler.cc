/**
 * Astro content loader: every public repo with the "portfolio" topic becomes a project.
 * Runs once per build. Any GitHub error stops the build, so the published site stays as it is.
 */
import { createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import type { Loader, LoaderContext } from 'astro/loaders';
import sharp from 'sharp';
import { portfolio } from '../portfolio.config';
import { download, fetchReadme, fetchRepos, type Repo } from './github';
import { processReadme, replaceImages, resolveUrl, tag } from './readme';

/** README images are stored here, so Astro can optimize them like local ones */
const IMAGE_DIR = 'src/generated/readme-images';
/** Cloudflare Pages does not accept larger files */
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function githubLoader(): Loader {
  return {
    name: 'github-portfolio',
    async load(context) {
      try {
        await loadProjects(context);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        // `npm run dev` has a watcher and may continue offline with the data of the last run
        if (context.watcher && context.store.keys().length > 0) {
          context.logger.warn(`${message} Showing the projects of the last run.`);
          return;
        }
        throw new Error(`The projects could not be loaded from GitHub. ${message}`);
      }
    },
  };
}

async function loadProjects({ store, logger, parseData, renderMarkdown }: LoaderContext) {
  const { githubUser, topic, featured, covers } = portfolio;
  const repos = await fetchRepos(githubUser, topic);
  if (repos.length === 0) {
    throw new Error(`${githubUser} has no public repo with the topic "${topic}", and the site would be empty.`);
  }

  for (const name of [...featured, ...Object.keys(covers)]) {
    if (!repos.some((repo) => sameName(repo.name, name))) {
      logger.warn(
        `"${name}" is listed in src/portfolio.config.ts but not published: ` +
          `the repo is missing, renamed, private, or has lost the topic "${topic}".`,
      );
    }
  }

  await mkdir(IMAGE_DIR, { recursive: true });
  const entries = await Promise.all(repos.map((repo) => loadProject(repo)));

  // Only now that everything has worked, replace the old data
  store.clear();
  for (const entry of entries) store.set(entry);
  const used = new Set(entries.flatMap((entry) => entry.files));
  for (const file of await readdir(IMAGE_DIR)) {
    if (!used.has(file.replace(/\.still\.png$/, ''))) await rm(`${IMAGE_DIR}/${file}`);
  }
  logger.info(`${entries.length} projects: ${entries.map((entry) => entry.id).join(', ')}`);

  async function loadProject(repo: Repo) {
    const id = repo.name.toLowerCase();
    const warn = (message: string) => logger.warn(`${repo.name}: ${message}`);
    if (!repo.description) warn('The repo has no description, so the card has no summary.');

    const readme = await fetchReadme(repo);
    if (!readme) warn('The repo has no README, so the project page is empty.');
    const processed = readme
      ? processReadme((await renderMarkdown(readme.markdown)).html, repo, readme)
      : { title: null, html: '', warnings: [] };
    processed.warnings.forEach(warn);

    const files: string[] = [];
    const saveImage = async (url: string) => {
      const file = await downloadImage(url, repo);
      if (file) files.push(file);
      else warn(`Image not found or not readable: ${url}`);
      return file;
    };

    let firstImage: { file: string; alt: string } | null = null;
    const html = await replaceImages(processed.html, async ({ src, alt, width }) => {
      const file = await saveImage(src);
      return file ? tag('img', { src: file, alt, width }) : '';
    });
    await replaceImages(html, ({ src, alt }) => {
      firstImage ??= { file: src, alt };
      return '';
    });

    const wanted = Object.entries(covers).find(([name]) => sameName(name, repo.name))?.[1];
    const coverFile = wanted ? await saveImage(resolveUrl(wanted.path, repo, '', 'raw')) : null;

    const data = await parseData({
      id,
      data: {
        title: processed.title ?? repo.name,
        summary: repo.description ?? '',
        tags: repo.topics.filter((name) => name !== topic),
        cover: wanted && coverFile ? { file: coverFile, alt: wanted.alt } : firstImage,
        repo: repo.name,
        url: repo.html_url,
        language: repo.language,
        stars: repo.stargazers_count,
        pushedAt: repo.pushed_at,
      },
    });
    return { id, data, rendered: { html }, files };
  }
}

/**
 * Saves an image and returns its file name, or null if it doesn't exist or is no image.
 * For an animation, the first frame is saved next to it as "<name>.still.png".
 */
async function downloadImage(url: string, repo: Repo): Promise<string | null> {
  // The date of the last push is part of the name: unchanged repos are not downloaded again
  const key = createHash('sha256').update(`${url} ${repo.pushed_at}`).digest('hex').slice(0, 12);
  const prefix = `${repo.name.toLowerCase()}-${key}.`;
  const existing = (await readdir(IMAGE_DIR)).find((file) => file.startsWith(prefix) && !file.endsWith('.still.png'));
  if (existing) return existing;

  const { status, body: bytes } = await download(url, 180);
  if (status === 404) return null;
  if (status !== 200) throw new Error(`Image server answered HTTP ${status} for ${url}.`);

  const info = await sharp(bytes).metadata().catch(() => null);
  if (!info?.format) return null;
  const animated = (info.pages ?? 1) > 1;
  if (animated) {
    // sharp reads only the first frame unless told otherwise
    const still = await sharp(bytes).png().toBuffer();
    if (bytes.length > MAX_FILE_SIZE) {
      await writeFile(`${IMAGE_DIR}/${prefix}png`, still);
      return `${prefix}png`;
    }
    await writeFile(`${IMAGE_DIR}/${prefix}${info.format}.still.png`, still);
  }
  await writeFile(`${IMAGE_DIR}/${prefix}${info.format}`, bytes);
  return `${prefix}${info.format}`;
}
