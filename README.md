# Caleb's Corner

My little corner of the internet, at [calebtrevatt.com](https://calebtrevatt.com). Built with [Astro](https://astro.build), hosted on Vercel, supervised by a goat.

## Writing something

- **Radio chatter** (short notes): add a text file to `src/content/notes`, named after the date and time, like `2026-12-26-091500.md`. Just write in it. Hashtags on the end, like `#showerthoughts`, become its tags. Markdown works, at any length. To link to one, click its date and copy the address
- **Long transmissions** (posts): the same thing, but start it with `# A title` and it gets its own page. For one with pictures, add a folder with an `index.md` to `src/content/posts` instead
- **Tags** on a post go at the top of the file: `tags: [music, ai]`. Colours are picked for you, and a tag gets a filter button once it's been used twice
- **Things** (projects): `src/content/projects`

Anything pushed to `master` goes live.

## Running it

```sh
npm install
npm run dev
```

The old Zola site lives on the `archive/zola` branch.
