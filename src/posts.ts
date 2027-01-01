import { getCollection } from 'astro:content';
import { noteInfo, NO_TOPIC } from './lib';

const TITLE = /^\s*# +(.+)/;
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Notes that open with "# A title" have too much to say for radio chatter, so they get a page of their own. */
const isLong = (n: { body?: string }) => TITLE.test(n.body ?? '');

/** Every long transmission and snippet, newest first, wherever the file lives. `entry` is what to render. */
export async function getPosts() {
  const posts = (await getCollection('posts')).map((p) => ({ id: p.id, collection: 'posts' as const, body: p.body ?? '', data: p.data, entry: p }));
  const long = (await getCollection('notes')).filter(isLong).map((n) => {
    const title = n.body!.match(TITLE)![1].replace(/[*_`]/g, '').trim();
    return {
      id: slug(title) || n.id, collection: 'posts' as const, body: n.body!.replace(TITLE, ''), entry: n,
      data: { title, description: n.data.description ?? '', date: noteInfo(n).date, topics: noteInfo(n).topic === NO_TOPIC ? [] : [noteInfo(n).topic], updated: undefined, kind: 'essay' as const, cover: undefined },
    };
  });
  const all = [...posts, ...long].sort((a, b) => +b.data.date - +a.data.date), twice = all.find((p, i) => all.findIndex((q) => q.id === p.id) !== i);
  if (twice) throw new Error(`Two posts are called "${twice.data.title}". Rename one of them.`);
  return all;
}

export const getNotes = async () => (await getCollection('notes')).filter((n) => !isLong(n));
