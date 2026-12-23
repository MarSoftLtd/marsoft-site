import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = 'C:/Users/mstupu/ANDROID_PROJECTS';
const out = 'public/products';
await fs.mkdir(out, { recursive: true });
await fs.mkdir('artifacts/asset-sources', { recursive: true });
const manifest = [];
async function local(id, name, source, width=1200) {
  const buffer = await fs.readFile(path.join(root, source));
  const file = `${id}/${name}.webp`;
  await fs.mkdir(`${out}/${id}`, { recursive: true });
  await sharp(buffer).rotate().resize({width,withoutEnlargement:true}).webp({quality:88}).toFile(`${out}/${file}`);
  manifest.push({file:`/products/${file}`,source:path.join(root,source),sourceSHA256:crypto.createHash('sha256').update(buffer).digest('hex')});
}
const products = [
  ['vitaguard','com.vitaguard.app','VitaGuard'],
  ['timeguard','com.timeguard.app','TimeGuard'],
  ['radio-style','com.radio.style','Radio_stil'],
  ['calendar-ortodox','com.calend.ortod','CALENDAR_ORTODOX'],
  ['povesti','com.bibliacopii','BibliaCopii'],
  ['cuvant-ortodox','com.cuvant.ortodox','CUVANT_ORTODOX_2'],
  ['calendar-simplu','com.calendar.simplu','CalendarOrtodoxSimplu'],
  ['memoriai',null,'AIMemorySearch'],
  ['qr-scanner','com.qrcode_mar.qrcode_mar','QRCODE_MAR'],
  ['sleep-tight-baby','com.sleep.lullaby','Lullaby'],
];
for (const [id,pkg,project] of products) {
  const dir=`${out}/${id}`; await fs.mkdir(dir,{recursive:true});
  const base=`${project}/app/src/main/`;
  for(const candidate of ['ic_launcher-playstore.png','res/mipmap-xxxhdpi/ic_launcher.webp','res/mipmap-xxxhdpi/ic_launcher.png']) {
    try {await local(id,'icon',base+candidate,512);break;} catch(e) {if(e.code!=='ENOENT')throw e;}
  }
  if(!pkg)continue;
  try {
    const url=`https://play.google.com/store/apps/details?id=${pkg}&hl=en`;
    const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
    if(!response.ok){console.log(`${id}: Play ${response.status}; local assets retained`);continue;}
    const html=await response.text();
    await fs.writeFile(`artifacts/asset-sources/${id}.html`,html);
    const tags=html.match(/<img[^>]+>/g)||[];
    // Permanent project rule: import official icons only. Promotional images may contain devices.
    const selected=[tags.find(t=>t.includes('alt="Icon image"'))].filter(Boolean);
    for(let i=0;i<selected.length;i++) {
      const source=selected[i].match(/src="([^"]+)"/)?.[1]?.replace(/&amp;/g,'&').replace(/=.*/,'');
      if(!source?.startsWith('https://play-lh.googleusercontent.com/'))continue;
      const remote=await fetch(`${source}=s${i===0?512:1600}`,{signal:AbortSignal.timeout(20000)});
      if(!remote.ok)throw new Error(`Image HTTP ${remote.status}`);
      const buffer=Buffer.from(await remote.arrayBuffer());
      const file=`${id}/${i===0?'play-icon':`play-${i}`}.webp`;
      await sharp(buffer).resize({width:i===0?512:1400,withoutEnlargement:true}).webp({quality:88}).toFile(`${out}/${file}`);
      manifest.push({file:`/products/${file}`,source:`${source}=s${i===0?512:1600}`,listing:url,sourceSHA256:crypto.createHash('sha256').update(buffer).digest('hex')});
    }
    console.log(`${id}: official icon + ${selected.length-1} Play visuals`);
  }catch(e){console.log(`${id}: ${e.message}`);}
}
// Representative editorial assets are reviewed separately in public/editorial/.
await fs.writeFile('public/products/sources.json',JSON.stringify({retrieved:new Date().toISOString(),assets:manifest},null,2));
console.log(`Saved ${manifest.length} verified assets.`);
