import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hirschler.cc',
  output: 'static',
  // Markdown images get responsive sizes, like the ones in the components
  image: { layout: 'constrained' },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    },
  },
});
