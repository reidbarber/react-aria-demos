import {readdirSync} from 'node:fs';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'static-exhibit-pages',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        // Direct links work on static hosts without a site-wide SPA rewrite.
        let page = bundle['index.html'];
        if (page?.type !== 'asset') this.error('Missing museum index.html');
        for (let exhibit of readdirSync(new URL('./src/exhibits/', import.meta.url), {withFileTypes: true})) {
          if (exhibit.isDirectory()) {
            this.emitFile({type: 'asset', fileName: `${exhibit.name}/index.html`, source: page.source});
          }
        }
      }
    }
  ],
  server: {port: 5183, strictPort: true}
});
