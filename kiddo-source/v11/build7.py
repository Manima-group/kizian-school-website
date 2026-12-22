"""v11: coordinated character engine, girl jump fix, collision-safe placement, lip sync to speech events. base/index-v10.html -> kiddo-source/build/index-v11.html"""
from pathlib import Path
HERE=Path(__file__).resolve().parent;OUT=HERE.parent/'build/index-v11.html'
s=(HERE/'base/index-v10.html').read_text(encoding='utf-8')
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a));s=s.replace(a,b)
# 1 old engine out, new engine + girl controller in
a=s.find('/* =====================================================================\n   KIDDO MASCOT SYSTEM');e="fx('hidden',true);\n})();";b=s.find(e,a)+len(e)
s=s[:a]+(HERE/'picker.js').read_text(encoding='utf-8')+'\n'+(HERE/'kiddo2.js').read_text(encoding='utf-8')+s[b:]
rep("document.querySelectorAll('.prog').forEach(p=>p.addEventListener('click',()=>window.KiddoReact&&KiddoReact(+p.dataset.i)));","")
a=s.find('// programs: girl hops to chosen class');e="addEventListener('resize',()=>movePicker(document.querySelector('.prog.active')));";b=s.find(e)+len(e);s=s[:a]+s[b:]
# 2 girl markup: separate position / facing / squash layers
rep('<div class="actor picker" id="picker"><div class="bubble show" id="pickBubble">I\'m in Play School!</div><img data-c="girl" alt=""></div>',
    '<div class="actor picker" id="picker" aria-hidden="true"><div class="bubble" id="pickBubble">I\'m in Play School! 🧸</div><div class="pk-flip"><img data-c="girl" alt=""></div></div>')
# 3 extra mouth shapes for visemes
rep('<ellipse class="m oh" cx="142" cy="174" rx="5.5" ry="7" fill="#8c2f35"/>','<ellipse class="m oh" cx="142" cy="174" rx="5.5" ry="7" fill="#8c2f35"/>'
 '<path class="m mbp" d="M134 170 Q142 172.5 150 170" stroke="#7a2e2e" stroke-width="3" fill="none" stroke-linecap="round"/>'
 '<g class="m ee"><path d="M131 167 Q142 165 153 167 Q151 175 142 175.5 Q133 175 131 167Z" fill="#8c2f35"/><path d="M132.5 167.2 Q142 165.8 151.5 167.2 L151 169.5 Q142 168.6 133 169.5Z" fill="#fff"/></g>'
 '<g class="m fv"><path d="M134 168 Q142 167 150 168 Q149 175 142 175 Q135 175 134 168Z" fill="#8c2f35"/><path d="M135 168 Q142 167.3 149 168 L148.5 171 Q142 170.3 135.5 171Z" fill="#fff"/><path d="M136 173.5 Q142 171.5 148 173.5" stroke="#c96a6a" stroke-width="2" fill="none"/></g>'
 '<path class="m cons" d="M135 168 Q142 167 149 168 Q148 174 142 174 Q136 174 135 168Z" fill="#8c2f35"/>')
rep('data-pose="idle" data-expr="smile" data-mode="full" data-fx="hidden"','data-pose="idle" data-expr="smile" data-mouth="rest" data-mode="full" data-fx="hidden"')
# 4 css + extras
i=s.rindex('</style>');s=s[:i]+(HERE/'theme11.css').read_text(encoding='utf-8')+s[i:]
i=s.rindex('</body>');s=s[:i]+(HERE/'extra.js').read_text(encoding='utf-8')+s[i:]
OUT.parent.mkdir(exist_ok=True);OUT.write_text(s,encoding='utf-8');print(len(s))
