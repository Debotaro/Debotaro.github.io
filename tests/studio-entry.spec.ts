import { test, expect } from '@playwright/test';

test('Studio spotlight connects to the verified live application, source and evidence', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const spotlight = page.locator('#studio');
  await expect(spotlight).toBeVisible();

  await expect(spotlight).toContainText('The exported inbox runs independently');
  const live = spotlight.getByRole('link', { name: 'Live demo' });
  const source = spotlight.getByRole('link', { name: 'Source' });
  await expect(live).toHaveAttribute('href', 'https://debotaro-studio.debotaro-studio.workers.dev');
  const repo = 'https://github.com/Debotaro/debotaro-studio';
  await expect(source).toHaveAttribute('href', repo);
  for (const link of [live, source]) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  const image = spotlight.locator('img');
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(1440);
  await spotlight.locator('.study').click();
  const study = page.locator('#reader #case-studio');
  await expect(study.getByRole('link', { name: 'Full case study' })).toHaveAttribute(
    'href',
    repo + '/blob/main/docs/CASE_STUDY.md',
  );
  await expect(study.getByRole('link', { name: 'Example export' })).toHaveAttribute(
    'href',
    repo + '/blob/main/docs/export-example.zip',
  );
  await page.keyboard.press('Escape');
  await expect(spotlight.locator('.study')).toBeFocused();
  expect(errors).toEqual([]);
});

test('Studio evidence remains readable and keyboard reachable on small and large screens', async ({
  page,
  browserName,
}, testInfo) => {
  const spotlight = page.locator('#studio');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/#studio');
    await expect(page).toHaveURL(/\/#studio$/);
    // The public entry link must expose the article and heading beneath the sticky header.
    await expect
      .poll(async () => {
        const article = await spotlight.boundingBox();
        const header = await page.locator('header').boundingBox();
        return article && header ? article.y - (header.y + header.height) : -1;
      })
      .toBeGreaterThanOrEqual(12);
    const headingBounds = await spotlight.getByRole('heading').boundingBox();
    expect(headingBounds!.y + headingBounds!.height).toBeLessThan(1000);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
    const spotlightBounds = await spotlight.boundingBox();
    const imageBounds = await spotlight.locator('img').boundingBox();
    expect(spotlightBounds).not.toBeNull();
    expect(imageBounds).not.toBeNull();
    expect(spotlightBounds!.x).toBeGreaterThanOrEqual(0);
    expect(spotlightBounds!.x + spotlightBounds!.width).toBeLessThanOrEqual(width);
    expect(imageBounds!.width).toBeGreaterThan(150);
    const portfolioBounds = await page.locator('#evidence-desk').boundingBox();
    const collectionBounds = await page.locator('#lab').boundingBox();
    expect(portfolioBounds!.y + portfolioBounds!.height).toBeLessThan(spotlightBounds!.y);
    expect(spotlightBounds!.y + spotlightBounds!.height).toBeLessThan(collectionBounds!.y);
    const caseStudy = spotlight.locator('.study');
    await page.keyboard.press('Tab');
    await caseStudy.focus();
    await expect(caseStudy).toBeFocused();
    expect(await caseStudy.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe(
      'solid',
    );
    // Safari's default link-navigation shortcut is Option-Tab (Alt in Playwright).
    // https://support.apple.com/en-gb/guide/safari/cpsh003/27.0/mac/27

    const demo = spotlight.getByRole('link', { name: 'Live demo' });
    // Windows WebKit excludes links from Tab navigation even with Alt.
    const windowsWebKit = browserName === 'webkit' && process.platform === 'win32';
    if (windowsWebKit) await demo.focus();
    else await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(demo).toBeFocused();
    expect(await demo.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid');
    if (windowsWebKit) await caseStudy.focus();
    else await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
    await expect(caseStudy).toBeFocused();
    if (width === 390 || width === 1440) {
      await spotlight.screenshot({ path: testInfo.outputPath(`studio-spotlight-${width}.png`) });
    }
  }
});
