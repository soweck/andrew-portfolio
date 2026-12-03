import { expect, test, type Page } from '@playwright/test';

const section = (page: Page) => page.getByRole('region', { name: 'Projects' });
const project = (page: Page, name: string) =>
	section(page)
		.getByRole('article')
		.filter({ has: page.getByRole('heading', { name }) });

test.describe('projects', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('lists only the shown projects, in order, each marking my part in words', async ({
		page,
	}) => {
		await expect(section(page).getByRole('heading', { level: 3 })).toHaveText([
			'Legible',
			'CommunityEats',
		]);
		for (const article of await section(page).getByRole('article').all()) {
			await expect(article.getByRole('term').filter({ hasText: 'My role' })).toBeVisible();
		}
	});

	test('gives CommunityEats a reason instead of a code link', async ({ page }) => {
		const communityEats = project(page, 'CommunityEats');
		await expect(communityEats.getByText('Code is private (university assessment)')).toBeVisible();
		await expect(communityEats.locator('a[href*="github.com"]')).toHaveCount(0);
	});

	test('puts the image beside the text on wide screens and above it on small ones', async ({
		page,
		viewport,
	}) => {
		const legible = project(page, 'Legible');
		const image = await legible.getByText('Image placeholder').boundingBox();
		const heading = await legible.getByRole('heading').boundingBox();
		if (!image || !heading) throw new Error('image or heading is not rendered');
		if (viewport && viewport.width >= 1024) {
			expect(image.x + image.width).toBeLessThan(heading.x);
		} else {
			expect(image.y + image.height).toBeLessThan(heading.y);
		}
	});
});
