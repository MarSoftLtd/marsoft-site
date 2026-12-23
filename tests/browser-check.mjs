import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const output=new URL('../artifacts/device-free-review/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
const issues=[];
const base='http://127.0.0.1:4321';
const ids=['vitaguard','timeguard','radio-style','calendar-ortodox','povesti','cuvant-ortodox','calendar-simplu','memoriai','qr-scanner','sleep-tight-baby'];
const disk=name=>new URL(name,output).pathname.replace(/^\/(\w:)/,'$1');
try{
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  const page=await context.newPage();
  page.on('pageerror',error=>issues.push(error.message));
  page.on('console',message=>{if(message.type()==='error')issues.push(message.text());});
  await page.goto(`${base}/ro/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(await page.locator('[data-product]').evaluateAll(els=>els.map(e=>e.id)),ids);
  assert.equal(await page.locator('.ribbon-stage,canvas,.app-row,.hero-phone,.phone-caption,.radio-screen,.discovery-screenshot,.studio-orb,.studio-stats,.product-index,.moon,.memory-mark').count(),0);
  const allowed=await page.locator('img[src]').evaluateAll(images=>images.map(i=>new URL(i.src).pathname));
  assert(allowed.every(src=>src==='/brand/marsoft-approved.png'||src.startsWith('/editorial/')||/^\/products\/[^/]+\/(?:icon|play-icon)\.webp$/.test(src)),`Unreviewed artwork: ${allowed}`);
  assert.match(await page.locator('h1').innerText(),/Idei care/);
  await page.screenshot({path:disk('desktop-ro.png')});
  for(const id of [...ids,'studio','contact']){
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.locator(`#${id}`).screenshot({path:disk(`${id}-desktop.png`)});
  }
  for(const article of await page.locator('[data-product]').all())await article.scrollIntoViewIfNeeded();
  await page.locator('#studio').scrollIntoViewIfNeeded();
  await page.evaluate(async()=>{for(const image of document.images){if(image.loading==='lazy')image.loading='eager';}await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
  const broken=await page.locator('img[src]').evaluateAll(images=>images.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src));
  assert.deepEqual(broken,[],'Every real product asset must load');
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:disk('full-desktop-ro.png'),fullPage:true});
  results.push({test:'10 products, all images load, no ribbons or enumeration cards',passed:true});
  // Every product gallery opens, shows its source image, navigates and returns focus.
  for(const id of ids){
    const trigger=page.locator(`[data-gallery="${id}"]`).first();
    await trigger.click();
    await page.locator('dialog[open]').waitFor();
    await page.locator('.gallery-image').evaluate(i=>i.decode());
    assert.equal(await page.locator('.gallery-image').getAttribute('src'),`/editorial/${id}.webp`);
    if(id!=='memoriai'){
      await page.locator('.gallery-next').click();
      await page.locator('.gallery-image').evaluate(i=>i.decode());
      assert.match(await page.locator('.gallery-count').innerText(),/2 \/ /);
      await page.keyboard.press('ArrowLeft');
      assert.match(await page.locator('.gallery-count').innerText(),/1 \/ /);
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(),0);
    assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
  }
  results.push({test:'10 accessible galleries, next/previous, keyboard, Escape and focus return',passed:true});
  for(const target of ['applications','studio','contact']){
    await page.locator(`.navigation a[data-section="${target}"]`).click();
    assert.equal(new URL(page.url()).hash,`#${target}`);
    await page.waitForTimeout(100);
    const position=await page.locator('.header').boundingBox();assert(Math.abs(position.y)<1,'Header remains visible');
    const section=await page.locator(`#${target}`).boundingBox();assert(section.y>=position.height-1,'Anchor heading is not hidden under header');
  }
  await page.getByRole('link',{name:'English',exact:true}).click();
  await page.waitForLoadState('networkidle');
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.match(await page.locator('h1').innerText(),/Ideas that/);
  assert.equal(await page.locator('[data-product]').count(),10);
  assert.equal(await page.locator('a[href*="play.google.com/store/apps/details"]').count(),8);
  await page.screenshot({path:disk('desktop-en.png')});
  results.push({test:'RO/EN switch, internal navigation and 8 verified Google Play links',passed:true});
  const dimensions=[{width:1920,height:1080},{width:1366,height:768},{width:1024,height:900},{width:768,height:1024},{width:600,height:900},{width:390,height:844},{width:360,height:800},{width:320,height:740}];
  for(const viewport of dimensions){
    await page.setViewportSize(viewport);
    await page.goto(`${base}/ro/`,{waitUntil:'networkidle'});
    const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)&&getComputedStyle(e).position!=='absolute';}).slice(0,8).map(e=>e.className)}));
    assert(overflow.scroll<=overflow.width,`Horizontal overflow at ${viewport.width}: ${JSON.stringify(overflow)}`);
    const h1=await page.locator('h1').boundingBox();assert(h1.x>=0&&h1.x+h1.width<=viewport.width);
    await page.screenshot({path:disk(`ro-${viewport.width}.png`)});
    if([390,768].includes(viewport.width)){
      for(const id of ids)await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:disk(`ro-${viewport.width}-full.png`),fullPage:true});
    }
    results.push({test:`responsive ${viewport.width}x${viewport.height}, no horizontal overflow`,passed:true});
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#povesti .product-visual').click();
  await page.locator('.gallery-image').evaluate(i=>i.decode());
  const bounds=await page.locator('dialog').boundingBox();assert(bounds.x>=0&&bounds.x+bounds.width<=390);
  await page.screenshot({path:disk('mobile-gallery.png')});
  await page.keyboard.press('Escape');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(`${base}/ro/`,{waitUntil:'networkidle'});
  await page.waitForTimeout(1700);
  const animated=await page.locator('.hero-vita').evaluate(e=>e.getAnimations().length);assert(animated>0);
  for(const id of ['radio-style','povesti','sleep-tight-baby']){
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    assert.equal(await page.locator(`#${id} [data-reveal],#${id}[data-reveal]`).first().evaluate(e=>Number(getComputedStyle(e).opacity)),1);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(`${base}/ro/`,{waitUntil:'networkidle'});
  assert.equal(await page.locator('.hero-vita').evaluate(e=>e.getAnimations().length),0);
  results.push({test:'normal animation, scroll reveals and reduced-motion static display',passed:true});
  assert.deepEqual(issues,[],'No runtime or console errors');
  results.push({test:'no browser runtime errors; no external asset requests needed',passed:true});
  // A no-JavaScript page keeps navigation, all products and official store links.
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const staticPage=await nojs.newPage();await staticPage.goto(`${base}/ro/`);
  assert.equal(await staticPage.locator('[data-product]').count(),10);
  assert.equal(await staticPage.locator('.showcase-copy').first().evaluate(e=>getComputedStyle(e).opacity),'1');
  results.push({test:'all 10 products remain readable without JavaScript',passed:true});
  await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});
  for(const lang of ['ro','en']){
    for(const id of ids){
      for(const suffix of ['', 'privacy/']){
        const url=`${base}/${lang}/apps/${id}/${suffix}`;const response=await page.goto(url,{waitUntil:'networkidle'});assert.equal(response.status(),200,url);
        assert.equal(await page.locator('.site-footer').count(),1);assert.equal(await page.locator('html').getAttribute('lang'),lang);
      }
    }
    for(const name of ['contact','privacy','terms','data-rights']){
      const response=await page.goto(`${base}/${lang}/${name}/`,{waitUntil:'networkidle'});assert.equal(response.status(),200);assert.equal(await page.locator('.site-footer').count(),1);
      await page.screenshot({path:disk(`${lang}-${name}.png`),fullPage:true});
    }
  }
  await page.goto(`${base}/ro/contact/?topic=support&app=timeguard`,{waitUntil:'networkidle'});
  assert.equal(await page.locator('select[name=app]').inputValue(),'timeguard');assert.equal(await page.locator('select[name=topic]').inputValue(),'support');
  await page.getByRole('link',{name:'English',exact:true}).click();await page.waitForLoadState('networkidle');assert.equal(await page.locator('select[name=app]').inputValue(),'timeguard');
  assert.equal(await page.locator('option[value=deletion]').count(),0);
  for(const lang of ['ro','en'])for(const id of ids){
    await page.goto(`${base}/${lang}/apps/${id}/privacy/`,{waitUntil:'networkidle'});
    assert.equal(await page.locator('.legal-status,.source-document,[data-deletion-guidance],form').count(),0);
    assert.equal(await page.locator('a[href*="delete-data"]').count(),0);
    assert.equal(await page.locator('#local,#services,#control').count(),3);
    assert.equal(await page.locator(`a[href="/${lang}/contact/?topic=privacy&app=${id}"]`).count(),2);
    const text=await page.locator('.legal-prose').innerText();
    assert(!/review required|necesită revizuire|unpublished|nepublicat|document sursă|source document/i.test(text));
    if(id==='povesti')assert(!text.includes('Firebase Privacy'));
    if(id==='memoriai')assert(!await page.locator('a[href*="firebase.google.com"],a[href*="technologies/ads"]').count());
    if(id==='vitaguard')assert(text.includes('Firebase Cloud Messaging')&&text.includes('Health Connect'));
    if(id==='sleep-tight-baby')assert(/microfon|microphone/.test(text));
    if(id==='calendar-simplu')assert(text.includes('Firebase Authentication'));
  }
  results.push({test:'48 localized pages, one contact destination, 20 individual policies without account-deletion forms or internal notes, real SDK distinctions',passed:true});
  for(const width of [768,390,320]){
    await page.setViewportSize({width,height:900});
    for(const route of ['contact/','privacy/','apps/vitaguard/','apps/vitaguard/privacy/','apps/calendar-simplu/privacy/']){
      await page.goto(`${base}/ro/${route}`,{waitUntil:'networkidle'});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`Page overflow ${route} at ${width}`);
      await page.screenshot({path:disk(`page-${route.split('/')[0]}-${width}.png`),fullPage:true});
    }
  }
  // UI flow uses a synthetic receipt; actual mail transport is covered by contact-api.mjs.
  let submitted;
  await page.route('**/api/contact/status',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({configured:true})}));
  await page.route('**/api/contact',route=>{submitted=route.request().postDataJSON();return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,reference:'synthetic-ui-check'})});});
  await page.goto(`${base}/ro/contact/?topic=support&app=timeguard`,{waitUntil:'networkidle'});
  await page.locator('input[name=name]').fill('Local UI Test');await page.locator('input[name=email]').fill('test@example.test');await page.locator('textarea[name=message]').fill('Synthetic interface check for application-specific support.');await page.locator('input[name=acknowledge]').check();
  await page.locator('[type=submit]').click();await page.locator('.form-status[data-state=success]').waitFor();
  assert.equal(submitted.app,'timeguard');assert.equal(submitted.topic,'support');assert.equal(submitted.acknowledge,true);
  results.push({test:'contact form browser submission, app selection, acknowledgement and honest server-receipt UI',passed:true});
  await page.unroute('**/api/contact');await page.unroute('**/api/contact/status');
  assert.deepEqual(issues,[],'No runtime errors on added pages');
  await writeFile(new URL('checks.json',output),JSON.stringify({date:new Date().toISOString(),results},null,2));
  console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
