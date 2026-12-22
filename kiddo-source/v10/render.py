import asyncio,glob,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page()
        os.makedirs('png',exist_ok=True)
        for f in sorted(glob.glob('svg/*.svg')):
            s=open(f).read();import re
            w,h=map(int,re.search(r'width="(\d+)" height="(\d+)"',s).groups())
            await pg.set_viewport_size({'width':w,'height':h})
            await pg.set_content(f'<html><body style="margin:0">{s}</body></html>')
            await pg.screenshot(path='png/'+os.path.basename(f)[:-4]+'.png')
        await b.close()
asyncio.run(main())
