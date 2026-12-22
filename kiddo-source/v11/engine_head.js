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
