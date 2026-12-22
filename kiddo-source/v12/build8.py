"""v12: full-bleed painted home canvas. kiddo-source/build/index-v11.html -> index.html at the repository root"""
import base64
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
s=(HERE.parent/'build/index-v11.html').read_text(encoding='utf-8')
def uri(n):return 'data:image/webp;base64,'+base64.b64encode((HERE/f'images/out_{n}.webp').read_bytes()).decode()
h=(HERE/'hero.html').read_text(encoding='utf-8')
for n in ['herowide','card0','card1','card2','card3']:h=h.replace(f'@@{n}@@',uri(n))
a=s.index('<section class="hero dash-hero" id="home">');b=s.index('<div class="pop reveal">',a)
s=s[:a]+h+'\n  '+s[b:]
def rep(x,y):
    global s
    assert s.count(x)==1,x[:70];s=s.replace(x,y)
rep("place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.71,y:s.b-k.h-s.h*0.05}}","place:k=>{const s=R($('#home .cv-stage'));return{x:s.x+s.w*0.66,y:s.b-k.h-18}}")
rep("place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.66,y:s.b-k.h-s.h*0.04}}","place:k=>{const s=R($('#home .cv-stage'));return{x:s.x+s.w*0.70,y:s.b-k.h-10}}")
rep("ignore:['#home .dh-img','#home .dh'],","ignore:['#home .cv-bg'],")
rep("if(el.closest('.reveal:not(.in)'))b.y-=36;","if(el.closest('.reveal:not(.in)')){b.y-=36;b.h+=36}")
rep("const PROTECT='.ic,","const PROTECT='.glass,.ic,")
i=s.rindex('</style>');s=s[:i]+(HERE/'theme12.css').read_text(encoding='utf-8')+s[i:]
js="""<script>
/* the canvas starts at the very top of the page, under the floating banner and header */
(()=>{const h=document.querySelector('.cv-hero');if(!h)return;const set=()=>{h.style.setProperty('--chrome','0px');const t=h.getBoundingClientRect().top+scrollY;h.style.setProperty('--chrome',Math.round(t)+'px')};set();addEventListener('resize',set);addEventListener('load',set);document.fonts&&document.fonts.ready.then(set)})();
</script>"""
i=s.rindex('</body>');s=s[:i]+js+s[i:]
(ROOT/'index.html').write_text(s,encoding='utf-8');print(len(s))
