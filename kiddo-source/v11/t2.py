import asyncio,json,sys
from playwright.async_api import async_playwright
SECS=['#home','#about','.approach','#programs','#founder','.why','#teachers','#reviews','#gallery','#visit','footer']
async def run(w,h,shots):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in ['unsplash','maps.google','fonts.g']) else r.continue_())
        await pg.goto('file:///tmp/v11.html');await pg.wait_for_timeout(1200)
        out=[]
        for s in SECS:
            await pg.evaluate(f"(()=>{{const el=document.querySelector('{s}');const hb=document.querySelector('header').getBoundingClientRect().bottom;window.scrollTo(0,el.getBoundingClientRect().top+scrollY-hb-10)}})()")
            worst=None
            for t in range(6):
                await pg.wait_for_timeout(700)
                a=await pg.evaluate("KZ_audit()")
                if a['hits'] or a['bhits']: worst=a
                if t==3 and shots: await pg.screenshot(path=f'/tmp/qa11/s_{w}_{s.strip("#.")}.png')
            last=await pg.evaluate("KZ_audit()")
            out.append((s,last['scene'],last['state'],'HITS' if worst else 'clear',(worst or {}).get('hits',[])[:2],(worst or {}).get('bhits',[])[:2]))
        log=await pg.evaluate("(window.KZ_LOG||[]).filter(x=>x.startsWith('scene')).join(' | ')")
        print(w,'errors',errs);[print('  ',o) for o in out];print('  log:',log[:900])
        await b.close()
w,h=int(sys.argv[1]),int(sys.argv[2]);asyncio.run(run(w,h,len(sys.argv)>3))
