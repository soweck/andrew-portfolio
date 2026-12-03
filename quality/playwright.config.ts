import { defineConfig, devices } from '@playwright/test';

const PORT = 4322; // not the dev server's port
const viewports = [
	{ width: 360, height: 800 },
	{ width: 390, height: 844 },
	{ width: 1280, height: 800 },
];
const schemes = ['light', 'dark'] as const;

export default defineConfig({
	testDir: './tests',
	outputDir: '../test-results',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI
		? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report' }]]
		: 'list',
	use: { baseURL: `http://localhost:${PORT}` },
	projects: viewports.flatMap((viewport) =>
		schemes.map((colorScheme) => ({
			name: `${viewport.width}x${viewport.height}-${colorScheme}`,
			use: { ...devices['Desktop Chrome'], viewport, colorScheme },
		})),
	),
	webServer: {
		command: `npm run preview -- --port ${PORT} --ignore-lock`,
		url: `http://localhost:${PORT}/`,
		cwd: '..',
		reuseExistingServer: false,
		// Astro backgrounds preview when it detects an AI agent; Playwright needs it in the foreground.
		env: { ASTRO_PREVIEW_BACKGROUND: '0' },
	},
});
