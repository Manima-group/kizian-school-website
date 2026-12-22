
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
