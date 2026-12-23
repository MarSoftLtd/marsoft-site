import sharp from 'sharp';
const ids=['vitaguard','timeguard','radio-style','calendar-ortodox','povesti','cuvant-ortodox','calendar-simplu','memoriai','qr-scanner','sleep-tight-baby'];
const comps=[];
for(let i=0;i<ids.length;i++){
  const id=ids[i];
  const file=`public/editorial/${id}.webp`;
  const b=await sharp(file).resize(270,330,{fit:'contain',background:'#eee'}).png().toBuffer();
  comps.push({input:b,left:i%4*300,top:Math.floor(i/4)*370+30});
  const label=Buffer.from(`<svg width="300" height="30"><text x="10" y="22" font-size="18">${id}</text></svg>`);
  comps.push({input:label,left:i%4*300,top:Math.floor(i/4)*370});
}
await sharp({create:{width:1200,height:1110,channels:3,background:'#fff'}}).composite(comps).png().toFile('artifacts/asset-contact-sheet.png');
