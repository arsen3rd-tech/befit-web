import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { fill, missing, readBusiness } from './site/content.ts';

const root = new URL('./', import.meta.url);

/** Fills the pages with shared parts (partials/) and your details (business.json). */
const content = (): Plugin => ({
  name: 'befit-content',
  configureServer(server) {
    server.watcher.add(fileURLToPath(new URL('business.json', root)));
    server.watcher.on('change', (file) => {
      if (file.endsWith('business.json')) server.ws.send({ type: 'full-reload' });
    });
  },
  transformIndexHtml: {
    order: 'pre',
    handler: (html, ctx) => {
      const whole = html.replace(/<!--@([\w-]+)-->/g, (_, name: string) =>
        readFileSync(new URL(`partials/${name}.html`, root), 'utf8'),
      );
      return fill(whole, readBusiness(root), ctx.path);
    },
  },
  buildStart() {
    const gaps = missing(readBusiness(root));
    if (gaps.length) this.warn(`business.json is missing: ${gaps.join(', ')}. The pages show marked placeholders.`);
  },
  generateBundle() {
    const { siteUrl } = readBusiness(root);
    const base = siteUrl.replace(/\/$/, '');
    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source: `User-agent: *\nAllow: /\n${base ? `Sitemap: ${base}/sitemap.xml\n` : ''}`,
    });
    if (!base) return;
    const urls = ['/', '/about/', '/contact/'].map((path) => `  <url><loc>${base}${path}</loc></url>`).join('\n');
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    });
  },
});

export default defineConfig({
  appType: 'mpa',
  plugins: [content()],
  build: {
    // Three.js is one large file; it loads after the page itself.
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      input: ['index.html', 'about/index.html', 'contact/index.html', '404.html'],
    },
  },
});
