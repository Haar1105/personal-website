import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

const anchors = [1, 76, 151, 226, 301];
async function settled(page: Page, index: number) {
  await expect(page.locator(`[data-section="${index}"]`)).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', String(anchors[index]));
  await expect(page.locator('#scene')).toHaveAttribute('data-transitioning', 'false');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(index * page.viewportSize()!.height);
}

test('one wheel event completes each next/previous page without further input', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  for (let index = 1; index < 5; index++) {
    await page.waitForTimeout(200);
    await page.mouse.wheel(0, 120);
    await settled(page, index);
  }
  await page.waitForTimeout(200);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(400);
  await settled(page, 4);
  for (let index = 3; index >= 0; index--) {
    await page.waitForTimeout(200);
    await page.mouse.wheel(0, -120);
    await settled(page, index);
  }
  await page.waitForTimeout(200);
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(300);
  await settled(page, 0);
  await page.reload();
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  expect(errors).toEqual([]);
});

test('a long trackpad burst cannot skip pages after the animation ends', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  for (let i = 0; i < 35; i++) {
    await page.mouse.wheel(0, 8);
    await page.waitForTimeout(35);
  }
  await settled(page, 1);
  await page.waitForTimeout(250);
  await page.mouse.wheel(0, 120);
  await settled(page, 2);
});

test('one mobile swipe transitions exactly one page', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 650 }] });
  for (const y of [600, 500, 400, 300, 200]) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190, y }] });
    await page.waitForTimeout(90);
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await settled(page, 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('autoplay draws intermediate video frames with fractional blending', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
    const ctx = canvas.getContext('2d')!;
    const original = ctx.drawImage.bind(ctx);
    const samples: number[] = [];
    const alphas: number[] = [];
    Object.assign(window, { samples, alphas });
    new MutationObserver(() => samples.push(Number(canvas.dataset.position))).observe(canvas, { attributes: true, attributeFilter: ['data-position'] });
    Object.defineProperty(ctx, 'drawImage', { value: (...args: unknown[]) => {
      alphas.push(ctx.globalAlpha); Reflect.apply(original, ctx, args);
    } });
  });
  await page.mouse.wheel(0, 120);
  await settled(page, 1);
  const evidence = await page.evaluate(() => {
    const data = window as unknown as { samples: number[]; alphas: number[] };
    return {
      intermediate: data.samples.filter(value => value > 1 && value < 76).length,
      fractional: data.samples.some(value => Math.abs(value - Math.round(value)) > .05),
      blended: data.alphas.some(value => value > 0 && value < 1),
    };
  });
  expect(evidence.intermediate).toBeGreaterThan(4);
  expect(evidence.fractional).toBe(true);
  expect(evidence.blended).toBe(true);
});

test('slow destination loading holds the current page, then completes automatically', async ({ page }) => {
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/frame_0076.webp*', async route => { await blocked; await route.continue(); });
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(350);
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  release();
  await settled(page, 1);
});

test('missing intermediate frames do not extend the two-second chapter transition', async ({ page }) => {
  const anchorsOnly = new Set([1, 76, 151, 226, 301]);
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/frame_*.webp*', async route => {
    const frame = Number(route.request().url().match(/frame_(\d+)/)?.[1]);
    if (!anchorsOnly.has(frame)) await blocked;
    await route.continue();
  });
  try {
    await page.goto('/');
    await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
    const started = Date.now();
    await page.mouse.wheel(0, 120);
    await settled(page, 1);
    expect(Date.now() - started).toBeLessThan(3500);
    await page.mouse.wheel(0, 120);
    await settled(page, 2);
  } finally { release(); await page.unrouteAll({ behavior: 'wait' }); }
});

test('navigation and reduced-motion keyboard input use the same five page anchors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame', '1');
  await page.keyboard.press('ArrowDown');
  await settled(page, 1);
  await page.keyboard.press('End');
  await settled(page, 4);
  await page.getByRole('button', { name: 'Back to beginning' }).click();
  await settled(page, 0);
  for (let index = 1; index < 5; index++) {
    await page.locator(`[data-section="${index}"]`).click();
    await settled(page, index);
  }
});
