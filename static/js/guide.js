/* ===== Kidzian buddy v18: walks in, follows the visitor's own scrolling, explains every part of the page ===== */
(function(){
const root=document.documentElement,lite=root.classList.contains('lite');
// what Kiddo says on this page comes from data/kiddo.json, written into the page by build.py
const data=JSON.parse(document.getElementById('kiddo-data').textContent),wide=matchMedia('(min-width:921px)').matches;
const version=new URL(document.currentScript.src).search; // a new address when a picture changes, because browsers keep pictures for a year
const pose=n=>'assets/img/kiddo/'+n+'.webp'+version;
const ITEMS=data.filter(it=>!(it.phone_only&&wide)).map(it=>({q:it.at,ring:it.ring,s:it.title,p:[it.pose],m:it.move,c:it.say+(wide&&it.say_wide?' '+it.say_wide:''),cam:it.camera,map:it.map,love:it.hearts})).map(it=>({...it,el:document.querySelector(it.q),ringEl:it.ring?document.querySelector(it.ring):null})).filter(it=>it.el);
const g=document.getElementById('guide');if(!g||!ITEMS.length)return;
const fig=g.querySelector('.g-fig'),img=document.getElementById('gImg'),sec=document.getElementById('gSec'),cap=document.getElementById('gCap');
let cur=-1,cycle=0,pi=0,userMin=sessionStorage.getItem('kzGuideMin')==='1',heroBoyVisible=false,ringOn=null;
const setPose=(name,instant)=>{const src=pose(name);if(img.getAttribute('src')===src)return;if(instant||lite){img.src=src;return}
 img.classList.add('swap');setTimeout(()=>{img.src=src;img.classList.remove('swap')},170)};
// every section has its own move: he jumps, spins, wiggles, nods or leans as you scroll in, then idles in his own way
const MV={jump:[[{translate:'0 0',scale:'1'},{translate:'0 -46px',scale:'1.04',offset:.4},{translate:'0 0',scale:'1.06 .94',offset:.75},{translate:'0 0',scale:'1'}],700],
 bounce:[[{translate:'0 0'},{translate:'0 -30px',offset:.25},{translate:'0 0',offset:.5},{translate:'0 -16px',offset:.72},{translate:'0 0'}],820],
 pop:[[{scale:'.82'},{scale:'1.14',offset:.55},{scale:'1'}],520],
 slide:[[{translate:'-60px 0',rotate:'-8deg'},{translate:'6px 0',rotate:'3deg',offset:.7},{translate:'0 0',rotate:'0deg'}],640],
 wiggle:[[{rotate:'0deg'},{rotate:'-10deg'},{rotate:'9deg'},{rotate:'-7deg'},{rotate:'5deg'},{rotate:'0deg'}],720],
 lean:[[{rotate:'0deg',translate:'0 0'},{rotate:'9deg',translate:'10px 0',offset:.45},{rotate:'9deg',translate:'10px 0',offset:.7},{rotate:'0deg',translate:'0 0'}],1000],
 nod:[[{translate:'0 0',rotate:'0deg'},{translate:'0 8px',rotate:'3deg'},{translate:'0 0',rotate:'0deg'},{translate:'0 8px',rotate:'3deg'},{translate:'0 0',rotate:'0deg'}],760],
 spin:[[{rotate:'0deg',translate:'0 0'},{rotate:'180deg',translate:'0 -26px',offset:.5},{rotate:'360deg',translate:'0 0'}],800]};
const IDLE=[[{rotate:'-2.5deg'},{rotate:'2.5deg'}],[{translate:'0 0'},{translate:'0 -6px'}],[{scale:'1'},{scale:'1.035'}],[{rotate:'0deg',translate:'0 0'},{rotate:'-3deg',translate:'-4px 0'}]];
let mvA=null,idA=null;
// gallery: camera up, a click and a flash every 1.7 s, and the photo on screen flashes as if it was just taken
const cam=g.querySelector('.g-cam');let camT=0,camN=0;
function camOn(on){g.classList.toggle('cam',on);clearInterval(camT);if(!on||!cam)return;
 const tick=()=>{cam.classList.remove('fire');void cam.offsetWidth;cam.classList.add('fire');
  const ph=[...document.querySelectorAll('#gallery .g')].filter(b=>{const r=b.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});
  if(ph.length){const b=ph[camN++%ph.length];b.classList.remove('snap');void b.offsetWidth;b.classList.add('snap')}};
 setTimeout(tick,600);camT=setInterval(tick,1700)}
const hop=(m,i)=>{if(!fig.animate)return;const d=MV[m||'jump'];mvA&&mvA.cancel();idA&&idA.cancel();
 mvA=fig.animate(d[0],{duration:d[1],easing:'cubic-bezier(.3,.7,.4,1)'});
 mvA.onfinish=()=>{idA=fig.animate(IDLE[(i||0)%IDLE.length],{duration:1600+((i||0)%3)*300,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})}};
// the corner figure shows whenever the big hero boy is out of view, so he seems to follow you down the page
function figState(){g.classList.toggle('fig-on',!userMin&&!heroBoyVisible)}
function show(i){
 if(i===cur)return;cur=i;const it=ITEMS[i];
 sec.textContent=it.s;cap.classList.remove('in');void cap.offsetWidth;cap.textContent=it.c;cap.classList.add('in');
 if(ringOn)ringOn.classList.remove('kz-on');ringOn=it.ringEl;if(ringOn&&!userMin)ringOn.classList.add('kz-on');
 pi=0;setPose(it.p[0]);hop(it.m,i);g.classList.toggle('love',!!it.love);camOn(!!it.cam);g.classList.toggle('mapon',!!it.map);
}
document.getElementById('gMin').onclick=()=>{userMin=true;sessionStorage.setItem('kzGuideMin','1');g.classList.add('min');figState();ringOn&&ringOn.classList.remove('kz-on')};
document.getElementById('gOpen').onclick=()=>{userMin=false;sessionStorage.removeItem('kzGuideMin');g.classList.remove('min');figState();ringOn&&ringOn.classList.add('kz-on');hop('jump',0)};
if(userMin)g.classList.add('min');
// one observer: whichever part crosses the middle of the screen is the one he explains; a short settle delay skips parts flown past
let pt=0;
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){const i=ITEMS.findIndex(x=>x.el===e.target);clearTimeout(pt);pt=setTimeout(()=>show(i),cur<0?0:220)}})},{rootMargin:'-38% 0px -46% 0px'});
ITEMS.forEach(it=>io.observe(it.el));
const hb=document.querySelector('.hero-boy');
if(hb)new IntersectionObserver(es=>{heroBoyVisible=es[0].isIntersecting&&es[0].intersectionRatio>.35;figState()},{threshold:[0,.35,.7]}).observe(hb);
// entrance: he walks in from the left a moment after the page is ready
const enter=()=>{setPose(ITEMS[0].p[0],true);g.classList.add('ready');figState();if(cur<0)show(0)};
if(document.readyState==='complete')setTimeout(enter,350);else addEventListener('load',()=>setTimeout(enter,350));
// fetch the other faces quietly once the page has settled, so each change is instant
addEventListener('load',()=>setTimeout(()=>ITEMS.forEach(it=>{new Image().src=pose(it.p[0])}),1500));
window.KZ_guide={show,get cur(){return cur},items:ITEMS};
})();
/* ===== 3D: hero parallax + card tilt (fine pointers only, never in lite mode) ===== */
(function(){
const root=document.documentElement;if(root.classList.contains('lite'))return;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const hero=document.getElementById('home');if(hero){
// pause hero loops when it is off screen
new IntersectionObserver(es=>hero.classList.toggle('off',!es[0].isIntersecting)).observe(hero);
if(fine){
let raf=0,mx=0,my=0;
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;hero.style.setProperty('--mx',mx.toFixed(3));hero.style.setProperty('--my',my.toFixed(3))})});
hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--mx',0);hero.style.setProperty('--my',0)});}}
if(!fine)return;
document.querySelectorAll('.prog,.feat,.rev,.step').forEach(el=>{el.classList.add('tilt');const sh=document.createElement('span');sh.className='shine';el.appendChild(sh);
 let f=0;el.addEventListener('pointermove',e=>{if(f)return;f=requestAnimationFrame(()=>{f=0;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--ry',((x-.5)*7).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg');el.style.setProperty('--gx',(x*100).toFixed(1)+'%');el.style.setProperty('--gy',(y*100).toFixed(1)+'%')})});
 el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')})});
})();
/* ===== stats count up once ===== */
(function(){if(document.documentElement.classList.contains('lite'))return;
const bs=[...document.querySelectorAll('.stat b')];const so=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;so.disconnect();
 bs.forEach(b=>{const txt=b.textContent,m=txt.match(/[\d,.]+/);if(!m)return;const end=parseFloat(m[0].replace(/,/g,'')),dec=(m[0].split('.')[1]||'').length,t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/1200),e=1-Math.pow(1-k,3),v=(end*e).toFixed(dec);b.textContent=txt.replace(m[0],dec?v:Number(v).toLocaleString('en-IN'));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})},{threshold:.4});
 const s=document.querySelector('.stats');s&&so.observe(s)})();

/* ===== running kids: each child hops and runs here and there while you scroll ===== */
(function(){
const box=document.querySelector('.hero-kids'),ks=[...document.querySelectorAll('.hero-kids .trio')];if(!box||ks.length<3||!ks[0].animate)return;
let last=scrollY,busy=[0,0,0],drift=0,t0=0;const X=[12,-9,15],R=[7,-6,8];
addEventListener('scroll',()=>{const y=scrollY,dy=y-last;last=y;if(y>innerHeight*1.3||!dy)return;
 const now=performance.now(),dir=dy>0?1:-1;
 ks.forEach((k,i)=>{if(busy[i]>now)return;busy[i]=now+560+i*80;const h=24+((i*5+Math.round(y/40))%3)*9;
  k.animate([{translate:'0 0',rotate:'0deg'},{translate:(dir*X[i])+'px '+(-h)+'px',rotate:(dir*R[i])+'deg',offset:.45},{translate:(dir*X[i]/3)+'px 0',rotate:'0deg',offset:.8},{translate:'0 0',rotate:'0deg'}],{duration:520,delay:i*110,easing:'cubic-bezier(.3,.7,.4,1)'})});
 const lim=Math.min(70,innerWidth*.05);drift=Math.max(-lim,Math.min(lim,drift+dy*.3));box.style.setProperty('--run',drift+'px');
 clearTimeout(t0);t0=setTimeout(()=>{drift=0;box.style.setProperty('--run','0px')},650);
},{passive:true});
})();
