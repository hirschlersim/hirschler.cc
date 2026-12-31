import { getSecret } from 'astro:env/server';

export interface RepoData {
  language: string | null;
  stars: number;
  pushedAt: Date;
}

const cache = new Map<string, Promise<RepoData | null>>();

/**
 * Repository data, fetched once per build. Returns null on any failure
 * (offline, rate limit, renamed repo), so a build never depends on GitHub.
 */
export function getRepoData(repo: string): Promise<RepoData | null> {
  let data = cache.get(repo);
  if (!data) {
    data = fetchRepo(repo).catch((error: unknown) => {
      console.warn(`[github] No data for ${repo}: ${error instanceof Error ? error.message : error}`);
      return null;
    });
    cache.set(repo, data);
  }
  return data;
}

async function fetchRepo(repo: string): Promise<RepoData> {
  const token = getSecret('GITHUB_TOKEN');
  const response = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const json = (await response.json()) as Record<string, unknown>;
  const pushedAt = new Date(String(json.pushed_at));
  if (typeof json.stargazers_count !== 'number' || Number.isNaN(pushedAt.getTime())) {
    throw new Error('unexpected response');
  }
  return {
    language: typeof json.language === 'string' ? json.language : null,
    stars: json.stargazers_count,
    pushedAt,
  };
}
