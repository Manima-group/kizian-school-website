
/* =====================================================================
   KIDDO MASCOT SYSTEM
   - KiddoCharacter: layered rig (body, head, arms) driven by data-pose / data-expr / data-mode / data-fx
   - SceneRegistry: one typed config per website section (below)
   - KiddoController: state machine (idle → entering → speaking → reacting → exiting)
     with a single action queue, cooldowns, debounce for fast scrolling, bidirectional support
   - SpeechBubble: small contextual bubble, auto-dismiss, closable, captions for narration
   - Accessibility: prefers-reduced-motion, pause control, optional muted-by-default narration
   ===================================================================== */
(function(){
/** @typedef {'idle'|'wave'|'bye'|'pointL'|'pointR'|'pointUpL'|'pointUpR'|'clap'|'think'|'excited'|'surprise'|'laugh'|'tilt'|'book'|'dance'|'walk'|'run'} Pose */
/** @typedef {'smile'|'talk'|'laugh'|'happy'|'oh'} Expr */
/** @typedef {'full'|'peek'|'perch'|'hang'} Mode */
/** @typedef {{text:string,pose?:Pose,expr?:Expr,hold?:number,side?:'left'|'right'|'top',onStart?:Function}} Line */
/** @typedef {{id:string,section:string,enter:string,exit:string,mode:Mode,face?:'left'|'right',width?:number,place:(k:{w:number,h:number})=>{x:number,y:number},lines:Line[],revisit:Line[],mobile?:Partial<Scene>}} Scene */

const $=s=>document.querySelector(s);
const R=el=>{const r=el.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height,r:r.left+scrollX+r.width,b:r.top+scrollY+r.height}};
const isMobile=()=>innerWidth<700;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const PROGS=(window.KZ_PROGRAMS||[]);

/* ---------------- Scene registry (all dialogue uses only facts already on the page) ---------------- */
/** @type {Scene[]} */
const SCENES=[
 {id:'hero',section:'#home',mode:'full',enter:'fromLeft',exit:'fromLeft',width:128,
  place:k=>{const s=R($('#home .scene'));return{x:s.x-k.w*0.15,y:s.b-k.h-s.h*0.06}},
  lines:[
   {text:"Hi there! I'm Kiddo. Welcome to Kidzian, where little minds begin their big adventures!",pose:'wave',expr:'happy',side:'top',onStart:()=>kidSay('#trio .lets',"Hi Kiddo! 👋",2600)},
   {text:"Psst… our admissions are open! Tap “Enroll Now” whenever you're ready.",pose:'pointUpL',expr:'smile',side:'top'}],
  revisit:[{text:"Hello again! 😄",pose:'wave',expr:'happy',side:'top'}],
  mobile:{width:84,place:k=>{const s=R($('#home .scene'));return{x:s.x+4,y:s.b-k.h-s.h*0.05}}}},

 {id:'about',section:'#about',mode:'peek',enter:'peekL',exit:'fromBottom',width:150,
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

 {id:'founder',section:'#founder',mode:'perch',enter:'fromRight',exit:'fromRight',width:118,face:'left',
  place:k=>{const c=R($('#founder .founder-card'));return{x:c.r-k.w*1.35,y:c.y-k.h*0.64+6}},
  lines:[
   {text:"Meet the wonderful person behind our Kidzian family!",pose:'pointL',expr:'happy',side:'left'},
   {text:"Mrs. Radha Reddy, our Founder & Director, brings over 15 years in early childhood education.",pose:'pointL',expr:'smile',side:'left'}],
  revisit:[{text:"That's our Radha Ma'am! 💐",pose:'pointL',expr:'happy',side:'left'}]},

 {id:'why',section:'.why',mode:'perch',enter:'fromBottom',exit:'fromBottom',width:104,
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

 {id:'admissions',section:'#visit',mode:'perch',enter:'fromRight',exit:'fromBottom',width:112,face:'left',
  place:k=>{const e=R($('#visit .enquiry'));return{x:e.r-k.w*1.15,y:e.y-k.h*0.64+6}},
  lines:[
   {text:"Ready to begin your little one's adventure? We'd love to welcome you to our Kidzian family!",pose:'pointL',expr:'happy',side:'left'},
   {text:"Have something you'd like to ask? Our Kidzian family is always happy to hear from you!",pose:'wave',expr:'smile',side:'right',
    move:k=>{const c=R($('#visit .visit-card'));return{x:c.x+c.w*0.7-k.w/2,y:c.y-k.h*0.64+6}}}],
  revisit:[{text:"Call 96425 82342 anytime! 📞",pose:'wave',expr:'smile',side:'left'}]},

 {id:'footer',section:'footer',mode:'perch',enter:'fromBottom',exit:'fromBottom',
  width:92,place:k=>{const f=R($('footer'));const c=R($('footer .container'));return{x:c.x+c.w*0.62,y:f.y+14-k.h*0.64}},
  lines:[
   {text:"Thank you for visiting Kidzian! I hope to see you soon!",pose:'bye',expr:'happy',side:'right',hold:4500}],
  revisit:[{text:"Bye-bye! 👋",pose:'bye',expr:'happy',side:'right'}]}
];

/* ---------------- Character element ---------------- */
const kd=$('#kiddo'),rig=kd.querySelector('.kd-rig'),say=$('#kdSay'),sayTxt=say.querySelector('.txt');
const H=w=>w*545/353;
function setChar({pose,expr,mode,face}){if(pose)kd.dataset.pose=pose;if(expr)kd.dataset.expr=expr;if(mode)kd.dataset.mode=mode;if(face!==undefined)kd.classList.toggle('face-left',face==='left')}
function size(w){kd.style.setProperty('--w',w+'px');return{w,h:H(w)}}
function moveTo(p,animate,dur){kd.style.transition=animate?`left ${dur}s cubic-bezier(.45,.05,.4,1),top ${dur}s cubic-bezier(.45,.05,.4,1)`:'none';kd.style.left=Math.round(p.x)+'px';kd.style.top=Math.round(p.y)+'px'}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function fx(name,instant){if(instant){rig.style.transition='none';kd.dataset.fx=name;void rig.offsetWidth;rig.style.transition=''}else kd.dataset.fx=name}

/* ---------------- Speech bubble ---------------- */
let sayTimer=null;
function bubble(text,side){
  const k=kd.getBoundingClientRect();say.dataset.tail={left:'right',right:'left',top:'down'}[side]||'left';
  sayTxt.textContent=text;say.classList.add('on');
  const mob=isMobile();say.classList.toggle('dock',mob);
  if(mob){say.style.left='';say.style.top='';narrate(text);return}
  const b=say.getBoundingClientRect();
  let x,y;
  if(mob||side==='top'){x=k.left+k.width*0.2;y=k.top-b.height-6;say.dataset.tail='down'; if(kd.dataset.mode==='hang'){y=k.bottom+8;say.dataset.tail='up'}}
  else if(side==='left'){x=k.left-b.width-10;y=k.top+k.height*0.08}
  else{x=k.right+10;y=k.top+k.height*0.08}
  x=Math.max(8,Math.min(x,innerWidth-b.width-8));
  if(x+b.width>k.left&&x<k.right&&side!=='top'&&!mob){} // clamp fallback
  say.style.left=(x+scrollX)+'px';say.style.top=(y+scrollY)+'px';
  narrate(text);
}
function hideBubble(){say.classList.remove('on');stopNarration()}
say.querySelector('button').onclick=()=>{hideBubble();ctl.skip=true};

/* ---------------- Optional narration (muted by default, explicit opt-in) ---------------- */
let voiceOn=false;const canSpeak='speechSynthesis' in window;
function narrate(t){if(!voiceOn||!canSpeak)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\s.,!?'’&-]/gu,''));u.pitch=1.5;u.rate=1.02;u.lang='en-IN';speechSynthesis.speak(u)}
function stopNarration(){if(canSpeak)speechSynthesis.cancel()}

/* ---------------- Supporting characters ---------------- */
function kidSay(sel,text,ms){const el=$(sel);if(!el)return;const old=el.dataset.orig||el.textContent;el.dataset.orig=old;const span=el.querySelector('.wave-txt')||el;const prev=span.innerHTML;span.textContent=text;el.classList.add('kid-react');setTimeout(()=>{span.innerHTML=prev;el.classList.remove('kid-react')},ms)}

/* ---------------- Controller (state machine) ---------------- */
const ctl={state:'idle',scene:null,token:0,seen:new Set(),last:{},skip:false,paused:false};
function cfg(s){return isMobile()&&s.mobile?Object.assign({},s,s.mobile):s}
async function play(scene){
  const my=++ctl.token;const S=cfg(scene);
  // exit current
  if(ctl.scene&&ctl.state!=='idle'){ctl.state='exiting';hideBubble();fx(cfg(ctl.scene).exit);await wait(reduced.matches?50:420);if(my!==ctl.token)return}
  ctl.scene=scene;ctl.state='entering';
  const k=size(S.width||110);setChar({pose:'idle',expr:'smile',mode:S.mode,face:S.face||'right'});
  moveTo(S.place(k),false);
  fx(reduced.matches?'hidden':S.enter,true);kd.hidden=false;
  await wait(30);fx('');if(S.enter==='fromLeft'||S.enter==='fromRight')setChar({pose:'walk'});
  await wait(reduced.matches?80:720);if(my!==ctl.token)return;
  const first=!ctl.seen.has(scene.id);ctl.seen.add(scene.id);
  const lines=first?S.lines:S.revisit;
  ctl.state='speaking';
  for(const L of lines){ if(my!==ctl.token)return;
    if(L.move){const p=L.move(k);setChar({pose:'walk',face:p.x<parseFloat(kd.style.left)?'left':'right'});hideBubble();moveTo(p,!reduced.matches,1.3);await wait(reduced.matches?50:1350);if(my!==ctl.token)return}
    setChar({pose:L.pose||'idle',expr:'talk'});L.onStart&&L.onStart();
    bubble(L.text,L.side||'right');
    await wait(Math.min(1800,L.text.length*28));if(my!==ctl.token)return;
    setChar({expr:L.expr||'smile'});
    const hold=L.hold||Math.max(2600,L.text.split(' ').length*300);ctl.skip=false;
    for(let t=0;t<hold&&!ctl.skip;t+=100){await wait(100);if(my!==ctl.token)return}
  }
  hideBubble();ctl.state='idle-in-scene';setChar({pose:'idle',expr:'smile'});
  // short rest, then leave the scene politely
  await wait(lines.length?2200:600);if(my!==ctl.token)return;
  ctl.state='exiting';fx(S.exit);await wait(450);if(my!==ctl.token)return;ctl.state='idle';
}
/* reaction on demand (program cards) */
async function react(lines){
  const sc=SCENES.find(s=>s.id==='programs');
  if(ctl.scene!==sc||ctl.state==='idle'||ctl.state==='exiting'){ctl.seen.add('programs');await playIn(sc)}
  const my=++ctl.token;ctl.state='reacting';
  for(const L of lines){if(my!==ctl.token)return;setChar({pose:L.pose||'pointL',expr:'talk',face:L.face||cfg(sc).face||'left'});L.onStart&&L.onStart();bubble(L.text,isMobile()?'top':'left');
    await wait(Math.min(1800,L.text.length*26));if(my!==ctl.token)return;setChar({expr:L.expr||'smile'});
    const hold=Math.max(3000,L.text.split(' ').length*300);ctl.skip=false;for(let t=0;t<hold&&!ctl.skip;t+=100){await wait(100);if(my!==ctl.token)return}}
  hideBubble();setChar({pose:'idle',expr:'smile',face:cfg(sc).face});ctl.state='idle-in-scene';
}
async function playIn(sc){const S=cfg(sc);const k=size(S.width||110);ctl.scene=sc;setChar({pose:'idle',expr:'smile',mode:S.mode,face:S.face});moveTo(S.place(k),false);fx(S.enter,true);await wait(30);fx('');await wait(600)}
window.KiddoReact=i=>{if(ctl.paused)return;const d=PROGS[i];if(!d)return;
  if(i===0){react([
    {text:"Oh, look at her! She's having so much fun that she's almost forgotten I'm showing you around!",pose:'surprise',expr:'laugh',face:'left',onStart:()=>{const p=$('#picker');p&&p.classList.add('kid-react');$('#pickBubble')&&($('#pickBubble').textContent='Wheee! Hi Kiddo! 🎉');setTimeout(()=>p&&p.classList.remove('kid-react'),1600)}},
    {text:`${d[0]} is for ${d[2]} little ones, ${d[3]}. ${d[1]}`,pose:'pointL',expr:'smile'}]);return}
  react([{text:"Every child learns differently, and that's what makes growing together so exciting!",pose:'clap',expr:'happy'},
         {text:`${d[0]} is for ${d[2]}, ${d[3]}. ${d[1]}`,pose:'pointL',expr:'smile'}]);
};

/* ---------------- Scroll awareness (IntersectionObserver + debounce) ---------------- */
const ratios=new Map();let pick=null;
const io=new IntersectionObserver(es=>{es.forEach(e=>ratios.set(e.target,e.intersectionRatio*Math.min(1,e.intersectionRect.height/innerHeight*2)));
  clearTimeout(pick);pick=setTimeout(choose,320)},{threshold:[0,.15,.3,.45,.6,.8,1]});
const secEls=SCENES.map(s=>$(s.section));secEls.forEach(el=>el&&io.observe(el));
function choose(){if(ctl.paused)return;let best=null,bv=0.12;SCENES.forEach((s,i)=>{const v=ratios.get(secEls[i])||0;if(v>bv){bv=v;best=s}});
  if(!best||best===ctl.scene&&ctl.state!=='idle')return;
  const now=Date.now();if(best===ctl.scene&&now-(ctl.last[best.id]||0)<8000)return; // cooldown
  ctl.last[best.id]=now;play(best)}
addEventListener('resize',()=>{if(!ctl.scene||ctl.state==='idle')return;const S=cfg(ctl.scene);const k=size(S.width||110);moveTo(S.place(k),false);hideBubble()});

/* ---------------- Controls: pause + optional voice ---------------- */
const pauseBtn=$('#kdPause'),voiceBtn=$('#kdVoice');
pauseBtn.onclick=()=>{ctl.paused=!ctl.paused;pauseBtn.setAttribute('aria-pressed',ctl.paused);pauseBtn.querySelector('span').textContent=ctl.paused?'Play Kiddo':'Pause Kiddo';pauseBtn.querySelector('i').innerHTML=ctl.paused?'<svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor"/></svg>':'<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor"/></svg>';
  document.body.classList.toggle('kd-paused',ctl.paused);if(ctl.paused){ctl.token++;hideBubble();fx('hidden')}else{ctl.state='idle';ctl.scene=null;choose()}};
if(!canSpeak)voiceBtn.hidden=true;
voiceBtn.onclick=()=>{voiceOn=!voiceOn;voiceBtn.setAttribute('aria-pressed',voiceOn);voiceBtn.querySelector('i').innerHTML=voiceOn?'<svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5q1.5 2.5 0 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>':'<svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';voiceBtn.querySelector('span').textContent=voiceOn?'Voice on':'Voice off';if(!voiceOn)stopNarration();else if(say.classList.contains('on'))narrate(sayTxt.textContent)};
fx('hidden',true);
})();
