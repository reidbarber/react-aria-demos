import {readdirSync} from 'node:fs';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'static-book-pages',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        // Direct links work on static hosts without a site-wide SPA rewrite.
        let page = bundle['index.html'];
        if (page?.type !== 'asset') this.error('Missing library index.html');
        for (let demo of readdirSync(new URL('./src/demos/', import.meta.url), {withFileTypes: true})) {
          if (demo.isDirectory()) {
            this.emitFile({type: 'asset', fileName: `${demo.name}/index.html`, source: page.source});
          }
        }
        // GitHub Pages serves this for unknown addresses, which open the shelf.
        this.emitFile({type: 'asset', fileName: '404.html', source: page.source});
      }
    }
  ],
  server: {port: 5181, strictPort: true}
});
