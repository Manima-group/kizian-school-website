import asyncio,json,sys
from playwright.async_api import async_playwright
URL='file:///tmp/v11.html'
async def page(b,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text and errs.append(m.text))
    await pg.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in ['unsplash','maps.google','fonts.g']) else r.continue_())
    await pg.goto(URL);await pg.wait_for_timeout(1500);return pg,errs
GIRL='''i=>{const c=document.querySelector('.prog[data-i="'+i+'"]');const p=document.getElementById('picker').getBoundingClientRect();const cr=c.getBoundingClientRect();
 const others=[...document.querySelectorAll('.prog')].filter(x=>x!==c).map(x=>x.getBoundingClientRect());
 const img=document.querySelector('#picker img').getBoundingClientRect();const bub=document.getElementById('pickBubble');const br=bub.getBoundingClientRect();
 const ov=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
 return{feet:Math.round(img.bottom-cr.top),xIn:img.left>=cr.left-2&&img.right<=cr.right+2,overOther:others.some(o=>ov(img,o)),overOwn:Math.round(Math.max(0,img.bottom-cr.top)),bubOnCard:bub.classList.contains('show')&&[c,...document.querySelectorAll('.prog')].some(x=>ov(br,x.getBoundingClientRect())),text:bub.textContent,cols:getComputedStyle(document.getElementById('progGrid')).gridTemplateColumns.split(' ').length}}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        res={}
        for w in [320,360,390,412,430,480,768,1024,1280,1440,1920]:
            h=900 if w>700 else 780
            pg,errs=await page(b,w,h)
            await pg.evaluate("document.querySelector('#programs').scrollIntoView()");await pg.wait_for_timeout(600)
            rows=[]
            for i in [0,1,2,3,4,5,2,0]:
                await pg.evaluate(f"document.querySelector('.prog[data-i=\"{i}\"]').scrollIntoView({{block:'center'}})");await pg.wait_for_timeout(150)
                await pg.click(f'.prog[data-i="{i}"]');await pg.wait_for_timeout(1500)
                r=await pg.evaluate(GIRL,i);r['i']=i;rows.append(r)
            # rapid: last one wins
            for i in [1,4,2,5]: await pg.click(f'.prog[data-i="{i}"]',force=True);await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(1700);rapid=await pg.evaluate(GIRL,5)
            ov=await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
            dup=await pg.evaluate("(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((x,i)=>ids.indexOf(x)!==i)})()")
            frag=await pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.querySelector(h))")
            bad=[r for r in rows if not(abs(r['feet'])<=8 and r['xIn'] and not r['overOther'] and not r['bubOnCard'])]
            res[w]={'cols':rows[0]['cols'],'bad':bad,'rapid_ok':abs(rapid['feet'])<=8 and rapid['xIn'],'rapid_text':rapid['text'],'overflow':ov,'dupIds':dup,'brokenLinks':frag,'errors':errs}
            await pg.screenshot(path=f'/tmp/qa11/girl_{w}.png');await pg.close()
            print(w,json.dumps(res[w])[:600])
        await b.close()
asyncio.run(main())
