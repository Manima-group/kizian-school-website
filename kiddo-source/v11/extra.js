<script>
/* gallery: keyboard support, Escape, arrow keys; demo forms are clearly labelled */
(()=>{const lb=document.getElementById('lb');if(!lb)return;const items=()=>[...document.querySelectorAll('.g-item:not(.hide)')];let cur=-1,opener=null;
const show=i=>{const it=items();if(!it.length)return;cur=(i+it.length)%it.length;const g=it[cur],im=g.querySelector('img');lbImg.src=im?im.src:'';lbImg.alt=im?im.alt:'';lbCap.textContent=(g.querySelector('span')||{}).textContent||''};
document.querySelectorAll('.g-item').forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');const s=g.querySelector('span');s&&g.setAttribute('aria-label','Open photo: '+s.textContent);
  g.addEventListener('click',()=>{opener=g;show(items().indexOf(g));lb.classList.add('open');setTimeout(()=>lbClose.focus(),50)});
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.click()}})});
lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Photo viewer');
const mk=(c,t,l,f)=>{const b=document.createElement('button');b.className='lb-nav '+c;b.textContent=t;b.setAttribute('aria-label',l);b.onclick=e=>{e.stopPropagation();f()};lb.appendChild(b)};
mk('lb-prev','‹','Previous photo',()=>show(cur-1));mk('lb-next','›','Next photo',()=>show(cur+1));
const close=()=>{lb.classList.remove('open');opener&&opener.focus()};
lb.addEventListener('click',e=>{if(e.target===lb||e.target.id==='lbClose')close()});
document.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
const enq=document.getElementById('enq');if(enq){const n=document.createElement('span');n.className='demo-note';n.textContent='Demo form: details are not sent anywhere yet';enq.parentNode.insertBefore(n,enq);
  ["Parent's name","Phone number","Child's name"].forEach((l,i)=>{const f=enq.querySelectorAll('input')[i];f&&f.setAttribute('aria-label',l)});const s=enq.querySelector('select');s&&s.setAttribute('aria-label','Program');const t=enq.querySelector('textarea');t&&t.setAttribute('aria-label','Message');
  enq.onsubmit=e=>{e.preventDefault();enq.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:1.6rem"><h3 style="font-family:DM Serif Display;font-weight:400;font-size:1.6rem">This is a demo form</h3><p>Nothing was sent. To book a visit, please call <a href="tel:+919642582342">96425 82342</a> or <a href="tel:+918106112810">81061 12810</a>.</p></div>'}}
const nw=document.getElementById('news');if(nw){const i=nw.querySelector('input');i&&i.setAttribute('aria-label','Email address');nw.onsubmit=e=>{e.preventDefault();nw.innerHTML='<span style="padding:.7rem 1rem;color:var(--leaf-700);font-weight:600">Demo only: no email was saved.</span>'}}
})();
</script>
