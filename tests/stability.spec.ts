import { test, expect } from '@playwright/test';

test('a slow chapter image can restore itself after the navigation deadline', async ({page}) => {
  await page.route('**/frame_0076.webp*', async route => {
    await new Promise(resolve => setTimeout(resolve, 5500));
    await route.continue();
  });
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','1');
  await page.mouse.wheel(0,120);
  await expect(page.locator('#load-status button')).toBeVisible({timeout:6500});
  await expect(page.locator('#experience .project-preview').first()).toBeInViewport();
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','76');
  await expect(page.locator('#load-status')).toBeEmpty();
});

test('a hanging request releases navigation and a late response cannot replace a newer chapter', async ({page}) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/frame_0076.webp*', async route => { await pending; await route.continue(); });
  try {
    await page.goto('/');
    await expect(page.locator('#scene')).toHaveAttribute('data-frame','1');
    await page.mouse.wheel(0,120);
    await expect(page.locator('#load-status button')).toBeVisible({timeout:6500});
    await expect(page.locator('#scene')).toHaveAttribute('data-transitioning','false');
    await page.locator('[data-section="3"]').click();
    await expect(page.locator('#scene')).toHaveAttribute('data-frame','226');
  } finally { release(); await page.unrouteAll({behavior:'wait'}); }
  await expect(page).toHaveURL(/#\/about$/);
  await expect(page.locator('#load-status')).toBeEmpty();
});

test('the title and navigation remain visible when the signature font hangs', async ({page}) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/GreatVibes-Regular.woff2', async route => { await pending; await route.abort(); });
  try {
    await page.goto('/',{waitUntil:'domcontentloaded'});
    await expect(page.locator('#scene')).toHaveAttribute('data-frame','1');
    await expect(page.locator('.home-flame')).toHaveAttribute('data-phase','idle');
    await expect(page.locator('nav')).toHaveCSS('opacity','1');
    await expect(page.locator('#title-home')).toHaveCSS('opacity','1');
  } finally { release(); await page.unrouteAll({behavior:'wait'}); }
});

test('music recovers from a failed request on reconnect and still respects mute', async ({page}) => {
  let offline = true;
  await page.route('**/winter.mp3*', route => offline ? route.abort() : route.continue());
  await page.goto('/');
  const control = page.locator('.music-control');
  await expect(control).toHaveAttribute('aria-label','重试背景音乐');
  // Give the page user activation before reconnect. Checking the label and
  // clicking later can accidentally mute audio that started in between.
  await page.mouse.click(10, 10);
  offline = false;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(() => page.locator('audio').evaluate(el => (el as HTMLAudioElement).duration)).toBeGreaterThan(30);
  await expect.poll(() => page.locator('audio').evaluate(el => (el as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  await expect(control).toHaveText('Mute');
  await control.click();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.locator('audio')).toHaveJSProperty('muted',true);
});

test('a failed destination releases navigation and recovers online without losing the chapter', async ({ page }) => {
  let unavailable = true;
  await page.route('**/frame_0076.webp*', route => unavailable ? route.abort() : route.continue());
  await page.goto('/');
  const scene = page.locator('#scene');
  await expect(scene).toHaveAttribute('data-frame', '1');
  await page.mouse.wheel(0, 120);
  await expect(page.locator('#load-status button')).toBeVisible({ timeout: 8000 });
  await expect(scene).toHaveAttribute('data-transitioning', 'false');
  await expect(page).toHaveURL(/#\/experience$/);
  await expect(page.locator('#experience .project-preview').first()).toBeInViewport();
  unavailable = false;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(scene).toHaveAttribute('data-frame', '76');
  await expect(page.locator('#load-status')).toBeEmpty();
  await page.locator('[data-section="2"]').click();
  await expect(scene).toHaveAttribute('data-frame', '151');
});

test('a stalled first image cannot block direct navigation to another chapter', async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/frame_0001.webp*', async route => { await pending; await route.abort(); });
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-section="3"]').click();
    await expect(page.locator('#scene')).toHaveAttribute('data-frame', '226');
    await expect(page.locator('#scene')).toHaveAttribute('data-transitioning', 'false');
    await expect(page.locator('#about .project-preview').first()).toBeInViewport();
  } finally { release(); await page.unrouteAll({ behavior: 'wait' }); }
});

test('restoring a cached page keeps its current chapter and scroll anchor', async ({ page }) => {
  await page.goto('/#/about');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','226');
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await expect(page.locator('#scene')).toHaveAttribute('data-transitioning','false');
  await expect(page).toHaveURL(/#\/about$/);
  await expect(page.locator('#about .project-preview').first()).toBeInViewport();
});

test('navigation and detail links remain usable without canvas acceleration', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {value: () => null}));
  await page.goto('/');
  await page.locator('[data-section="2"]').click();
  await expect(page).toHaveURL(/#\/campus$/);
  await page.locator('#campus .project-preview').first().click();
  await expect(page.locator('.detail-main')).toBeVisible();
});

test('a stationary phone stops requesting and redrawing speculative frames', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  const frames: string[] = [];
  page.on('request', request => { if (request.url().includes('/frame_')) frames.push(request.url()); });
  await page.goto('/#/about');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','226');
  const paints = await page.evaluate(async () => {
    let count = 0;
    const observer = new MutationObserver(() => count++);
    observer.observe(document.querySelector('#scene')!, {attributes:true,attributeFilter:['data-position']});
    await new Promise(resolve => setTimeout(resolve, 650));
    observer.disconnect();
    return count;
  });
  expect(frames.length).toBeLessThanOrEqual(10);
  expect(paints).toBeLessThanOrEqual(1);
});
