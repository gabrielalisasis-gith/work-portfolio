import { landmarks } from './landmarks.js';
import { destinations } from './showcase.js';

const root = document.querySelector('.coast');
const view = root.querySelector('.view');
const city = root.querySelector('.city');
const dialog = document.querySelector('.folio');
const reader = dialog.querySelector('.reader-scroll');
const close = dialog.querySelector('.close-reader');
const reset = root.querySelector('.center-map');
const motion = root.querySelector('.motion');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const sheet = matchMedia('(max-aspect-ratio:1/1),(max-width:820px) and (min-height:671px)');
const limit = (v,min,max) => Math.min(max,Math.max(min,v));
const markers = Array.from(view.querySelectorAll('.marker'), node => ({
  node, flag: node.querySelector('.flag'), ...landmarks[node.dataset.place],
}));
const W=1672, H=941;
let width, height, unit, portrait, initial, camera, target, saved, anim, last;
let active, opener, life, paused=reduce.matches, intro, restoreFocus;

// All transforms use the original view coordinates. Pinch and wheel zoom
// both keep the point under the fingers or mouse stationary.
function bound(c) {
  const spare = height - H*c.s;
  const rest = spare>0 ? spare*(portrait ? .72 : .55) : 0;
  const lift = portrait ? .055*height : .065*height;
  return {
    x:limit(c.x,width-W*c.s,0),
    y:limit(c.y, Math.min(spare,rest)-lift, rest+lift),
    s:c.s,
  };
}
function layout() {
  width=view.clientWidth;
  height=view.clientHeight;
  portrait=height>=width;
  unit=Math.max(width/W, height*(portrait ? .695 : .775)/H);
  const s=unit*(portrait ? 1 : 1.035);
  const slack=height-H*s;
  initial={s,x:(width-W*s)*.5,y:slack*(slack>0&&portrait ? .72 : .50)};
  const header=document.querySelector('body > header').getBoundingClientRect().bottom;
  const mast=root.querySelector('.mast');
  intro={right:mast.offsetLeft+mast.offsetWidth,bottom:mast.offsetTop+mast.offsetHeight};
  for(const pin of markers) {
    pin.w=pin.flag.offsetWidth;
    pin.h=pin.flag.offsetHeight;
    pin.stem=parseFloat(getComputedStyle(pin.node,':before').height);
    pin.top=header;
  }
  saved=initial;
  setCamera(dialog.open ? focusCamera(active) : initial,true);
}
function paint() {
  const {x,y,s}=camera;
  city.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+s+')';
  const drift=Math.abs(x-initial.x)>12||Math.abs(y-initial.y)>12||Math.abs(s-initial.s)>.015;
  root.classList.toggle('drift',drift);
  reset.hidden=!drift;
  const placed=[];
  for(const p of markers) {
    const left=x+p.x*s, top=y+p.y*s;
    const below=p.below || (top-p.stem-p.h<p.top && top+p.stem+p.h<height-66);
    p.node.classList.toggle('below',!!below);
    const bannerY=below ? top+p.stem : top-p.stem-p.h;
    const besideIntro=!drift && bannerY<intro.bottom+10;
    let labelX=limit(left-p.w/2,10,width-p.w-10);
    if (besideIntro && labelX<intro.right+10) labelX=intro.right+10;
    // Offset adjacent labels on narrow screens, keeping the leader on the building.
    const row=placed.filter(b=>Math.abs(b.y-bannerY)<p.h+7);
    for(const b of row) {
      if(b.x+b.w+8<=labelX || labelX+p.w+8<=b.x)continue;
      labelX=left>b.x+b.w/2 ? b.x+b.w+8 : b.x-8-p.w;
    }
    const visible=bannerY>p.top-5 && bannerY+p.h<height-66
      && labelX>=8 && labelX+p.w<=width-8 && left>labelX+4 && left<labelX+p.w-4
      && !row.some(b=>b.x+b.w+7>labelX && labelX+p.w+7>b.x);
    if (visible) placed.push({x:labelX,y:bannerY,w:p.w});
    p.node.style.visibility=visible ? '' : 'hidden';
    p.node.style.transform='translate3d('+labelX+'px,'+bannerY+'px,0)';
    p.node.style.setProperty('--pin', (left-labelX)+'px');
  }
  if (restoreFocus && !anim) {
    if (restoreFocus.style.visibility !== 'hidden') restoreFocus.focus({preventScroll:true});
    restoreFocus=null;
  }
}
function frame(now) {
  const step=1-Math.exp(-Math.min(64,now-last)/(dialog.open?113:77));
  last=now;
  let error=0;
  for(const key of ['x','y','s']) {
    const diff=target[key]-camera[key];
    camera[key]+=diff*step;
    error+=Math.abs(diff)*(key==='s'?W:1);
  }
  if(error<.35) {camera={...target};anim=0}
  else anim=requestAnimationFrame(frame);
  paint();
}
function setCamera(next,instant=false) {
  target=next;
  if(instant||reduce.matches) {
    cancelAnimationFrame(anim);
    anim=0;
    camera={...next};
    paint();
  } else if(!anim) {
    last=performance.now();
    anim=requestAnimationFrame(frame);
  }
}
function focusCamera(id) {
  const p=landmarks[id];
  const left=p?.x>W*.61;
  dialog.classList.toggle('left',!!left);
  if(!p) return saved;
  const s=Math.max(initial.s*1.52,Math.min(width/(sheet.matches?450:970),unit*2.25));
  return bound({s,x:width*(sheet.matches ? .5 : left ? .734 : .28)-p.x*s,
    y:height*(sheet.matches ? .14 : .47)-p.y*s});
}
function atPoint(base, scale, a, b=a) {
  const s=limit(scale,unit,unit*3.65);
  return bound({s,x:b.x-(a.x-base.x)*s/base.s,y:b.y-(a.y-base.y)*s/base.s});
}
function changeMotion(still) {
  paused=still;
  document.body.classList.toggle('still',still);
  motion.title=still?'Resume motion':'Pause motion';
  motion.setAttribute('aria-label',motion.title);
  motion.querySelector('path').setAttribute('d',still?'M8 5l10 7-10 7Z':'M9 5v14m6-14v14');
  life?.pause(still||dialog.open||document.hidden);
}
function openPanel(id,source) {
  const template=document.getElementById('panel-'+id);
  if(!template)return;
  if(!dialog.open) {
    opener=source;
    saved={...camera};
  }
  restoreFocus=null;
  active=id;
  dialog.dataset.section=id;
  reader.replaceChildren(template.content.cloneNode(true));
  reader.scrollTop=0;
  if (!dialog.open) dialog.showModal();
  close.focus({preventScroll:true});
  setCamera(focusCamera(id));
  changeMotion(paused);
  reader.querySelector('.guide')?.addEventListener('submit',guide);
}
function dismiss() {
  if(!dialog.open)return;
  dialog.close();
  reader.replaceChildren();
  const directory=root.querySelector('.directory');
  if(opener?.isConnected && opener.style.visibility !== 'hidden') opener.focus({preventScroll:true});
  else {
    directory.focus({preventScroll:true});
    if(opener?.isConnected)restoreFocus=opener;
  }
  setCamera(saved);
  changeMotion(paused);
  active=null;
}
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
close.addEventListener('click',dismiss);
reset.addEventListener('click',()=>setCamera(initial));
motion.addEventListener('click',()=>changeMotion(!paused));
reduce.addEventListener('change',()=>changeMotion(reduce.matches));
document.addEventListener('visibilitychange',()=>changeMotion(paused));
window.addEventListener('pageshow',()=>changeMotion(paused));
window.addEventListener('pagehide',()=>life?.pause(true));
function guide(e) {
  e.preventDefault();
  const form=e.currentTarget, answer=form.querySelector('.guide-reply');
  const ask=form.querySelector('input').value.trim().toLowerCase();
  const aliases={
    automation:/zapier|routing|inbox|crm|autom|ops|operation|workflow|go.?high.?level|ghl|booking|affiliate|integration/,
    web:/web|app|portal|supabase|react|dashboard|development/,
    shopify:/shop|store|cart|bundle|cuff|commerce|product page/,
    email:/e.?mail|klaviyo|campaign|flow|newsletter|sms|triune/,
    ads:/\bad(s)?\b|creativ|static|edc|graphic|social/,
    about:/gab|batangas|background|based|experience|zed|corgi|who|location/,
    contact:/contact|hire|reach|availability|available|budget|rates|cost/,
  };
  const matches=destinations.filter(d=>aliases[d.id].test(ask) ||
    d.items?.some(i=>ask.includes(i.name.toLowerCase())||ask.replaceAll(' ','').includes(i.name.toLowerCase().replaceAll(' ',''))));
  const reply=document.createElement('p');
  reply.textContent=matches.length?matches[0].intro:'Try a client name, Shopify, automation, email or ad design.';
  answer.replaceChildren(reply);
  for(const d of matches) {
    const link=document.createElement('a');
    link.href=d.url;link.dataset.place=d.id;link.textContent=d.name;
    answer.append(link);
  }
  answer.scrollIntoView({block:'nearest'});
}
let preventClick=false;
document.addEventListener('click',e=>{
  const place=e.target.closest('[data-place]');
  if(!place || e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(preventClick && view.contains(place) && e.detail>0)return;
  const id=place.dataset.place;
  openPanel(id,place.closest('a,button') || view.querySelector('a[data-place="'+id+'"]'));
});
for(const evt of ['pointerover','pointerout']) view.addEventListener(evt,e=>{
  const place=e.target.closest('[data-place]');
  if(!place||e.pointerType==='touch')return;
  view.querySelector('a[data-place="'+place.dataset.place+'"]').classList.toggle('hot',evt==='pointerover');
});
view.addEventListener('wheel',e=>{
  e.preventDefault();
  const delta=e.deltaMode===1?16:e.deltaMode===2?height:1;
  if(e.ctrlKey||e.metaKey) {
    setCamera(atPoint(target,target.s*Math.exp(-limit(e.deltaY*delta,-90,90)*.006),{x:e.clientX,y:e.clientY}));
  } else {
    const dx=e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    const dy=e.shiftKey && !e.deltaX ? 0 : e.deltaY;
    setCamera(bound({...target,x:target.x-dx*delta,y:target.y-dy*delta}));
  }
},{passive:false});
const pointers=new Map();
let start;
function gesture() {
  const [a,b]=pointers.values();
  return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))} : {...a,gap:1};
}
function beginGesture() {start={...gesture(),base:{...camera}}}
view.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(!pointers.size)preventClick=false;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>1)preventClick=true;
  e.target.setPointerCapture(e.pointerId);
  beginGesture();
});
view.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const now=gesture();
  if(!preventClick&&Math.hypot(now.x-start.x,now.y-start.y)<5)return;
  preventClick=true;
  view.classList.add('dragging');
  setCamera(atPoint(start.base,start.base.s*now.gap/start.gap,start,now),true);
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(evt,e=>{
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size)beginGesture();
  else view.classList.remove('dragging');
});
view.addEventListener('dragstart',e=>e.preventDefault());
view.addEventListener('dblclick',e=>{
  if(!e.target.closest('[data-place]'))setCamera(atPoint(camera,camera.s>initial.s*1.3?initial.s:initial.s*1.85,{x:e.clientX,y:e.clientY}));
});
// Safari emits its own trackpad gesture events alongside touch pointers.
// Keep their starting scale separate from the two-finger distance.
let gestureBase;
view.addEventListener('gesturestart',e=>{
  e.preventDefault();
  gestureBase={...camera};
},{passive:false});
view.addEventListener('gesturechange',e=>{
  e.preventDefault();
  if(!pointers.size && gestureBase && Number.isFinite(e.scale)){
    const origin={x:e.clientX||width/2,y:e.clientY||height/2};
    setCamera(atPoint(gestureBase,gestureBase.s*e.scale,origin),true);
  }
},{passive:false});
window.addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('#menu-toggle[aria-expanded=true]')) return;
  const byKey={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]};
  if(byKey[e.key]) {
    e.preventDefault();
    const [dx,dy]=byKey[e.key];
    setCamera(bound({...target,x:target.x+dx,y:target.y+dy}));
  }
  if(e.key==='Escape')setCamera(initial);
});
layout();
document.fonts.ready.then(layout);
new ResizeObserver(layout).observe(view);
changeMotion(paused);
root.classList.add('ready');
if (location.hash === '#shopify') {
  openPanel('shopify', view.querySelector('.marker[data-place="shopify"]'));
  history.replaceState(history.state, '', location.pathname + location.search);
}
import('./water-traffic.js').then(({animateHarbor})=>{
  const canvas=city.querySelector('canvas');
  life=animateHarbor(canvas);
  if (!life) canvas.remove();
  changeMotion(paused);
}).catch(error=>{
  // The project reader and map remain fully functional without a renderer.
  console.warn('Harbor effects unavailable',error);
});
