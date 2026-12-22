"""v10 recolour: shift the page's greens to the reference's navy/blue, green-tinted whites to cream. Input /tmp/v9.html -> /tmp/v10.html"""
import re,colorsys,sys
s=open(sys.argv[1] if len(sys.argv)>1 else '/tmp/v9.html').read()
def conv(r,g,b):
    h,l,sat=colorsys.rgb_to_hls(r/255,g/255,b/255);deg=h*360
    if sat<.06 or not (70<=deg<=200) or (r,g,b)==(0x25,0xd3,0x66): return None
    if l>.86: h2,s2=38/360,min(.45,sat+.1)
    else: h2,s2=212/360,min(.75,max(.4,sat*1.15))
    r2,g2,b2=colorsys.hls_to_rgb(h2,l,s2);return round(r2*255),round(g2*255),round(b2*255)
def hexsub(m):
    x=m.group(0)[1:]
    if len(x)==3: x=''.join(c*2 for c in x)
    c=conv(int(x[0:2],16),int(x[2:4],16),int(x[4:6],16))
    return m.group(0) if c is None else '#%02x%02x%02x'%c
def rgbasub(m):
    c=conv(int(m.group(1)),int(m.group(2)),int(m.group(3)))
    return m.group(0) if c is None else f'rgba({c[0]},{c[1]},{c[2]},{m.group(4)})'
def recolor(t):
    t=re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])',hexsub,t)
    return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([.\d]+)\)',rgbasub,t)
# split out pieces we must not touch: base64 data, scripts, Kiddo's own svg
keep=re.compile(r'data:image/[a-z+]+;base64,[A-Za-z0-9+/=]+|<script\b.*?</script>|<svg class="kd-svg".*?</svg>',re.S)
out=[];pos=0
for m in keep.finditer(s):
    out.append(recolor(s[pos:m.start()]));out.append(m.group(0));pos=m.end()
out.append(recolor(s[pos:]));s=''.join(out)
css=open('/tmp/v9/theme10.css').read();i=s.rindex('</style>');s=s[:i]+css+s[i:]
open('/tmp/v10.html','w').write(s);print(len(s))
