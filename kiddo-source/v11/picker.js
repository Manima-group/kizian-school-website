/* ---------------- Girl in "Our Programs": measured X+Y jump to the chosen card ---------------- */
(function(){
const wrap=document.querySelector('#programs .prog-wrap'),grid=document.getElementById('progGrid'),pk=document.getElementById('picker');
if(!wrap||!grid||!pk)return;
const bub=document.getElementById('pickBubble'),flip=pk.querySelector('.pk-flip'),img=pk.querySelector('img');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const EMO=["🧸","🎨","🌱","📖","🎒","🚀"];
let anim=null,squash=null,token=0,active=null,placed=false;
function target(card){const w=wrap.getBoundingClientRect(),c=card.getBoundingClientRect();
  // land with her feet on the card's top edge, near its left corner: the icon, title, age, time and arrow stay clear
  return{x:c.left-w.left+Math.min(14,c.width*.08),y:c.top-w.top-pk.offsetHeight+4}}
function rendered(){const w=wrap.getBoundingClientRect(),p=pk.getBoundingClientRect();return{x:p.left-w.left,y:p.top-w.top}}
function setPos(p){pk.style.transform=`translate3d(${p.x}px,${p.y}px,0)`}
function docBox(){const r=pk.getBoundingClientRect(),b=bub.classList.contains('show')?bub.getBoundingClientRect():r;
  const x=Math.min(r.left,b.left),y=Math.min(r.top,b.top);return{x:x+scrollX,y:y+scrollY,w:Math.max(r.right,b.right)-x,h:Math.max(r.bottom,b.bottom)-y}}
function emit(phase,i,user,path){document.dispatchEvent(new CustomEvent('kz:girl',{detail:{phase,i,user,box:docBox(),path}}))}
function land(card,user){const i=+card.dataset.i;
  bub.textContent="I'm in "+card.querySelector('h3').textContent+"! "+EMO[i];
  // speech bubble goes on whichever side has room inside the programs area
  const w=wrap.getBoundingClientRect(),p=pk.getBoundingClientRect();bub.classList.remove('left');bub.classList.add('show');
  if(p.right+bub.offsetWidth+12>w.right)bub.classList.add('left');
  if(user&&!reduced.matches)img.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-10px) rotate(-6deg)'},{transform:'translateY(0) rotate(0)'},{transform:'translateY(-6px) rotate(5deg)'},{transform:'translateY(0) rotate(0)'}],{duration:700,easing:'ease-in-out'});
  pk.classList.add('landed');emit('land',i,user)}
function jumpTo(card,user){
  const my=++token;active=card;const to=target(card);
  const from=placed?rendered():to;
  if(anim){anim.cancel();anim=null}if(squash){squash.cancel();squash=null}
  setPos(from);bub.classList.remove('show');pk.classList.remove('landed');
  if(!placed||reduced.matches||!user||Math.hypot(to.x-from.x,to.y-from.y)<4){setPos(to);placed=true;land(card,user);return}
  const dx=to.x-from.x,dy=to.y-from.y,dist=Math.hypot(dx,dy);
  const lift=Math.max(70,Math.min(190,dist*.32))+Math.max(0,-dy)*.25,dur=Math.round(Math.min(1150,560+dist*.55)),pre=150;
  flip.style.transform=dx<-2?'scaleX(-1)':'';
  const kf=[];for(let n=0;n<=16;n++){const t=n/16;kf.push({transform:`translate3d(${from.x+dx*t}px,${from.y+dy*t-lift*4*t*(1-t)}px,0)`,offset:t})}
  // anticipation → takeoff stretch → airborne → landing squash → recovery (on the image layer, so position and pose never fight)
  const T=pre+dur+260;
  squash=img.animate([{transform:'scale(1,1)'},{transform:'scale(1.1,.84)',offset:pre/T},{transform:'scale(.9,1.12)',offset:(pre+90)/T},{transform:'scale(1,1)',offset:(pre+dur*.6)/T},{transform:'scale(1.14,.82)',offset:(pre+dur+40)/T},{transform:'scale(.97,1.04)',offset:(pre+dur+150)/T},{transform:'scale(1,1)'}],{duration:T,easing:'ease-out'});
  anim=pk.animate(kf,{duration:dur,delay:pre,easing:'cubic-bezier(.35,.05,.45,1)',fill:'forwards'});
  const w=wrap.getBoundingClientRect();const path={x:Math.min(from.x,to.x)+w.left+scrollX-10,y:Math.min(from.y,to.y)-lift+w.top+scrollY,w:Math.abs(dx)+pk.offsetWidth+20,h:Math.abs(dy)+lift+pk.offsetHeight};
  emit('jump',+card.dataset.i,user,path);
  anim.onfinish=()=>{if(my!==token)return;setPos(to);anim.cancel();anim=null;land(card,user)}}
function reflow(){if(!active||anim)return;setPos(target(active));if(bub.classList.contains('show')){const w=wrap.getBoundingClientRect(),p=pk.getBoundingClientRect();bub.classList.toggle('left',p.right+bub.offsetWidth+12>w.right)}}
grid.querySelectorAll('.prog').forEach(p=>{p.addEventListener('click',()=>jumpTo(p,true));
  p.setAttribute('tabindex','0');p.setAttribute('role','button');p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();p.click()}})});
const start=()=>jumpTo(grid.querySelector('.prog.active')||grid.querySelector('.prog'),false);
if(document.readyState==='complete')start();else addEventListener('load',start);
if('ResizeObserver' in window)new ResizeObserver(()=>reflow()).observe(grid);
addEventListener('resize',reflow);addEventListener('orientationchange',()=>setTimeout(reflow,300));
document.fonts&&document.fonts.ready.then(reflow);
window.KZ_picker={jumpTo,target,rendered};
})();
