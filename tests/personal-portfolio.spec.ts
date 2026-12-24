import { test, expect } from '@playwright/test';

const projects = [
  'nova-world',
  'bongaigaon-times',
  'evidence-desk',
  'studio',
  'flow-ledger',
  'relay',
  'nova',
  'atlas',
  'aura',
  'vanta',
  'rasa',
  'learning',
];
test('Engineering case studies resolve with published source and accurate hosting status', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const person = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) || '{}',
  );
  expect(person.name).toBe('Deboraj Sarkar');
  expect(person.description).toContain('Computer Science student');
  for (const [path, title, repository, liveUrl] of [
    [
      'engineering/evidence-desk.html',
      'EvidenceDesk',
      'evidence-desk',
      'https://evidence-desk.debotaro-studio.workers.dev',
    ],
    [
      'engineering/flow-ledger.html',
      'FlowLedger',
      'flow-ledger',
      'https://flow-ledger.debotaro-studio.workers.dev',
    ],
  ]) {
    const response = await request.get(`/${path}`);
    expect(response.ok()).toBeTruthy();
    await page.goto(`/${path}`);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page.locator('.case-status')).toBeVisible();
    await expect(page.getByRole('link', { name: /Back to engineering projects/ })).toHaveAttribute(
      'href',
      '../#engineering',
    );
    await expect(page.getByRole('link', { name: /Source and local setup/ })).toHaveAttribute(
      'href',
      `https://github.com/Debotaro/${repository}`,
    );
    await expect(page.locator('.case-status')).toContainText('Public edge demo');
    await expect(page.getByRole('link', { name: /Open live edge demo/ })).toHaveAttribute(
      'href',
      liveUrl,
    );
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBeTruthy();
    }
  }
});

test('Résumé download serves a real PDF and the printable résumé retains the supplied contacts', async ({
  page,
  request,
}) => {
  const response = await request.get('/downloads/Deboraj-Sarkar-Resume.pdf');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toBe('application/pdf');
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  await page.goto('/contact.html');
  const downloading = page.waitForEvent('download');
  await page
    .locator('a[download="Deboraj-Sarkar-Resume.pdf"]')
    .evaluate((link) => (link as HTMLAnchorElement).click());
  expect((await downloading).suggestedFilename()).toBe('Deboraj-Sarkar-Resume.pdf');
  await page.goto('/downloads/Deboraj-Sarkar-Resume.html');
  await expect(page.getByRole('heading', { name: 'Deboraj Sarkar', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('Deboraj Sarkar - AI Software & Automation Resume');
  await expect(page.locator('main')).toContainText('Codex assistance');
  await expect(
    page.getByRole('link', { name: 'mail.deborajsarkar@gmail.com', exact: true }),
  ).toHaveAttribute('href', 'mailto:mail.deborajsarkar@gmail.com');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
});

test('Portfolio identity, navigation and self-hosted media', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Debotaro.*Deboraj Sarkar/);
  await expect(page.locator('.personal-image img')).toHaveAttribute('alt', /Deboraj Sarkar/);
  await expect(page.locator('.nav-bar a[href="/work.html"]')).toHaveCount(1);
  for (const selector of ['.work-items a', '.work-tiles a.row']) {
    expect(
      await page.locator(selector).evaluateAll((items) => items.map((a) => a.getAttribute('href'))),
    ).toEqual(projects.slice(0, 2).map((name) => '/work/' + name + '.html'));
  }
  await page.goto('/about.html');
  for (const filename of ['studio', 'outdoors']) {
    await expect(page.locator('img[src="/assets/img/' + filename + '.png"]')).toHaveCount(1);
  }
  await page.goto('/work.html');
  const all = page.locator('.work-items a');
  await expect(all).toHaveCount(12);
  expect(await all.evaluateAll((items) => items.map((a) => a.getAttribute('href')))).toEqual(
    projects.map((name) => '/work/' + name + '.html'),
  );
  for (const slug of projects) {
    const res = await request.get('/work/' + slug + '.html');
    expect(res.ok()).toBe(true);
    const body = await res.text();
    expect(body).toContain('/assets/work/' + slug + '.mp4');
    expect(body).toContain('/assets/work/' + slug + '.webp');
    expect(body).toContain('next-case-btn');
  }
  for (const slug of ['nova-world', 'bongaigaon-times']) {
    await page.goto('/work/' + slug + '-study.html');
    await expect(page.locator('article')).toContainText('Project scope');
    await expect(page.locator('article img')).toHaveCount(2);
  }
});
test('Contact validation and a copyable email draft without sending', async ({ page }) => {
  await page.goto('/contact.html');
  const form = page.locator('form[data-inquiry]');
  expect(await form.evaluate((f) => (f as HTMLFormElement).checkValidity())).toBe(false);
  await expect(page.locator('a[href="tel:+917099869194"]').first()).toBeAttached();
  for (const [field, value] of Object.entries({
    name: 'Viewer',
    email: 'viewer@example.test',
    company: 'Studio',
    service: 'Web design',
    message: 'Portfolio check',
  })) {
    await page.locator('#form-' + field).fill(value);
  }
  await page.evaluate(() =>
    document.addEventListener(
      'click',
      (e) => {
        if ((e.target as Element).closest('a[href^="mailto:"]')) e.preventDefault();
      },
      true,
    ),
  );
  await form.evaluate((f) => (f as HTMLFormElement).requestSubmit());
  await expect(page.locator('.draft-help textarea')).toHaveValue(/Portfolio check/);
  await expect(page.locator('.draft-help a')).toHaveAttribute(
    'href',
    /^mailto:mail\.deborajsarkar@gmail\.com/,
  );
});
