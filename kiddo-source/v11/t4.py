import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':780},reduced_motion='reduce')
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in ['unsplash','maps.google','fonts.g']) else r.continue_())
        await pg.goto('file:///tmp/v11.html');await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelector('#programs').scrollIntoView()");await pg.wait_for_timeout(800)
        await pg.click('.prog[data-i="3"]');await pg.wait_for_timeout(300)
        print('reduced: girl text',await pg.evaluate("document.getElementById('pickBubble').textContent"))
        # mobile nav
        await pg.click('#burger');await pg.wait_for_timeout(300)
        print('nav open',await pg.evaluate("document.getElementById('links').classList.contains('open')"))
        await pg.click('#links a[href=\"#visit\"]');await pg.wait_for_timeout(2500)
        print('visit top under header',await pg.evaluate("Math.round(document.querySelector('#visit').getBoundingClientRect().top)"),'header bottom',await pg.evaluate("Math.round(document.querySelector('header').getBoundingClientRect().bottom)"))
        # search
        await pg.fill('#siteSearch','nursery') if await pg.is_visible('#siteSearch') else None
        # form
        await pg.fill('#enq input >> nth=0','Test');await pg.fill('#enq input >> nth=1','9999999999');await pg.select_option('#enq select',index=1)
        await pg.click('#enq button[type=submit], #enq button');await pg.wait_for_timeout(300)
        print('form:',(await pg.inner_text('#enq'))[:80])
        # lightbox keyboard
        await pg.evaluate("document.querySelector('.g-item').focus()");await pg.keyboard.press('Enter');await pg.wait_for_timeout(200)
        o=await pg.evaluate("document.getElementById('lb').classList.contains('open')");await pg.keyboard.press('ArrowRight');c1=await pg.inner_text('#lbCap');await pg.keyboard.press('Escape')
        print('lightbox open',o,'next caption',c1,'closed',not await pg.evaluate("document.getElementById('lb').classList.contains('open')"))
        # carousel
        await pg.evaluate("document.querySelector('#reviews').scrollIntoView()");await pg.click('#next');await pg.wait_for_timeout(500)
        print('carousel transform',await pg.evaluate("document.getElementById('track').style.transform"))
        print('errors',errs);await b.close()
asyncio.run(main())
