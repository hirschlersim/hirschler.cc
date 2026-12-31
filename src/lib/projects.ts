import { getCollection } from 'astro:content';

/** All projects in their manual order. Drafts are left out of production builds. */
export async function getProjects() {
  const projects = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft);
  return projects.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}
