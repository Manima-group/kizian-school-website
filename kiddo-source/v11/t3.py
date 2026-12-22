import asyncio,json
from playwright.async_api import async_playwright
STUB='''(()=>{const ev=[];window.SPK=ev;class U{constructor(t){this.text=t}}window.SpeechSynthesisUtterance=U;
 let cur=null,timers=[];const clear=()=>{timers.forEach(clearTimeout);timers=[]};
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Test en-IN Female',lang:'en-IN'}],addEventListener(){},speaking:false,
  speak(u){if(!u.text){return}cur=u;ev.push(['speak',u.text.slice(0,20),performance.now()|0]);
   timers.push(setTimeout(()=>{u.onstart&&u.onstart({})},40));let t=80,i=0;
   u.text.replace(/\\S+/g,(w,idx)=>{timers.push(setTimeout(()=>u.onboundary&&u.onboundary({name:'word',charIndex:idx,charLength:w.length}),t));t+=w.length*70+90;});
   timers.push(setTimeout(()=>{ev.push(['end',performance.now()|0]);u.onend&&u.onend({})},t+100))},
  cancel(){if(cur){clear();const u=cur;cur=null;ev.push(['cancel',performance.now()|0]);u.onerror&&u.onerror({error:'interrupted'})}},pause(){},resume(){}}})})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1440,'height':900});await ctx.add_init_script(STUB)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in ['unsplash','maps.google','fonts.g']) else r.continue_())
        await pg.goto('file:///tmp/v11.html');await pg.wait_for_timeout(800)
        # 1 voice on, record mouth while hero speaks
        await pg.click('#kdVoice');
        await pg.evaluate("window.MO=[];new MutationObserver(()=>MO.push([document.getElementById('kiddo').dataset.mouth,performance.now()|0])).observe(document.getElementById('kiddo'),{attributes:true,attributeFilter:['data-mouth']})")
        await pg.evaluate("window.scrollTo(0,1);window.scrollTo(0,0)");await pg.wait_for_timeout(9000)
        r=await pg.evaluate("({spk:SPK,mo:MO.length,kinds:[...new Set(MO.map(x=>x[0]))],lastMouth:document.getElementById('kiddo').dataset.mouth,log:KZ_LOG.slice(-12)})")
        print('VOICE:',json.dumps(r)[:1500])
        # mouth after end must be rest
        # 2 girl + kiddo: click Grade 2 while in programs
        await pg.evaluate("document.querySelector('#programs').scrollIntoView()");await pg.wait_for_timeout(2500)
        await pg.evaluate("window.T0=performance.now();window.GE=[];document.addEventListener('kz:girl',e=>GE.push([e.detail.phase,performance.now()-T0|0]))")
        await pg.click('.prog[data-i="5"]')
        await pg.wait_for_timeout(300);during=await pg.evaluate("({say:document.getElementById('kdSay').classList.contains('on'),fx:document.getElementById('kiddo').dataset.fx})")
        await pg.wait_for_timeout(3400);after=await pg.evaluate("({GE,say:document.getElementById('kdSay').classList.contains('on'),txt:document.querySelector('#kdSay .txt').textContent,state:KZ_ctl.state,audit:KZ_audit()})")
        print('GIRL during jump: kiddo bubble on=',during,' after:',json.dumps(after)[:700])
        # 3 fast scroll top->bottom, then check only one scene, no stale bubble
        await pg.evaluate("window.scrollTo(0,0)");await pg.wait_for_timeout(1500)
        await pg.evaluate("KZ_LOG.length=0")
        for y in range(0,9000,600):
            await pg.evaluate(f"window.scrollTo(0,{y})");await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(2500)
        print('FAST:',await pg.evaluate("KZ_LOG.filter(x=>/^(decide|scene)/.test(x))"))
        # 4 backward: revisit short line
        await pg.evaluate("document.querySelector('#about').scrollIntoView()");await pg.wait_for_timeout(2500)
        await pg.wait_for_timeout(1500);print('BACK:',await pg.evaluate("({on:document.getElementById('kdSay').classList.contains('on'),log:KZ_LOG.filter(x=>/^(decide|scene)/.test(x)).slice(-3),txt:document.querySelector('#kdSay .txt').textContent})"))
        # 5 pause/resume
        await pg.click('#kdPause');await pg.wait_for_timeout(500)
        pz=await pg.evaluate("({fx:document.getElementById('kiddo').dataset.fx,say:document.getElementById('kdSay').classList.contains('on'),spk:SPK.slice(-1)})")
        await pg.evaluate("document.querySelector('#founder').scrollIntoView()");await pg.wait_for_timeout(1500)
        still=await pg.evaluate("document.getElementById('kiddo').dataset.fx")
        await pg.click('#kdPause');await pg.wait_for_timeout(2500)
        rs=await pg.evaluate("({scene:KZ_ctl.scene&&KZ_ctl.scene.id,state:KZ_ctl.state})")
        print('PAUSE:',pz,'while paused fx=',still,'RESUME:',rs)
        print('errors',errs)
        await b.close()
asyncio.run(main())
