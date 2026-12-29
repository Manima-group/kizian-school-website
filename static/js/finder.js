// Admissions page: suggests a class from the child's age today. The date never leaves the device.
(() => {
  const form = document.getElementById('finder'), out = document.getElementById('finderOut'), dob = document.getElementById('dob');
  const classes = JSON.parse(form.dataset.classes); // youngest first
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  dob.max = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const [y, m, d] = dob.value.split('-').map(Number);
    let age = now.getFullYear() - y;
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
    const fit = classes.filter(c => c.from_age <= age).pop(), oldest = classes[classes.length - 1];
    out.replaceChildren();
    const say = (tag, text) => { const el = document.createElement(tag); el.textContent = text; out.append(el); return el; };
    if (!fit) { say('b', 'A little too young for now'); say('p', `${classes[0].name} starts at ${classes[0].from_age} years. We would love to meet you both before then.`); return; }
    if (age > oldest.from_age + 1) { say('b', 'Please call us'); say('p', `Our classes go up to ${oldest.name}. Our team can advise you.`); return; }
    say('b', fit.name); say('p', `${fit.ages} · ${fit.time}`);
    const a = say('a', `Enquire for ${fit.name}`);
    a.href = '#visit'; a.className = 'btn btn-navy';
    a.addEventListener('click', () => { const s = document.querySelector('#enq select'), o = s && s.querySelector(`[data-id="${fit.id}"]`); if (o) s.value = o.value; });
  });
})();
