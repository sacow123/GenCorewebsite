const fs=require('fs'),cp=require('child_process');const p='자주 묻는 질문.html';let top=fs.readFileSync(p,'utf8');const original=cp.execFileSync('git',['show','HEAD:'+p],{encoding:'utf8',maxBuffer:10000000});const footer=original.indexOf('  <script src="src/scripts/layout-footer.js"></script>');if(footer<0)throw Error('footer missing');
const eight=`<div id="mai-8mm-disc-faq-modal" style="display:none;"><div class="standard-modal-dialog"><header style="padding:20px;border-bottom:1px solid #e2e8f0;"><h3 data-i18n="faq-mai-8mm-disc-title">8mm인 디스크를 M AI에서 사용하는 법.</h3></header><div style="min-height:160px; overflow-y:auto; padding:24px;"></div></div></div>`;
fs.writeFileSync(p,top+'\n</div></section>\n'+eight+'\n'+original.slice(footer));
// Reapply only FAQ contents; preserve all existing translation and other source files.
const write=fs.writeFileSync;fs.writeFileSync=function(file,...args){if(file===p)return write.call(fs,file,...args);};
(async()=>{await require('./add-8mm-faq-content.cjs');})();
