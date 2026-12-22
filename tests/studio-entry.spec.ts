import { test, expect } from '@playwright/test';

test('Studio keeps previous bookmarks and links to the live application and evidence', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#studio', { waitUntil: 'commit' });
  await expect(page).toHaveURL(/\/work\/studio\.html$/);
  await expect(page.locator('main h1')).toHaveText('Debotaro Studio');
  await expect(
    page.locator('a[href="https://debotaro-studio.debotaro-studio.workers.dev"]'),
  ).toHaveAttribute('target', '_blank');
  await expect(page.locator('.study-more a')).toHaveAttribute(
    'href',
    'https://github.com/Debotaro/debotaro-studio/blob/main/docs/CASE_STUDY.md',
  );
  expect(errors).toEqual([]);
});
test('Studio remains usable on narrow and wide screens', async ({ page }) => {
  await page.goto('/work/studio.html');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(page.locator('.next-case-btn')).toHaveAttribute(
      'href',
      '/work/bongaigaon-times.html',
    );
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    await page.locator('.study-more a').focus();
    await expect(page.locator('.study-more a')).toBeFocused();
  }
});
