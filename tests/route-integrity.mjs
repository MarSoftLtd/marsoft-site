import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve('dist');let files=[];
async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())await walk(p);else if(e.name.endsWith('.html'))files.push(p);}}
await walk(root);const broken=[];const localLinks=new Set();
for(const file of files){const s=await fs.readFile(file,'utf8');for(const m of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
  const raw=m[1].replace(/&amp;/g,'&');const url=new URL(raw,'http://local');const p=decodeURIComponent(url.pathname);if(p.startsWith('/api/'))continue;localLinks.add(p);
  let target=path.resolve(root,'.'+p);if(!target.startsWith(root+path.sep)&&target!==root){broken.push({file,p});continue;}
  let exists=false;for(const candidate of [target,path.join(target,'index.html')]){try{if((await fs.stat(candidate)).isFile())exists=true;}catch{}}
  if(!exists)broken.push({file:path.relative(root,file),p});
  if(url.hash){const check=path.extname(target)==='.html'?target:path.join(target,'index.html');try{const body=await fs.readFile(check,'utf8');if(!body.includes(`id="${url.hash.slice(1)}"`))broken.push({file:path.relative(root,file),p:raw,reason:'anchor'});}catch{}}
}}
assert.deepEqual(broken,[]);
for(const file of files.filter(f=>/[/\\](ro|en)[/\\]/.test(f))){const s=await fs.readFile(file,'utf8');if(s.includes('http-equiv="refresh"'))continue;assert(s.includes('site-footer'),file);assert(!/(?:hero-phone|radio-screen|discovery-screenshot|product-index|studio-orb)/.test(s),file);assert(!s.includes('/delete-data/'),file);assert(!s.includes('legal-status'),file);}
const publicImages=[];async function images(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())await images(p);else if(/\.(webp|png|jpg|svg)$/.test(e.name))publicImages.push(p);}}await images('public/products');
assert(publicImages.every(p=>/(?:icon|play-icon)\.webp$|brand\.svg$/.test(p)),publicImages.join('\n'));
console.log(`PASS: ${files.length} HTML files, ${localLinks.size} local destinations, all anchors, shared footers and served product imagery.`);
