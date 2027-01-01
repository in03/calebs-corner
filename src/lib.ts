export const day = (d: Date) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const iso = (d: Date) => d.toISOString().slice(0, 10);

export const NO_TOPIC = 'Radio chatter';

// Notes sent from a phone are just text. The file name is the date (2026-12-26-091500.md, or 2026-12-26T09:15:00+10:00.md) and the first hashtag is the topic.
export const noteInfo = (note: { id: string; body?: string; data: { date?: Date; topic?: string } }) => {
  const [, y, m, d, hh, mm, ss] = note.id.match(/^(\d{4})-(\d\d)-(\d\d)(?:[-T](\d\d):?(\d\d):?(\d\d))?/) ?? [];
  if (!note.data.date && !y) throw new Error(`${note.id}.md needs a date, either in its name or at the top of the file`);
  return {
    date: note.data.date ?? new Date(Date.UTC(+y, +m - 1, +d, +(hh ?? 0), +(mm ?? 0), +(ss ?? 0))),
    topic: note.data.topic ?? note.body?.match(/(?:^|\s)#([a-z][\w-]*)/i)?.[1] ?? NO_TOPIC,
  };
};
