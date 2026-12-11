import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const n = [[10,43],[10,21],[15,21],[24,35],[24,21],[29,21],[29,43],[24,43],[15,29],[15,43]];
const a = [[31,43],[39,21],[44,21],[52,43],[46,43],[44,37],[38,37],[36,43]];
const hole = [[39.5,32.5],[42.5,32.5],[41,27]];
const d = polygon => 'M' + polygon.map(p=>p.join(' ')).join('L') + 'Z';
fs.writeFileSync(path.join(root,'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>Narmilan Amarasingam</title><circle cx="32" cy="32" r="32" fill="#062b35"/><path d="${d(n)}${d(a)}${d(hole)}" fill="#b7d8de" fill-rule="evenodd"/></svg>\n`);

const inside = (x,y,p) => {
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [xi,yi]=p[i], [xj,yj]=p[j];
    if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) hit=!hit;
  }
  return hit;
};
const size=64, raw=Buffer.alloc(size*(1+size*4));
for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
  let coverage=0,letters=0;
  for(let sy=0;sy<4;sy++) for(let sx=0;sx<4;sx++) {
    const px=x+(sx+.5)/4, py=y+(sy+.5)/4;
    if((px-32)**2+(py-32)**2<=32**2){coverage++; if(inside(px,py,n)||(inside(px,py,a)&&!inside(px,py,hole)))letters++;}
  }
  const offset=y*(1+size*4)+1+x*4, fraction=coverage?letters/coverage:0;
  [6,43,53].forEach((v,c)=>raw[offset+c]=Math.round(v+([183,216,222][c]-v)*fraction));
  raw[offset+3]=Math.round(coverage/16*255);
}
const crc32 = buffer => {
  let crc=0xffffffff;
  for(const byte of buffer){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  return (crc^0xffffffff)>>>0;
};
const chunk = (type,data) => {
  const name=Buffer.from(type), length=Buffer.alloc(4), crc=Buffer.alloc(4);
  length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([name,data])));
  return Buffer.concat([length,name,data,crc]);
};
const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);ico[6]=size;ico[7]=size;ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12);ico.writeUInt32LE(png.length,14);ico.writeUInt32LE(22,18);
fs.writeFileSync(path.join(root,'favicon.ico'),Buffer.concat([ico,png]));
console.log('Generated SVG and 64px ICO favicons using the site monogram.');
