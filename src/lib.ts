import { tidy, tagsIn } from './tags';

export const day = (d: Date) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Radio chatter has no page of its own, so its address is its spot in Thinkering, which scrolls to it and lights it up. */
export const noteUrl = (id: string) => `/thinkering#${id}`;

// Notes sent from a phone are just text. The file name is the date (2026-12-26-091500.md, or 2026-12-26T09:15:00+10:00.md) and any hashtags are its tags.
export const noteInfo = (note: { id: string; body?: string; data: { date?: Date; tags: string[] } }) => {
  const [, y, m, d, hh, mm, ss] = note.id.match(/^(\d{4})-(\d\d)-(\d\d)(?:[-T](\d\d):?(\d\d):?(\d\d))?/) ?? [];
  if (!note.data.date && !y) throw new Error(`${note.id}.md needs a date, either in its name or at the top of the file`);
  return {
    date: note.data.date ?? new Date(Date.UTC(+y, +m - 1, +d, +(hh ?? 0), +(mm ?? 0), +(ss ?? 0))),
    tags: tidy([...note.data.tags, ...tagsIn(note.body)]),
  };
};
