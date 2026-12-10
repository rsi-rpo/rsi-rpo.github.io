/* Project page. No dependencies; every visual is drawn here in SVG.
   Numbers come from the paper's generated tables (paper/data/results_metrics.tex) and from the
   Haiku direct-training history (split_v2/haiku/v3/seed-0/train.json). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEAL = '#1c476b', TEAL_BG = '#e4ecf4', RED = '#c0392b', PASS = '#2e8b3e', TRAJ = '#2f6aa6',
    EXE = '#c8653a', GRA = '#4e8a3e', IMP = '#1c476b', INK = '#0b0f14', TEXT = '#2b3139', MUT = '#687180', FAINT = '#a3aab4', LINE = '#e6e8ec', LINE2 = '#d5d9df', SOFT = '#f6f7f9';
  var COL = { haiku: '#d97757', luna: '#1f2328', qwen: '#8a4fd6' }, AX = '#8a95a1', LAB = '#5b6b7b';

  function el(tag, a, p, txt) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eout(t) { return 1 - Math.pow(1 - t, 3); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function onView(n, cb, th) {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } }); }, { threshold: th || .25 });
    io.observe(n);
  }
  function visible(n, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: 0 }).observe(n);
  }
  function tween(ms, f, done) {
    if (reduce) { f(1); if (done) done(); return; }
    var t0; requestAnimationFrame(function k(ts) { if (t0 == null) t0 = ts; var t = Math.min(1, (ts - t0) / ms); f(eout(t)); if (t < 1) requestAnimationFrame(k); else if (done) done(); });
  }
  function animLoop(host, frame) { // runs frame(ms) only while host is on screen
    if (reduce) return;
    var running = false, raf, t0 = null, acc = 0;
    function loop(ts) { if (t0 == null) t0 = ts - acc; acc = ts - t0; frame(acc); raf = requestAnimationFrame(loop); }
    visible(host, function (v) { if (v && !running) { running = true; t0 = null; raf = requestAnimationFrame(loop); } else if (!v && running) { running = false; cancelAnimationFrame(raf); } });
  }

  /* ---------------- nav, reveal, counters, bars ---------------- */
  var nav = $('#nav'), links = $$('.navlinks a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    nav.classList.toggle('show', window.scrollY > window.innerHeight * .5);
    var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $$('.rise').forEach(function (n) { onView(n, function () { n.classList.add('in'); }, .12); });
  $$('[data-count]').forEach(function(n) { n.textContent = n.getAttribute('data-count'); });
  function bars(root) { $$('.bar i[data-w]', root).forEach(function (b, i) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, 150 + i * 90); }); }

  /* ---------------- the loop ---------------- */
  (function () {
    var host = $('#loop-viz'); if (!host) return;
    var W = 640, H = 560, C = { x: 320, y: 282 }, R = 196;
    var svg = el('svg', { viewBox: '-110 0 ' + (W + 220) + ' ' + H, role: 'img', 'aria-label': 'Executor, grader and improver in a loop around the instruction file, whose learned rules grow by one per lap.' }, host);
    function at(deg, r) { var a = deg * Math.PI / 180; return { x: C.x + (r || R) * Math.cos(a), y: C.y + (r || R) * Math.sin(a) }; }
    el('circle', { cx: C.x, cy: C.y, r: R, fill: 'none', stroke: LINE, 'stroke-width': 2 }, svg);
    var trail = el('path', { fill: 'none', stroke: TEAL, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: .55 }, svg);
    // what travels along each arc, drawn instead of named: trajectories, a graded report, an edited rule file
    function card(deg, w, h) {
      var p = at(deg, R + 56), g = el('g', { transform: 'translate(' + p.x + ',' + p.y + ')' }, svg);
      el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 5, fill: '#fff', stroke: LINE2, 'stroke-width': 1.3 }, g);
      return g;
    }
    var gt = card(-30, 84, 54); // trajectories
    el('path', { d: 'M-34,14 C-18,-20 8,-10 30,-4', fill: 'none', stroke: TRAJ, 'stroke-width': 1.6 }, gt);
    [[-34, 14], [-25, -1], [-12, -9], [3, -9], [17, -6]].forEach(function (q) { el('circle', { cx: q[0], cy: q[1], r: 2.4, fill: '#fff', stroke: TRAJ, 'stroke-width': 1.3 }, gt); });
    el('rect', { x: 26, y: -8, width: 8, height: 8, transform: 'rotate(45 30 -4)', fill: '#fff', stroke: INK, 'stroke-width': 1.4 }, gt);
    var gr = card(90, 78, 58); // the graded report: pass, fail, pass
    [[PASS, 'M-29,-15 l3,3 l6,-7'], [RED, 'M-29,-6 l7,7 M-22,-6 l-7,7'], [PASS, 'M-29,13 l3,3 l6,-7']].forEach(function (r, i) {
      el('path', { d: r[1], fill: 'none', stroke: r[0], 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gr);
      el('rect', { x: -14, y: -16 + i * 14, width: i === 1 ? 44 : 34, height: 4, rx: 2, fill: i === 1 ? '#ebc3bd' : '#e3e6ea' }, gr);
    });
    var gs = card(210, 70, 64); // the rule file with one new line
    el('rect', { x: -27, y: -24, width: 30, height: 4, rx: 2, fill: INK, opacity: .75 }, gs);
    [-12, -3].forEach(function (y) { el('rect', { x: -27, y: y, width: 54, height: 4, rx: 2, fill: '#e3e6ea' }, gs); });
    el('rect', { x: -30, y: 6, width: 60, height: 14, rx: 3, fill: TEAL_BG }, gs);
    el('path', { d: 'M-25,13 h6 M-22,10 v6', stroke: TEAL, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, gs);
    el('rect', { x: -14, y: 11, width: 38, height: 4, rx: 2, fill: TEAL }, gs);
    var NODES = [
      { deg: -90, col: EXE, name: 'Executor', verb: 'designs a trajectory per request', icon: 'M-13,8 C-6,-12 6,12 13,-8', lab: [0, -64], anc: 'middle' },
      { deg: 30, col: GRA, name: 'Grader', verb: 'checks every requirement', icon: 'M-10,1 l6,6 l13,-14', lab: [50, 2], anc: 'start' },
      { deg: 150, col: IMP, name: 'Improver', verb: 'turns failures into a rule', icon: 'M0,-10v20M-10,0h20', lab: [-50, 2], anc: 'end' }
    ];
    NODES.forEach(function (n) {
      var p = at(n.deg); n.p = p;
      n.c = el('circle', { cx: p.x, cy: p.y, r: 34, fill: '#fff', stroke: LINE2, 'stroke-width': 1.5 }, svg);
      el('path', { d: n.icon, transform: 'translate(' + p.x + ',' + p.y + ')', fill: 'none', stroke: n.col, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      el('text', { class: 'lbl', x: p.x + n.lab[0], y: p.y + n.lab[1], 'text-anchor': n.anc, 'font-size': 16, 'font-weight': 650, fill: n.col }, svg, n.name);
      el('text', { class: 'lbl', x: p.x + n.lab[0], y: p.y + n.lab[1] + 20, 'text-anchor': n.anc, 'font-size': 13, fill: MUT }, svg, n.verb);
    });
    el('rect', { x: C.x - 84, y: C.y - 74, width: 168, height: 150, rx: 8, fill: SOFT, stroke: LINE }, svg);
    el('text', { x: C.x, y: C.y - 50, 'text-anchor': 'middle', 'font-size': 12, fill: INK, 'font-family': 'Share Tech Mono, monospace', 'font-weight': 500 }, svg, 'SKILL.md');
    el('rect', { x: C.x - 62, y: C.y - 36, width: 124, height: 18, rx: 3, fill: '#e6e9ed' }, svg);
    el('text', { x: C.x, y: C.y - 23.5, 'text-anchor': 'middle', 'font-size': 11.5, fill: MUT }, svg, 'workflow · fixed');
    var bars = [];
    for (var i = 0; i < 10; i++) bars.push(el('rect', { x: C.x - 62, y: C.y - 8 + i * 7.4, width: 124, height: 4, rx: 2, fill: '#e3e6ea' }, svg));
    var count = el('text', { x: C.x, y: C.y + 104, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600, fill: TEAL }, svg, '0 learned rules');
    var halo = el('circle', { r: 13, fill: TEAL, opacity: .15 }, svg);
    var dot = el('circle', { r: 7, fill: TEAL }, svg);
    var LAP = 5.2, rules = -1;
    function setRules(n) {
      bars.forEach(function (b, k) { b.setAttribute('fill', k < n ? (k === n - 1 ? '#4a7aa8' : TEAL) : '#e3e6ea'); });
      count.textContent = n + (n === 1 ? ' learned rule' : ' learned rules');
    }
    function frame(ms) {
      var s = ms / 1000, lap = Math.floor(s / LAP), f = (s % LAP) / LAP, deg = -90 + 360 * f;
      var cycle = lap % 13, n = cycle >= 10 ? 10 : Math.min(10, cycle + (f > 240 / 360 ? 1 : 0));
      if (n !== rules) { rules = n; setRules(n); }
      var p = at(deg); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y);
      var a0 = (deg - 70) * Math.PI / 180, a1 = deg * Math.PI / 180;
      trail.setAttribute('d', 'M' + (C.x + R * Math.cos(a0)) + ',' + (C.y + R * Math.sin(a0)) + 'A' + R + ',' + R + ' 0 0,1 ' + (C.x + R * Math.cos(a1)) + ',' + (C.y + R * Math.sin(a1)));
      NODES.forEach(function (nd) {
        var d = Math.abs(((deg - nd.deg) % 360 + 540) % 360 - 180), k = clamp(1 - d / 22, 0, 1);
        nd.c.setAttribute('stroke', k > 0 ? nd.col : LINE2); nd.c.setAttribute('r', 34 + 4 * k); nd.c.setAttribute('stroke-width', 1.5 + k);
      });
    }
    frame(0);
    if (reduce) { setRules(10); return; }
    animLoop(host, frame);
  })();

  /* ---------------- dataset: the training pool, 80 families of 11 requests ---------------- */
  (function () {
    var host = $('#pool'); if (!host) return;
    var F = 80, V = 11, dx = 12.2, dy = 17, x0 = 128, y0 = 16, W = x0 + F * dx + 10, H = y0 + V * dy + 60;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '880 requests in 80 families of 11: an original request and ten rewrites. A training run draws one request from each family.' }, host);
    el('text', { x: x0 - 22, y: y0 + 5, 'text-anchor': 'end', 'font-size': 12, fill: INK }, svg, 'original');
    var mid = y0 + 5.5 * dy;
    el('text', { x: x0 - 22, y: mid - 4, 'text-anchor': 'end', 'font-size': 12, fill: INK }, svg, '10 rewrites');
    el('text', { x: x0 - 22, y: mid + 14, 'text-anchor': 'end', 'font-size': 11.5, fill: MUT }, svg, 'new wording,');
    el('text', { x: x0 - 22, y: mid + 30, 'text-anchor': 'end', 'font-size': 11.5, fill: MUT }, svg, 'new numbers');
    el('path', { d: 'M' + (x0 - 12) + ',' + (y0 + dy - 4) + 'v' + ((V - 1) * dy - 4 + 8), stroke: LINE2, 'stroke-width': 1.5 }, svg);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var dots = [];
    for (var f = 0; f < F; f++) {
      var pick = Math.floor(rnd() * V);
      for (var v = 0; v < V; v++) {
        var on = v === pick;
        dots.push({ f: f, on: on, c: el('circle', { cx: x0 + f * dx, cy: y0 + v * dy, r: on ? 4.4 : 3, fill: on ? INK : (v === 0 ? '#9aa2ad' : '#d5d9df'), opacity: 0 }, svg) });
      }
    }
    el('path', { d: 'M' + x0 + ',' + (y0 + V * dy - 2) + 'h' + (F - 1) * dx, stroke: LINE2, 'stroke-width': 1.5 }, svg);
    el('text', { x: x0 + (F - 1) * dx / 2, y: y0 + V * dy + 18, 'text-anchor': 'middle', 'font-size': 12, fill: MUT }, svg, '80 families: each one mission goal and one constraint structure');
    el('circle', { cx: x0 + 5, cy: H - 12, r: 5, fill: INK }, svg);
    el('text', { x: x0 + 18, y: H - 7, 'font-size': 12, fill: INK }, svg, 'a training sample: one request per family, 80 in all');
    function show(u) { dots.forEach(function (d) { var k = clamp(u * F * 1.15 - d.f * .9, 0, 1); d.c.setAttribute('opacity', d.on ? k : k * (d.c.getAttribute('fill') === '#9aa2ad' ? 1 : .9)); }); }
    if (reduce) { show(1); return; }
    show(0); onView(host, function () { tween(1600, show); });
  })();

  /* ---------------- training, selection, testing ---------------- */
  (function () {
    var host = $('#timeline'); if (!host) return;
    var W = 1040, H = 256;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Three epochs of four training steps each; a checkpoint is saved after every epoch; the validation set selects one of the initial instructions and the three checkpoints; the selected instructions are tested on the improvement and retention sets.' }, host);
    var x0 = 70, EW = 270, SW = 54, SG = 6, y = 60;
    var cks = [];
    function ck(x, lab, sub) {
      var ln = el('line', { x1: x, x2: x, y1: y + 62, y2: 172, stroke: LINE2, 'stroke-dasharray': '3 4' }, svg);
      var ring = el('circle', { cx: x, cy: y + 22, r: 15, fill: 'none', stroke: INK, 'stroke-width': 1.6, opacity: 0 }, svg);
      var c = el('circle', { cx: x, cy: y + 22, r: 9, fill: '#fff', stroke: INK, 'stroke-width': 1.8 }, svg);
      var dot = el('circle', { cx: x, cy: y + 22, r: 4.5, fill: INK, opacity: 0 }, svg);
      var sc = el('text', { x: x + 7, y: 164, 'font-size': 12.5, 'font-weight': 600, fill: INK, opacity: 0 }, svg, '');
      cks.push({ x: x, c: c, dot: dot, sc: sc, ring: ring, ln: ln });
      el('text', { x: x, y: y + 54, 'text-anchor': 'middle', 'font-size': 12, fill: INK }, svg, lab);
      if (sub) el('text', { x: x, y: y - 6, 'text-anchor': 'middle', 'font-size': 11.5, fill: MUT }, svg, sub);
    }
    ck(30, 'σ0', 'initial');
    var steps = [], stepT = [];
    for (var e = 0; e < 3; e++) {
      var ex = x0 + e * EW;
      el('text', { x: ex, y: 26, 'font-size': 12, fill: INK, 'letter-spacing': '.06em' }, svg, 'EPOCH ' + (e + 1));
      el('line', { x1: ex, x2: ex + 4 * SW + 3 * SG, y1: 36, y2: 36, stroke: INK, 'stroke-width': 1.5 }, svg);
      for (var s = 0; s < 4; s++) {
        var sx = ex + s * (SW + SG), n = e * 4 + s + 1;
        var r = el('rect', { x: sx, y: y, width: SW, height: 46, rx: 8, fill: '#f1f3f6', stroke: LINE }, svg);
        el('text', { x: sx + SW / 2, y: y + 21, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600, fill: INK }, svg, '' + n);
        el('text', { x: sx + SW / 2, y: y + 37, 'text-anchor': 'middle', 'font-size': 11.5, fill: MUT }, svg, '20 req');
        steps.push(r); stepT.push(svg.lastChild.previousSibling);
      }
      ck(ex + 4 * SW + 3 * SG + 26, 'σ' + (e + 1), 'checkpoint');
    }
    // validation bar
    el('rect', { x: 10, y: 172, width: 862, height: 38, rx: 10, fill: '#fff', stroke: INK, 'stroke-width': 1.2 }, svg);
    el('text', { x: 441, y: 196, 'text-anchor': 'middle', 'font-size': 12, fill: INK }, svg, 'validation set · 35 requests × 3 → keep the best of σ0…σ3');
    el('path', { d: 'M872,191 H894', stroke: INK, 'stroke-width': 1.4 }, svg);
    el('path', { d: 'M888,185 l8,6 l-8,6', fill: 'none', stroke: INK, 'stroke-width': 1.4 }, svg);
    var testBox = el('rect', { x: 900, y: 154, width: 138, height: 74, rx: 10, fill: '#eef1f4', stroke: INK }, svg);
    el('text', { x: 969, y: 182, 'text-anchor': 'middle', 'font-size': 11.5, fill: INK }, svg, 'test, × 3');
    el('text', { x: 969, y: 199, 'text-anchor': 'middle', 'font-size': 11.5, fill: INK }, svg, 'improvement set');
    el('text', { x: 969, y: 214, 'text-anchor': 'middle', 'font-size': 11.5, fill: INK }, svg, 'retention set');
    el('text', { x: 10, y: 250, 'font-size': 11.5, fill: MUT }, svg, 'requests reshuffled into new batches at the start of every epoch · validation scores: example run, Haiku with direct updates');
    // animation: steps run one by one; after each epoch the checkpoint is scored on validation; the best one goes to test
    var SC = [70.5, 74.3, 94.3, 96.2], ST = .6, GAP = 1.2, CYC = 15.5;
    function aStep(i) { return 1.0 + i * ST + Math.floor(i / 4) * GAP; }
    function cEnd(e) { return e ? aStep(4 * e - 1) + ST : .2; }
    var drop = el('circle', { r: 5, fill: INK, opacity: 0 }, svg);
    var tSel = cEnd(3) + 1.6, tTest = tSel + 1.0;
    function show(t) {
      steps.forEach(function (r, i) {
        var a = aStep(i), on = t >= a && t < a + ST, done = t >= a + ST;
        r.setAttribute('fill', on ? INK : done ? '#dfe5ec' : '#f1f3f6'); r.setAttribute('stroke', on || done ? INK : LINE);
        stepT[i].setAttribute('fill', on ? '#fff' : INK); stepT[i].nextSibling.setAttribute('fill', on ? '#c9ced5' : MUT);
      });
      var dv = 0;
      cks.forEach(function (k, e) {
        var c0 = cEnd(e), saved = t >= c0, f = Math.min(1, Math.max(0, (t - c0 - .15) / .6));
        k.dot.setAttribute('opacity', saved ? 1 : 0);
        k.sc.textContent = SC[e].toFixed(1) + '%'; if (e === 3) { k.sc.setAttribute('x', k.x - 7); k.sc.setAttribute('text-anchor', 'end'); }
        k.sc.setAttribute('opacity', f >= 1 ? 1 : 0);
        if (f > 0 && f < 1) { dv = 1; drop.setAttribute('cx', k.x); drop.setAttribute('cy', y + 22 + f * (172 - y - 22)); }
        var best = e === 3 && t >= tSel;
        k.ring.setAttribute('opacity', best ? 1 : 0);
        k.sc.setAttribute('fill', t >= tSel && e !== 3 ? MUT : INK);
        k.sc.setAttribute('font-weight', best ? 800 : 600);
      });
      drop.setAttribute('opacity', dv);
      var tf = t >= tTest && t < CYC - .4;
      testBox.setAttribute('fill', tf ? '#dfe5ec' : '#eef1f4'); testBox.setAttribute('stroke-width', tf ? 2.2 : 1);
    }
    if (reduce) show(CYC - 1); else { show(0); animLoop(host, function (ms) { show((ms / 1000) % CYC); }); }
  })();

  /* ---------------- request marquee ---------------- */
  (function () {
    var host = $('#marquee'); if (!host) return;
    var A = [
      ['We need a slow final approach. Plan a docking in which the chaser’s speed relative to the target is at most 15 cm per minute at any range under 18 m.', 'dock', 'range-gated speed', 1],
      ['Thruster duty cycle: each firing must be followed by at least 24 minutes without another firing. Plan a docking under that limit.', 'dock', 'burn spacing', 1],
      ['A piece of debris sits 50 m behind the target on the along-track axis; stay at least 8 m from it. Dock, and within 40 m the range must decrease from each node to the next.', 'dock', 'always closing', 1],
      ['Front-load the maneuvering: at least 80% of all the delta-v must be spent before the halfway point of the trajectory. Finish 10 m behind the target.', 'approach', 'relative budget', 1],
      ['Dock with the target. Inside 25 m the chaser must remain within 15 degrees of the direction ahead of the target, as seen from the target.', 'dock', 'range-gated cone', 1],
      ['Pass the target with a keep-out that tightens as confidence in the navigation grows: 50 m at the start, shrinking steadily to 10 m by the end.', 'fly-by', 'shrinking keep-out', 1],
      ['Move to a point 50 m ahead of the target using at most four burns, without ever coming within 15 m of the target.', 'fly-by', 'keep-out', 0],
      ['Dock with the target. Closer than 8 m, the relative speed can never be above 10 cm per minute.', 'dock', 'range-gated speed', 1]
    ];
    var B = [
      ['Inspect, then dock. Between 40% and 65% of the trajectory fly one full circumnavigation of the target, 360 degrees in the orbital plane, staying within 40 m of it.', 'dock', 'circumnavigation', 1],
      ['Dock with the target. Within 18 m of the target, the radial offset from the along-track axis cannot exceed 1.2 m.', 'dock', 'range-gated corridor', 1],
      ['The target holds an inertial attitude. At the start of the final half orbit its docking port points along the velocity direction. Stay within about 15 degrees of the port axis until contact.', 'dock', 'rotating cone', 1],
      ['End 50 m ahead of the target. The thruster has to rest for 55 minutes after every firing.', 'fly-by', 'burn spacing', 1],
      ['Inspect the target: stay within 12 m of it for at least 12 consecutive nodes, at any time you choose, then end 100 m ahead.', 'fly-by', 'dwell', 1],
      ['Dock with the target. After the 40% point of the trajectory, you may use at most 25% of the total delta-v.', 'dock', 'relative budget', 1],
      ['Stay on the sunlit side of the target during the third orbit, then end 100 m ahead. The sun lies in the orbital plane, along the velocity direction at the start of that orbit.', 'fly-by', 'rotating half-space', 1],
      ['Create a new scenario where the chaser spacecraft overtakes the target while staying at least 40 m away from it.', 'fly-by', 'keep-out', 0]
    ];
    function row(data) {
      var r = document.createElement('div'); r.className = 'mrow';
      data.concat(data).forEach(function (q, i) {
        var c = document.createElement('div'); c.className = 'req';
        if (i >= data.length) c.setAttribute('aria-hidden', 'true');
        c.innerHTML = '<p>' + q[0] + '</p><div><span class="chip">' + q[1] + '</span><span class="chip' + (q[3] ? ' hard' : '') + '">' + q[2] + '</span></div>';
        r.appendChild(c);
      });
      host.appendChild(r);
    }
    row(A); row(B);
  })();

  /* ---------------- results data (results_metrics.tex) ---------------- */
  var EX = [
    { id: 'haiku', logo: 'anthropic', name: 'Claude Haiku 5.5', short: 'Haiku', by: 'improver: Claude Sonnet 5.5',
      init: { hard: 58.1, easy: 97.1 }, v: { Gated: [86.7, 99.0], Direct: [86.7, 97.1], Memory: [82.9, 100.0] },
      val: { init: 70.5, Gated: [79.0, 86.7, 96.2], Direct: [74.3, 94.3, 96.2], Memory: [85.7, 92.4, 93.3] } },
    { id: 'luna', logo: 'openai', name: 'gpt-6-luna', short: 'Luna', by: 'improver: gpt-6.1-sol',
      init: { hard: 38.1, easy: 96.2 }, v: { Gated: [53.3, 89.5], Direct: [71.4, 91.4], Memory: [65.7, 94.3] },
      val: { init: 47.6, Gated: [49.5, 49.5, 62.9], Direct: [62.9, 61.0, 68.6], Memory: [57.1, 60.0, 67.6] } },
    { id: 'qwen', logo: 'qwen', name: 'Qwen3.8-27B', short: 'Qwen', by: 'improver: Claude Sonnet 5.5',
      init: { hard: 53.3, easy: 86.7 }, v: { Gated: [71.4, 93.3], Direct: [67.6, 97.1], Memory: [59.0, 93.3] },
      val: { init: 57.1, Gated: [64.8, 74.3, 73.3], Direct: [78.1, 76.2, 80.0], Memory: [69.5, 68.6, 55.2] } }
  ];
  var VAR = ['Gated', 'Direct', 'Memory'];

  /* ---------------- 4.1 test success: same bar style as the other panels ---------------- */
  (function () {
    var host = $('#mx'); if (!host) return;
    host.className = '';
    var html = '<div class="cards" style="margin:0">';
    EX.forEach(function (ex, g) {
      html += '<div class="grp"' + (g ? ' style="margin:0;padding-top:6px;border:0"' : '') + '><h4><img src="static/img/' + ex.logo + '.svg" alt="">' + ex.name + '</h4><p class="grp-by">' + ex.by + '</p>';
      ['initial'].concat(VAR).forEach(function (k, i) {
        html += '<div class="vrow" data-ex="' + ex.id + '" data-k="' + k + '"><span>' + k.toLowerCase() + '<em class="dl"></em></span><div class="bar"><i style="background:' + (i ? 'var(--' + ex.id + ')' : '#c9ced5') + '"></i></div><b></b></div>';
      });
      html += '</div>';
    });
    host.innerHTML = html + '</div>';
    var rows = $$('.vrow', host), cur = {};
    function find(id) { for (var i = 0; i < EX.length; i++) if (EX[i].id === id) return EX[i]; }
    function show(set, animate) {
      var k = set === 'hard' ? 0 : 1;
      rows.forEach(function (r) {
        var ex = find(r.getAttribute('data-ex')), key = r.getAttribute('data-k'), ini = ex.init[set];
        var v = key === 'initial' ? ini : ex.v[key][k], d = v - ini, best = key !== 'initial' && v === Math.max.apply(null, VAR.map(function (x) { return ex.v[x][k]; }));
        $('.bar i', r).style.width = v + '%';
        var dl = $('.dl', r); dl.textContent = key === 'initial' ? '' : Math.abs(d) < .05 ? '±0' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1);
        dl.className = 'dl' + (d < -.05 ? ' neg' : Math.abs(d) < .05 ? ' zero' : '');
        var b = $('b', r), id = ex.id + key, from = cur[id] == null ? 0 : cur[id];
        b.classList.toggle('best', best);
        if (!animate) { cur[id] = v; b.textContent = v.toFixed(1); return; }
        tween(900, function (t) { cur[id] = lerp(from, v, t); b.textContent = cur[id].toFixed(1); });
      });
    }
    var set = 'hard';
    $$('#settoggle button').forEach(function (b, _, all) {
      b.addEventListener('click', function () { all.forEach(function (x) { x.classList.toggle('on', x === b); }); set = b.getAttribute('data-set'); show(set, true); });
    });
    if (reduce) show(set, false); else onView(host, function () { show(set, true); }, .3);
  })();

  /* ---------------- 4.2 validation by epoch ---------------- */
  (function () {
    var host = $('#vals'); if (!host) return;
    var W = 340, H = 196, L = 38, Rr = 322, T0 = 10, B0 = 166;
    function sx(i) { return L + i / 3 * (Rr - L); } function sy(v) { return T0 + (100 - v) / 60 * (B0 - T0); }
    VAR.forEach(function (vn) {
      var box = document.createElement('div'); box.innerHTML = '<div class="fig-label">' + vn + '</div>'; host.appendChild(box);
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H }, box);
      [40, 60, 80, 100].forEach(function (v) {
        el('line', { x1: L, x2: Rr, y1: sy(v), y2: sy(v), stroke: v === 40 ? LINE2 : '#f0f1f3' }, svg);
        el('text', { x: L - 8, y: sy(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: AX }, svg, v + '%');
      });
      ['initial', 'E1', 'E2', 'E3'].forEach(function (t, i) { el('text', { x: sx(i), y: H - 8, 'text-anchor': 'middle', 'font-size': 12, fill: LAB }, svg, t); });
      EX.forEach(function (ex) {
        var pts = [ex.val.init].concat(ex.val[vn]);
        var sel = 0; pts.forEach(function (v, i) { if (v > pts[sel]) sel = i; });
        var pl = el('polyline', { points: pts.map(function (v, i) { return sx(i) + ',' + sy(v); }).join(' '), fill: 'none', stroke: COL[ex.id], 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
        var len = 0; for (var i = 1; i < pts.length; i++) len += Math.hypot(sx(i) - sx(i - 1), sy(pts[i]) - sy(pts[i - 1]));
        pl.style.strokeDasharray = len; pl.style.strokeDashoffset = reduce ? 0 : len; pl.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)';
        pts.forEach(function (v, i) { el('circle', { cx: sx(i), cy: sy(v), r: 3, fill: COL[ex.id] }, svg); });
        el('circle', { cx: sx(sel), cy: sy(pts[sel]), r: 7, fill: 'none', stroke: COL[ex.id], 'stroke-width': 1.6 }, svg);
        onView(host, function () { pl.style.strokeDashoffset = 0; }, .3);
      });
    });
  })();

  /* ---------------- 4.2 example run: ten rules ---------------- */
  (function () {
    var list = $('#rlist'); if (!list) return;
    var RULES = [
      'Enforce fuel-share limits in the solver, as a cap from a reference solve.',
      'Time windows include both of their boundary nodes.',
      'A solver status other than optimal means unverified, not passed.',
      'Enforce burn spacing with a fixed schedule of allowed burn nodes.',
      'For either-or regions, pick one convex branch.',
      'If the request is ambiguous, model the larger region.',
      'A restriction “until T” ends at the last node before T.',
      'Replace bounds that vanish at the target with constant ones.',
      'Start a range gate where the constrained run enters it.',
      'Check that a speed cap leaves time to reach the target.'
    ];
    var EDIT = { 11: [7, 'Keep a cone exact near the target; skip only the docking node.'], 12: [8, 'Dock at the last node, not earlier; start range gates where the run enters.'] };
    var VAL = [[0, 70.5, 'initial instructions'], [4, 74.3, 'end of epoch 1'], [8, 94.3, 'end of epoch 2'], [12, 96.2, 'end of epoch 3 (selected)']];
    var items = RULES.map(function (r, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="id">r' + (i + 1) + '</span><span class="t"></span><span class="ed">edited</span>';
      list.appendChild(li); return li;
    });
    var sp = $('#vspark'), W = 320, H = 96, L = 4, Rr = 316;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H }, sp);
    function sx(s) { return L + s / 12 * (Rr - L); } function sy(v) { return 8 + (100 - v) / 40 * (H - 30); }
    el('line', { x1: L, x2: Rr, y1: sy(70.5), y2: sy(70.5), stroke: LINE2, 'stroke-dasharray': '3 4' }, svg);
    el('polyline', { points: VAL.map(function (v) { return sx(v[0]) + ',' + sy(v[1]); }).join(' '), fill: 'none', stroke: LINE2, 'stroke-width': 2 }, svg);
    var done = el('polyline', { fill: 'none', stroke: COL.haiku, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    var pts = VAL.map(function (v, i) {
      el('text', { x: sx(v[0]), y: H - 2, 'text-anchor': i === 0 ? 'start' : i === 3 ? 'end' : 'middle', 'font-size': 10, fill: LAB }, svg, i ? 'E' + i : 'initial');
      return el('circle', { cx: sx(v[0]), cy: sy(v[1]), r: 4, fill: '#fff', stroke: LINE2, 'stroke-width': 2 }, svg);
    });
    var big = $('#vbig'), when = $('#vwhen'), shown = 70.5, input = $('#step'), ticks = $('#ticks');
    function set(s) {
      items.forEach(function (li, i) {
        li.classList.toggle('empty', s < i + 1);
        li.classList.toggle('fresh', s === i + 1);
        var txt = RULES[i], ed = false;
        for (var k in EDIT) if (s >= +k && EDIT[k][0] === i) { txt = EDIT[k][1]; ed = true; }
        if (ed && EDIT[s] && EDIT[s][0] === i) li.classList.add('fresh');
        li.classList.toggle('edited', ed);
        $('.t', li).textContent = txt;
      });
      var ck = VAL.filter(function (v) { return v[0] <= s; }), last = ck[ck.length - 1];
      done.setAttribute('points', ck.map(function (v) { return sx(v[0]) + ',' + sy(v[1]); }).join(' '));
      pts.forEach(function (p, i) { var on = i < ck.length; p.setAttribute('fill', on ? COL.haiku : '#fff'); p.setAttribute('stroke', on ? COL.haiku : LINE2); });
      var from = shown; tween(500, function (t) { shown = lerp(from, last[1], t); big.innerHTML = shown.toFixed(1) + '<small>%</small>'; });
      when.textContent = s ? 'Step ' + s + ' of 12 · last checkpoint: ' + last[2] : 'Initial instructions, no learned rules';
      input.style.setProperty('--p', (s / 12 * 100) + '%');
    }
    for (var s = 0; s <= 12; s++) {
      var t = document.createElement('span'); t.style.left = (s / 12 * 100) + '%';
      if (s % 4 === 0) { t.className = 'ep'; t.innerHTML = s === 0 ? 'start<small>no rules</small>' : 'step ' + s + '<small>end of epoch ' + s / 4 + '</small>'; } else t.textContent = s;
      ticks.appendChild(t);
    }
    input.addEventListener('input', function () { stop(); set(+input.value); });
    var timer = null, playBtn = $('#play');
    var ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>', ICON_PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
    function stop() { if (timer) { clearInterval(timer); timer = null; playBtn.innerHTML = ICON_PLAY; playBtn.setAttribute('aria-label', 'Play'); } }
    function play() {
      if (+input.value >= 12) { input.value = 0; set(0); }
      playBtn.innerHTML = ICON_PAUSE; playBtn.setAttribute('aria-label', 'Pause');
      timer = setInterval(function () { var v = +input.value + 1; input.value = v; set(v); if (v >= 12) stop(); }, 1100);
    }
    playBtn.addEventListener('click', function () { if (timer) stop(); else play(); });
    if (reduce) { input.value = 12; set(12); } else { input.value = 0; set(0); onView(list, function () { setTimeout(play, 400); }, .4); }

  })();

  /* ---------------- bars fill in when their panel is on screen ---------------- */
  (function () { var seen = []; $$('.bar i[data-w]').forEach(function (b) { var p = b.closest('.panel') || b.parentNode; if (seen.indexOf(p) < 0) seen.push(p); });
    seen.forEach(function (p) { if (reduce) bars(p); else onView(p, function () { bars(p); }, .3); }); })();

  /* ---------------- BibTeX ---------------- */
  (function () {
    var b = $('#copybib'); if (!b) return;
    b.addEventListener('click', function () {
      var txt = $('#bibtext').textContent;
      function ok() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy BibTeX'; }, 1600); }
      function fb() { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} document.body.removeChild(ta); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
    });
  })();
})();
