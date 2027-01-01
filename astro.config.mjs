import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  // Only affects canonical + absolute OG URLs.
  site: 'https://www.fadlanawriya.id',
  integrations: [mdx()],
  redirects: {
    // /work has no index page; truncating a case-study URL should land somewhere useful.
    '/work': '/#work',
  },
  fonts: [
    {
      // Carries nearly all of the text. Both faces are self-hosted by Astro at build time.
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-sans',
      weights: ['400', '500', '600', '700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
      optimizedFallbacks: true,
    },
    {
      // Labels, index pills and headline figures on case studies. Downloaded only where used.
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      weights: ['500', '700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
      optimizedFallbacks: true,
    },
  ],
});
