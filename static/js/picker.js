/* girl in "Our programs": measured jump to the chosen card */
(function(){
const wrap=document.querySelector('.prog-wrap'),grid=document.getElementById('progGrid'),pk=document.getElementById('picker');if(!wrap||!grid||!pk)return;
const bub=document.getElementById('pickBubble'),flip=pk.querySelector('.pk-flip'),img=pk.querySelector('img'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const EMO=["🧸","🎨","🌱","📖","🎒","🚀"];let anim=null,squash=null,token=0,active=null,placed=false;
const target=c=>{const w=wrap.getBoundingClientRect(),r=c.getBoundingClientRect();return{x:r.left-w.left+Math.min(18,r.width*.08),y:r.top-w.top-pk.offsetHeight+4}};
const rendered=()=>{const w=wrap.getBoundingClientRect(),p=pk.getBoundingClientRect();return{x:p.left-w.left,y:p.top-w.top}};
const setPos=p=>pk.style.transform=`translate3d(${p.x}px,${p.y}px,0)`;
function land(card,user){const i=+card.dataset.i;grid.querySelectorAll('.prog').forEach(p=>p.classList.toggle('active',p===card));
 bub.textContent="I'm in "+card.querySelector('h3').textContent+"! "+EMO[i];
 const w=wrap.getBoundingClientRect(),p=pk.getBoundingClientRect();bub.classList.remove('left');bub.classList.add('show');if(p.right+bub.offsetWidth+14>w.right)bub.classList.add('left');
 if(user&&!reduced.matches)img.animate([{transform:'none'},{transform:'translateY(-10px) rotate(-6deg)'},{transform:'none'},{transform:'translateY(-6px) rotate(5deg)'},{transform:'none'}],{duration:700,easing:'ease-in-out'});
 pk.classList.add('landed')}
function jumpTo(card,user){const my=++token;active=card;const to=target(card),from=placed?rendered():to;
 if(anim){anim.cancel();anim=null}if(squash){squash.cancel();squash=null}
 setPos(from);bub.classList.remove('show');pk.classList.remove('landed');
 if(!placed||reduced.matches||!user||Math.hypot(to.x-from.x,to.y-from.y)<4){setPos(to);placed=true;land(card,user);return}
 const dx=to.x-from.x,dy=to.y-from.y,dist=Math.hypot(dx,dy),lift=Math.max(70,Math.min(190,dist*.32))+Math.max(0,-dy)*.25,dur=Math.round(Math.min(1150,560+dist*.55)),pre=150;
 flip.style.transform=dx<-2?'scaleX(-1)':'';
 const kf=[];for(let n=0;n<=16;n++){const t=n/16;kf.push({transform:`translate3d(${from.x+dx*t}px,${from.y+dy*t-lift*4*t*(1-t)}px,0)`,offset:t})}
 const T=pre+dur+260;
 squash=img.animate([{transform:'scale(1,1)'},{transform:'scale(1.1,.84)',offset:pre/T},{transform:'scale(.9,1.12)',offset:(pre+90)/T},{transform:'scale(1,1)',offset:(pre+dur*.6)/T},{transform:'scale(1.14,.82)',offset:(pre+dur+40)/T},{transform:'scale(.97,1.04)',offset:(pre+dur+150)/T},{transform:'scale(1,1)'}],{duration:T,easing:'ease-out'});
 anim=pk.animate(kf,{duration:dur,delay:pre,easing:'cubic-bezier(.35,.05,.45,1)',fill:'forwards'});
 anim.onfinish=()=>{if(my!==token)return;setPos(target(card));anim.cancel();anim=null;land(card,user)}}
function reflow(){if(!active||anim)return;setPos(target(active));if(bub.classList.contains('show')){const w=wrap.getBoundingClientRect(),p=pk.getBoundingClientRect();bub.classList.toggle('left',p.right+bub.offsetWidth+14>w.right)}}
grid.querySelectorAll('.prog').forEach(p=>{p.addEventListener('click',e=>{if(e.target.closest('a'))return;jumpTo(p,true)});
 p.tabIndex=0;p.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===p){e.preventDefault();jumpTo(p,true)}})});
const start=()=>jumpTo(grid.querySelector('.prog'),false);
if(document.readyState==='complete')start();else addEventListener('load',start);
grid.addEventListener('transitionend',e=>{if(e.propertyName==='opacity'||e.propertyName==='transform')reflow()});if('ResizeObserver' in window)new ResizeObserver(reflow).observe(grid);addEventListener('resize',reflow);
document.fonts&&document.fonts.ready.then(reflow);window.KZ_picker={jumpTo};
})();
/* swap in the moving pictures after the page has loaded, so first paint stays fast.
   data-anim is a small AVIF; browsers that cannot show it get the WebP in data-anim-old */
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('lite'))return;
const go=()=>document.querySelectorAll('img[data-anim]').forEach(im=>{const a=new Image();a.onload=()=>{im.src=a.src};a.onerror=()=>{a.onerror=null;a.src=im.dataset.animOld};a.src=im.dataset.anim});
const later=()=>('requestIdleCallback' in window)?requestIdleCallback(go,{timeout:1200}):setTimeout(go,300);
if(document.readyState==='complete')later();else addEventListener('load',later);})();
