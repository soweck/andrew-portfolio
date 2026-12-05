import { expect, test } from '@playwright/test';

const cases = [
	{ motion: 'no-preference', behaviour: 'smooth' },
	{ motion: 'reduce', behaviour: 'auto' },
] as const;

test.describe('header links', () => {
	for (const { motion, behaviour } of cases) {
		test(`reach their section with ${behaviour} scrolling for ${motion} motion`, async ({
			page,
		}) => {
			await page.emulateMedia({ reducedMotion: motion });
			await page.goto('/');
			await expect(page.locator('html')).toHaveCSS('scroll-behavior', behaviour);

			await page
				.getByRole('navigation', { name: 'Main' })
				.getByRole('link', { name: 'Projects' })
				.click();
			await expect
				.poll(() =>
					page.locator('#projects').evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
				)
				.toBeLessThanOrEqual(1);
		});
	}
});
