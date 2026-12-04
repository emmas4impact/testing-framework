import { defineConfig, devices } from '@playwright/test';
import { apiBaseURL, apiKey } from './config/environment';
import type { ApiFixtureOptions } from './fixtures/api.fixture';

const browserProjects = [
  { name: 'chromium', device: devices['Desktop Chrome'] },
  { name: 'firefox', device: devices['Desktop Firefox'] },
  { name: 'webkit', device: devices['Desktop Safari'] },
].map(({ name, device }) => ({
  name,
  testIgnore: '**/tests/api/**',
  outputDir: './reports/browser/artifacts',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: { ...device, trace: 'on-first-retry' as const },
}));

const apiProjects = ['smoke', 'integration', 'e2e', 'regression', 'services', 'performance'].map((name) => ({
  name,
  testDir: './tests/api',
  testMatch: `**/${name}/**/*.spec.ts`,
  use: {
    baseURL: apiBaseURL,
    extraHTTPHeaders: apiKey ? { 'bg-api-key': apiKey } : undefined,
    directServices: name === 'services',
  },
}));

export default defineConfig<ApiFixtureOptions>({
  testDir: './tests',
  outputDir: './reports/api/artifacts',
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { outputFolder: 'reports/api/html', open: 'never' }]],
  projects: [...browserProjects, ...apiProjects],
});
