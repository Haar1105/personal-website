import { test, expect } from '@playwright/test';

test('a refreshed detail selects its phone image before the app bundle arrives', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  let release!:()=>void;
  const waiting=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/assets/*.js',async route=>{await waiting;await route.continue();});
  try {
    await page.goto('/#/projects/campus-publicity',{waitUntil:'commit'});
    await expect(page.locator('#root')).toBeAttached();
    const css=await page.locator('#root').evaluate(el=>getComputedStyle(el,'::before').backgroundImage);
    expect(css).toContain('campus-generated-portrait-');
    expect(css).toContain('data:image/webp');
    await expect(page.locator('.detail-main')).toHaveCount(0);
  } finally {release();}
  await expect(page.locator('.detail-main')).toBeVisible();
});

test('all eight details use matching versioned scenes at the appropriate resolution',async({page})=>{
  const legacyRequests:string[]=[];
  await page.route('**/backgrounds/**',route=>{legacyRequests.push(route.request().url());return route.abort();});
  const ids=['east-buy-community','innovation-research','campus-content','campus-publicity','tianjin-university','hunan-university','professional-skills','life-personality'];
  const desktop=new Set<string>();
  const phone=new Set<string>();
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:width===390?844:900});
    for(const id of ids){
      await page.goto('/#/projects/'+id);
      const src=await page.locator('.detail-backdrop img').evaluate(async el=>{
        const image=el as HTMLImageElement;
        await image.decode();if(!image.naturalWidth)throw new Error('Background did not decode');return image.currentSrc;
      });
      const category = ids.indexOf(id)<2?'experience':ids.indexOf(id)<4?'campus-generated':'about-generated';
      expect(src).toContain('/assets/'+category+(width===390?'-portrait-':'-'));
      expect(src.includes('-portrait-')).toBe(width===390);
      (width===390?phone:desktop).add(src);
    }
  }
  expect(desktop.size).toBe(3);
  expect(phone.size).toBe(3);
  expect(legacyRequests).toEqual([]);
});

test('phone warms only the current category and reuses it across both detail links', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  const images:string[]=[];
  page.on('request', r=>{if(r.url().includes('/assets/') && r.url().endsWith('.webp')) images.push(r.url());});
  await page.goto('/#/experience');
  await expect.poll(()=>images.length).toBe(1);
  expect(images[0]).toContain('/experience-portrait-');
  for (const id of ['east-buy-community','innovation-research']) {
    await page.locator('a[href="#/projects/'+id+'"]').click();
    await page.locator('.detail-backdrop img').evaluate(el=>(el as HTMLImageElement).decode());
    await page.locator('.detail-header a').last().click();
    await expect(page.locator('#experience')).toBeInViewport();
  }
  expect(images).toHaveLength(1);
});

test('a direct detail visit shows an embedded preview during a stalled request and switches on rotation', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  let release!:()=>void;
  const pending=new Promise<void>(resolve=>{release=resolve;});
  const requests:string[]=[];
  await page.route('**/assets/*.webp',async route=>{
    requests.push(route.request().url());
    if(route.request().url().includes('-portrait-')) await pending;
    await route.continue();
  });
  try {
    await page.goto('/#/projects/life-personality',{waitUntil:'domcontentloaded'});
    await expect(page.locator('.detail-backdrop')).toBeVisible();
    await expect.poll(()=>requests.length).toBe(1);
    expect(requests[0]).toContain('about-generated-portrait-');
    expect(await page.locator('.detail-backdrop').evaluate(async el=>{
      const preview=new Image();preview.src=getComputedStyle(el).backgroundImage.slice(5,-2);
      await preview.decode();return preview.src.startsWith('data:image/webp') && preview.naturalWidth>0;
    })).toBe(true);
  } finally {release();}
  const image=page.locator('.detail-backdrop img');
  await image.evaluate(el=>(el as HTMLImageElement).decode());
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>image.evaluate(el=>(el as HTMLImageElement).currentSrc)).not.toContain('-portrait-');
  await image.evaluate(el=>(el as HTMLImageElement).decode());
  expect(requests).toHaveLength(2);
});
