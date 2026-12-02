import { test, expect } from '@playwright/test';

test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 3, reducedMotion: 'reduce' });

for (const [width, height] of [[320,568],[360,640],[390,844],[667,375],[844,390]]) {
  test(`mobile ${width}×${height}: all chapters fit below navigation with usable touch controls`, async ({ page }) => {
    await page.setViewportSize({width,height});
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (let index=0;index<5;index++) {
      await page.locator(`[data-section="${index}"]`).tap();
      await expect(page.locator('#scene')).toHaveAttribute('data-frame',String(1+index*75));
      const layout=await page.evaluate(i=>{
        const content=document.querySelectorAll('.chapter')[i].querySelector('.chapter-content')!.getBoundingClientRect();
        const header=document.querySelector('.masthead')!.getBoundingClientRect();
        return {width:innerWidth,contentTop:content.top,contentBottom:content.bottom,headerBottom:header.bottom,
          tapHeights:[...document.querySelectorAll('nav button,.music-control')].map(el=>el.getBoundingClientRect().height)};
      },index);
      expect(layout.width).toBe(width); // Detect mobile viewport auto-scaling from overflowing text.
      expect(layout.contentTop).toBeGreaterThanOrEqual(layout.headerBottom);
      expect(layout.contentBottom).toBeLessThanOrEqual(height+1);
      expect(Math.min(...layout.tapHeights)).toBeGreaterThanOrEqual(44);
    }
  });
}

test('small-screen detail headers, emblems and life content stay within the viewport',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  for(const id of ['east-buy-community','innovation-research','campus-content','campus-publicity','tianjin-university','hunan-university','professional-skills','life-personality']){
    await page.goto('/#/projects/'+id);await page.evaluate(()=>document.fonts.ready);
    const result=await page.evaluate(()=>{
      const music=document.querySelector('.music-control')!.getBoundingClientRect();
      const back=document.querySelector('.detail-header .text-link')!.getBoundingClientRect();
      const main=document.querySelector('.detail-main')!.getBoundingClientRect();
      return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,backRight:back.right,musicLeft:music.left,mainTop:main.top,musicBottom:music.bottom};
    });
    expect(result.width).toBe(320);expect(result.scrollWidth).toBeLessThanOrEqual(320);
    expect(result.backRight).toBeLessThan(result.musicLeft);
    expect(result.mainTop).toBeGreaterThanOrEqual(result.musicBottom);
  }
});

test('horizontal gestures do not flip pages and rotation preserves an active vertical transition',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');await expect(page.locator('#scene')).toHaveAttribute('data-frame','1');
  const cdp=await page.context().newCDPSession(page);
  // Swipe left away from browser back-navigation gestures.
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:280,y:580}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:100,y:540}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(page.locator('#scene')).toHaveAttribute('data-transitioning','false');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','1');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:620}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:205,y:400}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(page.locator('#scene')).toHaveAttribute('data-transitioning','true');
  await page.setViewportSize({width:844,height:390});
  await expect(page.locator('#scene')).toHaveAttribute('data-transitioning','false');
  await expect(page.locator('#scene')).toHaveAttribute('data-frame','76');
  expect(await page.evaluate(()=>Math.abs(scrollY-document.querySelector<HTMLElement>('#experience')!.offsetTop))).toBeLessThan(1);
});
