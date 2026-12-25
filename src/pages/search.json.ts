import { getCollection } from 'astro:content';
import { getPosts } from '../posts';
export async function GET() {
  const projects = await getCollection('projects');
  const posts = await getPosts();
  const items = [
    ...projects.map((p) => ({ title: p.data.title, url: `/work/${p.id}`, kind: 'Thing', text: `${p.data.tagline} ${p.data.stack.join(' ')} ${p.body}` })),
    ...posts.map((p) => ({ title: p.data.title, url: `/writing/${p.id}`, kind: p.data.kind === 'essay' ? 'Long transmission' : 'Snippet', text: `${p.data.description} ${(p.body ?? '').replace(/<[^>]+>/g, ' ')}` })),
  ];
  return Response.json(items);
}
