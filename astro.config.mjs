import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hirschler.cc',
  output: 'static',
  integrations: [sitemap()],
  // Markdown images get responsive sizes, like the ones in the components
  image: { layout: 'constrained' },
  markdown: {
    // Like GitHub: $formulas$, and quotes and dashes stay as typed
    processor: satteri({ features: { math: true, smartPunctuation: false } }),
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    },
  },
  // Keeps scripts in files of their own: public/_headers forbids scripts inside the HTML
  vite: { build: { assetsInlineLimit: 0 } },
});
