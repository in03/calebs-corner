// Tags are hashtags in a note, or `tags: [music, ai]` at the top of any file. Ones at the very end of a note come off the text, because they're shown underneath it.
const TAG = '#\\p{L}[\\p{L}\\p{N}_-]*';
const INLINE = new RegExp(`(?:^|\\s)(${TAG})`, 'gu');
const LAST = new RegExp(`(?:(?:\\s|<br\\s*/?>|(?<=>))*${TAG})+(?=(?:\\s|</(?:p|li|ul|ol|blockquote|div)>)*$)`, 'u');

export const tidy = (tags: string[]) => [...new Set(tags.map((t) => t.trim().replace(/^#/, '').replace(/\s+/g, '-').toLowerCase()).filter(Boolean))];

export const tagsIn = (body = '') => [...body.replace(/```[\s\S]*?```|`[^`]*`/g, ' ').matchAll(INLINE)].map((m) => m[1]);

/** Text without the tags on the end. */
export const bare = (text: string) => text.replace(LAST, '').trim();

/** The same note, without the tags on the end. A note that is nothing but tags keeps them. */
export function untag<T extends { rendered?: { html: string } }>(note: T): T {
  if (!note.rendered) return note;
  const html = note.rendered.html.replace(LAST, '').replace(/<(p|li)>\s*<\/\1>/g, '');
  return html.trim() ? { ...note, rendered: { ...note.rendered, html } } : note;
}

/** Each tag's colour, as a hue. Handed out oldest tag first, so a new tag never changes the old ones. */
export function hues(log: { date: Date; tags: string[] }[]) {
  const seen = [...log].sort((a, b) => +a.date - +b.date).flatMap((e) => e.tags);
  return new Map([...new Set(seen)].map((t, i) => [t, Math.round(250 + i * 137.5) % 360]));
}
