import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: './node_modules/.tmp/test-results',
  use: {baseURL: 'http://127.0.0.1:5182', channel: 'chrome', locale: 'en-US'},
  webServer: {command: 'npm run dev -- --host 127.0.0.1 --port 5182', url: 'http://127.0.0.1:5182'}
});
