const sharp=require('sharp'),fs=require('fs'),path=require('path');
(async()=>{const dir=process.argv[2];const src=path.join(dir,'육각디스크-C클램프-흰색제거-1796705697513.png');
const pink=Buffer.from('<svg width="1670" height="942"><path d="M405 535 L500 460 C535 300 690 225 876 225 C1070 225 1245 300 1285 465 L1345 510 L1348 500 L1112 266 L640 266 L404 500 Z" fill="#efc0e5"/></svg>');
// Place fill behind the existing image, preserving all opaque metal, disc and rings.
let name='육각디스크-안쪽틈-핑크채움';if(fs.existsSync(path.join(dir,name+'.png')))name+='-'+Date.now();
await sharp(pink).composite([{input:src}]).png().toFile(path.join(dir,name+'.png'));console.log(path.join(dir,name+'.png'));})();


