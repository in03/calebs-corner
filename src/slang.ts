// Colours in SlangLang. Strings, comments and numbers follow the rules in the real compiler's lexer (public/vendor/slang.js).
export type Token = [kind: '' | 'kw' | 'str' | 'num' | 'fn' | 'com', text: string];

const HARD = new Set(`if or otherwise scoffin dealin from every in til with and serve on barbie howbout givin is then tops cops equals not as plus minus times
  dividedby leftover esky tuckshop empty crikey grab at chuck bugger suss gimme ditch sheepshear isn't who's`.split(/\s+/));
const LITERAL = new Set(['yeah', 'nah', 'nothin']);
// words you can also use as names, so they only count in the right company
const PHRASES = /^(?:on the barbie|fair go|make tracks|fully sick|who['’]s full|have a crack|she['’]s cooked|either way|rack off|carry on|hang on|pass the|the lot from|mates call it|mates call|top up with|drop the (?:last|first)|another shrimp in|divided by|chuck in|suss if|or if|tossin|noice|our|prep)(?![\p{L}\p{N}_'’])/iu;
const WORD = /^[\p{L}_$][\p{L}\p{N}_$]*(?:['’]\p{L}+)*/u, NUM = /^\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?/;

/** How much of the line a `bloody ...` string takes up. It usually ends at `mate`, but one word or the last thing on a line doesn't need it. */
const bloody = (line: string, ditching: boolean) => {
  const rest = line.slice(6), one = rest.match(/^[ \t]+([^\s,.!?:()]+)(?=[ \t]*(?:,|\)|\.?[ \t]*$|\.?[ \t]+oi[ \t]))/i);
  if (one && !/^mate$/i.test(one[1])) return 6 + one[0].length;
  const mates = [...rest.matchAll(/(?<![\p{L}\p{N}_'’])mate(?![\p{L}\p{N}_'’])/giu)], next = rest.search(/,[ \t]*bloody(?![\p{L}\p{N}_])/i);
  let i = 0;
  while (mates[i + 1] && /^[ \t]+$/.test(rest.slice(mates[i].index + 4, mates[i + 1].index))) i++;
  if (mates.length && (next < 0 || mates[0].index < next)) return 6 + mates[i].index + 4;
  const ditched = ditching && rest.match(/^[ \t]+.+?(?=[ \t]+from[ \t])/i); if (ditched) return 6 + ditched[0].length;
  return 6 + (rest.match(/^[ \t]*[^,]*?(?=[ \t]*(?:,|[ \t]and[ \t]+bloody[ \t]|\.?[ \t]*$))/i)?.[0].length ?? 0);
};

export function slang(src: string): Token[] {
  const out: Token[] = [];
  const add = (kind: Token[0], text: string) => { const last = out.at(-1); if (last?.[0] === kind) last[1] += text; else if (text) out.push([kind, text]); };
  let chant = false; // inside a block comment: aussie aussie aussie ... oi oi oi
  src.split('\n').forEach((line, n) => {
    if (n) add(chant ? 'com' : '', '\n');
    for (let at = 0; at < line.length;) {
      const rest = line.slice(at), fresh = !at || !/[\p{L}\p{N}_$'’]/u.test(line[at - 1]);
      const take = (kind: Token[0], length: number) => { add(kind, rest.slice(0, length)); at += length; };
      if (chant) {
        const end = rest.match(/oi[ \t]+oi[ \t]+oi(?![\p{L}\p{N}_])/iu);
        take('com', end ? end.index! + end[0].length : rest.length); if (end) chant = false;
        continue;
      }
      if (fresh && /^aussie[ \t]+aussie[ \t]+aussie(?![\p{L}\p{N}_])/iu.test(rest)) { chant = true; take('com', rest.match(/^\S+\s+\S+\s+aussie/i)![0].length); continue; }
      if (fresh && /^oi(?=[ \t]|$)/i.test(rest)) { take('com', rest.length); continue; }
      const quoted = rest.match(/^"(?:\\.|[^"\\])*"?|^[“”](?:\\.|[^“”\\])*[“”]?/);
      if (quoted) { take('str', quoted[0].length); continue; }
      const num = rest.match(/^-/) && !/[\p{L}\p{N})"]\s*$/u.test(line.slice(0, at)) ? rest.match(/^-\d[\d_]*(?:\.\d+)?/) : rest.match(NUM); if (num) { take('num', num[0].length); continue; }
      const word = rest.match(WORD)?.[0]; if (!word) { take('', 1); continue; }
      const w = word.toLowerCase().replace(/’/g, "'");
      if (w === 'bloody') { take('str', bloody(rest, /^\s*ditch\s/i.test(line))); continue; }
      const measured = rest.match(/^(?:flamin|frothin|spewin)[ \t]+(?:\d[\d_.]*|[\p{L}_$][\p{L}\p{N}_$]*(?:['’]\p{L}+)*)/iu); // as many as the word has letters
      if (measured) { take('num', measured[0].length); continue; }
      if (/^crikey!/i.test(rest)) { take('fn', 7); continue; }
      const phrase = rest.match(PHRASES);
      if (phrase && !/^\S+[ \t]+is(?![\p{L}\p{N}_])/iu.test(rest)) { take('kw', phrase[0].length); continue; }
      if (HARD.has(w)) { take('kw', word.length); continue; }
      if (LITERAL.has(w)) { take('num', word.length); continue; }
      const called = /(?:^|\s)howbout\s+$/i.test(line.slice(0, at)) || /^[\p{L}\p{N}_$ ]+? on the barbie/iu.test(rest);
      take(called ? 'fn' : '', word.length);
    }
  });
  return out;
}

const JS = /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d[\d.]*|true|false|null)\b|\b(const|let|var|for|of|in|if|else|while|function|return|break|continue|try|catch|finally|throw|new|async|await|import|from|class|require)\b|([\w$]+)(?=\()/g;
export function js(src: string): Token[] {
  const out: Token[] = []; let at = 0;
  for (const m of src.matchAll(JS)) {
    if (m.index > at) out.push(['', src.slice(at, m.index)]);
    out.push([(['com', 'str', 'num', 'kw', 'fn'] as const)[m.slice(1).findIndex((x) => x !== undefined)], m[0]]); at = m.index + m[0].length;
  }
  if (at < src.length) out.push(['', src.slice(at)]);
  return out;
}

export const paint = (el: Element, tokens: Token[]) => el.replaceChildren(...tokens.map(([kind, text]) => {
  if (!kind) return text;
  const s = document.createElement('span'); s.className = `t-${kind}`; s.textContent = text; return s;
}));
