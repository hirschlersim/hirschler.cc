import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hirschler.cc',
  output: 'static',
  // Markdown images get responsive sizes, like the ones in the components
  image: { layout: 'constrained' },
  markdown: {
    // Like GitHub: $formulas$, and quotes and dashes stay as typed
    processor: satteri({ features: { math: true, smartPunctuation: false } }),
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    },
  },
});
