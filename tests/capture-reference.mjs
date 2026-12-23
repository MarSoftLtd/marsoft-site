import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const out=new URL('../artifacts/adobe-reference/',import.meta.url);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const observations=[];
try{
  for(const [width,height] of [[1920,1080],[2560,1440],[1366,768],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    await page.goto('https://www.adobe.com/ro/products/dreamweaver.html',{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForTimeout(5000);
    await page.screenshot({path:fileURLToPath(new URL(`adobe-${width}x${height}-initial.png`,out))});
    // Dismiss only an observed consent overlay, if the provider exposes this label.
    const reject=page.getByRole('button',{name:/Respingeți tot|Respinge tot|Reject all|Decline all/i});
    if(await reject.count()===1 && await reject.isVisible()){await reject.click();await page.waitForTimeout(800);}
    await page.screenshot({path:fileURLToPath(new URL(`adobe-${width}x${height}.png`,out))});
    observations.push(await page.evaluate(()=>({
      viewport:[innerWidth,innerHeight],scale:visualViewport?.scale,title:document.title,url:location.href,
      headings:[...document.querySelectorAll('h1,h2')].slice(0,8).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{text:e.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,font:s.fontSize,line:s.lineHeight};}),
      bodyText:document.body.innerText.slice(0,1800)
    })));
    await page.evaluate(()=>scrollTo(0,innerHeight*.85));await page.waitForTimeout(1800);
    await page.screenshot({path:fileURLToPath(new URL(`adobe-${width}x${height}-section.png`,out))});
    await page.close();
  }
  await writeFile(new URL('observations.json',out),JSON.stringify(observations,null,2));
  console.log(JSON.stringify(observations,null,2));
}finally{await browser.close();}
