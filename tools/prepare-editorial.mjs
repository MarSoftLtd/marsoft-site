import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import crypto from 'node:crypto';
const generated='C:/Users/mstupu/.codex/generated_images/01a2a3c8-e36d-7722-8d4e-e69e30a73e57';
const android='C:/Users/mstupu/ANDROID_PROJECTS';
const files={
  vitaguard:`${generated}/exec-450182a3-c835-4f21-abfd-532f1b588fd8.png`,
  timeguard:`${generated}/exec-a9c7078e-1613-4185-9d54-8b0af078eafe.png`,
  'radio-style':`${generated}/exec-d2274f00-26b7-47c7-994f-9a6e8a61cbcf.png`,
  'calendar-ortodox':`${android}/CALENDAR_ORTODOX/app/src/main/res/drawable-nodpi/carousel_landscape_monastery_mist.png`,
  povesti:`${android}/BibliaCopii/app/src/main/assets/povesti/cap9_1.jpg`,
  'cuvant-ortodox':`${android}/CUVANT_ORTODOX_2/DESIGN_2050/02_FUNDALURI/bg_rugaciuni.png`,
  'calendar-simplu':`${android}/CALENDAR_ORTODOX/app/src/main/res/drawable-nodpi/carousel_landscape_winter_monastery.png`,
  memoriai:`${generated}/exec-15e09205-ee24-4e4e-b436-5029e4630b28.png`,
  'qr-scanner':`${generated}/exec-d62bec7d-056d-4768-91ff-f67c4a11b443.png`,
  'sleep-tight-baby':`${android}/Lullaby/Marketing/reclama mare.png`,
};
await fs.mkdir('public/editorial',{recursive:true});
const manifest=[];
for(const [id,source] of Object.entries(files)){
  const buffer=await fs.readFile(source);
  await sharp(buffer).resize({width:1400,withoutEnlargement:true}).webp({quality:89}).toFile(`public/editorial/${id}.webp`);
  manifest.push({file:`/editorial/${id}.webp`,source,sha256:crypto.createHash('sha256').update(buffer).digest('hex'),kind:source.startsWith(generated)?'AI-generated domain illustration; not an app screenshot':'Original application artwork',review:'No smartphone or device mockup'});
}
await fs.writeFile('public/editorial/sources.json',JSON.stringify(manifest,null,2));
// Rejected promotional imagery remains archived outside the served public tree.
const workspace=path.resolve('C:/SITE_MARSOFT');
const archive=path.resolve(workspace,'artifacts/archive-device-assets');
if(!archive.startsWith(workspace+path.sep))throw new Error('Invalid archive');
await fs.mkdir(archive,{recursive:true});
for(const dir of await fs.readdir('public/products',{withFileTypes:true})){
  if(!dir.isDirectory())continue;
  for(const item of await fs.readdir(`public/products/${dir.name}`)){
    if(/^(icon|play-icon)\.webp$/.test(item)||item==='brand.svg')continue;
    const source=path.resolve(workspace,'public/products',dir.name,item);
    if(!source.startsWith(workspace+path.sep))throw new Error('Invalid source');
    const dest=path.resolve(archive,`${dir.name}-${item}`);
    await fs.rename(source,dest);
  }
}
console.log('10 device-free editorial assets prepared; promotional screenshots archived.');
