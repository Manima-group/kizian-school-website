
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
