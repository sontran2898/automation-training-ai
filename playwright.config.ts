import { defineConfig } from '@playwright/test';

// Project 2: AI-generated suite. Runs on Google Chrome.
export default defineConfig({
    testDir: './src/tests',
    testMatch: '**/ui/**/*.spec.ts',
    timeout: 30_000,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'chrome' },
    ],
});
