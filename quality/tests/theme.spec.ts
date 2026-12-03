import { expect, test } from '@playwright/test';

const pageColour = { light: 'rgb(252, 252, 252)', dark: 'rgb(17, 28, 22)' };

test.describe('theme', () => {
	test('follows the system, then keeps the choice made with the toggle', async ({
		page,
		colorScheme,
	}) => {
		const system = colorScheme === 'dark' ? 'dark' : 'light';
		const other = system === 'dark' ? 'light' : 'dark';
		await page.goto('/');
		await expect(page.locator('body')).toHaveCSS('background-color', pageColour[system]);

		await page.getByRole('button', { name: `Theme: ${system}` }).click();
		await expect(page.locator('body')).toHaveCSS('background-color', pageColour[other]);

		await page.reload();
		await expect(page.getByRole('button', { name: `Theme: ${other}` })).toBeVisible();
		await expect(page.locator('body')).toHaveCSS('background-color', pageColour[other]);
	});

	test('keeps the name on one line beside the toggle', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByRole('button', { name: /^Theme:/ })).toBeVisible();
		const wordmark = page.getByRole('banner').getByRole('link', { name: 'Andrew Matthew Swasti' });
		const lines = await wordmark.evaluate((el) => {
			const range = document.createRange();
			range.selectNodeContents(el);
			return range.getClientRects().length;
		});
		expect(lines).toBe(1);
	});

	test.describe('without JavaScript', () => {
		test.use({ javaScriptEnabled: false });

		test('follows the system and hides the toggle', async ({ page, colorScheme }) => {
			await page.goto('/');
			const system = colorScheme === 'dark' ? 'dark' : 'light';
			await expect(page.locator('body')).toHaveCSS('background-color', pageColour[system]);
			await expect(page.getByRole('button', { name: /^Theme/ })).toHaveCount(0);
		});
	});
});
