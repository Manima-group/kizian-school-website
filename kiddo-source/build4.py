import re, base64, sys
s = open(sys.argv[1]).read()
def sub(pat, new, flags=re.S, count=1):
    global s
    s2, n = re.subn(pat, new, s, count=count, flags=flags)
    assert n, 'NO MATCH: ' + pat[:70]
    s = s2
def rep(old, new):
    global s
    assert old in s, 'MISSING: ' + old[:70]
    s = s.replace(old, new, 1)

# 1. remove guided-tour CSS, markup and JS
sub(r'/\* ===== Kiddo, the walking tour guide ===== \*/.*?\.g-card p\{font-size:\.8rem;min-height:4\.4em\}\}', '')
sub(r'<div class="kiddo" id="kiddo">.*?<div class="g-dots" id="gDots"></div>\n  </div>\n</div>\n', '')
sub(r'// ===== Kiddo: walking tour guide =====.*?(?=// hero "Let\'s go" letters)', '')
sub(r'<div class="k-spot[^"]*" data-step="\d" aria-hidden="true"></div>', '', count=0)
# 2. declutter supporting actors (Kiddo now owns these moments)
for pat in [r'\s*<div class="actor runner" id="runner">[^\n]*?</div>', r'\s*<div class="actor greeter">[^\n]*?alt=""></div>',
            r'\s*<div class="actor cheer c1">.*?<img data-c="girl" alt=""></div>', r'\s*<div class="actor cheer c2">.*?<img data-c="boy1" alt=""></div>',
            r'\s*<div class="actor arrive a1">[^\n]*?alt=""></div>', r'\s*<div class="actor arrive a2">[^\n]*?alt=""></div>']:
    sub(pat, '')
sub(r"// hero trio runs off \+ about runner crosses with scroll\n.*?addEventListener\('scroll',onScroll,\{passive:true\}\);onScroll\(\);\n", "const trio=document.getElementById('trio');\n")
# 3. Kiddo CSS
rep('</style>', open('/tmp/chars/kiddo.css').read() + '\n</style>')
# 4. Kiddo markup (single character instance), bubble, controls
b = lambda p: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
svg = open('/tmp/chars/kiddo_svg.html').read().replace('__BODY__', b('/tmp/chars/k_body.webp')).replace('__HEAD__', b('/tmp/chars/k_head.webp'))
markup = f'''<!-- ===== Kiddo, the Kidzian mascot ===== -->
<div class="kd" id="kiddo" data-pose="idle" data-expr="smile" data-mode="full" data-fx="hidden" role="img" aria-label="Kiddo, the Kidzian mascot">
  <div class="kd-rig">{svg}</div>
</div>
<div class="kd-say" id="kdSay" role="status" aria-live="polite"><span class="who">Kiddo</span><span class="txt"></span><button type="button" aria-label="Close Kiddo's message">×</button></div>
<div class="kd-controls" role="group" aria-label="Kiddo mascot controls">
  <button type="button" id="kdPause" aria-pressed="false"><i aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor"/></svg></i><span>Pause Kiddo</span></button>
  <button type="button" id="kdVoice" aria-pressed="false" title="Kiddo's voice is off by default. Turn it on to hear him (captions stay on screen)."><i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></i><span>Voice off</span></button>
</div>
'''
rep('<div class="flash" id="flash"></div>', markup + '<div class="flash" id="flash"></div>')
# 5. Kiddo engine + hooks
js = open('/tmp/chars/kiddo.js').read()
hook = '''
// ===== Kiddo mascot engine =====
window.KZ_PROGRAMS=P;
document.querySelectorAll('.prog').forEach(p=>p.addEventListener('click',()=>window.KiddoReact&&KiddoReact(+p.dataset.i)));
'''
idx = s.rindex('</script>')
s = s[:idx] + hook + js + s[idx:]
# call-fab moves right so it never collides with Kiddo's controls (already right). Move hero fixes:
open(sys.argv[2], 'w').write(s)
print(len(s))
