"""v9: replace the v8 hero with the reference-style dashboard. Input: index-v8.html -> /tmp/v9.html"""
import base64,re,sys
src=sys.argv[1] if len(sys.argv)>1 else '/mnt/project-files/kidzian-demo/index-v8.html'
s=open(src).read()
def uri(n):return 'data:image/webp;base64,'+base64.b64encode(open(f'/tmp/v9/out_{n}.webp','rb').read()).decode()
dash=open('/tmp/v9/dash.html').read()
for n in ['hero','sky','card0','card1','card2','card3','quote','map']: dash=dash.replace(f'@@{n}@@',uri(n))
a=s.index('<section class="hero" id="home">');b=s.index('</section>',a)+len('</section>')
s=s[:a]+dash.strip()+s[b:]
css=open('/tmp/v9/theme9.css').read()
i=s.index('</style>');s=s[:i]+css+s[i:]
# Kiddo: hero scene anchors on the new blob, stands right of the running kids
old_d="place:k=>{const s=R($('#home .scene'));return{x:s.x-k.w*0.15,y:s.b-k.h-s.h*0.06}}"
old_m="place:k=>{const s=R($('#home .scene'));return{x:s.x+4,y:s.b-k.h-s.h*0.05}}"
assert s.count(old_d)==1 and s.count(old_m)==1
s=s.replace(old_d,"place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.71,y:s.b-k.h-s.h*0.05}}")
s=s.replace(old_m,"place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.66,y:s.b-k.h-s.h*0.04}}")
js=r'''<script>
(()=>{const $=q=>document.querySelector(q);
// class cards open that class in the Programs section
document.querySelectorAll('.pop-card').forEach(c=>c.addEventListener('click',e=>{const i=c.dataset.i;setTimeout(()=>{const p=document.querySelector('.prog[data-i="'+i+'"]');p&&p.click()},650)}));
// player bar: section steps, pause/resume Kiddo, scroll progress
const secs=[['#home','Home'],['#about','About us'],['#programs','Our Programs'],['#founder','Our Founder'],['#reviews','Parent reviews'],['#gallery','Gallery'],['#visit','Visit us']].filter(x=>$(x[0]));
const cur=()=>{let k=0;secs.forEach((x,i)=>{if($(x[0]).getBoundingClientRect().top<innerHeight*.4)k=i});return k};
const go=i=>{i=Math.max(0,Math.min(secs.length-1,i));$(secs[i][0]).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
$('#plPrev').onclick=()=>go(cur()-1);$('#plNext').onclick=()=>go(cur()+1);
$('#plPlay').onclick=()=>{const p=$('#kdPause');p&&p.click();$('#plPlay').setAttribute('aria-label',document.body.classList.contains('kd-paused')?'Resume Kiddo':'Pause Kiddo')};
const upd=()=>{const h=document.documentElement;$('#plBar').style.width=(100*scrollY/Math.max(1,h.scrollHeight-innerHeight))+'%';$('#plSec').textContent='Your Kidzian guide · '+secs[cur()][1]};
addEventListener('scroll',upd,{passive:true});upd();
})();
</script>'''
i=s.rindex('</body>');s=s[:i]+js+s[i:]
open('/tmp/v9.html','w').write(s);print(len(s))
