// Language switching restores section markup; bind the newly rendered hotspots.
(()=>{
let boundStage=null,cleanup=null;
function initialize(){
const section=document.getElementById('sec-mai-code-view'),stage=section?.querySelector('.mai-code-stage');
if(!stage||stage===boundStage)return;
if(cleanup)cleanup();boundStage=stage;
let active=null,pinned=false;
function close(){stage.classList.remove('has-active');stage.querySelectorAll('.is-active,.is-open').forEach(el=>el.classList.remove('is-active','is-open'));stage.querySelectorAll('button').forEach(el=>el.setAttribute('aria-expanded','false'));active=null;pinned=false;}
function place(){if(!active)return;const popup=active.nextElementSibling;const rect=stage.getBoundingClientRect();if(!rect.width)return;
popup.style.fontSize='14px';let size=14;const limit=Math.max(1,Math.min(rect.width,innerWidth-24));while(popup.offsetWidth>limit&&size>7){size-=.5;popup.style.fontSize=size+'px';}
const width=popup.offsetWidth,height=popup.offsetHeight;
const bx=active.offsetLeft,by=active.offsetTop,bw=active.offsetWidth,bh=active.offsetHeight;
const isBack=active.dataset.codeRegion==='back';
let left=isBack?bx+bw+16:active.dataset.codeRegion==='code'?bx:bx-rect.width*.025;
let top=isBack?by+bh/2-height/2:by+bh+16;
left=Math.max(0,Math.min(left,rect.width-width));
let down=false;if(!isBack&&top+height>rect.height){top=by-height-16;down=true;}
top=Math.max(0,Math.min(top,Math.max(0,rect.height-height)));
popup.style.left=left+'px';popup.style.top=top+'px';
popup.style.setProperty('--tip-x',Math.max(16,Math.min(width-16,bx+bw/2-left-5))+'px');
popup.style.setProperty('--tip-y',Math.max(16,Math.min(height-16,by+bh/2-top-5))+'px');
popup.classList.toggle('tip-down',down);popup.classList.toggle('tip-left',isBack);

}
function open(button){close();active=button;stage.classList.add('has-active');button.classList.add('is-active');button.setAttribute('aria-expanded','true');button.nextElementSibling.classList.add('is-open');place();}
stage.querySelectorAll('button').forEach(button=>{button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!pinned)open(button);});button.addEventListener('focus',()=>open(button));button.addEventListener('click',()=>{open(button);pinned=true;});});
stage.addEventListener('pointerleave',()=>{if(!pinned)close();});
const outside=e=>{if(!stage.contains(e.target))close();};
document.addEventListener('pointerdown',outside);section.addEventListener('keydown',e=>{if(e.key==='Escape')close();});window.addEventListener('resize',place);
const resize=new ResizeObserver(place),mutation=new MutationObserver(place);
resize.observe(stage);mutation.observe(section,{subtree:true,characterData:true,childList:true});
cleanup=()=>{resize.disconnect();mutation.disconnect();document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',place);};

}
initialize();
window.addEventListener('gencore-language-changed',initialize);
document.addEventListener('DOMContentLoaded',initialize);
})();
