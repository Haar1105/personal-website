import { test, expect } from '@playwright/test';

const cases = [
  { chapter: 'experience', page: 2, frame: 76, id: 'east-buy-community', title: 'Community at East Buy' },
  { chapter: 'experience', page: 2, frame: 76, id: 'innovation-research', title: 'Research & Innovation' },
  { chapter: 'campus', page: 3, frame: 151, id: 'campus-content', title: 'Campus Leadership' },
  { chapter: 'campus', page: 3, frame: 151, id: 'campus-publicity', title: 'Campus Publicity' },
  { chapter: 'about', page: 4, frame: 226, id: 'tianjin-university', title: 'Tianjin University' },
  { chapter: 'about', page: 4, frame: 226, id: 'hunan-university', title: 'Hunan University' },
  { chapter: 'about', page: 4, frame: 226, id: 'professional-skills', title: 'Skills & Toolkit' },
  { chapter: 'about', page: 4, frame: 226, id: 'life-personality', title: 'Life & Personality' },
];

test('project links open independent pages, survive refresh and return to their chapter', async ({ page }) => {
  for (const item of cases) {
    await page.goto(`/#/${item.chapter}`);
    await expect(page.locator('#scene')).toHaveAttribute('data-frame', String(item.frame));
    await expect(page.locator(`#${item.chapter} .project-preview`)).toHaveCount(item.chapter === 'about' ? 4 : 2);
    await page.locator(`a[href="#/projects/${item.id}"]`).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.title);
    await expect(page.locator('#scene')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.title);
    await page.mouse.wheel(0, 500);
    if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)) {
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    }
    await page.locator('.detail-header a').last().click();
    await expect(page.locator(`[data-section="${item.page - 1}"]`)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#scene')).toHaveAttribute('data-frame', String(item.frame));
    await expect.poll(() => page.evaluate(() => scrollY)).toBe((item.page - 1) * 900);
  }
});

test('mobile detail links support browser back/forward and resume the film', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/#/experience');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '76');
  await page.locator('a[href="#/projects/east-buy-community"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Community at East Buy');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goBack();
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '76');
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Community at East Buy');
  await page.locator('.detail-header a').last().click();
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '76');
  await page.mouse.wheel(0, 120);
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '151');
  await expect(page.locator('#scene')).toHaveAttribute('data-transitioning', 'false');
});
