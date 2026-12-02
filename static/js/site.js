/* Mental Chronometry project page: interactive pieces. All curves are illustrative,
   drawn from the accounts in the paper; the paper reports no model runs. */
(function () {
  'use strict';
  var U = window.UI, $ = U.$, s = U.s, h = U.h;

  /* ---------- explorer: cost over angle under four accounts ---------- */
  function fold(t) { return Math.min(t, 360 - t); }
  var ACC = {
    Stepwise: { c: '#0b2545', f: function (t, hard) { return 20 + 0.45 * fold(t) + (hard ? 30 : 0); },
      n: 'Stepwise update: cost grows with the shortest angle and folds at 180°. Harder items add a constant, so the two lines stay parallel (interaction I = 0).' },
    Narration: { c: '#0072B2', f: function (t, hard) { return 20 + 0.45 * fold(t) + (hard ? 30 : 0); }, alt: function (t) { return 20 + 0.24 * t; },
      n: 'Narration: a model can copy the stepwise curve without updating any state, or follow the stated angle past 180° (gray dashes). A slope alone cannot separate it from stepwise update.' },
    Retry: { c: '#D55E00', f: function (t, hard) { var m = fold(t) / 180, p = 0.95 - 0.62 * m * m, q = hard ? 0.62 : 1; return 8 + 22 / (p * q); },
      n: 'Retry: E[C] = a + k / (p(m)·q(d)). Cost rises as success falls, with no step per degree. Harder items open a fan (I > 0), and cost is one function of accuracy.' },
    Direct: { c: '#009E73', f: function (t, hard) { return 40; },
      n: 'Direct: a forward pass or one tool call. Visible cost stays flat at every angle and difficulty, and a flat curve says nothing about simulation.' }
  };
  (function () {
    var plot = $('demo-plot'); if (!plot) return;
    var acc = 'Stepwise', hard = true;
    var ctl = $('demo-ctl');
    var box = U.seg(ctl, Object.keys(ACC), acc, function (o) { acc = o; draw(); }, 'Account');
    U.seg(ctl, ['Easier only', '+ Harder items'], '+ Harder items', function (o) { hard = o !== 'Easier only'; draw(); }, 'Difficulty');
    U.responsive(plot, function () { draw(); });
    function path(fn, X, Y) { var d = ''; for (var t = 0; t <= 360; t += 3) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(fn(t)).toFixed(1); return d; }
    function draw() {
      var W = plot.clientWidth; if (!W) return;
      plot.innerHTML = '';
      var H = 250, x0 = 46, x1 = W - 14, y0 = 10, y1 = H - 42, YM = 130;
      var X = function (t) { return x0 + t / 360 * (x1 - x0); }, Y = function (v) { return y1 - Math.min(v, YM) / YM * (y1 - y0); };
      var svg = s('svg', { class: 'ch', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Illustrative reasoning cost over rotation angle for the ' + acc + ' account' });
      U.axis(svg, x0, x1, y0, y1, [0, 90, 180, 270, 360].map(function (t) { return [X(t), t + '°']; }), [[Y(0), '0'], [Y(60), ''], [Y(120), '']], 'Rotation angle', 'Reasoning tokens');
      svg.appendChild(s('line', { x1: X(180), x2: X(180), y1: y0, y2: y1, stroke: '#c9d3df', 'stroke-dasharray': '3 4' }));
      var A = ACC[acc];
      function line(fn, attrs) {
        var p = s('path', Object.assign({ d: path(fn, X, Y), fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round' }, attrs));
        var L = 1400; p.style.strokeDasharray = attrs['stroke-dasharray'] || L; if (!attrs['stroke-dasharray']) { p.style.strokeDashoffset = L; p.style.transition = 'stroke-dashoffset .9s ease'; requestAnimationFrame(function () { requestAnimationFrame(function () { p.style.strokeDashoffset = 0; }); }); }
        svg.appendChild(p); return p;
      }
      if (A.alt) line(A.alt, { stroke: '#9aa7b6', 'stroke-dasharray': '7 6' });
      line(function (t) { return A.f(t, false); }, { stroke: A.c });
      if (hard && acc !== 'Direct') line(function (t) { return A.f(t, true); }, { stroke: '#0072B2', 'stroke-dasharray': '9 6', opacity: acc === 'Narration' ? .55 : 1 });
      var hit = s('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: 'transparent' }); svg.appendChild(hit);
      U.tip(hit, function (ev) {
        var r = svg.getBoundingClientRect(), t = Math.round(Math.max(0, Math.min(360, (ev.clientX - r.left - x0) / (x1 - x0) * 360)));
        return acc + ' at ' + t + '°: <b>' + Math.round(A.f(t, false)) + '</b> tokens (easier)' + (hard && acc !== 'Direct' ? ', <b>' + Math.round(A.f(t, true)) + '</b> (harder)' : '') + '<br><i>illustrative</i>';
      });
      plot.appendChild(svg);
      $('demo-note').textContent = A.n;
    }
    U.autocycle($('demo'), [box], 4200);
  })();

  /* ---------- test matrix ---------- */
  var TESTS = [
    { k: 'T1 Fold at 180°', r: ['p', 'q', 'q', 'f'], t: '<b>Fold.</b> Sample the full circle. Human times peak near 180° and fall again, the evidence for rotation through the shortest angle. A curve that keeps rising with the stated angle points to a process tied to the number, not the spatial relation.' },
    { k: 'T2 Task specificity', r: ['p', 'q', 'p', 'f'], t: '<b>Task specificity.</b> Ask a rotation-irrelevant question, such as the color of an end cube, about the same image pairs. As in Kosslyn, Ball and Reiser, the slope should appear only when the answer needs the transformation.' },
    { k: 'T3 Matched accuracy', r: ['p', 'q', 'f', 'f'], t: '<b>Matched accuracy.</b> Cross angle with noise and report the interaction I, the matched-accuracy gap &Delta; and each cell&rsquo;s accuracy. Retry predicts a fan and &Delta; = 0; stepwise update predicts &Delta; &ne; 0.' },
    { k: 'T4 Belief and image', r: ['p', 'f', 'q', 'f'], t: '<b>Belief and image.</b> After Borst and colleagues, tell the model it can reorient shapes in one step, and in a second arm replace the images with shuffled pixels while the prompt states the angle. Narration moves with the instruction and survives the image loss; stepwise update does the reverse.' },
    { k: 'T5 Interim state', r: ['p', 'f', 'f', 'f'], t: '<b>Interim state.</b> After Cooper&rsquo;s probe experiments, interrupt the trace and ask which rendered pose matches the current state, or decode pose from hidden states. A pass needs poses that move in order and a causal check: changing the midpoint state should change the answer.' }
  ];
  (function () {
    var body = $('tm-body'); if (!body) return;
    var rows = TESTS.map(function (T, i) {
      var tr = h('tr', { class: 'row', tabindex: '0' }, '<td>' + T.k + '</td>' + T.r.map(function (v) { return '<td>' + (v === 'q' ? '<span class="q">?</span>' : '<span class="dot ' + v + '"></span>') + '</td>'; }).join(''));
      tr.addEventListener('click', function () { pick(i); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') pick(i); });
      body.appendChild(tr); return tr;
    });
    var cur = 0, t = null;
    function pick(i) { cur = i; rows.forEach(function (r, j) { r.classList.toggle('on', j === i); }); $('tm-note').innerHTML = TESTS[i].t; }
    pick(0);
    U.autoplay($('tm'), function () { if (!t) t = setInterval(function () { pick((cur + 1) % TESTS.length); }, 3800); }, function () { clearInterval(t); t = null; });
  })();

  /* ---------- claim ladder ---------- */
  (function () {
    var host = $('ld-boxes'); if (!host) return;
    var ITEMS = [['slope', 'Nonzero slope'], ['T1', 'T1 fold at 180°'], ['T2', 'T2 task specificity'], ['T3', 'T3 matched accuracy'], ['T4', 'T4 belief and image'], ['T5', 'T5 interim state']];
    var boxes = {};
    ITEMS.forEach(function (it) {
      var l = h('label', {}, '<input type="checkbox"> ' + it[1]); host.appendChild(l);
      boxes[it[0]] = l.querySelector('input'); boxes[it[0]].addEventListener('change', update);
    });
    var PRE = { 'Model X': ['slope'], 'Model Y': ['slope', 'T1', 'T2', 'T3', 'T4'], 'All passed': ['slope', 'T1', 'T2', 'T3', 'T4', 'T5'], 'Clear': [] };
    var pbox = U.seg($('ld-presets'), Object.keys(PRE), 'Model Y', function (o) { set(PRE[o]); }, 'Preset');
    function set(on) { Object.keys(boxes).forEach(function (k) { boxes[k].checked = on.indexOf(k) >= 0; }); update(); }
    function update() {
      var b = function (k) { return boxes[k].checked; }, r = 0;
      if (b('slope')) { r = 1; if (b('T1') && b('T2') && b('T3')) { r = 2; if (b('T4') && b('T5')) r = 3; } }
      document.querySelectorAll('#rungs .rung').forEach(function (el) { var k = +el.dataset.r; el.classList.toggle('reached', k <= r); el.classList.toggle('top', k === r); });
    }
    set(PRE['Model Y']);
    U.autocycle($('ladder'), [pbox], 3600);
  })();
})();
