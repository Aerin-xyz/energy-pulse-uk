import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: 'consent-analytics.spec.ts',
  timeout: 30_000,
  workers: 1,
  use: {
    baseURL: 'http://energymix.info:4173',
    launchOptions: {
      args: ['--no-proxy-server', '--host-resolver-rules=MAP energymix.info 127.0.0.1'],
    },
  },
  webServer: {
    command: '__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=energymix.info npm run preview -- --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
