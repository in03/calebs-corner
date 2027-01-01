import { render } from 'astro:content';
import { noteInfo, NO_TOPIC } from './lib';
import { getPosts, getNotes } from './posts';

export const KINDS = { essay: 'Long transmissions', note: 'Radio chatter', snippet: 'Snippets' } as const;
export type Kind = keyof typeof KINDS;

/** Everything in Thinkering, newest first. */
export async function getLog() {
  const posts = (await getPosts()).map((p) => ({ key: p.id, kind: p.data.kind as Kind, date: p.data.date, title: p.data.title as string | undefined, description: p.data.description, href: `/writing/${p.id}` as string | undefined, topics: p.data.topics, words: p.body.split(/\s+/).length, text: '', Content: undefined as any }));
  const notes = await Promise.all((await getNotes()).map(async (n) => {
    const { date, topic } = noteInfo(n);
    return { key: n.id, kind: 'note' as Kind, date, title: undefined, description: '', href: undefined, topics: topic === NO_TOPIC ? [] : [topic], words: (n.body ?? '').split(/\s+/).length, text: n.body ?? '', Content: (await render(n)).Content as any };
  }));
  return [...posts, ...notes].sort((a, b) => +b.date - +a.date);
}
export type Entry = Awaited<ReturnType<typeof getLog>>[number];
