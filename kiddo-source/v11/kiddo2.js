/* =====================================================================
   KIDZIAN CHARACTER ENGINE v2
   One coordinated engine instead of competing timers:
   - Scheduler: one task at a time, AbortController cancels stale work (latest interaction wins)
   - CharacterRig: position layer (left/top), pose/expr/mouth layers (data attributes) and fx layer kept separate
   - SceneRegistry: SCENES below (dialogue only uses facts already on the page)
   - CollisionDetector + SafePositionResolver: measures real rendered bounds of text, photos, cards,
     buttons, forms, the girl, animated kids, header and floating controls, and only places Kiddo
     or his bubble where nothing important is covered; otherwise it falls back to a caption
   - ScrollController: focus line under the sticky header + scroll velocity + settle delay
   - NarrationController + LipSyncController: voice only after the visitor turns it on; mouth driven by
     SpeechSynthesis start/boundary/pause/resume/end events (approximate, not phoneme-accurate);
     with voice off the mouth follows the caption as it is revealed
   ===================================================================== */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const R=el=>{const r=el.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height,r:r.left+scrollX+r.width,b:r.top+scrollY+r.height}};
const isMobile=()=>innerWidth<700;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const PROGS=(window.KZ_PROGRAMS||[]);
const abortErr=()=>{const e=new Error('aborted');e.name='AbortError';return e};
const sleep=(ms,sig)=>new Promise((res,rej)=>{if(sig&&sig.aborted)return rej(abortErr());const on=()=>{clearTimeout(t);rej(abortErr())};const t=setTimeout(()=>{sig&&sig.removeEventListener('abort',on);res()},ms);sig&&sig.addEventListener('abort',on,{once:true})});
const anySig=(...ss)=>{const c=new AbortController();for(const s of ss){if(s.aborted){c.abort();break}s.addEventListener('abort',()=>c.abort(),{once:true})}return c.signal};
const log=(...a)=>{(window.KZ_LOG=window.KZ_LOG||[]).push(a.join(' '));if(window.KZ_LOG.length>200)window.KZ_LOG.shift()};
const SCENES=[
 {id:'hero',section:'#home',mode:'full',ignore:['#home .dh-img','#home .dh'],enter:'fromLeft',exit:'fromLeft',width:128,
  place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.71,y:s.b-k.h-s.h*0.05}},
  lines:[
   {text:"Hi there! I'm Kiddo. Welcome to Kidzian, where little minds begin their big adventures!",pose:'wave',expr:'happy',side:'top',onStart:()=>kidSay('#trio .lets',"Hi Kiddo! 👋",2600)},
   {text:"Psst… our admissions are open! Tap “Enroll Now” whenever you're ready.",pose:'pointUpL',expr:'smile',side:'top'}],
  revisit:[{text:"Hello again! 😄",pose:'wave',expr:'happy',side:'top'}],
  mobile:{width:84,place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.66,y:s.b-k.h-s.h*0.04}}}},

 {id:'about',section:'#about',mode:'peek',ignore:['#about .blob-photo img','#about .blob'],enter:'peekL',exit:'fromBottom',width:150,
  place:k=>{const b=R($('#about .blob-photo'));return{x:b.x-k.w*0.38,y:b.y+b.h*0.16-k.h*0.05}},
  lines:[
   {text:"Psst! Want to know what makes Kidzian so special? Let me tell you!",pose:'idle',expr:'happy',side:'top'},
   {text:"It's a home-like place with safety & security, quality educators, and we play to learn!",pose:'idle',expr:'smile',side:'top',onStart:()=>kidSay('.reader-say',"Shh… I'm at the best part! 📖",3000)}],
  revisit:[{text:"Still here! 👀",pose:'idle',expr:'happy',side:'top'}],
  mobile:{width:96}},

 {id:'vision',section:'.approach',mode:'full',enter:'fromBottom',exit:'fromBottom',width:108,
  place:k=>{const t=R($('.approach-grid>div:first-child'));const p=[...document.querySelectorAll('.approach-grid>div:first-child p')].pop();const pb=R(p);return{x:t.x,y:pb.b+14}},
  lines:[
   {text:"We believe every little child deserves a wonderful beginning!",pose:'think',expr:'smile',side:'right'},
   {text:"Learning isn't just about books. We explore, imagine, create and discover something new every day!",pose:'book',expr:'happy',side:'right'}],
  revisit:[{text:"Every child, every voice! 💚",pose:'pointUpR',expr:'smile',side:'right'}]},

 {id:'programs',section:'#programs',mode:'full',enter:'fromRight',exit:'fromRight',width:118,face:'left',
  place:k=>{const row=R($('#programs .sec-row'));return{x:row.r-k.w*1.05,y:row.y-10}},
  lines:[
   {text:"Come on! Let's find the perfect class for your little superstar! Tap a class below.",pose:'pointL',expr:'happy',side:'left'}],
  revisit:[{text:"Tap any class to hear about it! 🎒",pose:'pointL',expr:'smile',side:'left'}],
  mobile:{mode:'peek',width:90,place:k=>{const row=R($('#programs .sec-title'));return{x:innerWidth-k.w*0.95,y:row.y-k.h*0.18}}}},

 {id:'founder',section:'#founder',mode:'perch',ignore:['#founder .founder-card'],enter:'fromRight',exit:'fromRight',width:118,face:'left',
  place:k=>{const c=R($('#founder .founder-card'));return{x:c.r-k.w*1.35,y:c.y-k.h*0.64+6}},
  lines:[
   {text:"Meet the wonderful person behind our Kidzian family!",pose:'pointL',expr:'happy',side:'left'},
   {text:"Mrs. Radha Reddy, our Founder & Director, brings over 15 years in early childhood education.",pose:'pointL',expr:'smile',side:'left'}],
  revisit:[{text:"That's our Radha Ma'am! 💐",pose:'pointL',expr:'happy',side:'left'}]},

 {id:'why',section:'.why',mode:'perch',ignore:['.counters'],enter:'fromBottom',exit:'fromBottom',width:104,
  place:k=>{const c=R($('.counters'));return{x:c.x+c.w*0.62,y:c.y-k.h*0.64+4}},
  lines:[
   {text:"This is one of my favourite places! There's always something fun to explore.",pose:'clap',expr:'laugh',side:'left'}],
  revisit:[{text:"Yay! 👏",pose:'clap',expr:'laugh',side:'left'}]},

 {id:'teachers',section:'#teachers',mode:'full',enter:'fromRight',exit:'fromRight',width:112,face:'left',
  place:k=>{const row=R($('#teachers .sec-row'));return{x:row.r-k.w*1.1,y:row.y-14}},
  lines:[
   {text:"These are the amazing people who help our little learners shine every day!",pose:'wave',expr:'happy',side:'left'}],
  revisit:[{text:"Hi teachers! 👋",pose:'wave',expr:'happy',side:'left'}],
  mobile:{mode:'peek',width:90,place:k=>{const t=R($('#teachers .sec-title'));return{x:innerWidth-k.w*0.95,y:t.y-k.h*0.2}}}},

 {id:'reviews',section:'#reviews',mode:'full',enter:'popIn',exit:'popIn',width:96,
  place:k=>{const h=R($('#reviews .rev-head'));return{x:h.x+h.w*0.52-k.w/2,y:h.b-k.h+8}},
  lines:[
   {text:"Our Kidzian family has some wonderful stories to share!",pose:'tilt',expr:'smile',side:'top',hold:3200}],
  revisit:[],
  mobile:{mode:'peek',width:80,place:k=>{const h=R($('#reviews .sec-title'));return{x:innerWidth-k.w*0.95,y:h.y-k.h*0.25}}}},

 {id:'gallery',section:'#gallery',mode:'hang',enter:'fromTop',exit:'fromTop',width:112,
  place:k=>{const row=R($('#gallery .sec-row'));const sec=R($('#gallery'));return{x:row.r-k.w*1.2,y:sec.y-k.h+k.h*0.02}},
  lines:[
   {text:"Oops! You found me! Look at all these wonderful memories.",pose:'idle',expr:'laugh',side:'left'}],
  revisit:[{text:"Peekaboo! 🙃",pose:'idle',expr:'laugh',side:'left'}],
  mobile:{width:80}},

 {id:'admissions',section:'#visit',mode:'perch',ignore:['#visit .enquiry','#visit .visit-card'],enter:'fromRight',exit:'fromBottom',width:112,face:'left',
  place:k=>{const e=R($('#visit .enquiry'));return{x:e.r-k.w*1.15,y:e.y-k.h*0.64+6}},
  lines:[
   {text:"Ready to begin your little one's adventure? We'd love to welcome you to our Kidzian family!",pose:'pointL',expr:'happy',side:'left'},
   {text:"Have something you'd like to ask? Our Kidzian family is always happy to hear from you!",pose:'wave',expr:'smile',side:'right',
    move:k=>{const c=R($('#visit .visit-card'));return{x:c.x+c.w*0.7-k.w/2,y:c.y-k.h*0.64+6}}}],
  revisit:[{text:"Call 96425 82342 anytime! 📞",pose:'wave',expr:'smile',side:'left'}]},

 {id:'footer',section:'footer',mode:'perch',ignore:['footer'],enter:'fromBottom',exit:'fromBottom',
  width:92,place:k=>{const f=R($('footer'));const c=R($('footer .container'));return{x:c.x+c.w*0.62,y:f.y+14-k.h*0.64}},
  lines:[
   {text:"Thank you for visiting Kidzian! I hope to see you soon!",pose:'bye',expr:'happy',side:'right',hold:4500}],
  revisit:[{text:"Bye-bye! 👋",pose:'bye',expr:'happy',side:'right'}]}
];
/* ---------------- CharacterRig ---------------- */
const kd=$('#kiddo'),rig=kd.querySelector('.kd-rig'),say=$('#kdSay'),sayTxt=say.querySelector('.txt');
const H=w=>w*545/353;
const MODEBOX={full:[0,1],perch:[0,.64],peek:[0,.46],hang:[1,2]}; // visible vertical span, in body heights from the element's top
function setChar({pose,expr,mode,face}={}){if(pose)kd.dataset.pose=pose;if(expr)kd.dataset.expr=expr;if(mode)kd.dataset.mode=mode;if(face!==undefined)kd.classList.toggle('face-left',face==='left')}
function size(w){kd.style.setProperty('--w',w+'px');return{w,h:H(w)}}
function moveTo(p,dur){kd.style.transition=dur?`left ${dur}s cubic-bezier(.45,.05,.4,1),top ${dur}s cubic-bezier(.45,.05,.4,1)`:'none';kd.style.left=Math.round(p.x)+'px';kd.style.top=Math.round(p.y)+'px'}
function fx(name,instant){if(instant){rig.style.transition='none';kd.dataset.fx=name;void rig.offsetWidth;rig.style.transition=''}else kd.dataset.fx=name}
function mouth(v){kd.dataset.mouth=v||'rest'}
function bodyBox(p,k,mode){const m=MODEBOX[mode]||MODEBOX.full;return{x:p.x+k.w*.12,y:p.y+k.h*m[0],w:k.w*.76,h:k.h*(m[1]-m[0])}}
function kdBox(){if(kd.dataset.fx==='hidden')return null;const k={w:kd.offsetWidth,h:kd.offsetHeight};return bodyBox({x:parseFloat(kd.style.left)||0,y:parseFloat(kd.style.top)||0},k,kd.dataset.mode)}

/* ---------------- CollisionDetector ---------------- */
const PROTECT='.ic,.circle,.av,.pill,.tag,h1,h2,h3,h4,h5,p,li,span,b,strong,em,small,blockquote,a,button,input,select,textarea,label,img,video,iframe,.prog,.pop-card,.pillar,.counter,.counters>div,.rev-card,.g-item,.up-card,.sky-wrap,.player,.map-card,.quote-card,.trio-anim,.trio .bubble,#picker,.bubble.show,.kd-controls,.float-call,.call-fab,.wa-fab,.topbanner,header .container,.rail,.lightbox.open,.t-card,.teacher,.f-col';
function viewportSafe(){const hd=$('header');let top=0;if(hd){const r=hd.getBoundingClientRect();if(r.bottom>0&&r.top<=1)top=r.bottom}
  const bottom=innerHeight-(isMobile()?150:58);/* phones: keep clear of the caption strip and floating buttons */return{x:scrollX+6,y:scrollY+top+6,r:scrollX+innerWidth-6,b:scrollY+bottom}}
function obstacles(ignore){const v=viewportSafe(),pad=300,out=[];
  for(const el of $$(PROTECT)){if(el.closest('#kiddo,#kdSay'))continue;if(ignore&&ignore.some(s=>{try{return el.matches(s)}catch(e){return false}}))continue;
    if(/^(SPAN|B|STRONG|EM|SMALL)$/.test(el.tagName)&&!/\S/.test([...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('')))continue;
    const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
    const b={x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};if(b.y>v.b+pad||b.y+b.h<v.y-pad||b.x>v.r+pad||b.x+b.w<v.x-pad)continue;
    const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')continue;
    // text blocks: use the text's own extent, not the full-width block, so empty space beside short lines stays usable
    if(/^(H1|H2|H3|H4|H5|P|LI|LABEL|SPAN|B|STRONG|EM|SMALL)$/.test(el.tagName)&&el.firstChild){const rg=document.createRange();rg.selectNodeContents(el);const tr=rg.getBoundingClientRect();if(tr.width)Object.assign(b,{x:tr.left+scrollX,y:tr.top+scrollY,w:tr.width,h:tr.height})}
    if(el.closest('.reveal:not(.in)'))b.y-=36; /* reveal animation still running: use where it will settle */
    out.push(b)}
  return out}
const hit=(a,b,m=6)=>a.x<b.x+b.w+m&&a.x+a.w+m>b.x&&a.y<b.y+b.h+m&&a.y+a.h+m>b.y;
const inside=(a,v)=>a.x>=v.x&&a.y>=v.y&&a.x+a.w<=v.r&&a.y+a.h<=v.b;
window.KZ_hit=hit;

/* ---------------- SafePositionResolver ---------------- */
function resolve(S,k,extra){
  const obs=obstacles(S.ignore).concat(extra||[]),v=viewportSafe();
  const ok=p=>{const b=bodyBox(p,k,S.mode);return inside(b,v)&&!obs.some(o=>hit(o,b))};
  let pref;try{pref=S.place(k)}catch(e){pref=null}
  if(pref&&ok(pref))return{p:pref,how:'preferred'};
  for(const f of (S.alts||[])){let p;try{p=f(k)}catch(e){p=null}if(p&&ok(p))return{p,how:'alternative'}}
  if(!pref)return null;
  // nearby alternatives, nearest first. Staged modes (perch/peek/hang) must stay on their boundary, so only slide sideways.
  const staged=S.mode!=='full';const c=[];
  for(let dx=-480;dx<=480;dx+=24)for(let dy=staged?0:-360;dy<=(staged?0:360);dy+=24)c.push({x:pref.x+dx,y:pref.y+dy,d:Math.hypot(dx,dy*1.3)});
  c.sort((a,b)=>a.d-b.d);
  for(const p of c)if(ok(p))return{p,how:'nearby'};
  return null}
function bubbleSpot(b,side,body){const g=12;
  if(side==='left')return{x:body.x-b.w-g,y:body.y+Math.min(20,body.h*.1),tail:'right'};
  if(side==='right')return{x:body.x+body.w+g,y:body.y+Math.min(20,body.h*.1),tail:'left'};
  if(side==='bottom')return{x:body.x+body.w/2-28,y:body.y+body.h+g,tail:'up'};
  return{x:body.x+body.w/2-28,y:body.y-b.h-g,tail:'down'}}
function placeBubble(pref,ignore){
  const body=kdBox();const v=viewportSafe();
  say.classList.remove('dock');say.style.left='-9999px';say.style.top='0px';
  const b={w:say.offsetWidth,h:say.offsetHeight};
  if(!body||isMobile())return dock();
  const obs=obstacles(ignore).concat([body]);
  const sides=[pref||'top','top','right','left','bottom'].filter((s,i,a)=>a.indexOf(s)===i);
  for(const s of sides){const base=bubbleSpot(b,s,body);const vert=s==='top'||s==='bottom';
    const shifts=vert?[0,-.35,.35,-.7,.7].map(f=>({dx:f*b.w,dy:0})):[0,-.5,.5,-1,1].map(f=>({dx:0,dy:f*b.h}));
    for(const sh of shifts){const q={x:base.x+sh.dx,y:base.y+sh.dy,tail:base.tail};
      // clamp both axes inside the safe viewport, then make sure we did not clamp onto content
      q.x=Math.max(v.x,Math.min(q.x,v.r-b.w));q.y=Math.max(v.y,Math.min(q.y,v.b-b.h));
      const box={x:q.x,y:q.y,w:b.w,h:b.h};
      // the bubble must still sit next to Kiddo so the tail points at him
      const near=vert?(q.x<body.x+body.w&&q.x+b.w>body.x):(q.y<body.y+body.h&&q.y+b.h>body.y);
      if(near&&!obs.some(o=>hit(o,box,4))){say.dataset.tail=q.tail;say.style.left=q.x+'px';say.style.top=q.y+'px';
        say.style.setProperty('--tail',Math.max(14,Math.min((vert?body.x+body.w/2-q.x:body.y+body.h*.15-q.y),(vert?b.w:b.h)-26))+'px');log('bubble',s);return s}}}
  return dock()}
function dock(){say.classList.add('dock');say.style.left='';say.style.top='';log('bubble','dock');return 'dock'}

/* ---------------- LipSyncController ---------------- */
const VIS=ch=>{ch=ch.toLowerCase();if('mbp'.includes(ch))return'mbp';if('fv'.includes(ch))return'fv';if('ou w'.includes(ch)&&ch!==' ')return'oh';
  if('ei y'.includes(ch)&&ch!==' ')return'ee';if(ch==='a')return'aa';if('ltdnszrckgjhxq'.includes(ch))return'cons';return null};
const Lip={timer:null,
  stop(){clearTimeout(this.timer);this.timer=null;mouth('rest')},
  // play the visemes of one chunk of text over roughly `ms`, then rest
  chunk(text,ms){clearTimeout(this.timer);const seq=[...text].map(VIS).filter(Boolean);if(!seq.length){mouth('rest');return}
    const step=Math.max(55,Math.min(110,ms/seq.length));let i=0;const go=()=>{if(i>=seq.length){mouth('rest');return}mouth(seq[i++]);this.timer=setTimeout(go,step)};go()}};

/* ---------------- NarrationController (voice is off until the visitor turns it on) ---------------- */
const Voice={on:false,can:'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,v:null,
  pick(){if(!this.can)return;const vs=speechSynthesis.getVoices();if(!vs.length)return;
    const pref=[/en-IN/i,/en-GB/i,/en-US/i,/en/i];const nice=/natural|neural|online|google|samantha|serena|female|heera|veena/i;
    for(const p of pref){const c=vs.filter(x=>p.test(x.lang));if(c.length){this.v=c.find(x=>nice.test(x.name))||c[0];return}}}};
if(Voice.can){Voice.pick();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>Voice.pick())}
const clean=t=>t.replace(/[^\p{L}\p{N}\s.,!?'’&-]/gu,'').replace(/\s+/g,' ').trim();

/* spoken form: times, ages, years, phone numbers and ratings are read the way people say them */
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const w2=n=>n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
const words=n=>{n=+n;if(n<100)return w2(n);if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' '+w2(n%100):'');if(n<100000)return words(Math.floor(n/1000))+' thousand'+(n%1000?' '+words(n%1000):'');return String(n).split('').map(d=>ONES[+d]).join(' ')};
const year=y=>w2(Math.floor(y/100))+' '+(y%100===0?'hundred':y%100<10?'oh '+ONES[y%100]:w2(y%100));
const clock=(h,m,ap)=>{h=+h;m=+(m||0);ap=(ap||'').toLowerCase().replace(/\./g,'');
  if(h===12&&m===0&&ap==='pm')return'twelve noon';
  return words(h)+(m?(m<10?' oh '+ONES[m]:' '+w2(m)):'')+(ap?(ap==='am'?' A M':' P M'):'')};
function spoken(t){
  return t
   .replace(/(\d{5})\s?(\d{5})/g,(_,a,b)=>[...a].map(d=>ONES[+d]).join(' ')+', '+[...b].map(d=>ONES[+d]).join(' '))              // phone numbers digit by digit
   .replace(/\b(20\d\d)\s*[–-]\s*(\d\d)\b/g,(_,a,b)=>year(+a)+' to '+year(+a.slice(0,2)*100+ +b))                           // 2026–27
   .replace(/\b(1[89]\d\d|20\d\d)\b/g,(_,y)=>year(+y))                                                                     // other years
   .replace(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm|a\.m\.|p\.m\.)?\s*[–-]\s*(\d{1,2})(?::(\d\d))?\s*(am|pm|a\.m\.|p\.m\.)?(?=[\s.,!?)]|$)/gi,
      (m,h1,m1,a1,h2,m2,a2)=>(m1||m2||a1||a2)?clock(h1,m1,a1||(!a2?'':(+h1>+h2&&a2.toLowerCase().startsWith('p')?'am':a2)))+' to '+clock(h2,m2,a2):m) // time ranges
   .replace(/\b(\d{1,2}):(\d\d)\s*(am|pm)?/gi,(_,h,m,a)=>clock(h,m,a))                                                   // single times
   .replace(/\b(\d{1,2})\s*[–-]\s*(\d{1,2})\s*(yrs|years|yr)\b/gi,(_,a,b)=>words(a)+' to '+words(b)+' years')             // 2–3 yrs
   .replace(/\b(\d{1,2})\+\s*(yrs|years|yr)\b/gi,(_,a)=>words(a)+' years and above')                                     // 7+ yrs
   .replace(/\b(\d)\.(\d)\b/g,(_,a,b)=>ONES[+a]+' point '+ONES[+b])                                                       // 4.6
   .replace(/\b(\d{1,3}(?:,\d{3})+|\d+)\+/g,(_,n)=>words(n.replace(/,/g,''))+' plus')                                     // 15+, 2,000+
   .replace(/\b(\d{1,3}(?:,\d{3})+|\d{1,5})\b/g,(_,n)=>words(n.replace(/,/g,'')))                                         // any other number
   .replace(/\bMon\s*[–-]\s*Sat\b/g,'Monday to Saturday').replace(/\byrs\b/gi,'years').replace(/\bKG\b/g,'K G').replace(/&/g,' and ')}
window.KZ_spoken=spoken;
function speak(text,sig){return new Promise((res,rej)=>{
  const t=clean(spoken(text));let started=false,gotBoundary=false,fb=null,done=false;
  const finish=(err)=>{if(done)return;done=true;clearTimeout(fb);clearTimeout(wd);Lip.stop();err?rej(err):res(true)};
  const u=new SpeechSynthesisUtterance(t);if(Voice.v)u.voice=Voice.v;u.lang=(Voice.v&&Voice.v.lang)||'en-IN';u.rate=.95;u.pitch=1.12;u.volume=1;
  u.onstart=()=>{started=true;log('speech','start');
    // if this voice never reports word boundaries, follow the caption text until the real end event
    fb=setTimeout(()=>{if(!gotBoundary&&!done)Lip.chunk(t,t.length*68)},350)};
  u.onboundary=e=>{if(e.name&&e.name!=='word')return;gotBoundary=true;const s=e.charIndex||0;const m=t.slice(s).match(/^[^\s]+/);const w=m?m[0]:'';Lip.chunk(w,Math.max(160,w.length*70))};
  u.onpause=()=>Lip.stop();u.onresume=()=>{};
  u.onend=()=>{log('speech','end');finish()};
  u.onerror=e=>{log('speech','error',e.error);finish(e.error==='interrupted'||e.error==='canceled'?abortErr():null)};
  const wd=setTimeout(()=>{if(!started){log('speech','no-start');finish(new Error('nostart'))}},2500); // autoplay/voice not available
  sig.addEventListener('abort',()=>{speechSynthesis.cancel();finish(abortErr())},{once:true});
  try{speechSynthesis.cancel()}catch(e){}setTimeout(()=>{if(done)return;try{speechSynthesis.speak(u)}catch(e){log('speech','throw');finish(new Error('speak failed'))}},60)})}
function stopNarration(){if(Voice.can)speechSynthesis.cancel();Lip.stop()}

/* ---------------- SpeechBubbleManager ---------------- */
let skip=null;
function showText(text){sayTxt.innerHTML='';const a=document.createElement('span'),b=document.createElement('span');b.className='rest';b.textContent=text;sayTxt.append(a,b);return{a,b}}
async function sayLine(text,side,sig,ignore){
  const parts=showText(text);say.classList.add('on');placeBubble(side,ignore);
  const sk=new AbortController();skip=sk;const any=anySig(sig,sk.signal);
  try{
    if(Voice.on&&Voice.can){parts.a.textContent=text;parts.b.textContent='';
      try{await speak(text,any)}catch(e){if(e.name==='AbortError')throw e; await reveal(parts,text,any,true)} // voice failed: captions still work
      await sleep(700,any)}
    else{await reveal(parts,text,any,false);await sleep(Math.max(1600,text.split(' ').length*230),any)} // reading time for the caption
  }catch(e){if(sk.signal.aborted&&!sig.aborted)return;throw e}
  finally{Lip.stop()}}
async function reveal(parts,text,sig,silent){
  if(reduced.matches){parts.a.textContent=text;parts.b.textContent='';return}
  for(let i=1;i<=text.length;i++){parts.a.textContent=text.slice(0,i);parts.b.textContent=text.slice(i);const v=VIS(text[i-1]);mouth(v||'rest');await sleep(/[.,!?…]/.test(text[i-1])?180:34,sig)}
  mouth('rest')}
function hideBubble(){say.classList.remove('on');stopNarration()}
say.querySelector('button').onclick=()=>{skip&&skip.abort();hideBubble()};

/* ---------------- Supporting characters ---------------- */
function kidSay(sel,text,ms){const el=$(sel);if(!el)return;const span=el.querySelector('.wave-txt')||el;if(el.dataset.busy)return;el.dataset.busy=1;const prev=span.innerHTML;span.textContent=text;el.classList.add('kid-react');setTimeout(()=>{span.innerHTML=prev;el.classList.remove('kid-react');delete el.dataset.busy},ms)}

/* ---------------- Scheduler + state machine ---------------- */
// states: hidden → entering → speaking/reacting → idle → exiting → hidden ; paused is explicit
const ctl={state:'hidden',scene:null,seen:new Set(),paused:false,ac:null,girlBusy:false};
window.KZ_ctl=ctl;
function cfg(s){return Object.assign({},s,isMobile()&&s.mobile?s.mobile:{})}
function run(fn){if(ctl.ac)ctl.ac.abort();hideBubble();const ac=new AbortController();ctl.ac=ac;
  return fn(ac.signal).catch(e=>{if(e.name!=='AbortError'){console.warn('Kiddo:',e);fx('hidden');ctl.state='hidden'}})}
async function exitNow(sig){if(ctl.state==='hidden'||kd.dataset.fx==='hidden')return;ctl.state='exiting';hideBubble();
  const S=ctl.scene?cfg(ctl.scene):null;fx(reduced.matches?'hidden':(S&&S.exit)||'popIn');await sleep(reduced.matches?40:420,sig);fx('hidden',true);ctl.state='hidden'}
async function enter(S,k,spot,sig){
  setChar({pose:'idle',expr:'smile',mode:S.mode,face:S.face||'right'});mouth('rest');
  moveTo(spot,0);fx(reduced.matches?'hidden':S.enter,true);ctl.state='entering';
  await sleep(30,sig);fx('');if(!reduced.matches&&(S.enter==='fromLeft'||S.enter==='fromRight'))setChar({pose:'walk'});
  await sleep(reduced.matches?60:720,sig);setChar({pose:'idle'})}   // no narration before settling
async function speakLines(S,lines,sig){
  for(const L of lines){
    if(L.move){const k={w:kd.offsetWidth,h:kd.offsetHeight};const tgt=L.move(k);const S2=Object.assign({},S,{place:()=>tgt});const r=resolve(S2,k);
      if(r){const from={x:parseFloat(kd.style.left),y:parseFloat(kd.style.top)};
        // walk only if the straight path is clear; otherwise pop out and back in at the new spot
        const obs=obstacles(S.ignore);let clear=true;for(let t=0;t<=1;t+=.125){const b=bodyBox({x:from.x+(r.p.x-from.x)*t,y:from.y+(r.p.y-from.y)*t},k,S.mode);if(obs.some(o=>hit(o,b,2))){clear=false;break}}
        hideBubble();
        if(clear&&!reduced.matches){setChar({pose:'walk',face:r.p.x<from.x?'left':'right'});moveTo(r.p,1.3);await sleep(1350,sig)}
        else{fx('popIn');await sleep(300,sig);moveTo(r.p,0);fx('');await sleep(400,sig)}
        setChar({face:S.face||'right'})}}
    setChar({pose:L.pose||'idle',expr:'talk'});L.onStart&&L.onStart();ctl.state='speaking';
    await sayLine(L.text,L.side,sig,S.ignore);
    setChar({expr:L.expr||'smile'});hideBubble();await sleep(350,sig)}}
async function playScene(scene,sig){
  const S=cfg(scene);await exitNow(sig);
  ctl.scene=scene;const k=size(S.width||110);
  const first=!ctl.seen.has(scene.id);const lines=first?S.lines:S.revisit;
  if(!lines.length&&!first)return;
  const extra=ctl.girlBox?[ctl.girlBox]:[];
  let spot=resolve(S,k,extra);
  if(!spot&&S.mode!=='full'){const F=Object.assign({},S,{mode:'full',enter:'popIn',exit:'popIn'});spot=resolve(F,k,extra);if(spot){S.mode='full';S.enter='popIn';S.exit='popIn';spot.how+='-standing'}}
  if(!spot){ // nowhere safe: keep the page clear and use a compact caption
    log('scene',scene.id,'caption-only');ctl.seen.add(scene.id);ctl.state='speaking';
    for(const L of lines){await sayLine(L.text,'dock',sig,S.ignore);hideBubble();await sleep(300,sig)}ctl.state='hidden';return}
  log('scene',scene.id,spot.how);
  await enter(S,k,spot.p,sig);ctl.seen.add(scene.id);
  await speakLines(S,lines,sig);
  ctl.state='idle';setChar({pose:'idle',expr:'smile'});
  await sleep(lines.length?2600:900,sig);await exitNow(sig)}

/* program reactions: the girl lands first, then Kiddo looks at her, reacts and explains */
window.KiddoReact=i=>{if(ctl.paused)return;const d=PROGS[i];if(!d)return;const sc=SCENES.find(s=>s.id==='programs');
  run(async sig=>{const S=cfg(sc);
    const lines=i===0?[
      {text:"Look at her go! She loves Play School.",pose:'surprise',expr:'laugh'},
      {text:`${d[0]} is for little ones aged ${d[2]}, from ${d[3]}. ${d[1]}`,pose:'pointL',expr:'smile'}]
      :[{text:`Great jump! ${d[0]} is for children aged ${d[2]}, from ${d[3]}.`,pose:'clap',expr:'happy'},{text:d[1],pose:'pointL',expr:'smile'}];
    const k=size(S.width||110);const extra=ctl.girlBox?[ctl.girlBox]:[];
    let spot=null;const vis=kd.dataset.fx!=='hidden'&&ctl.scene===sc;
    if(vis){const cur={x:parseFloat(kd.style.left),y:parseFloat(kd.style.top)};const S2=Object.assign({},S,{place:()=>cur});spot=resolve(S2,k,extra)}
    if(!spot||spot.how!=='preferred'){await exitNow(sig);spot=resolve(S,k,extra);ctl.scene=sc;if(spot)await enter(S,k,spot.p,sig)}
    ctl.seen.add('programs');ctl.state='reacting';
    const g=$('#picker');const gx=g?R(g).x:0;
    if(!spot){for(const L of lines){await sayLine(L.text,'dock',sig);hideBubble();await sleep(250,sig)}return}
    setChar({face:gx<parseFloat(kd.style.left)?'left':'right',pose:'tilt'});await sleep(500,sig); // look toward the girl first
    for(const L of lines){setChar({pose:L.pose,expr:'talk'});await sayLine(L.text,gx<parseFloat(kd.style.left)?'left':'right',sig,S.ignore);setChar({expr:L.expr});hideBubble();await sleep(300,sig)}
    ctl.state='idle';setChar({pose:'idle',expr:'smile'})})};
document.addEventListener('kz:girl',e=>{const d=e.detail;ctl.girlBox=d.box;
  if(d.phase==='jump'){ // the girl has the stage: Kiddo stops talking and steps out of her path
    if(ctl.ac)ctl.ac.abort();hideBubble();const b=kdBox();
    if(b&&d.path&&hit(b,d.path,10)){fx('popIn');ctl.state='hidden';setTimeout(()=>{if(ctl.state==='hidden')fx('hidden',true)},320)}
    else if(b){ctl.state='idle';setChar({pose:'surprise',expr:'oh',face:R($('#picker')).x<parseFloat(kd.style.left)?'left':'right'})}}
  if(d.phase==='land'&&d.user)setTimeout(()=>window.KiddoReact(d.i),900)});

/* ---------------- ScrollController ---------------- */
const SEC=()=>SCENES.map(s=>({s,el:$(s.section)})).filter(x=>x.el);
let lastY=scrollY,lastT=performance.now(),vel=0,dir=1,cand=null,candAt=0,settle=null,rafQ=false;
function focusScene(){const v=viewportSafe();const top=v.y-scrollY,vh=innerHeight-top;const line=top+vh*.42;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-6){const f=SCENES.find(s=>s.id==='footer');if(f)return f}
  let best=null;for(const {s,el} of SEC()){const r=el.getBoundingClientRect();
    const visH=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,top));
    if(r.top<=line&&r.bottom>=line&&visH>Math.min(220,vh*.3))best=s}
  return best}
function tick(){rafQ=false;const now=performance.now(),dy=scrollY-lastY,dt=Math.max(16,now-lastT);
  vel=vel*.6+Math.abs(dy/dt)*.4;if(dy)dir=Math.sign(dy);lastY=scrollY;lastT=now;
  const c=focusScene();if(c!==cand){cand=c;candAt=now}
  clearTimeout(settle);settle=setTimeout(decide,380)}
function decide(){if(ctl.paused||document.hidden)return;
  const c=focusScene();if(!c)return;
  if(vel>0.9){settle=setTimeout(decide,250);vel*=.5;return} // still flying past: skip intermediate scenes
  if(c===ctl.scene)return; // same section: never replay; revisits happen after visiting another section
  if(ctl.state==='reacting'&&c.id==='programs')return;
  log('decide',c.id,dir<0?'up':'down');run(sig=>playScene(c,sig))}
addEventListener('scroll',()=>{if(!rafQ){rafQ=true;requestAnimationFrame(tick)}},{passive:true});
addEventListener('scroll',()=>{clearTimeout(settle);settle=setTimeout(decide,380)},{passive:true}); // rAF may be throttled in background tabs
let rz=null;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(ctl.state==='hidden'||!ctl.scene)return;const S=cfg(ctl.scene);const k=size(S.width||110);const s=resolve(S,k,ctl.girlBox?[ctl.girlBox]:[]);
  if(s){moveTo(s.p,0);if(say.classList.contains('on'))placeBubble(null,S.ignore)}else{run(exitNow)}},200)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ctl.ac)ctl.ac.abort();hideBubble();fx('hidden',true);ctl.state='hidden'}else{settle=setTimeout(decide,500)}});


/* ---------------- collision monitor: layout can move (reveal animations, carousel, images loading) ---------------- */
setInterval(()=>{if(document.hidden||ctl.paused||!ctl.scene||ctl.state==='hidden'||ctl.state==='entering'||ctl.state==='exiting')return;
  const S=cfg(ctl.scene);const obs=obstacles(S.ignore).concat(ctl.girlBox?[ctl.girlBox]:[]);const b=kdBox();
  if(b&&obs.some(o=>hit(o,b,0))){const k={w:kd.offsetWidth,h:kd.offsetHeight};const s=resolve(S,k,ctl.girlBox?[ctl.girlBox]:[]);log('monitor','kiddo-moved');
    if(s){fx('popIn');setTimeout(()=>{moveTo(s.p,0);fx('');if(say.classList.contains('on'))placeBubble(null,S.ignore)},300)}else{fx('hidden');if(say.classList.contains('on'))dock()}return}
  if(say.classList.contains('on')&&!say.classList.contains('dock')){const r=say.getBoundingClientRect();const bb={x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};
    if(obs.concat(b?[b]:[]).some(o=>hit(o,bb,0))){log('monitor','bubble-moved');placeBubble(say.dataset.side||null,S.ignore)}}},600);
/* ---------------- Controls: pause + optional voice (kept in sync with the dashboard player) ---------------- */
const pauseBtn=$('#kdPause'),voiceBtn=$('#kdVoice');
const PAUSE_I='<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor"/></svg>',PLAY_I='<svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor"/></svg>';
function setPaused(p){ctl.paused=p;pauseBtn.setAttribute('aria-pressed',p);pauseBtn.querySelector('span').textContent=p?'Resume Kiddo':'Pause Kiddo';pauseBtn.querySelector('i').innerHTML=p?PLAY_I:PAUSE_I;
  document.body.classList.toggle('kd-paused',p);const pl=$('#plPlay');pl&&pl.setAttribute('aria-label',p?'Resume Kiddo':'Pause Kiddo');
  if(p){if(ctl.ac)ctl.ac.abort();hideBubble();fx('hidden');ctl.state='hidden'}else{ctl.scene=null;settle=setTimeout(decide,120)}}
pauseBtn.onclick=()=>setPaused(!ctl.paused);
if(!Voice.can){voiceBtn.hidden=true}
voiceBtn.onclick=()=>{Voice.on=!Voice.on;voiceBtn.setAttribute('aria-pressed',Voice.on);
  voiceBtn.querySelector('i').innerHTML=Voice.on?'<svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5q1.5 2.5 0 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>':'<svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  voiceBtn.querySelector('span').textContent=Voice.on?'Voice on':'Voice off';
  if(Voice.on){Voice.pick();try{const u=new SpeechSynthesisUtterance('');speechSynthesis.speak(u)}catch(e){}} // unlock audio inside the click
  else stopNarration()};
fx('hidden',true);mouth('rest');
window.KZ_decide=decide;
window.KZ_audit=()=>{const S=ctl.scene?cfg(ctl.scene):null;const obs=obstacles(S&&S.ignore).concat(ctl.girlBox?[ctl.girlBox]:[]);const b=kdBox();const out={scene:S&&S.id,state:ctl.state,kiddo:b,hits:[],bubble:null,bhits:[]};
  if(b)obs.forEach(o=>{if(hit(o,b,0))out.hits.push(o)});
  if(say.classList.contains('on')&&!say.classList.contains('dock')){const r=say.getBoundingClientRect();const bb={x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};out.bubble=bb;obs.forEach(o=>{if(hit(o,bb,0))out.bhits.push(o)})}else out.bubble=say.classList.contains('on')?'dock':null;return out};
setTimeout(decide,900);
})();
