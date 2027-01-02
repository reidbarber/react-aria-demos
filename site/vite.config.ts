import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

const siteDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: siteDir,
  server: {
    port: 5180,
    strictPort: true,
    proxy: {
      '/library': {target: 'http://localhost:5181', ws: true},
      '/museum': {target: 'http://localhost:5183', ws: true}
    }
  },
  build: {
    outDir: resolve(siteDir, '../dist')
  },
  preview: {
    port: 4173,
    strictPort: true,
    // Serve the assembled dist/ directly instead of inheriting server.proxy.
    proxy: {}
  }
});
