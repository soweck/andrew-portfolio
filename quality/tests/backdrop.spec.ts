import { expect, test } from '@playwright/test';

test.describe('backdrop logos', () => {
	test('show a name on keyboard focus, and Escape closes it', async ({ page }) => {
		await page.goto('/');
		const logo = page.getByRole('button', { name: 'TypeScript' });
		const tooltip = logo.getByText('TypeScript');
		await expect(tooltip).toHaveCSS('opacity', '0');

		await logo.focus();
		await expect(tooltip).toHaveCSS('opacity', '1');

		await page.keyboard.press('Escape');
		await expect(tooltip).toHaveCSS('opacity', '0');
		await expect(logo).toBeFocused();
	});

	test('come after the contact links in tab order', async ({ page }) => {
		await page.goto('/');
		await page.locator('a[href^="mailto:"]').focus();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('button', { name: 'HTML' })).toBeFocused();
	});
});
