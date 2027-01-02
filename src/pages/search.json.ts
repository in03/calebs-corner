import { getCollection } from 'astro:content';
import { getPosts, getNotes } from '../posts';
import { noteUrl } from '../lib';
import { bare } from '../tags';

// radio chatter has no title, so search shows how it starts
const start = (body: string) => {
  const text = (bare(body) || body).replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim(), all = [...text];
  return all.length > 70 ? all.slice(0, 70).join('').replace(/\s+\S*$/, '') + '…' : text;
};

export async function GET() {
  const projects = await getCollection('projects');
  const posts = await getPosts();
  const notes = (await getNotes()).sort((a, b) => b.id.localeCompare(a.id));
  const items = [
    ...projects.map((p) => ({ title: p.data.title, url: `/work/${p.id}`, kind: 'Thing', text: `${p.data.tagline} ${p.data.stack.join(' ')} ${p.body}` })),
    ...posts.map((p) => ({ title: p.data.title, url: `/writing/${p.id}`, kind: p.data.kind === 'essay' ? 'Long transmission' : 'Snippet', text: `${p.data.description} ${(p.body ?? '').replace(/<[^>]+>/g, ' ')}` })),
    ...notes.map((n) => ({ title: start(n.body ?? ''), url: noteUrl(n.id), kind: 'Radio chatter', text: n.body ?? '' })),
  ];
  return Response.json(items);
}
