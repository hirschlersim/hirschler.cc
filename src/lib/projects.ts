import { getCollection } from 'astro:content';
import { portfolio } from '../portfolio.config';

/** Featured projects in the order of the config file, then the others by last push */
export async function getProjects() {
  const featured = portfolio.featured.map((name) => name.toLowerCase());
  const rank = (id: string) => (featured.includes(id) ? featured.indexOf(id) : featured.length);
  const projects = await getCollection('projects');
  return projects.sort(
    (a, b) => rank(a.id) - rank(b.id) || b.data.pushedAt.getTime() - a.data.pushedAt.getTime(),
  );
}
