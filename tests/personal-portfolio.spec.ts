import { test, expect } from '@playwright/test';

test('Personal portfolio presents the supplied identity and contacts, with the five selected projects in order', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle('Deboraj Sarkar (Debotaro) — AI Software & Automation Developer');

  await expect(page.locator('.hero')).toContainText('Open to junior roles');
  await expect(page.locator('.hero')).toContainText(
    'I build websites for clients and AI-assisted tools',
  );
  await expect(page.locator('#about')).toContainText('Kokrajhar, Assam, India');
  await expect(page.locator('#work article h3')).toHaveText([
    'EvidenceDesk',
    'Bongaigaon Times',
    'FlowLedger',
    'Nova World',
    'Debotaro Studio',
  ]);
  await expect(page.locator('.study, .pick')).toHaveCount(13);
  for (const [name, href] of [
    ['GitHub', 'https://github.com/Debotaro'],
    ['LinkedIn', 'https://www.linkedin.com/in/deborajsarkar/'],
    ['Dribbble', 'https://dribbble.com/Debotaro'],
  ]) {
    const link = page.locator('footer').getByRole('link', { name: new RegExp(name) });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  await expect(page.locator('#contact a[href^=mailto]')).toHaveAttribute(
    'href',
    'mailto:mail.deborajsarkar@gmail.com',
  );
  await expect(page.locator('#contact a[download]')).toHaveCount(3);
  for (const image of await page.locator('main img').all()) {
    await image.evaluate(async (element) => {
      const img = element as HTMLImageElement;
      img.loading = 'eager';
      await img.decode();
    });
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            (element as HTMLImageElement).complete &&
            (element as HTMLImageElement).naturalWidth > 0,
        ),
      )
      .toBeTruthy();
  }
  expect(errors).toEqual([]);
});

test('Background, availability and verifiable credentials match the updated résumé', async ({
  page,
}) => {
  await page.goto('/');

  const about = page.locator('#about');
  for (const fact of [
    'Bachelor’s degree in Computer Science',
    'University of the People',
    'Jun 2025 – Present',
    'In progress',
    'Graphic Designer',
    'Wecanstore.com · Bongaigaon, Assam',
    'Jun 2022 – Jul 2023',
    'Full-time',
    'review iterations with Codex',
  ])
    await expect(about).toContainText(fact);
  await expect(page.locator('#contact')).toContainText(
    'junior or associate role in software, applied AI or automation',
  );
  const credentials = about.locator('a[href*="coursera.org"]');
  await expect(credentials).toHaveCount(2);
  for (const [name, id] of [
    ['Google UX Design Professional Certificate', 'ZR76Q3CG6VAX'],
    ['IBM DevOps, Cloud, and Agile Foundations Specialization', 'ZS82DMJQ6E5H'],
  ]) {
    const link = credentials.filter({ hasText: name });
    await expect(link).toHaveAttribute(
      'href',
      `https://www.coursera.org/account/accomplishments/specialization/${id}`,
    );
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    // A viewport resize can finish before WebKit has reflowed the embedded fonts and grids.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    });
    await expect
      .poll(() =>
        page.evaluate(() => ({
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
        })),
      )
      .toEqual({ viewport: width, document: width });
    for (const area of await page.locator('#about, #contact, #work, #lab').all()) {
      const bounds = await area.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    }
  }
});

test('Engineering case studies resolve with published source and accurate hosting status', async ({
  page,
  request,
}) => {
  await page.goto('/#engineering');

  await expect(page.locator('#evidence-desk, #flow-ledger')).toHaveCount(2);
  await expect(page.locator('#work')).toContainText('reviewed each iteration with Codex');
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

test('Engineering cards expose live demo buttons for both public edge editions', async ({
  page,
}) => {
  await page.goto('/#engineering');
  const buttons = page
    .locator('#evidence-desk, #flow-ledger')
    .getByRole('link', { name: 'Live demo' });
  await expect(buttons).toHaveCount(2);
  await expect(buttons.nth(0)).toHaveAttribute(
    'href',
    'https://evidence-desk.debotaro-studio.workers.dev',
  );
  await expect(buttons.nth(1)).toHaveAttribute(
    'href',
    'https://flow-ledger.debotaro-studio.workers.dev',
  );
});

test('Thirteen project studies support deep links, keyboard return and readable layouts', async ({
  page,
}) => {
  await page.goto('/');
  const triggers = page.locator('.study, .pick');
  await expect(triggers).toHaveCount(13);
  for (const trigger of await triggers.all()) {
    const hash = await trigger.getAttribute('href');
    await trigger.click();
    const dialog = page.locator('#reader[open]');
    const study = dialog.locator(String(hash));
    await expect(study.locator('h2')).toBeVisible();
    expect(await dialog.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBeTruthy();
    if (hash === '#case-bongaigaon-times' || hash === '#case-nova-world') {
      await expect(study.locator('.phones .inspect')).toHaveCount(2);
      await study.locator('.phones .inspect').first().click();
      await page.locator('#zoom').click();
      await expect(page.locator('#viewer .pan.large')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#viewer')).not.toBeVisible();
    } else if (hash === '#case-learning') {
      for (const demo of ['ssc-chsl', 'rrb-ntpc', 'adre-hs']) {
        await expect(
          study.locator('a[href*="/' + demo + '/"][href$="-Offline.html"]'),
        ).toBeVisible();
        await expect(study.locator('a[href$="/tree/main/' + demo + '"]')).toBeVisible();
      }
      await expect(study).toContainText('unofficial');
    } else if (hash === '#case-evidence-desk' || hash === '#case-flow-ledger') {
      const report = study.locator('a[download]');
      await expect(report).toHaveAttribute('href', /^data:application\/json;base64,/);
      expect(
        await report.evaluate(
          (el) => JSON.parse(atob((el.getAttribute('href') || '').split(',')[1])).status,
        ),
      ).toBe('complete');
    } else {
      await expect(study.locator('a[href^="https://github.com/Debotaro/"]').first()).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
  for (const id of ['ssc-chsl', 'rrb-ntpc', 'adre-hs']) {
    await page.goto('/#case-' + id);
    await expect(page.locator('#reader[open] #case-learning')).toBeVisible();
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
  await page.goto('/');
  const downloading = page.waitForEvent('download');
  await page.locator('#contact a[download="Deboraj-Sarkar-Resume.pdf"]').click();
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

test('Narrow-screen navigation, modal layout, reduced motion and copy-email work', async ({
  page,
}) => {
  // Inject the clipboard boundary so this interaction has the same deterministic
  // contract in every engine. A separate Chromium check reads the real clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          sessionStorage.setItem('test-copied-email', value);
        },
      },
    });
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  expect(
    await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
  ).toBeTruthy();
  const menu = page.locator('.burger');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator('#menu a[href="#about"]').click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.locator('[data-key="nova"] .pick').click();
  expect(
    await page
      .getByRole('dialog')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBeTruthy();
  await page.keyboard.press('Escape');
  await page.locator('button.copy').click();
  await expect(page.locator('#notice')).toContainText('Email address copied');
  expect(await page.evaluate(() => sessionStorage.getItem('test-copied-email'))).toBe(
    'mail.deborajsarkar@gmail.com',
  );
  await menu.click();
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(page.locator('.burger')).toHaveAttribute('aria-expanded', 'false');
});

test('Copy email writes the real browser clipboard in Chromium', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Clipboard permission grants are Chromium-specific; interaction is covered in every engine.',
  );
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.locator('button.copy').click();
  await expect(page.locator('#notice')).toContainText('Email address copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'mail.deborajsarkar@gmail.com',
  );
});

test('Contact remains usable when clipboard access is denied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error('Permission denied');
        },
      },
    });
  });
  await page.goto('/');
  await page.locator('button.copy').click();
  await expect(page.locator('#notice')).toHaveText('Email selected. Use Copy on your device.');
  await expect(page.locator('#contact a[href^=mailto]')).toHaveAttribute(
    'href',
    'mailto:mail.deborajsarkar@gmail.com',
  );
});
