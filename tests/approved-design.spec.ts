import { test, expect } from '@playwright/test';

test('music decodes, recovers from blocked autoplay, stays mounted across routes and remembers mute', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!navigator.userActivation.isActive) return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'));
      return play.call(this);
    };
  });
  await page.goto('/');
  await expect.poll(() => page.locator('audio').evaluate(el => Number.isFinite((el as HTMLAudioElement).duration) && (el as HTMLAudioElement).duration > 30)).toBe(true);
  await expect(page.locator('.music-control')).toHaveText('Unmute');
  await page.locator('.music-control').click();
  await expect(page.locator('.music-control')).toHaveText('Mute');
  await expect.poll(() => page.locator('audio').evaluate(el => (el as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  await page.evaluate(() => Object.assign(window, { originalAudio: document.querySelector('audio') }));
  await page.evaluate(() => { location.hash = '#/projects/life-personality'; });
  await expect(page.locator('.life-page')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { originalAudio: Element }).originalAudio === document.querySelector('audio'))).toBe(true);
  await page.locator('.music-control').click();
  await expect(page.locator('audio')).toHaveJSProperty('muted', true);
  await page.reload();
  await expect(page.locator('.music-control')).toHaveText('Unmute');
  await page.locator('.detail-brand').click();
  await expect(page.locator('audio')).toHaveJSProperty('muted', true);
});

test('detail statistics are removed, body copy retained, portfolio entries absent and life assets present', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['east-buy-community','innovation-research','campus-content','campus-publicity']) {
    await page.goto('/#/projects/'+id);
    await expect(page.locator('.detail-metrics')).toHaveCount(0);
    expect(await page.locator('.detail-sections section').count()).toBeGreaterThanOrEqual(3);
  }
  await page.goto('/#/experience');
  await expect(page.locator('#experience')).toContainText('东方甄选——社群运营');
  await expect(page.locator('#experience')).toContainText('大学生创新创业大赛——国家级项目');
  await expect(page.getByText(/Video Editing|Poster Design|View Résumé/)).toHaveCount(0);
  await expect(page.locator('.detail-arrow')).toHaveCount(8);
  await page.goto('/#/projects/life-personality');
  await expect(page.locator('.game-card')).toHaveCount(2);
  await expect(page.locator('.game-card').last()).toContainText('4900+');
  await expect(page.locator('.playlist-link')).toHaveAttribute('href','https://music.163.com/playlist?id=4891212603');
  await page.locator('.photo-grid').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.photo-grid img').evaluateAll(images => images.every(img => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  const sizes = await page.locator('.photo-grid img').evaluateAll(images => images.map(img => [img.clientWidth,img.clientHeight]));
  expect(sizes[1]).toEqual(sizes[0]);expect(sizes[2]).toEqual(sizes[0]);
  await expect(page.locator('.photo-grid figcaption')).toHaveCount(0);
});

test('home spark appears during title entrance and is cancelled on chapter change', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.home-flame')).toHaveAttribute('data-phase','flying');
  const entrance = await page.locator('#title-home').evaluate(el => getComputedStyle(el).opacity);
  expect(Number(entrance)).toBeLessThan(1);
  await page.locator('[data-section="1"]').click();
  await expect(page.locator('.home-flame')).toHaveAttribute('data-phase','idle');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','76');
});
