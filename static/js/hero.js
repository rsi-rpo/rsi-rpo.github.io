/* Hero: the worked example as a proximity-operations plot in the target's LVLH frame
   (V-bar along-track, R-bar radial, metres). Hand-drawn geometry for illustration, not a solved trajectory.
   Drawn at real pixel size and redrawn on resize. */
{
  const host = document.getElementById('hero-viz');
  if (host) {
    const NS = 'http://www.w3.org/2000/svg';
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const C = { req: '#6b5fb5', exe: '#c8653a', gra: '#4e8a3e', imp: '#1c476b', pass: '#2e8b3e', fail: '#c0392b', ink: '#14181d', mut: '#5f6670', grid: '#e7eaee', axis: '#9aa1aa' };
    const el = (tag, a, p, txt) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; };
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

    /* data, in metres: target at the origin, approach cone behind it (−V-bar) */
    const DOM = { x0: -70, x1: 12, y0: -16, y1: 34 }, RANGE = 15, HALF = 15 * Math.PI / 180, START = [-62, 24];
    const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
    function poly(parts) { const pts = []; parts.forEach(pr => { for (let i = 0; i <= 120; i++) { if (pts.length && i === 0) continue; pts.push(pr.length === 4 ? bez(pr, i / 120) : [pr[0][0] + (pr[1][0] - pr[0][0]) * i / 120, pr[0][1] + (pr[1][1] - pr[0][1]) * i / 120]); } }); return pts; }
    const PATH1 = poly([[START, [-34, 38], [0, 30], [0, 0]]]);
    const PATH2 = poly([[START, [-52, 4], [-40, 0], [-24, 0]], [[-24, 0], [0, 0]]]);
    function nodes(pts, n) {
      const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const out = []; let j = 0;
      for (let k = 0; k < n; k++) { const s = L[L.length - 1] * k / (n - 1); while (j < L.length - 2 && L[j + 1] < s) j++; const f = (s - L[j]) / ((L[j + 1] - L[j]) || 1); out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f]); }
      return out.map((p, k) => { const d = Math.hypot(p[0], p[1]), ang = Math.acos(clamp(-p[0] / (d || 1), -1, 1)); return { p, f: k / (n - 1), bad: d < RANGE && d > .5 && ang > HALF }; });
    }
    const N1 = nodes(PATH1, 17), N2 = nodes(PATH2, 17), NBAD = N1.filter(n => n.bad).length;

    /* steps of the example, shared with the list beside the plot */
    const steps = Array.from(document.querySelectorAll('#hx-steps li'));
    const rule = document.getElementById('hx-rule');
    const mark = document.querySelector('#hx-req mark');
    const TS = [0, 1, 3.6, 5.0, 7.0, 9.6]; // step start times (s); 0 = request only
    const P = 13.6;

    let G = null;
    function draw() {
      const W = host.clientWidth, H = host.clientHeight;
      if (!W || !H) return;
      host.innerHTML = '';
      const m = { l: W < 520 ? 34 : 46, r: 18, t: 14, b: 40 };
      const k = Math.min((W - m.l - m.r) / (DOM.x1 - DOM.x0), (H - m.t - m.b) / (DOM.y1 - DOM.y0));
      const ox = m.l + ((W - m.l - m.r) - k * (DOM.x1 - DOM.x0)) / 2, oy = m.t + ((H - m.t - m.b) - k * (DOM.y1 - DOM.y0)) / 2;
      const X = x => ox + (x - DOM.x0) * k, Y = y => oy + (DOM.y1 - y) * k;
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, host);

      // grid and axes
      const g0 = el('g', {}, svg), step = W < 520 ? 20 : 10;
      for (let x = Math.ceil(DOM.x0 / 10) * 10; x <= DOM.x1; x += 10) {
        el('line', { x1: X(x), x2: X(x), y1: Y(DOM.y1), y2: Y(DOM.y0), stroke: x === 0 ? '#d3d8de' : C.grid, 'stroke-width': 1 }, g0);
        if (x % step === 0) el('text', { x: X(x), y: Y(DOM.y0) + 18, 'text-anchor': 'middle', class: 'ax' }, g0, x);
      }
      for (let y = Math.ceil(DOM.y0 / 10) * 10; y <= DOM.y1; y += 10) {
        el('line', { x1: X(DOM.x0), x2: X(DOM.x1), y1: Y(y), y2: Y(y), stroke: y === 0 ? '#d3d8de' : C.grid, 'stroke-width': 1 }, g0);
        el('text', { x: X(DOM.x0) - 8, y: Y(y) + 4, 'text-anchor': 'end', class: 'ax' }, g0, y);
      }
      el('text', { x: X(DOM.x1), y: Y(DOM.y0) + 34, 'text-anchor': 'end', class: 'axl' }, g0, 'V-bar, along-track (m)');
      el('text', { x: X(DOM.x0) + 6, y: Y(DOM.y1) + 14, class: 'axl' }, g0, 'R-bar, radial (m)');

      // 15 m range and the approach cone
      el('circle', { cx: X(0), cy: Y(0), r: RANGE * k, fill: 'none', stroke: '#b9bfc7', 'stroke-dasharray': '3 4' }, svg);
      el('text', { x: X(0) + RANGE * k * .74 + 6, y: Y(0) + RANGE * k * .74 + 16, class: 'lab', fill: C.mut }, svg, '15 m');
      const a1 = Math.PI - HALF, a2 = Math.PI + HALF, R = RANGE * k;
      el('path', { d: `M${X(0)},${Y(0)}L${X(0) + R * Math.cos(a1)},${Y(0) - R * Math.sin(a1)}A${R},${R} 0 0,0 ${X(0) + R * Math.cos(a2)},${Y(0) - R * Math.sin(a2)}Z`, fill: C.req, 'fill-opacity': .14, stroke: C.req, 'stroke-opacity': .6 }, svg);
      el('text', { x: W < 520 ? X(-RANGE) + 4 : X(-RANGE) - 6, y: W < 520 ? Y(0) + R * Math.sin(HALF) + 18 : Y(0) - R * Math.sin(HALF) - 8, 'text-anchor': 'end', class: 'lab', fill: C.req }, svg, W < 520 ? '15° cone' : 'approach cone, 15°');

      // target and chaser start
      const tg = el('g', { transform: `translate(${X(0)},${Y(0)})` }, svg);
      el('rect', { x: -7, y: -7, width: 14, height: 14, transform: 'rotate(45)', fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, tg);
      el('text', { x: 12, y: 22, class: 'lab', fill: C.ink }, tg, 'target');
      el('circle', { cx: X(START[0]), cy: Y(START[1]), r: 4.5, fill: C.ink }, svg);
      el('text', { x: X(START[0]) - 10, y: Y(START[1]) + 5, 'text-anchor': 'end', class: 'lab', fill: C.ink }, svg, 'chaser');
      const pulse = el('circle', { cx: X(0), cy: Y(0), r: 8, fill: 'none', stroke: C.pass, 'stroke-width': 1.8, opacity: 0 }, svg);

      function track(pts, nd, label, lx, ly) {
        const g = el('g', {}, svg);
        const p = el('path', { d: 'M' + pts.map(q => X(q[0]) + ',' + Y(q[1])).join('L'), fill: 'none', stroke: C.exe, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
        const dots = nd.map(n => ({ n, c: el('circle', { cx: X(n.p[0]), cy: Y(n.p[1]), r: 3.4, fill: '#fff', stroke: C.exe, 'stroke-width': 1.6, opacity: 0 }, g) }));
        const lab = el('text', { x: lx, y: ly, class: 'lab b', fill: C.exe, opacity: 0 }, g, label);
        return { g, p, len, dots, lab };
      }
      const T1 = track(PATH1, N1, 'design 1', X(-33), Y(33));
      const T2 = track(PATH2, N2, 'design 2', X(-46), Y(-5));
      const rings = N1.filter(n => n.bad).map(n => el('circle', { cx: X(n.p[0]), cy: Y(n.p[1]), r: 7, fill: 'none', stroke: C.fail, 'stroke-width': 1.8, opacity: 0 }, svg));

      // verdicts, with short leaders
      const first = N1.find(n => n.bad) || { p: [0, 10] };
      const fx = X(first.p[0]) - 12, fy = Y(first.p[1]) + 8;
      const fail = el('g', { opacity: 0 }, svg);
      el('path', { d: `M${fx + 4},${fy - 4}L${fx - 22},${fy + 6}`, stroke: C.fail, 'stroke-width': 1.3 }, fail);
      el('text', { x: fx - 28, y: fy + 12, 'text-anchor': 'end', class: 'v', fill: C.fail }, fail, '✗ Fail');
      if (W >= 520) el('text', { x: fx - 28, y: fy + 30, 'text-anchor': 'end', class: 'lab', fill: C.mut }, fail, `${NBAD} nodes outside the cone`);
      const pass = el('g', { opacity: 0 }, svg);
      el('path', { d: `M${X(0) - 6},${Y(0) + 9}L${X(-5)},${Y(-6)}`, stroke: C.pass, 'stroke-width': 1.3 }, pass);
      el('text', { x: X(-5) - 4, y: Y(-6) + 16, 'text-anchor': 'end', class: 'v', fill: C.pass }, pass, '✓ Pass');
      if (W >= 520) el('text', { x: X(-5) - 4, y: Y(-6) + 34, 'text-anchor': 'end', class: 'lab', fill: C.mut }, pass, 'every node inside the cone');
      const chaser = el('circle', { r: 5.5, fill: C.ink, opacity: 0 }, svg);
      G = { T1, T2, rings, fail, pass, chaser, pulse, X, Y };
      if (last != null) frame(last);
    }

    function at(T, d) { const q = T.p.getPointAtLength(T.len * d); return q; }
    let last = null, curStep = -1;
    function frame(ms) {
      last = ms; if (!G) return;
      const t = (ms / 1000) % P, out = 1 - seg(t, 12.4, 13.4);
      const { T1, T2, rings, fail, pass, chaser, pulse } = G;
      const d1 = ease(seg(t, 1, 3.6)), fade1 = 1 - .72 * seg(t, 6.6, 7.1), failT = seg(t, 3.6, 4.1);
      T1.p.style.strokeDashoffset = T1.len * (1 - d1); T1.g.setAttribute('opacity', fade1 * out);
      T1.dots.forEach(o => { o.c.setAttribute('opacity', t >= 1 && d1 >= o.n.f - 1e-6 ? 1 : 0); if (o.n.bad) o.c.setAttribute('stroke', failT > 0 ? C.fail : C.exe); });
      T1.lab.setAttribute('opacity', seg(t, 1.6, 2.1));
      rings.forEach(r => r.setAttribute('opacity', failT * fade1 * out));
      fail.setAttribute('opacity', failT * (1 - seg(t, 6.6, 7.1)));
      const d2 = ease(seg(t, 7, 9.6));
      T2.p.style.strokeDashoffset = T2.len * (1 - d2); T2.g.setAttribute('opacity', (t >= 7 ? 1 : 0) * out);
      T2.dots.forEach(o => o.c.setAttribute('opacity', t >= 7 && d2 >= o.n.f - 1e-6 ? 1 : 0));
      T2.lab.setAttribute('opacity', seg(t, 7.8, 8.3));
      let q = null, show = 0;
      if (t >= 1 && t < 6.6) { q = at(T1, d1); show = 1 - seg(t, 6, 6.6); } else if (t >= 7) { q = at(T2, d2); show = out; }
      if (q) { chaser.setAttribute('cx', q.x); chaser.setAttribute('cy', q.y); }
      chaser.setAttribute('opacity', show);
      const pt = seg(t, 9.6, 11);
      pulse.setAttribute('r', 8 + 30 * pt); pulse.setAttribute('opacity', pt > 0 && pt < 1 ? (1 - pt) * .9 : 0);
      pass.setAttribute('opacity', seg(t, 9.6, 10.1) * out);
      if (rule) { const r = seg(t, 5, 5.6) * out; rule.style.opacity = .25 + .75 * r; rule.classList.toggle('on', r > .5); }
      if (mark) mark.classList.toggle('on', t >= .2 && t < 12.4);
      let s = 0; for (let i = 0; i < TS.length; i++) if (t >= TS[i]) s = i;
      if (s !== curStep) { curStep = s; steps.forEach((li, i) => { li.classList.toggle('on', i === s - 1); li.classList.toggle('done', i < s - 1); }); }
    }

    const ro = new ResizeObserver(draw); ro.observe(host);
    if (reduce) { last = 11000; frame(11000); }
    else {
      let running = false, raf, t0 = null, acc = 0;
      const loop = ts => { if (t0 == null) t0 = ts - acc; acc = ts - t0; frame(acc); raf = requestAnimationFrame(loop); };
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !running) { running = true; t0 = null; raf = requestAnimationFrame(loop); }
        else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
      }), { threshold: 0 });
      io.observe(host);
    }
  }
}
