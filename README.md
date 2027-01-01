# Caleb's Corner

My little corner of the internet, at [calebtrevatt.com](https://calebtrevatt.com). Built with [Astro](https://astro.build), hosted on Vercel, supervised by a goat.

## Writing something

- **Radio chatter** (short notes): add a text file to `src/content/notes`, named after the date and time, like `2026-12-26-091500.md`. Just write in it. The first hashtag becomes the topic. Markdown works, at any length.
- **Long transmissions** (posts): the same thing, but start it with `# A title` and it gets its own page. For one with pictures, add a folder with an `index.md` to `src/content/posts` instead
- Posts can have topics, for the filter on the Thinkering page: `topics: [Music, AI]` at the top of the file. It shows up once there are two different ones
- **Things** (projects): `src/content/projects`

Anything pushed to `master` goes live.

## Running it

```sh
npm install
npm run dev
```

The old Zola site lives on the `archive/zola` branch.
