import { expect, test } from '@playwright/test';

test('die Seite lädt', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Hopsabet');
  await expect(page.locator('#app')).toBeVisible();
});
