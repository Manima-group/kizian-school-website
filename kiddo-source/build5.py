import sys
s = open(sys.argv[1]).read()
def rep(old, new):
    global s
    assert old in s, 'MISSING: ' + old[:80]
    s = s.replace(old, new, 1)

rep('family=DM+Serif+Display:ital@0;1&family=Figtree', 'family=Caveat:wght@600&family=DM+Serif+Display:ital@0;1&family=Figtree')
rep('</style>', open('/tmp/chars/theme8.css').read() + '\n</style>')

ic = {
 'home':'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
 'about':'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 'programs':'<path d="M4 6c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 7v13"/>',
 'founder':'<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
 'gallery':'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/>',
 'visit':'<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'}
ON = ' class="on"'
names = [('home','Home'),('about','About'),('programs','Classes'),('founder','Founder'),('gallery','Gallery'),('visit','Visit')]
rail = '<nav class="rail" aria-label="Quick sections">' + ''.join(
    f'<a href="#{k}" data-sec="{k}"{ON if k=="home" else ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ic[k]}</svg>{n}</a>' for k, n in names) + '</nav>\n'
rep('<div class="topbanner">', rail + '<div class="topbanner">')

rep('''      <div class="links" id="links">''', '''      <div class="greet"><b>Hello, Parents 👋</b><small>Discover a happy place to learn, play and grow.</small></div>
      <div class="links" id="links">''')
rep('''      <div class="nav-right">''', '''      <div class="nav-right">
        <label class="search-pill"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="siteSearch" type="search" placeholder="Search classes, founder…" aria-label="Search the website"></label>
        <a href="#founder" class="avatar-dot" title="Mrs. Radha Reddy, Founder"><img id="avatarImg" alt="Mrs. Radha Reddy"></a>''')

rep('''        <div><b>4.6★</b><span>Google rating</span></div>
      </div>''', '''        <div><b>4.6★</b><span>Google rating</span></div>
      </div>
      <div class="hero-thumbs" aria-hidden="true"><span><img data-c="girl" alt=""></span><span><img data-c="boy1" alt=""></span><span><img data-c="boy2" alt=""></span><span><img data-c="rg" alt=""></span></div>''')

rep('''    <div class="scene reveal">''', '''    <div class="hero-side reveal">
      <span class="lets-script script">Let's learn!</span>
      <div class="rate-blob"><b>4.6</b><span class="stars">★★★★★</span><small>Google &amp; JustDial<br>📍 Malkajgiri</small></div>
    <div class="scene">''')
rep('''    </div>
  </div>
  <svg class="wave hills-bottom"''', '''    </div>
      <div class="adm-card"><div class="t">Admissions Open <a href="#visit">Enquire →</a></div>
        <div class="row2"><span class="thumb"><img data-c="rg" alt=""></span><div class="meta2"><b>2026–27 Session</b>Play School to Grade 2<br>Mon–Sat · 9 AM – 6 PM</div><a class="go" href="#visit" aria-label="Go to admissions">›</a></div></div>
    </div>
  </div>
  <svg class="wave hills-bottom"''')

rep('<div class="map reveal"><iframe', '<div class="map reveal"><div class="map-label"><b>Find us on the map</b><p>Opp. SBI Bank, Sanjay Nagar, Malkajgiri, Secunderabad 500047</p><a href="https://www.google.com/maps/search/Kidzian+Sanjay+Nagar+Malkajgiri" target="_blank" rel="noopener">View Map →</a></div><iframe')

js = '''
// ===== Theme v8 helpers =====
(function(){
  document.querySelectorAll('img[data-c]').forEach(i=>{if(!i.src&&window.IMG_MAP)i.src=IMG_MAP[i.dataset.c]});
  const fp=document.querySelector('.founder-photo img');const av=document.getElementById('avatarImg');if(fp&&av)av.src=fp.src;
  document.querySelectorAll('.prog').forEach(p=>{const g=document.createElement('span');g.className='go';g.textContent='›';g.setAttribute('aria-hidden','true');p.appendChild(g)});
  // rail highlights the section in view
  const rl=[...document.querySelectorAll('.rail a')];
  const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){rl.forEach(a=>a.classList.toggle('on',a.dataset.sec===e.target.id))}}),{rootMargin:'-45% 0px -50% 0px'});
  rl.forEach(a=>{const t=document.getElementById(a.dataset.sec);t&&ro.observe(t)});
  // search: jump to a class or section
  const q=document.getElementById('siteSearch');
  if(q)q.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const v=q.value.trim().toLowerCase();if(!v)return;
    const progs=[...document.querySelectorAll('.prog')];const hit=progs.find(p=>p.querySelector('h3').textContent.toLowerCase().includes(v));
    if(hit){document.getElementById('programs').scrollIntoView({behavior:'smooth'});setTimeout(()=>hit.click(),700);return}
    const map={founder:'founder',radha:'founder',teacher:'teachers',review:'reviews',gallery:'gallery',photo:'gallery',contact:'visit',admission:'visit',visit:'visit',phone:'visit',about:'about',why:'about'};
    const k=Object.keys(map).find(k=>v.includes(k));if(k)document.getElementById(map[k]).scrollIntoView({behavior:'smooth'});});
})();
'''
idx = s.rindex('</script>')
s = s[:idx] + js + s[idx:]
open(sys.argv[2], 'w').write(s)
print(len(s))
