/**
 * Turns the HTML of a rendered README into safe HTML for the project page.
 * No network access and no Astro in here, just text in and text out.
 */
import sanitizeHtml from 'sanitize-html';
import temml from 'temml';
import type { Readme, Repo } from './github';

export interface ImageTag {
  src: string;
  alt: string;
  /** As written in the README: "300" or "50%" */
  width?: string;
  /** The image is the content of a link, so it can't be a link or button itself */
  insideLink: boolean;
}

export interface ProcessedReadme {
  title: string | null;
  html: string;
  /** Problems worth a build warning */
  warnings: string[];
}

const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

/** The sanitizer writes text with exactly these entities */
const unescape = (text: string) =>
  text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Makes a README path absolute. "raw" serves file contents, "blob" is the page on GitHub. */
export function resolveUrl(target: string, repo: Repo, readmePath: string, kind: 'raw' | 'blob'): string {
  const root =
    kind === 'raw'
      ? `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/`
      : `${repo.html_url}/blob/${repo.default_branch}/`;
  // "/docs/a.png" means the root of the repo, "docs/a.png" is relative to the README
  const isRootPath = target.startsWith('/') && !target.startsWith('//');
  const url = isRootPath ? new URL(target.slice(1), root) : new URL(target, new URL(readmePath, root));
  if (kind === 'blob') return url.href;
  // A link to the GitHub page of an image, not to the image itself
  return url.href.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//, 'https://raw.githubusercontent.com/$1/');
}

function isBadge(src: string): boolean {
  return /shields\.io|badgen\.net|badge|codecov\.io|coveralls\.io/i.test(src);
}

export function processReadme(renderedHtml: string, repo: Repo, readme: Readme): ProcessedReadme {
  const warnings: string[] = [];
  const colour = [/^#[0-9a-f]{3,8}$/i];

  // 1. Sanitize. Everything that is not listed here is removed.
  let html = sanitizeHtml(renderedHtml, {
    allowedTags: [
      ...HEADINGS, 'p', 'div', 'span', 'br', 'hr', 'a', 'img', 'strong', 'b', 'em', 'i', 'del', 's', 'ins', 'sub', 'sup',
      'kbd', 'mark', 'abbr', 'code', 'pre', 'samp', 'var', 'blockquote', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table',
      'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'details', 'summary', 'section', 'figure', 'figcaption', 'input',
    ],
    allowedAttributes: {
      '*': ['id', 'align', 'title', 'aria-label', 'aria-describedby'],
      a: ['href', 'name'],
      img: ['src', 'alt', 'width'],
      code: ['class'],
      pre: ['class', 'style', 'tabindex'],
      span: ['class', 'style'],
      h2: ['class'],
      li: ['class'],
      ol: ['start'],
      th: ['style', 'colspan', 'rowspan'],
      td: ['style', 'colspan', 'rowspan'],
      details: ['open'],
      input: ['type', 'checked', 'disabled'],
    },
    allowedClasses: {
      code: ['language-math', 'math-inline', 'math-display'],
      pre: ['astro-code'],
      span: ['line'],
      h2: ['sr-only'],
      li: ['task-list-item'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|center|right)$/],
        // Syntax highlighting
        color: colour, 'background-color': colour, '--shiki-dark': colour, '--shiki-dark-bg': colour,
      },
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href;
        if (href && !href.startsWith('#') && URL.canParse(href, repo.html_url)) {
          attribs.href = resolveUrl(href, repo, readme.path, 'blob');
        }
        return { tagName, attribs };
      },
      img: (tagName, attribs) => {
        // Astro moves the attributes of relative Markdown images into this one
        const marker = attribs.__astro_image_;
        const img: Record<string, string> = marker ? JSON.parse(marker) : attribs;
        const attrs: Record<string, string> = { alt: img.alt ?? '' };
        if (img.src && URL.canParse(img.src, repo.html_url)) attrs.src = resolveUrl(img.src, repo, readme.path, 'raw');
        if (/^\d+%?$/.test(img.width ?? '')) attrs.width = img.width!;
        return { tagName, attribs: attrs };
      },
    },
    exclusiveFilter: ({ tag, attribs }) =>
      (tag === 'img' && (!attribs.src || isBadge(attribs.src))) ||
      // Inputs are allowed for task lists only
      (tag === 'input' && attribs.type !== 'checkbox'),
  });

  // 2. Remove what the badges leave behind: empty links, then empty paragraphs
  html = html.replace(/<a href="[^"]*">\s*<\/a>/g, '').replace(/<(p|div)[^>]*>\s*<\/\1>/g, '');

  // 3. The first H1 becomes the page title. Any other H1 is a section of the page.
  let title: string | null = null;
  html = html.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/, (_, content: string) => {
    title = unescape(content.replace(/<[^>]+>/g, '')).trim() || null;
    return '';
  });
  html = html.replace(/<(\/?)h1\b/g, '<$1h2');

  // 4. GitHub's "> [!NOTE]" boxes
  html = html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/g,
    (_, kind: string) => `<blockquote><p><strong>${kind[0]}${kind.slice(1).toLowerCase()}</strong><br />`,
  );

  // 5. Formulas, after sanitizing, so their MathML stays untouched. The Markdown parser has
  //    marked them already and ignores $ in code, so `echo $HOME` never gets here.
  const formula = (tex: string, displayMode: boolean) => {
    try {
      return temml.renderToString(tex, { displayMode, throwOnError: true });
    } catch (error) {
      warnings.push(`Formula not rendered: ${tex} (${error instanceof Error ? error.message : error})`);
      return `<code>${escape(tex)}</code>`;
    }
  };
  html = html.replace(
    /<pre[^>]*><code class="language-math(?: math-display)?">([\s\S]*?)<\/code><\/pre>/g,
    (_, tex: string) => `<div class="formula" role="group" aria-label="Formula" tabindex="0">${formula(unescape(tex), true)}</div>`,
  );
  html = html.replace(/<code class="language-math math-inline">([\s\S]*?)<\/code>([.,;:!?)]*)/g, (_, escaped: string, after: string) => {
    // "$5 and $10" is money: a formula has no space next to its $ signs
    if (/^\s|\s$/.test(escaped)) return `$${escaped}$${after}`;
    // GitHub also allows $`...`$
    const math = formula(unescape(escaped).replace(/^`([\s\S]*)`$/, '$1'), false);
    // Keeps a comma or full stop on the same line as its formula
    return after ? `<span class="nowrap">${math}${after}</span>` : math;
  });

  return { title, html: html.trim(), warnings };
}

/** Replaces every <img> in sanitized HTML with the result of the callback */
export async function replaceImages(html: string, callback: (image: ImageTag) => string | Promise<string>): Promise<string> {
  const attribute = (tag: string, name: string) => {
    const value = tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
    return value === undefined ? undefined : unescape(value);
  };
  const parts = html.split(/(<img [^>]*>|<a [^>]*>|<\/a>)/);
  let insideLink = false;
  const replaced = await Promise.all(
    parts.map((part) => {
      if (part.startsWith('<a ')) insideLink = true;
      if (part === '</a>') insideLink = false;
      if (!part.startsWith('<img ')) return part;
      return callback({
        src: attribute(part, 'src') ?? '',
        alt: attribute(part, 'alt') ?? '',
        width: attribute(part, 'width'),
        insideLink,
      });
    }),
  );
  return replaced.join('');
}

/** Writes an HTML tag with escaped attribute values. Attributes set to undefined are left out. */
export function tag(name: string, attributes: Record<string, string | number | undefined>): string {
  const text = Object.entries(attributes)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => ` ${key}="${escape(String(value))}"`)
    .join('');
  return `<${name}${text}>`;
}

/** The main sections of a README, for the table of contents */
export function getSections(html: string): { id: string; text: string }[] {
  return [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)]
    .filter((match) => match[1] !== 'footnote-label')
    .map((match) => ({ id: match[1]!, text: unescape(match[2]!.replace(/<[^>]+>/g, '')).trim() }));
}
