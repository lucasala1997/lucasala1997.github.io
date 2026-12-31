// Copy the address, reading line, language switch, small demos.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const it = document.documentElement.lang === 'it', still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (navigator.clipboard) {
    const b = document.createElement('button'), a = $('.mail a'), say = it ? 'Copia' : 'Copy';
    b.type = 'button'; b.className = 'copy'; b.textContent = say; b.setAttribute('aria-live', 'polite'); a.after(b);
    b.onclick = () => navigator.clipboard.writeText(a.textContent).then(() => { b.textContent = it ? 'Copiato' : 'Copied'; setTimeout(() => b.textContent = say, 1800); }, () => {});
  }

  if (document.body.className === 'va') {
    const l = document.createElement('div'); l.className = 'line'; document.body.append(l);
    const go = () => { const h = document.documentElement, end = h.scrollHeight - innerHeight; l.style.transform = `scaleX(${end > innerHeight * 3 ? scrollY / end : 0})`; };
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
  }

  const demo = $('#demo');
  if (demo) {
    const of = k => $$(`[data-k="${k}"]`, demo), light = (k, on) => of(k).forEach(e => e.classList.toggle('hot', on));
    $$('[data-k]', demo).forEach(e => { e.onmouseenter = () => light(e.dataset.k, true); e.onmouseleave = () => light(e.dataset.k, false); });
    if (!still) {
      $$('[data-k]', demo).forEach(e => e.classList.add('off'));
      for (let k = 0; k < 5; k++) setTimeout(() => { of(k).forEach(e => e.classList.remove('off')); light(k, true); setTimeout(() => light(k, false), 650); }, 900 + k * 750);
    }
  }

  const pick = $$('.pick button');
  pick.forEach(b => b.onclick = () => {
    pick.forEach(o => o.setAttribute('aria-pressed', o === b)); $$('.doc>*').forEach(p => p.hidden = (p.dataset.l || p.lang) !== (b.dataset.l || b.lang));
  });

  const box = $('#try');
  if (box) {
    box.hidden = false;
    const pad = $('#pad'), g = pad.getContext('2d'), sees = $('#sees'), s = sees.getContext('2d'), small = document.createElement('canvas'), m = small.getContext('2d', { willReadFrequently: true });
    small.width = small.height = 28;
    // examples, as strokes on a 0-100 square
    const EX = [[[30,90, 30,12, 58,12, 70,22, 70,38, 58,50, 30,50], [48,50, 74,90]], [[20,90, 50,10, 80,90], [32,60, 68,60]], [[26,10, 26,90], [74,12, 28,54], [40,44, 76,90]], [[18,12, 34,90, 50,34, 66,90, 82,12]], [[74,20, 58,10, 36,14, 30,30, 44,46, 64,56, 72,72, 60,88, 38,90, 24,78]]]
      .map(l => l.map(p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i] * 5.6, p[i + 1] * 5.6]); return o; }));
    let ink = [], ex = 0, cur = null, first = true;
    const draw = (c, w, f) => { c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#fff'; for (const l of ink) { c.beginPath(); c.moveTo(...f(l[0])); for (const p of l.length > 1 ? l.slice(1) : l) c.lineTo(...f(p)); c.stroke(); } };
    const paint = () => { g.clearRect(0, 0, 560, 560); draw(g, 34, p => p); };
    const read = () => {
      m.fillStyle = '#000'; m.fillRect(0, 0, 28, 28);
      if (!ink.length) { s.fillRect(0, 0, 28, 28); $('#ans').textContent = ''; $('#alt').parentElement.hidden = true; return; }
      // like the training letters: centred, longest side fitted, soft strokes
      const P = ink.flat(), xs = P.map(p => p[0]), ys = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
      const k = BOX / Math.max(b - a, d - c, 60); m.filter = 'none';
      draw(m, PEN, p => [14 + (p[0] - (a + b) / 2) * k, 14 + (p[1] - (c + d) / 2) * k]);
      const D = m.getImageData(0, 0, 28, 28), X = new Float64Array(784), noisy = $('#noise').checked;
      for (let i = 0; i < 784; i++) { const r = noisy ? Math.random() : .5; X[i] = r < .1 ? 0 : r >= .9 ? 255 : D.data[i * 4]; D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = X[i]; }
      s.putImageData(D, 0, 0);
      const z = LETTERS(X), o = z.map((_, i) => i).sort((p, q) => z[q] - z[p]).map(i => String.fromCharCode(65 + i));
      $('#ans').textContent = o[0]; $('#alt').textContent = o[1] + ', ' + o[2]; $('#alt').parentElement.hidden = false;
    };
    const BOX = 20, PEN = 2.8;
    const at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 560, (e.clientY - r.top) / r.height * 560]; };
    pad.onpointerdown = e => { e.preventDefault(); if (first) { ink = []; first = false; } pad.setPointerCapture(e.pointerId); cur = [at(e)]; ink.push(cur); paint(); };
    pad.onpointermove = e => { if (cur) { for (const q of e.getCoalescedEvents?.() ?? [e]) cur.push(at(q)); paint(); } };
    pad.onpointerup = pad.onpointercancel = () => { if (cur) { cur = null; read(); } };
    $('#clear').onclick = () => { ink = []; first = false; paint(); read(); };
    $('#next').onclick = () => { ex = (ex + 1) % EX.length; ink = EX[ex]; first = true; paint(); read(); };
    $('#noise').onchange = read;
    ink = EX[0]; paint(); read();
  }
})();
