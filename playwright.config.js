import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  timeout: 60000,
  use: {
    channel: 'chrome',
    baseURL: 'http://127.0.0.1:8765/coloring-book-play/',
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: 'bash scripts/serve-subpath.sh',
    url: 'http://127.0.0.1:8765/coloring-book-play/',
    reuseExistingServer: false,
    timeout: 20000,
  },
});
