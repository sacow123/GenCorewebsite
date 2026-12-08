const sharp=require('sharp'),fs=require('fs'),path=require('path');
(async()=>{const dir=process.argv[2];const src=path.join(dir,'육각디스크-안쪽틈-핑크채움-1796705809593.png');const {data,info}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true});
// Remove only the artificial narrow vertical jaw patch, beside the ring.
let n=0;for(let y=510;y<=579;y++)for(let x=1330;x<=1355;x++){const i=(y*info.width+x)*4;const r=data[i],g=data[i+1],b=data[i+2];if(x>=1331 && x<=1345){data[i+3]=0;n++;}}
let name='육각디스크-오른쪽세로조각-제거수정';if(fs.existsSync(path.join(dir,name+'.png')))name+='-'+Date.now();await sharp(data,{raw:info}).png().toFile(path.join(dir,name+'.png'));console.log({file:path.join(dir,name+'.png'),removedPixels:n});})();
