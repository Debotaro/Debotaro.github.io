import { test, expect } from '@playwright/test';

test('Portfolio audit handles client filters, history and archive searches', async ({ page }) => {
  await page.goto('/work.html');
  await page.locator('[data-filter=client]').click();
  const visible = page.locator('.work-items li:visible');
  await expect(visible).toHaveCount(2);
  await expect(page).toHaveURL(/type=client/);
  await page.locator('[data-view=list]').click();
  await expect(page.locator('.work-items')).toHaveClass(/list/);
  await page.goBack();
  await expect(visible).toHaveCount(12);
  await page.reload();
  await expect(page.locator('[data-view=list]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/archive.html');
  await page.locator('#search').fill('Bongaigaon times');
  await expect(page.locator('#matches')).toHaveText('1 entry');
  await page.locator('#search').fill('nonsense-example');
  await expect(page.locator('.archive-list li:visible')).toHaveCount(0);
  await page.locator('#empty button').click();
  await expect(page.locator('#matches')).toHaveText('15 entries');
});
test('Portfolio audit keeps mobile navigation reachable and restores keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await expect(page.locator('.to-work')).toBeInViewport({ ratio: 0.99 });
  const trigger = page.locator('.open-menu');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#menu')).toBeVisible();
  await expect(page.locator('.close-menu')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await page.locator('#menu a[href="/about.html"]').click();
  await expect(page).toHaveURL(/about\.html$/);
});
test('Portfolio audit rejects blank messages and clears stale drafts on edit', async ({ page }) => {
  await page.goto('/contact.html');
  const form = page.locator('[data-inquiry]');
  for (const [name, value] of Object.entries({
    name: 'Visitor',
    email: 'visitor@example.test',
    service: 'Design & development',
    message: '   ',
  }))
    await form.locator('#form-' + name).fill(value);
  const submit = () => form.evaluate((el) => (el as HTMLFormElement).requestSubmit());
  await submit();
  await expect(page.locator('.draft-help')).toBeHidden();
  await page.locator('#form-message').fill('I need a website for A & B.');
  await submit();
  await expect(page.locator('.draft-help a')).toHaveAttribute('href', /A%20%26%20B/);
  await page.locator('#form-message').fill('A different project');
  await expect(page.locator('.draft-help')).toBeHidden();
  await expect(page.locator('.draft-help textarea')).toHaveValue('');
});
