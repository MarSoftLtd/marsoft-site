import fs from 'node:fs/promises';
import path from 'node:path';
const products=[['vitaguard','com.vitaguard.app','VitaGuard'],['timeguard','com.timeguard.app','TimeGuard'],['radio-style','com.radio.style','Radio_stil'],['calendar-ortodox','com.calend.ortod','CALENDAR_ORTODOX'],['povesti','com.bibliacopii','BibliaCopii'],['cuvant-ortodox','com.cuvant.ortodox','CUVANT_ORTODOX_2'],['calendar-simplu','com.calendar.simplu','CalendarOrtodoxSimplu'],['memoriai',null,'AIMemorySearch'],['qr-scanner','com.qrcode_mar.qrcode_mar','QRCODE_MAR'],['sleep-tight-baby','com.sleep.lullaby','Lullaby']];
const root='C:/Users/mstupu/ANDROID_PROJECTS';
await fs.mkdir('artifacts/legal-audit',{recursive:true});
const results=[];
async function sourceLinks(dir){let found=[];for(const e of await fs.readdir(dir,{withFileTypes:true}).catch(()=>[])){const p=path.join(dir,e.name);if(e.isDirectory())found.push(...await sourceLinks(p));else if(/\.(java|kt|xml|html|md)$/.test(e.name)){const s=await fs.readFile(p,'utf8');const urls=[...new Set((s.match(/https?:\/\/[^\s"'<>\\)]+/g)||[]).filter(u=>/marsoft|privacy|delete|policy|terms/i.test(u)))];if(urls.length)found.push({file:p,urls});}}return found;}
for(const [id,pkg,project] of products){
  const record={id,pkg,project,sourceLinks:await sourceLinks(`${root}/${project}/app/src/main`)};
  if(pkg){try{
    const url=`https://play.google.com/store/apps/details?id=${pkg}&hl=en`;
    const r=await fetch(url,{signal:AbortSignal.timeout(20000)});record.playStatus=r.status;
    if(r.ok){const s=await r.text();await fs.writeFile(`artifacts/legal-audit/${id}-play.html`,s);
      record.emails=[...new Set(s.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[])].filter(x=>!x.includes('google'));
      record.links=[...s.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>({url:m[1].replace(/&amp;/g,'&'),text:m[2].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()})).filter(x=>/privacy policy|delete|developer website|website/i.test(x.text));
    }
  }catch(e){record.error=e.message;}}
  results.push(record);console.log(JSON.stringify({id,playStatus:record.playStatus,emails:record.emails,links:record.links,sources:record.sourceLinks.filter(x=>x.urls.some(u=>/marsoft|privacy/i.test(u))).slice(0,5)}));
}
await fs.writeFile('artifacts/legal-audit/inventory.json',JSON.stringify({date:new Date().toISOString(),results},null,2));
