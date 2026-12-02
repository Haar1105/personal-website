import { test, expect } from '@playwright/test';

test('all detail pages share versioned backgrounds on phone and desktop without legacy asset requests',async({page})=>{
  const legacyRequests:string[]=[];
  await page.route('**/backgrounds/**',route=>{legacyRequests.push(route.request().url());return route.abort();});
  const ids=['east-buy-community','innovation-research','campus-content','campus-publicity','tianjin-university','hunan-university','professional-skills','life-personality'];
  const desktop=new Map<string,string>();
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:width===390?844:900});
    for(const id of ids){
      await page.goto('/#/projects/'+id);
      const src=await page.locator('.detail-backdrop').evaluate(async el=>{
        const image=new Image();image.src=getComputedStyle(el).backgroundImage.slice(5,-2);
        await image.decode();if(!image.naturalWidth)throw new Error('Background did not decode');return image.src;
      });
      expect(src).toMatch(/\/assets\/(experience|campus-generated|about-generated)-[\w-]+\.webp$/);
      if(width===1440)desktop.set(id,src);else expect(src).toBe(desktop.get(id));
    }
  }
  expect(new Set(desktop.values()).size).toBe(3);
  expect(legacyRequests).toEqual([]);
});
