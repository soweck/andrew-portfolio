import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// A string here disables the matching test and says why. Delete the line once the work exists.
// check:release fails while any remain.
type Pending = { pendingPage?: string; pendingSkipLink?: string; pendingFirstScreen?: string };

const pages: ({ name: string; path: string; firstScreen: boolean } & Pending)[] = [
	{
		name: 'home',
		path: '/',
		firstScreen: true,
		pendingSkipLink: 'no layout or skip link yet',
		pendingFirstScreen: 'no home content, links or resume yet',
	},
	{
		name: 'Legible case study',
		path: '/projects/legible/',
		firstScreen: false,
		pendingPage: 'the Legible case study page is not built yet',
	},
];

for (const target of pages) {
	test.describe(target.name, () => {
		test.beforeEach(() => {
			test.fixme(!!target.pendingPage, target.pendingPage);
		});

		test('has no axe violations', async ({ page }) => {
			await page.goto(target.path);
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
				.analyze();
			expect(results.violations).toEqual([]);
		});

		test('does not scroll horizontally', async ({ page }) => {
			await page.goto(target.path);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});

		test('has a skip link first in tab order, with visible focus', async ({ page }) => {
			test.fixme(!!target.pendingSkipLink, target.pendingSkipLink);
			await page.goto(target.path);
			await page.keyboard.press('Tab');
			const focused = page.locator(':focus');
			await expect(focused).toHaveText(/skip to/i);
			await expect(focused).toBeInViewport();
			const hasIndicator = await focused.evaluate((el) => {
				const style = getComputedStyle(el);
				return (
					(style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) ||
					style.boxShadow !== 'none'
				);
			});
			expect(hasIndicator).toBe(true);
		});

		test('shows name and contact links without scrolling', async ({ page, viewport }) => {
			test.skip(
				!target.firstScreen || viewport?.width === 360,
				'required on the home page at 390 and 1280',
			);
			test.fixme(!!target.pendingFirstScreen, target.pendingFirstScreen);
			await page.goto(target.path);
			await expect(
				page.getByRole('heading', { level: 1, name: 'Andrew Matthew Swasti' }),
			).toBeInViewport({ ratio: 1 });
			for (const selector of [
				'a[href$="resume.pdf"]',
				'a[href*="github.com"]',
				'a[href*="linkedin.com"]',
				'a[href^="mailto:"]',
			]) {
				await expect(page.locator(selector).first()).toBeInViewport({ ratio: 1 });
			}
		});

		test.describe('without JavaScript', () => {
			test.use({ javaScriptEnabled: false });

			test('still shows its content', async ({ page }) => {
				const response = await page.goto(target.path);
				expect(response?.ok()).toBe(true);
				await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			});
		});

		test('runs no transitions or animations with reduced motion', async ({ page }) => {
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.goto(target.path);
			const moving = await page.evaluate(() => {
				const nonZero = (list: string) => list.split(',').some((value) => parseFloat(value) > 0);
				const declared = [...document.querySelectorAll('*')].flatMap((el) =>
					[undefined, '::before', '::after']
						.map((pseudo) => getComputedStyle(el, pseudo))
						.filter(
							(s) =>
								nonZero(s.transitionDuration) ||
								(s.animationName !== 'none' && nonZero(s.animationDuration)),
						)
						.map(() => el.outerHTML.slice(0, 80)),
				);
				return [...declared, ...document.getAnimations().map(() => 'running animation')];
			});
			expect(moving).toEqual([]);
		});
	});
}
