import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://calebtrevatt.com',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false, wrap: false } },
});
