const fs=require('fs'),sharp=require('sharp'),path=require('path');
const out=process.argv[2];
const W=1670,H=942,cx=876,cy=500,rx=472,ry=275,scale=rx/49.2,t=scale,h=8*scale;
const P=(a,z=0,r=49.2)=>[cx+r/49.2*rx*Math.cos(a),cy+r/49.2*ry*Math.sin(a)-z*scale];
const pts=Array.from({length:6},(_,i)=>P(i*Math.PI/3));
const poly=a=>a.map(p=>p.join(',')).join(' ');
const ellipse=(r,z)=>{let x=r/49.2*rx,y=r/49.2*ry,c=cy-z*scale;return `M ${cx-x},${c} A ${x},${y} 0 1 0 ${cx+x},${c} A ${x},${y} 0 1 0 ${cx-x},${c} Z`;};
const ring=z=>{const outer=ellipse(49.2,z),inner=ellipse(47.2,z);const c=cy-z*scale;return `<path d="M${cx-rx},${c} A${rx},${ry} 0 0 0 ${cx+rx},${c} L${cx+rx},${c+t} A${rx},${ry} 0 0 1 ${cx-rx},${c+t} Z" fill="#151619"/><path d="${outer} ${inner}" fill-rule="evenodd" fill="url(#ring)" stroke="#18191c" stroke-width=".7"/>`;};
let sides='';for(let i=0;i<3;i++){const a=pts[i],b=pts[i+1];sides+=`<polygon points="${poly([a,b,[b[0],b[1]+h],[a[0],a[1]+h]])}" fill="${['#cc8cc4','#d99bd0','#bd80b6'][i]}"/>`;}
const assembly=`<defs><linearGradient id="pink" x2=".3" y2="1"><stop stop-color="#f1c5e8"/><stop offset="1" stop-color="#edb9e1"/></linearGradient><linearGradient id="ring" x2="0" y2="1"><stop stop-color="#414247"/><stop offset="1" stop-color="#25262a"/></linearGradient></defs>${ring(-8)}${sides}<polygon points="${poly(pts)}" fill="url(#pink)"/>${ring(1)}`;
(async()=>{fs.mkdirSync(out,{recursive:true});const base=await sharp('C:/Users/USER/.codex/generated_images/01a25361-f8e3-7272-a050-9de35ed0db4e/exec-8caf4e6b-fe68-45eb-8ec7-e321bf782a7b.png').png().toBuffer();
const mask=Buffer.from(`<svg width="${W}" height="${H}"><path fill="white" fill-rule="evenodd" d="M0 0H${W}V${H}H0Z M405 535 L500 460 C535 300 690 225 876 225 C1070 225 1245 300 1285 465 L1345 510 L1345 942 H405Z"/></svg>`);
const metal=await sharp(base).composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
const wall=`<defs><linearGradient id="metalwall" x2="0" y2="1"><stop stop-color="#9d9d98"/><stop offset=".45" stop-color="#c6c4be"/><stop offset="1" stop-color="#8d8d88"/></linearGradient></defs><path d="M405 535 L500 460 C535 300 690 225 876 225 C1070 225 1245 300 1285 465 L1345 510 L1348 500 L1112 260 L640 260 L404 500 Z" fill="url(#pink)"/>`;
const jawPatch=await sharp(base).extract({left:1350,top:513,width:24,height:67}).resize(24,67).png().toBuffer();
const patch=`<defs><clipPath id="jawfix"><path d="M1331 514 L1346 510 L1355 525 L1355 577 L1343 577 L1339 553 Z"/></clipPath></defs><image x="1331" y="510" width="24" height="70" clip-path="url(#jawfix)" href="data:image/png;base64,${jawPatch.toString('base64')}"/>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${assembly}${wall}<image width="${W}" height="${H}" href="data:image/png;base64,${metal.toString('base64')}"/>${patch}</svg>`;
const stem='육각디스크-부분수정-분홍면-고정구' ;let name=stem;if(fs.existsSync(path.join(out,name+'.png')))name+='-'+Date.now();fs.writeFileSync(path.join(out,name+'.svg'),svg);await sharp(Buffer.from(svg)).png().toFile(path.join(out,name+'.png'));
const errors=pts.map((p,i)=>({vertex:i+1,upperContactError:Math.abs(((p[0]-cx)/rx)**2+((p[1]-cy)/ry)**2-1),lowerContactError:Math.abs(((p[0]-cx)/rx)**2+((p[1]+h-(cy+h))/ry)**2-1)}));fs.writeFileSync(path.join(out,name+'-검증.json'),JSON.stringify({discCircumdiameterMm:98.4,ringRadialWidthMm:2,ringThicknessMm:1,discThicknessMm:8,errors},null,2));console.log(path.join(out,name+'.png'));})();
