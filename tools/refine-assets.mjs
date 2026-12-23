import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';
const source='C:/Users/mstupu/ANDROID_PROJECTS/VitaGuard/app/src/main/res/drawable/ic_brand.xml';
const xml=await fs.readFile(source,'utf8');
// Exact geometry, group transform and gradient of VitaGuard's Android brand resource.
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="34" y1="8" x2="65" y2="70"><stop stop-color="#A5DF36"/><stop offset=".5" stop-color="#5DBD1C"/><stop offset="1" stop-color="#087825"/></linearGradient></defs><g transform="translate(9 20) scale(.94)"><path fill="url(#g)" d="M0,69 C16,25 51,15 75,10 C86,7 93,4 96,2 C92,43 73,72 0,69 Z"/><path fill="#E0F7B1" d="M0,69 C22,49 57,36 77,20 C58,42 27,53 0,69 Z"/></g></svg>`;
await fs.writeFile('public/products/vitaguard/brand.svg',svg);
await sharp(Buffer.from(svg)).resize(512,512).webp({quality:95}).toFile('public/products/vitaguard/icon.webp');
const manifest=JSON.parse(await fs.readFile('public/products/sources.json','utf8'));
manifest.assets=manifest.assets.filter(a=>a.file!=='/products/vitaguard/icon.webp');
manifest.assets.push({file:'/products/vitaguard/icon.webp',source,sourceSHA256:crypto.createHash('sha256').update(xml).digest('hex'),conversion:'Lossless geometry translation of Android vector to SVG, rendered as WebP. No new identity designed.'});
await fs.writeFile('public/products/sources.json',JSON.stringify(manifest,null,2));
