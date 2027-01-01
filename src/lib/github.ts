import { getSecret } from 'astro:env/server';

/** The parts of GitHub's repository object that the site uses */
export interface Repo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  topics: string[];
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  default_branch: string;
  fork: boolean;
  private: boolean;
}

export interface Readme {
  /** Path inside the repo, e.g. "README.md" or "docs/README.md" */
  path: string;
  markdown: string;
}

export interface Download {
  status: number;
  headers: Headers;
  body: Buffer;
}

/** Loads a URL completely. Retries network errors, timeouts and server errors (5xx) twice. */
export async function download(url: string, timeoutSeconds: number, headers: Record<string, string> = {}): Promise<Download> {
  for (let attempt = 1; ; attempt++) {
    let problem: string;
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutSeconds * 1000) });
      const body = Buffer.from(await response.arrayBuffer());
      if (response.status < 500) return { status: response.status, headers: response.headers, body };
      problem = `HTTP ${response.status}`;
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
    if (attempt === 3) throw new Error(`Could not load ${url}: ${problem} (3 attempts)`);
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
  }
}

/** Returns null for "not found". The token is sent to api.github.com only, never to image servers. */
async function api<T>(path: string): Promise<T | null> {
  const token = getSecret('GITHUB_TOKEN');
  const response = await download(`https://api.github.com${path}`, 20, {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  if (response.status === 200) return JSON.parse(response.body.toString('utf8')) as T;
  if (response.status === 404) return null;

  let hint = '';
  if (response.status === 401) hint = ' GITHUB_TOKEN is invalid or expired.';
  if (response.headers.get('x-ratelimit-remaining') === '0') {
    hint = ' The rate limit is used up.' + (token ? '' : ' Set GITHUB_TOKEN to raise it.');
  }
  throw new Error(`GitHub API answered HTTP ${response.status} for ${path}.${hint}`);
}

/** All public, non-fork repos of a user that have the topic */
export async function fetchRepos(user: string, topic: string): Promise<Repo[]> {
  const repos: Repo[] = [];
  for (let page = 1; ; page++) {
    const batch = await api<Repo[]>(`/users/${user}/repos?per_page=100&page=${page}`);
    if (!batch) throw new Error(`GitHub user "${user}" not found.`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos.filter((repo) => !repo.fork && !repo.private && repo.topics.includes(topic));
}

/** The README, or null if the repo has none */
export async function fetchReadme(repo: Repo): Promise<Readme | null> {
  const json = await api<{ path: string; content: string }>(`/repos/${repo.full_name}/readme`);
  return json && { path: json.path, markdown: Buffer.from(json.content, 'base64').toString('utf8') };
}
