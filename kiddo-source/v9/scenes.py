import random
R=random.Random(7)
def flowers(n,x0,x1,y0,y1,cols,rmin=5,rmax=10):
    out=[]
    for _ in range(n):
        x=R.uniform(x0,x1);y=R.uniform(y0,y1);r=R.uniform(rmin,rmax)*(0.6+0.8*(y-y0)/max(1,(y1-y0)))
        c=R.choice(cols)
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{c}"/>')
        if R.random()<.5: out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r*.35:.1f}" fill="#f7d35a"/>')
    return ''.join(out)
def grass(n,x0,x1,y0,y1,cols):
    o=[]
    for _ in range(n):
        x=R.uniform(x0,x1);y=R.uniform(y0,y1);h=R.uniform(10,26)*(0.5+(y-y0)/max(1,(y1-y0)));c=R.choice(cols)
        o.append(f'<path d="M{x:.0f} {y:.0f} q{R.uniform(-6,6):.0f} {-h/2:.0f} {R.uniform(-8,8):.0f} {-h:.0f}" stroke="{c}" stroke-width="{R.uniform(2,4):.1f}" fill="none" stroke-linecap="round"/>')
    return ''.join(o)
def cloud(cx,cy,s,c="#fffdf6",sh="#dfeee6"):
    parts=[(0,0,1),(-.9,.2,.7),(.9,.25,.75),(-.4,-.45,.75),(.45,-.35,.8),(1.6,.4,.5),(-1.6,.45,.5)]
    a=''.join(f'<circle cx="{cx+dx*s:.0f}" cy="{cy+dy*s+8:.0f}" r="{r*s:.0f}" fill="{sh}"/>' for dx,dy,r in parts)
    b=''.join(f'<circle cx="{cx+dx*s:.0f}" cy="{cy+dy*s:.0f}" r="{r*s*.95:.0f}" fill="{c}"/>' for dx,dy,r in parts)
    return a+b
def tree(x,y,s,c1="#5f9a6c",c2="#7db57f",c3="#a6d08f",trunk="#7a5a40"):
    o=f'<path d="M{x-9*s} {y} L{x-5*s} {y-150*s} L{x+5*s} {y-150*s} L{x+9*s} {y}Z" fill="{trunk}"/><path d="M{x} {y-90*s} l{-22*s} {-30*s}M{x} {y-110*s} l{20*s} {-26*s}" stroke="{trunk}" stroke-width="{5*s}" stroke-linecap="round"/>'
    for dx,dy,r,c in [(0,-150,60,c1),(-38,-120,42,c1),(38,-118,44,c1),(-14,-170,46,c2),(22,-150,40,c2),(-28,-140,30,c3),(10,-186,26,c3)]:
        o+=f'<circle cx="{x+dx*s:.0f}" cy="{y+dy*s:.0f}" r="{r*s:.0f}" fill="{c}"/>'
    return o
def house(x,y,s):
    return f'''<g transform="translate({x} {y}) scale({s})">
<rect x="-150" y="-170" width="300" height="170" fill="#fbf8ee"/><rect x="-150" y="-170" width="300" height="170" fill="none" stroke="#c9d8bf" stroke-width="6"/>
<path d="M-180 -160 L0 -300 L180 -160Z" fill="#4f8c63"/><path d="M-180 -160 L0 -300 L0 -280 L-160 -152Z" fill="#6aa97a"/>
<path d="M-120 -150 L0 -245 L120 -150Z" fill="#fbf8ee"/>
<path d="M0 -175c-10-8-22-16-22-28a11 11 0 0 1 22-5 11 11 0 0 1 22 5c0 12-12 20-22 28z" fill="#e27a74"/>
<path d="M-30 0v-80a30 30 0 0 1 60 0v80z" fill="#d9a777"/><circle cx="18" cy="-40" r="4" fill="#8a5a33"/>
<rect x="-125" y="-130" width="60" height="55" rx="28" fill="#cfe6f0" stroke="#9cc3a4" stroke-width="6"/><rect x="65" y="-130" width="60" height="55" rx="28" fill="#cfe6f0" stroke="#9cc3a4" stroke-width="6"/>
<path d="M-150 0h300" stroke="#b9c9ad" stroke-width="8"/>
<rect x="-110" y="-20" width="50" height="20" rx="10" fill="#f2a6b0"/><rect x="60" y="-20" width="50" height="20" rx="10" fill="#f2a6b0"/>
</g>'''
def wrap(w,h,body,defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>'
SKY='''<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3d6"/><stop offset=".55" stop-color="#e3f3e6"/><stop offset="1" stop-color="#fbf6df"/></linearGradient>
<radialGradient id="glow" cx=".78" cy=".22" r=".5"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient>'''
PET=["#ffffff","#f6b3c0","#f7d35a","#fbe9ef","#e98f9c","#c7b6ea"]
GR=["#5c9a63","#78b46e","#93c77d","#4d8858"]
def hero(w=1600,h=1000):
    b=f'<rect width="{w}" height="{h}" fill="url(#sky)"/><rect width="{w}" height="{h}" fill="url(#glow)"/>'
    b+=cloud(980,170,70)+cloud(1380,120,52)+cloud(260,640,0)  # none left (copy area)
    b+=cloud(720,90,40,"#fffdf6","#e6f2ea")
    b+=f'<path d="M0 560 C200 500 380 520 560 545 C760 470 980 470 1180 520 C1350 480 1480 470 1600 500 V1000 H0Z" fill="#a9cfc0"/>'
    b+=f'<path d="M0 610 C260 560 420 600 640 600 C860 560 1100 560 1300 590 C1450 570 1540 560 1600 570 V1000 H0Z" fill="#9cc79a"/>'
    b+=tree(1480,640,1.05)
    b+=house(1180,700,0.95)
    b+=tree(900,690,1.15)
    b+=f'<path d="M0 690 C300 650 560 690 820 700 C1060 690 1300 660 1600 680 V1000 H0Z" fill="#86bd73"/>'
    b+=f'<path d="M1140 700 C1100 800 980 900 860 1000 H1080 C1150 900 1190 800 1200 700Z" fill="#efe2c2"/>'
    b+='<g stroke="#fbf8ee" stroke-width="8" stroke-linecap="round">'+''.join(f'<path d="M{x} 760v-50"/>' for x in range(1260,1600,46))+'<path d="M1240 720h360M1240 745h360"/></g>'
    b+=f'<path d="M0 820 C320 770 620 800 900 830 C1180 860 1400 820 1600 800 V1000 H0Z" fill="#6fae62"/>'
    b+=grass(500,0,1600,700,1000,GR)+flowers(260,0,1600,720,1000,PET)
    b+=f'<g>{flowers(90,1300,1600,640,780,PET,6,12)}</g>'
    return wrap(w,h,b,SKY)
def sky(w=700,h=700):
    d=SKY+'<radialGradient id="sun" cx=".62" cy=".32" r=".38"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#fde7a2" stop-opacity=".7"/><stop offset="1" stop-color="#fde7a2" stop-opacity="0"/></radialGradient>'
    b=f'<rect width="{w}" height="{h}" fill="#bfe3d6"/><rect width="{w}" height="{h}" fill="url(#sun)"/>'
    b+='<g stroke="#f7cf55" stroke-width="10" stroke-linecap="round">'+''.join(f'<path d="M{430+120*c:.0f} {225+120*s:.0f} L{430+165*c:.0f} {225+165*s:.0f}"/>' for c,s in [(1,0),(0,1),(-1,0),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7)])+'</g>'
    b+='<circle cx="430" cy="225" r="95" fill="#f8d45b"/><circle cx="405" cy="200" r="55" fill="#fbe387"/>'
    b+=cloud(170,470,75)+cloud(560,560,62)+cloud(330,620,70,"#fffdf6","#d8ece2")
    b+=f'<path d="M0 640 C150 600 300 630 450 620 C560 610 640 600 700 610 V700 H0Z" fill="#9cc79a"/>'
    return wrap(w,h,b,d)
def card(kind,w=640,h=440):
    b=f'<rect width="{w}" height="{h}" fill="url(#sky)"/>'
    b+=cloud(120,90,40)+cloud(520,70,34)
    if kind==0:   # play school: meadow, swing, balloons
        b+=f'<path d="M0 260 C200 220 420 240 640 230 V440 H0Z" fill="#a6d08f"/>'+tree(520,300,.8)
        b+='<path d="M110 300 L160 120 L210 300M330 300 L280 120M160 120 H290" stroke="#c98a5b" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M200 128v110M250 128v110" stroke="#8a6a4a" stroke-width="4"/><rect x="190" y="235" width="70" height="12" rx="5" fill="#e27a74"/>'
        for x,c in [(420,"#f6b3c0"),(460,"#f7d35a"),(395,"#a7d3f0")]: b+=f'<ellipse cx="{x}" cy="120" rx="24" ry="30" fill="{c}"/><path d="M{x} 150 q-10 60 10 130" stroke="#999" stroke-width="2" fill="none"/>'
    if kind==1:   # nursery: paint easel & flowers
        b+=f'<path d="M0 280 C220 250 420 270 640 250 V440 H0Z" fill="#9cc79a"/>'+tree(90,300,.75)
        b+='<path d="M300 330 L360 110 L420 330M360 110 v220" stroke="#b07a4f" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="290" y="130" width="140" height="120" rx="8" fill="#fffaf0" stroke="#d7c3a3" stroke-width="6"/><circle cx="330" cy="170" r="18" fill="#f6b3c0"/><circle cx="380" cy="165" r="16" fill="#f7d35a"/><path d="M310 230 q40-50 100-20" stroke="#6aa97a" stroke-width="10" fill="none"/><circle cx="400" cy="205" r="14" fill="#a7d3f0"/>'
    if kind==2:   # junior kg: garden, plants, watering can
        b+=f'<path d="M0 250 C200 230 420 260 640 240 V440 H0Z" fill="#93c77d"/>'+tree(560,280,.8)
        for x in range(80,460,70): b+=f'<path d="M{x} 330 v-70" stroke="#4f8c63" stroke-width="6"/><ellipse cx="{x-14}" cy="275" rx="20" ry="10" fill="#6aa97a"/><ellipse cx="{x+14}" cy="262" rx="20" ry="10" fill="#7db57f"/><circle cx="{x}" cy="250" r="12" fill="{R.choice(PET)}"/>'
        b+='<rect x="40" y="320" width="460" height="40" rx="12" fill="#b9845a"/>'
    if kind==3:   # senior kg: books, abc blocks, tree
        b+=f'<path d="M0 270 C220 240 420 260 640 240 V440 H0Z" fill="#a6d08f"/>'+tree(110,290,.85)
        for i,(x,c,l) in enumerate([(300,"#f6b3c0","A"),(370,"#f7d35a","B"),(440,"#a7d3f0","C"),(335,"#b6dca0","1")]):
            y=310 if i<3 else 240
            b+=f'<rect x="{x}" y="{y}" width="66" height="66" rx="10" fill="{c}" stroke="#fff" stroke-width="5"/><text x="{x+33}" y="{y+48}" font-size="44" font-family="Georgia" font-weight="700" text-anchor="middle" fill="#3f6b4c">{l}</text>'
    b+=grass(160,0,w,300,h,GR)+flowers(60,0,w,330,h,PET)
    return wrap(w,h,b,SKY)
def quote(w=1100,h=560):
    b=f'<rect width="{w}" height="{h}" fill="url(#sky)"/>'+cloud(820,110,50)+cloud(1040,170,36)
    b+=f'<path d="M0 360 C260 330 520 350 760 340 C900 335 1000 320 1100 330 V560 H0Z" fill="#a9cfc0"/>'
    b+=f'<path d="M560 560 V300 Q560 250 610 250 H1100 V560Z" fill="#fbf8ee"/><path d="M560 300 H1100" stroke="#e8e0c8" stroke-width="10"/>'
    b+='<path d="M700 520 v-110 M820 520 v-110 M690 410 h140" stroke="#4f8c63" stroke-width="12" stroke-linecap="round"/><ellipse cx="760" cy="410" rx="90" ry="18" fill="#6aa97a"/>'
    b+='<path d="M745 392 q-10-40 15-60 q25 20 15 60z" fill="#f6b3c0"/><rect x="740" y="380" width="40" height="24" rx="6" fill="#a7d3f0"/>'
    b+=tree(1060,330,1.0)+tree(980,300,.6,"#6aa56f","#8bc07f","#b2d79a")
    b+=flowers(70,600,1100,470,560,PET)+grass(80,0,560,380,560,GR)+flowers(40,0,560,420,560,PET)
    b+='<path d="M1000 0 q60 80 100 60 V0z" fill="#7db57f"/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="26" ry="11" transform="rotate({a} {x} {y})" fill="{c}"/>' for x,y,a,c in [(1030,30,30,"#5f9a6c"),(1070,70,-20,"#7db57f"),(990,60,50,"#4d8858"),(1080,20,10,"#93c77d"),(1040,100,-40,"#5f9a6c")])
    return wrap(w,h,b,SKY)
def mapimg(w=900,h=520):
    b=f'<rect width="{w}" height="{h}" fill="#cfe8d4"/>'
    b+='<g fill="none" stroke="#fffdf6" stroke-linecap="round">'
    for d,sw in [("M-20 140 C200 120 400 170 920 150",26),("M-20 380 C250 360 520 420 920 380",22),("M300 -20 C320 160 280 340 330 540",24),("M640 -20 C620 200 680 360 650 540",18),("M0 260 H920",12),("M480 -20 V540",12)]:
        b+=f'<path d="{d}" stroke-width="{sw}"/>'
    b+='</g>'
    for _ in range(26):
        x=R.uniform(0,w);y=R.uniform(0,h);b+=f'<rect x="{x:.0f}" y="{y:.0f}" width="{R.uniform(40,90):.0f}" height="{R.uniform(30,60):.0f}" rx="10" fill="{R.choice(["#a9d3b4","#9cc7a6","#e9f4ea","#bfe0c8","#f3e7c9"])}"/>'
    b+='<circle cx="160" cy="430" r="70" fill="#9cc79a"/><circle cx="780" cy="80" r="60" fill="#9cc79a"/><path d="M560 470 q80-50 160 -10 q60 40 160 0 V520 H560z" fill="#a7d3f0"/>'
    b+=''.join(tree(x,y,.35) for x,y in [(140,450),(190,440),(770,100),(810,95)])
    b+='<path d="M200 300 C300 260 420 320 520 250" stroke="#4f8c63" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>'
    return wrap(w,h,b)
if __name__=='__main__':
    import os
    os.makedirs('svg',exist_ok=True)
    open('svg/hero.svg','w').write(hero());open('svg/sky.svg','w').write(sky())
    for i in range(4): open(f'svg/card{i}.svg','w').write(card(i))
    open('svg/quote.svg','w').write(quote());open('svg/map.svg','w').write(mapimg())
