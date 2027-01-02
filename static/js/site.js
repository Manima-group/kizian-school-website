(()=>{
const hd=document.getElementById('top'),menu=document.getElementById('menu'),bg=document.getElementById('burger');
const fab=document.querySelector('.fab');addEventListener('scroll',()=>{hd.classList.toggle('scrolled',scrollY>8);fab.classList.toggle('show',scrollY>700)},{passive:true});
const setMenu=o=>{menu.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Close menu':'Open menu')};
bg.onclick=()=>setMenu(!menu.classList.contains('open'));
menu.querySelectorAll('a').forEach(a=>a.onclick=()=>setMenu(false));
// reveal on scroll (one observer, unobserves once shown)
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'}):null;
document.querySelectorAll('.reveal,.reveal-p').forEach(el=>io?io.observe(el):el.classList.add('in'));
// map loads only when near the screen
const mf=document.querySelector('.map iframe');if(mf){const mo=new IntersectionObserver(es=>{if(es[0].isIntersecting){mf.src=mf.dataset.src;mo.disconnect()}},{rootMargin:'400px'});mo.observe(mf)}
// gallery: filters, lightbox with full-size photos, videos, arrows, keyboard and swipe
if(document.getElementById('pgGrid')){
const lb=document.getElementById('lb'),lbImg=document.getElementById('lbImg'),lbVid=document.getElementById('lbVid'),lbNo=document.getElementById('lbNo'),lbCap=document.getElementById('lbCap'),lbTag=document.getElementById('lbTag'),lbNum=document.getElementById('lbNum'),all=[...document.querySelectorAll('#gallery .g')];let items=all,cur=0,opener=null;
document.querySelectorAll('.pg-filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.pg-filters button').forEach(x=>x.classList.toggle('on',x===b));const f=b.dataset.f;
 all.forEach(g=>{const on=f==='all'||(f==='vid'?g.classList.contains('vid'):g.dataset.cat===f);g.hidden=!on;if(on){g.classList.remove('pg-in');void g.offsetWidth;g.classList.add('pg-in','in')}});items=all.filter(g=>!g.hidden)});
const stopVid=()=>{lbVid.pause();lbVid.removeAttribute('src');lbVid.load()};
const show=i=>{cur=(i+items.length)%items.length;const g=items[cur],im=g.querySelector('img');stopVid();lbNo.hidden=true;
 lbCap.textContent=im.alt;lbTag.textContent=g.querySelector('.pg-tag').textContent;lbNum.textContent=(cur+1)+' / '+items.length;lb.classList.toggle('is-vid',!!g.dataset.video);
 if(g.dataset.video){lbImg.hidden=true;lbVid.hidden=false;lbVid.poster=im.src;lbVid.src=g.dataset.video;lbVid.onerror=()=>{lbVid.hidden=true;lbImg.hidden=false;lbImg.src=im.src;lbNo.hidden=false};const pr=lbVid.play();pr&&pr.catch(()=>{})}
 else{lbVid.hidden=true;lbImg.hidden=false;lbImg.src=im.src;lbImg.alt=im.alt;const full=new Image();full.onload=()=>{if(items[cur]===g)lbImg.src=full.src};full.src=g.dataset.full}};
all.forEach(g=>g.onclick=()=>{opener=g;show(items.indexOf(g));lb.classList.add('open');document.body.style.overflow='hidden';document.getElementById('lbClose').focus()});
const close=()=>{lb.classList.remove('open');stopVid();document.body.style.overflow='';opener&&opener.focus()};
document.getElementById('lbPrev').onclick=e=>{e.stopPropagation();show(cur-1)};document.getElementById('lbNext').onclick=e=>{e.stopPropagation();show(cur+1)};
lb.onclick=e=>{if(e.target===lb||e.target.id==='lbClose')close()};
let tx=0;lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1))},{passive:true});
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
// gallery motion: snapshot drop-in, 3D tilt + shine, confetti on filters, viewer zoom from the tile and slides between photos
(()=>{const G=[...document.querySelectorAll('#gallery .g.pg')],fine=matchMedia('(hover:hover) and (pointer:fine)').matches,lite=document.documentElement.classList.contains('lite');
G.forEach((g,i)=>{g.style.setProperty('--r',((i*37%13)-6)+'deg');g.insertAdjacentHTML('beforeend','<i class="pg-shine"></i>');
 g.addEventListener('transitionend',e=>{if(e.propertyName==='transform'&&g.classList.contains('in'))g.style.setProperty('--dl','0s')})});
// stagger the tiles that come into view together
let batch=0,bt=0;const so=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const g=e.target;g.style.setProperty('--dl',(batch++*0.09).toFixed(2)+'s');clearTimeout(bt);bt=setTimeout(()=>batch=0,140);g.classList.add('in');so.unobserve(g)})},{rootMargin:'0px 0px -8% 0px'});
G.forEach(g=>{g.classList.remove('in');so.observe(g)});
if(fine&&!lite)G.forEach(g=>{g.addEventListener('pointermove',e=>{if(!g.classList.contains('in'))return;const r=g.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 g.style.transition='transform .12s ease-out,box-shadow .3s';g.style.transform=`perspective(800px) rotateX(${(.5-y)*10}deg) rotateY(${(x-.5)*12}deg) translateY(-6px)`;g.style.setProperty('--sx',x*100+'%');g.style.setProperty('--sy',y*100+'%')});
 g.addEventListener('pointerleave',()=>{g.style.transition='transform .6s cubic-bezier(.2,1.3,.4,1),box-shadow .3s';g.style.transform=''})});
// confetti burst from the filter you tap
const conf=document.getElementById('pgConf'),C=['#e76f51','#f2b631','#2f8a55','#4f93cf','#e9776a','#8b6fd1'];
document.querySelectorAll('.pg-filters button').forEach(b=>b.addEventListener('click',()=>{if(!conf.animate)return;const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 for(let k=0;k<(lite?10:22);k++){const i=document.createElement('i');i.style.left=cx+'px';i.style.top=cy+'px';i.style.background=C[k%6];conf.appendChild(i);
  const a=Math.random()*Math.PI*2,d=60+Math.random()*90,dx=Math.cos(a)*d,dy=Math.sin(a)*d-50;
  i.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${Math.random()*540-270}deg)`,opacity:1,offset:.6},{transform:`translate(${dx*1.1}px,${dy+90}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:900+Math.random()*400,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>i.remove()}
 // shuffle the shown photos in, one after another
 setTimeout(()=>{let n=0;G.forEach(g=>{if(!g.hidden){g.style.animationDelay=(n++*0.05)+'s'}})},0)}));
// viewer: zoom out of the tapped tile, slide between photos
const lb=document.getElementById('lb'),media=lb.querySelector('.lb-media');let last=-1;
G.forEach(g=>g.addEventListener('click',()=>{requestAnimationFrame(()=>{if(!media.animate)return;const a=g.getBoundingClientRect(),b=media.getBoundingClientRect();if(!b.width)return;
 media.animate([{transform:`translate(${a.left+a.width/2-(b.left+b.width/2)}px,${a.top+a.height/2-(b.top+b.height/2)}px) scale(${Math.max(.2,a.width/b.width)})`,opacity:.6},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})})}));
const slide=dir=>{if(media.animate)media.animate([{transform:`translateX(${dir*70}px)`,opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})};
document.getElementById('lbNext').addEventListener('click',()=>slide(1));document.getElementById('lbPrev').addEventListener('click',()=>slide(-1));
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)});
let tx=0;lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)slide(dx<0?1:-1)},{passive:true});
})();
}
// milestone counter + site-wide motion (headings, stars, steps, magnetic buttons)
(()=>{const lite=document.documentElement.classList.contains('lite'),fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const ms=document.getElementById('milestone');
if(ms){const num=document.getElementById('msNum'),fmt=n=>n.toLocaleString('en-IN');
 const countTo=(el,to,dec,D,f)=>{const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,1.8),v=to*e;el.textContent=f?f(Math.round(v)):v.toFixed(dec);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 const run=()=>{ms.classList.add('go');countTo(num,2000,0,3200,fmt);ms.querySelectorAll('[data-to]').forEach(b=>countTo(b,+b.dataset.to,+(b.dataset.dec||0),1800))};
 if(lite){ms.classList.add('go');num.textContent='2,000';ms.querySelectorAll('[data-to]').forEach(b=>b.textContent=(+b.dataset.to).toFixed(+(b.dataset.dec||0)))}
 // the real numbers are in the page; they go back to 0 only when the section comes into view, ready to count up
 else{let ready=false;new IntersectionObserver((es,o)=>{const e=es[es.length-1];if(!e.isIntersecting)return;if(!ready){ready=true;num.textContent='0';ms.querySelectorAll('[data-to]').forEach(b=>b.textContent='0')}if(e.intersectionRatio>=.35){run();o.disconnect()}},{threshold:[0,.35]}).observe(ms)}}
// split section headings into words that rise in
const heads=[...document.querySelectorAll('.sec-head h2,.rev-top h2,.milestone h2,.cta h2,.f-card h2')];
heads.forEach(h=>{if(h.querySelector('*'))return;const ws=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',h.textContent.trim());h.innerHTML=ws.map((w,i)=>`<span class="sw" aria-hidden="true"><span style="--w:${i}">${w}</span></span>`).join(' ')});
document.querySelectorAll('.st').forEach(s=>{if(s.querySelector('.sx'))return;s.innerHTML=[...s.textContent].map((c,i)=>`<span class="sx" style="--s:${i}">${c}</span>`).join('')});
const targets=[...new Set([...heads.map(h=>h.closest('.sec-head,.rev-top,.f-card,.ms-left,.box')||h),...document.querySelectorAll('.steps,.stats,.rev')])];
if(lite||!('IntersectionObserver' in window))targets.forEach(t=>t.classList.add('h-in'));
else{const ho=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('h-in');ho.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});targets.forEach(t=>ho.observe(t))}
// magnetic buttons on desktop
if(fine&&!lite)document.querySelectorAll('.btn').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.18}px ${(e.clientY-r.top-r.height/2)*.25}px`});b.addEventListener('pointerleave',()=>{b.style.translate=''})});
})();
// gallery party: when the gallery arrives, confetti blasts from both sides and the balloons fly up (again on each new visit, 10 s apart)
(()=>{const sec=document.getElementById('gallery'),conf=document.getElementById('pgConf');if(!sec||!conf||!conf.animate)return;
const lite=document.documentElement.classList.contains('lite'),C=['#e76f51','#f2b631','#2f8a55','#4f93cf','#e9776a','#8b6fd1','#ff8fb1'];
const BAL=c=>`<svg class="party-bal" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 76 C30 90 24 98 32 120" stroke="#b8a888" stroke-width="1.5" fill="none"/><ellipse cx="30" cy="36" rx="25" ry="31" fill="${c}"/><ellipse cx="21" cy="24" rx="6" ry="10" fill="#fff" opacity=".45"/><path d="M26 66 L34 66 L30 74Z" fill="${c}"/></svg>`;
let last=-1e9;
const blast=()=>{const W=innerWidth,H=innerHeight,n=lite?30:110;
 [[0,1],[W,-1]].forEach(([x0,dir])=>{for(let k=0;k<n/2;k++){const b=document.createElement('b'),sz=6+Math.random()*7,round=Math.random()<.3;
  b.style.cssText=`left:${x0}px;top:${H*.62}px;width:${sz}px;height:${round?sz:sz*1.6}px;background:${C[k%C.length]};border-radius:${round?'50%':'2px'}`;conf.appendChild(b);
  const vx=dir*(W*(.15+Math.random()*.45)),up=H*(.35+Math.random()*.4),fall=H*(.25+Math.random()*.5),sway=(Math.random()-.5)*80,rot=Math.random()*900-450,d=1800+Math.random()*1400;
  b.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${vx*.7}px,${-up}px) rotate(${rot*.4}deg)`,opacity:1,offset:.35},{transform:`translate(${vx+sway}px,${-up+fall*.6}px) rotate(${rot*.8}deg)`,opacity:1,offset:.75},{transform:`translate(${vx+sway*1.6}px,${-up+fall}px) rotate(${rot}deg)`,opacity:0}],{duration:d,delay:Math.random()*250,easing:'cubic-bezier(.15,.7,.35,1)'}).onfinish=()=>b.remove()}});
 // the side balloons let go and fly up, a fresh bunch rises across the section, then the side balloons float back
 const side=[...sec.querySelectorAll('.pg-deco .balloon')];side.forEach((s,i)=>{s.classList.remove('back');s.style.animationDelay=(i*.18)+'s';s.classList.add('fly')});
 const deco=sec.querySelector('.pg-deco'),m=lite?3:7;
 for(let k=0;k<m;k++){deco.insertAdjacentHTML('beforeend',BAL(C[(k*3)%C.length]));const bl=deco.lastElementChild;bl.style.left=(6+k*(88/Math.max(1,m-1)))+'%';bl.style.width=(40+Math.random()*22)+'px';
  bl.animate([{transform:'translateY(0) rotate(-5deg)'},{transform:`translateY(-${420+Math.random()*260}px) translateX(${(Math.random()-.5)*60}px) rotate(6deg)`,offset:.6},{transform:`translateY(-${900+Math.random()*200}px) rotate(-4deg)`,opacity:0}],{duration:4200+Math.random()*1600,delay:200+k*160,easing:'cubic-bezier(.4,.1,.6,1)'}).onfinish=()=>bl.remove()}
 setTimeout(()=>side.forEach(s=>{s.classList.remove('fly');s.style.animationDelay='';s.classList.add('back')}),4200)};
new IntersectionObserver(es=>{const e=es[0];if(e.isIntersecting){const t=performance.now();if(t-last>10000){last=t;blast()}}},{threshold:.18}).observe(sec);
})();
// enquiry form: checks the details, then opens WhatsApp with them filled in. Nothing is stored on the website.
const f=document.getElementById('enq');if(!f)return;
const pick=id=>{const o=f.program.querySelector(`option[data-id="${CSS.escape(id)}"]`);if(o)f.program.value=o.value};
const asked=new URLSearchParams(location.search).get('program');if(asked)pick(asked);
document.querySelectorAll('a[data-program]').forEach(a=>a.addEventListener('click',()=>pick(a.dataset.program)));
const err=document.getElementById('enqErr'),calls=[...document.querySelectorAll('.topbar a[href^="tel:"]')].map(a=>`<a href="${a.getAttribute('href')}"><b>${a.textContent}</b></a>`).join(' / ');
f.onsubmit=e=>{e.preventDefault();const req=[...f.querySelectorAll('[required]')],bad=req.filter(x=>!x.value.trim());
 const digits=f.phone.value.replace(/\D/g,''),phoneBad=!bad.includes(f.phone)&&!/^(0|91)?[6-9]\d{9}$/.test(digits);if(phoneBad)bad.push(f.phone);
 req.forEach(x=>{const b=bad.includes(x);x.style.borderColor=b?'#c8402f':'';x.setAttribute('aria-invalid',b)});
 err.textContent=!bad.length?'':phoneBad&&bad.length===1?'Please enter a 10-digit mobile number.':'Please fill in the marked boxes.';
 if(bad.length){bad[0].focus();return}
 const v=n=>f[n].value.trim(),lines=['Hello Kidzian Malkajgiri! I would like to book a school visit.','','Parent: '+v('parent'),'Phone: '+v('phone')];
 if(v('child'))lines.push('Child: '+v('child'));lines.push('Program: '+v('program'));if(v('msg'))lines.push('Message: '+v('msg'));
 const url='https://wa.me/'+f.dataset.whatsapp+'?text='+encodeURIComponent(lines.join('\n'));
 const w=window.open(url,'_blank');if(w)w.opener=null;else location.href=url;
 f.innerHTML='<h2 tabindex="-1">Almost done!</h2><p style="margin-top:.8rem">WhatsApp has opened with your enquiry. Please tap <b>Send</b> there so it reaches the school.</p><p style="margin-top:.8rem"><a class="btn btn-wa" href="'+url+'" target="_blank" rel="noopener">Open WhatsApp again</a></p><p style="margin-top:.8rem">Or call '+calls+'.</p>';f.querySelector('h2').focus()};
})();
