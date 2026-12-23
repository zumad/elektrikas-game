/* One engine per kind of job. Each gets (host, job, api) where api has say(), slip() and finish(). */
(function (root) {
  'use strict';
  const { Checks, Zones, Draw } = root;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Enter and Space act like a click on SVG controls. */
  function onPress(el, fn) {
    el.addEventListener('click', fn);
    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg')) { e.preventDefault(); fn(e); }
    });
  }
  function toolbelt(items, current, attr) {
    return '<div class="belt" role="group" aria-label="Tools">' + items.map((i) => '<button class="tool" ' + attr + '="' + i.id + '" aria-pressed="' + (i.id === current) + '">' + i.icon + '<span>' + i.name + '</span></button>').join('') + '</div>';
  }
  /* Redrawing replaces the focused element, so find its twin afterwards. */
  function keepFocus(host, draw) {
    const f = document.activeElement;
    let key = null;
    if (f && host.contains(f)) for (const a of ['data-t', 'data-comp', 'data-spot', 'data-tool', 'data-c', 'data-act', 'data-item']) if (f.hasAttribute(a)) key = '[' + a + '="' + f.getAttribute(a) + '"]';
    const scroller = host.querySelector('.board');
    const left = scroller ? scroller.scrollLeft : 0;
    draw();
    const next = host.querySelector('.board');
    if (next) next.scrollLeft = left;
    const el = key && host.querySelector(key);
    if (el) el.focus({ preventScroll: true });
  }

  /* Questions */
  function quiz(host, items, api) {
    let n = 0;
    const show = () => {
      const it = items[n], opts = shuffle(it.opts);
      host.innerHTML = '<div class="quiz">' + (items.length > 1 ? '<p class="step">Question ' + (n + 1) + ' of ' + items.length + '</p>' : '') +
        (it.meter ? '<svg class="meter" viewBox="0 0 330 150" role="img" aria-label="' + it.meter.join(' ') + '"><rect width="330" height="150" rx="14" fill="#f3a33a"/><rect x="14" y="14" width="302" height="122" rx="8" fill="#26282b"/><rect x="26" y="26" width="278" height="68" rx="4" fill="#d3e6bd"/><text x="214" y="80" text-anchor="end" font-size="56" font-weight="600" fill="#10213a">' + it.meter[0] + '</text><text x="228" y="80" font-size="30" font-weight="600" fill="#10213a">' + it.meter[1] + '</text><text x="165" y="121" text-anchor="middle" font-size="17" fill="#fff">' + it.meter[2] + '</text></svg>' : '') +
        '<h2 tabindex="-1">' + it.q + '</h2><div class="opts">' + opts.map((o, i) => '<button data-o="' + i + '">' + o.t + '</button>').join('') + '</div><div class="say" aria-live="polite"></div><div class="acts"></div></div>';
      if (n) host.querySelector('h2').focus({ preventScroll: true });
      host.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
        const o = opts[b.dataset.o], say = host.querySelector('.say');
        say.textContent = o.why;
        say.className = 'say ' + (o.ok ? 'good' : 'bad');
        b.classList.add(o.ok ? 'right' : 'no');
        b.disabled = true;
        if (!o.ok) return api.slip();
        host.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; });
        const last = n === items.length - 1;
        if (last && api.auto) return api.finish();
        host.querySelector('.acts').innerHTML = '<button class="btn main">' + (last ? 'Start the job' : 'Next question') + '</button>';
        const go = host.querySelector('.acts button');
        go.addEventListener('click', () => { if (last) api.finish(); else { n++; show(); } });
        go.focus({ preventScroll: true });
      }));
    };
    show();
  }

  /* Tool on the right spot, in the right order */
  function steps(host, job, api) {
    let n = 0, tool = job.tools[0], say = null;
    const draw = () => {
      const s = job.steps[n];
      host.innerHTML = '<p class="goal">' + (s ? s.goal : 'All steps done.') + '</p><div class="board">' + Draw.SCENE[job.scene](n) + '</div>' +
        '<p class="hint swipe">Swipe the picture sideways to see all of it.</p>' +
        (s ? toolbelt(job.tools.map((t) => ({ id: t, name: Draw.TOOL[t][0], icon: Draw.toolIcon(t) })), tool, 'data-tool') : '') +
        '<div class="say ' + (say ? say.k : '') + '" aria-live="polite">' + (say ? say.t : s ? 'Pick a tool, then press the place on the picture where you want to use it.' : '') + '</div>';
    };
    host.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tool]');
      if (b) { tool = b.dataset.tool; keepFocus(host, draw); }
    });
    onPress(host, (e) => {
      const h = e.target.closest('[data-spot]'), s = job.steps[n];
      if (!h || !s) return;
      const spot = h.dataset.spot;
      if (tool === s.tool && spot === s.spot) {
        n++;
        say = { k: s.alarm ? 'bad' : 'good', t: s.say };
      } else {
        const why = job.wrong[tool + '@' + spot] || job.wrong[tool + '@*'];
        say = { k: 'bad', t: why || 'The ' + Draw.TOOL[tool][0].toLowerCase() + ' does nothing useful there right now. Read the goal above the picture again.' };
        if (why) api.slip();
      }
      keepFocus(host, draw);
      if (n === job.steps.length) api.finish();
    });
    draw();
  }

  /* Free wiring with a simulated result */
  function bench(host, job, api) {
    const B = job.bench, W = B.w || 800;
    B.parts.filter((p) => p.type === 'load').forEach((c) => { B.parts.find((p) => p.id === c.breaker).for = c.label; });
    const T = {};
    B.parts.forEach((p) => Draw.terms(p).forEach((t) => { T[t.id] = t; }));
    let wires = job.wires.slice(), past = [], colour = 'l', from = null, cut = false, pos = {}, power = false, result = null, note = null, flash = false, solved = false, fails = 0;
    B.parts.forEach((p) => { if (/^(switch|twoway|twogang)$/.test(p.type)) pos[p.id] = 0; });
    const used = (id) => wires.filter((x) => x.a === id || x.b === id).length;

    /* Where the end of a wire sits on a terminal, connector slot or bar screw */
    function end(id, w, otherId) {
      const t = T[id];
      if (!t.node) {
        const mine = wires.filter((x) => x.a === id || x.b === id);
        const off = mine.length > 1 ? (mine.indexOf(w) - (mine.length - 1) / 2) * 11 : 0;
        return { p: [t.x + off, t.y], d: t.dir };
      }
      // Slots are handed out left to right by where each wire comes from, so wires cross less.
      const far = (x) => T[x.a === id ? x.b : x.a].x;
      const mine = wires.filter((x) => x.a === id || x.b === id).sort((p, q) => far(p) - far(q));
      const o = T[otherId], d = o.y < t.y ? -1 : 1;
      const part = B.parts.find((p) => p.id === id);
      const spread = part.type === 'bar' ? Math.floor((mine.indexOf(w) + 0.5) / mine.length * t.cap) : mine.indexOf(w);
      return { p: [Draw.slotX(part, spread), t.y + (part.type === 'bar' ? 0 : d * t.half)], d };
    }
    function render() {
      const sim = Checks.simulate(B, wires, pos);
      const st = { pos, volts: power ? sim.volts : {}, fed: (id) => power && !sim.short && sim.on(id + '.L', 'L') && sim.on(id + '.N', 'N') };
      const bx = B.box;
      host.innerHTML = '<p class="goal">' + job.brief + '</p><div class="board ' + (cut ? 'cutting' : '') + '"><svg viewBox="0 0 ' + W + ' ' + B.h + '"><defs><radialGradient id="glow"><stop offset="0" stop-color="#ffe04d"/><stop offset="1" stop-color="#ffe04d" stop-opacity="0"/></radialGradient></defs><rect width="' + W + '" height="' + B.h + '" fill="#dcd7cf"/>' +
        (bx ? '<rect x="' + bx.x + '" y="' + bx.y + '" width="' + bx.w + '" height="' + bx.h + '" rx="12" fill="#c3c7cc" stroke="#8b9197" stroke-width="2"/><text x="' + (bx.x + 14) + '" y="' + (bx.y + 24) + '" font-size="15" fill="#10213a">' + bx.label + '</text>' : '') +
        B.parts.map((p) => Draw.part(p, st)).join('') +
        Object.values(T).map((t) => term(t)).join('') +
        '<g>' + wires.map((x, i) => { const a = end(x.a, x, x.b), b = end(x.b, x, x.a); return '<g data-wire="' + i + '">' + Draw.wirePath(a.p, b.p, x.c, a.d, b.d) + '</g>'; }).join('') + '</g>' +
        Object.values(T).filter((t) => t.lab).map((t) => '<text x="' + t.x + '" y="' + (t.y + (t.dir < 0 ? 24 : -14)) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#10213a" stroke="#fff" stroke-width="3" paint-order="stroke" pointer-events="none">' + t.lab + '</text>').join('') +
        B.parts.filter((p) => p.type === 'bar').map((p) => '<g pointer-events="none">' + Draw.label(p.labelX || p.x, p.y + (p.labelX ? -26 : 38), p.label) + '</g>').join('') +
        (flash ? '<rect class="flash" width="' + W + '" height="' + B.h + '" fill="#fff8d0"/>' : '') + '</svg></div>' +
        '<p class="hint">' + (cut ? 'Press a wire to remove it.' : from ? 'Now press the second terminal.' : 'Pick a colour, then press two terminals to join them.' + (Object.keys(pos).length ? ' Press a switch to operate it.' : '')) + '<span class="swipe"> Swipe the board sideways to see all of it.</span></p>' +
        toolbelt(Object.keys(Draw.WIRE).map((c) => ({ id: c, name: Draw.WIRE_NAME[c] + ', ' + Draw.WIRE_USE[c], icon: '<i class="swatch" style="background:' + (c === 'pe' ? 'repeating-linear-gradient(90deg,#3f9b2f 0 5px,#f2dc1f 5px 10px)' : Draw.WIRE[c]) + '"></i>' })).concat({ id: 'cut', name: 'Remove a wire', icon: Draw.toolIcon('cutters') }), cut ? 'cut' : colour, 'data-c') +
        '<div class="acts"><button class="btn main" data-act="power">' + (power ? 'Switch off' : 'Check and switch on') + '</button><button class="btn" data-act="undo" ' + (past.length ? '' : 'disabled') + '>Undo</button><button class="btn" data-act="reset">Start over</button>' + (fails > 1 && !solved ? '<button class="btn" data-act="answer">Show a correct wiring</button>' : '') + '</div>' +
        '<div class="say ' + (note ? note.k : '') + '" aria-live="polite">' + (result ? '<ul>' + result.map((r) => '<li>' + Draw.mark(r.ok) + '<span>' + r.text + '</span></li>').join('') + '</ul>' : note ? esc(note.t) : '') + '</div>';
      flash = false;
    }
    function term(t) {
      const sel = from === t.id, nm = t.id.replace('.', ' ') + (t.lab ? '' : ''), full = used(t.id) >= t.cap;
      const attrs = 'class="t" data-t="' + t.id + '" tabindex="0" role="button" aria-label="Terminal ' + nm + (full ? ', full' : '') + '"';
      if (t.node) return '<g ' + attrs + '><rect x="' + (t.x - t.w / 2 - 5) + '" y="' + (t.y - t.half - 5) + '" width="' + (t.w + 10) + '" height="' + (t.half * 2 + 10) + '" rx="10" fill="transparent" stroke="' + (sel ? '#f08a00' : 'transparent') + '" stroke-width="5"/></g>';
      return '<g ' + attrs + '><circle cx="' + t.x + '" cy="' + t.y + '" r="24" fill="transparent"/><circle cx="' + t.x + '" cy="' + t.y + '" r="11" fill="#e3d29b" stroke="' + (sel ? '#f08a00' : '#8c7630') + '" stroke-width="' + (sel ? 6 : 2) + '"/></g>';
    }
    const change = (fn) => { past.push(wires); wires = wires.slice(); fn(); power = false; result = null; };

    function press(id) {
      note = null;
      if (cut) { note = { k: '', t: 'You are holding the cutters. Pick a wire colour to connect again.' }; return; }
      if (!from) {
        if (used(id) >= T[id].cap) note = { k: 'bad', t: T[id].cap === 1 ? 'This terminal takes one wire, and it already has one. Branch off in a connector instead.' : 'Every place on this one is taken. Use another connector or terminal.' };
        else from = id;
        return;
      }
      if (from === id) { from = null; return; }
      if (used(id) >= T[id].cap) { note = { k: 'bad', t: 'That one is full. Branch off in a connector instead.' }; return; }
      if (wires.some((x) => (x.a === from && x.b === id) || (x.a === id && x.b === from))) { from = null; note = { k: '', t: 'These two are already joined.' }; return; }
      const a = from;
      change(() => wires.push({ a, b: id, c: colour }));
      from = null;
    }
    host.addEventListener('click', (e) => {
      const c = e.target.closest('[data-c]'), act = e.target.closest('[data-act]');
      if (c) { cut = c.dataset.c === 'cut'; if (cut) from = null; else colour = c.dataset.c; } else if (act) {
        const a = act.dataset.act;
        note = null;
        if (a === 'undo' && past.length) { wires = past.pop(); power = false; result = null; from = null; }
        if (a === 'reset') { change(() => { wires = job.wires.slice(); }); from = null; }
        if (a === 'answer') { change(() => { wires = job.solution.slice(); }); from = null; note = { k: '', t: 'This is one correct way. Trace each colour from the supply and back, then check and switch on.' }; }
        if (a === 'power') { from = null; if (power) { power = false; result = null; } else tryPower(); }
      } else return;
      keepFocus(host, render);
      if (solved === 'now') { solved = true; api.finish(); }
    });
    onPress(host, (e) => {
      const t = e.target.closest('[data-t]'), p = e.target.closest('[data-comp]'), wr = e.target.closest('[data-wire]');
      if (wr && cut) change(() => wires.splice(+wr.dataset.wire, 1));
      else if (t) press(t.dataset.t);
      else if (p) {
        const g = e.target.closest('[data-gang]'), id = p.dataset.comp;
        const two = B.parts.find((x) => x.id === id).type === 'twogang';
        pos[id] = two ? (g ? pos[id] ^ +g.dataset.gang : (pos[id] + 1) % 4) : 1 - pos[id];
        if (power && Checks.simulate(B, wires, pos).short) { power = false; flash = true; }
      } else return;
      keepFocus(host, render);
    });
    function tryPower() {
      if (wires.length === job.wires.length && wires.every((x) => job.wires.includes(x))) { note = { k: '', t: 'Nothing new is connected yet.' }; return; }
      result = job.check(B, wires);
      const ok = result.every((r) => r.ok);
      flash = result.some((r) => r.short);
      power = !flash;
      result.sort((a, b) => a.ok - b.ok);
      note = { k: ok ? 'good' : 'bad' };
      if (ok) {
        Object.keys(pos).forEach((k) => { if (!pos[k]) pos[k] = B.parts.find((p) => p.id === k).type === 'twogang' ? 3 : 1; });
        const s = Checks.simulate(B, wires, pos);
        const lamp = B.parts.find((p) => p.type === 'twoway') && s.volts.la < 5;
        if (lamp) pos.s1 = 0;
        if (!solved) solved = 'now';
      } else { fails++; if (!solved) api.slip(); }
    }
    render();
  }

  /* Drawing cable routes on a wall */
  function route(host, job, api) {
    const wall = job.wall, H = wall.h, k = 2, X = (x) => x * k, Y = (y) => (H - y) * k;
    let r = 0, pts = [job.runs[0].from], done = [], zonesOn = false, say = null, bad = null, over = false, cursor = null;
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) <= 14;
    const line = (p, c, wd, extra) => '<polyline points="' + p.map((q) => X(q.x) + ',' + Y(q.y)).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + wd + '" stroke-linejoin="round" stroke-linecap="round" ' + (extra || '') + '/>';
    const complete = () => pts.length > 1 && pts[pts.length - 1] === job.runs[r].to;
    function draw() {
      const run = job.runs[r], w2 = wall.w * k, h2 = H * k;
      host.innerHTML = '<p class="goal">' + (over ? 'Both cables have a safe route.' : 'Run ' + (r + 1) + ' of ' + job.runs.length + ': from the junction box to the ' + run.label + '. Press the wall to add corners, then press the target.') + '</p>' +
        '<div class="board fit"><svg viewBox="0 0 ' + w2 + ' ' + h2 + '" id="wall" tabindex="0" role="application" aria-label="Bedroom wall, 420 by 260 centimetres"><rect width="' + w2 + '" height="' + h2 + '" fill="#dcd7cf"/>' +
        (zonesOn ? Zones.zones(wall).map((z) => (z.dir === 'h' ? '<rect x="0" y="' + Y(z.hi) + '" width="' + w2 + '" height="' + (z.hi - z.lo) * k + '"' : '<rect x="' + X(z.lo) + '" y="0" width="' + (z.hi - z.lo) * k + '" height="' + h2 + '"') + ' fill="#0b4fa8" opacity=".22"/>').join('') : '') +
        wall.openings.map((o) => o.name === 'door'
          ? '<rect x="' + X(o.x) + '" y="' + Y(o.h) + '" width="' + o.w * k + '" height="' + o.h * k + '" fill="#a9713b" stroke="#f6f5f2" stroke-width="12"/><circle cx="' + (X(o.x + o.w) - 26) + '" cy="' + Y(100) + '" r="8" fill="#e3d29b"/>'
          : '<rect x="' + X(o.x) + '" y="' + Y(o.y + o.h) + '" width="' + o.w * k + '" height="' + o.h * k + '" fill="#a9d2f2" stroke="#f6f5f2" stroke-width="12"/><path d="M' + X(o.x + o.w / 2) + ' ' + Y(o.y) + 'v-' + o.h * k + '" stroke="#f6f5f2" stroke-width="10"/>').join('') +
        done.map((p) => line(p, '#565c62', 12) + line(p, '#a9afb5', 9, 'stroke-dasharray="3 4" style="stroke-linecap:butt"')).join('') +
        (over ? '' : line(pts, '#f08a00', 9)) + (bad ? line(bad, '#c8321f', 13) : '') +
        job.runs.map((q, i) => '<rect x="' + (X(q.to.x) - 20) + '" y="' + (Y(q.to.y) - 20) + '" width="40" height="40" rx="6" fill="#fff" stroke="' + (i === r && !over ? '#f08a00' : '#6b7177') + '" stroke-width="5"/>' + (i ? '<circle cx="' + (X(q.to.x) - 6) + '" cy="' + Y(q.to.y) + '" r="3" /><circle cx="' + (X(q.to.x) + 6) + '" cy="' + Y(q.to.y) + '" r="3"/>' : '<rect x="' + (X(q.to.x) - 8) + '" y="' + (Y(q.to.y) - 11) + '" width="16" height="22" fill="#cfd6dd" stroke="#6b7177"/>')).join('') +
        '<circle cx="' + X(150) + '" cy="' + Y(230) + '" r="19" fill="#f2f0ea" stroke="#6b7177" stroke-width="4"/>' +
        pts.slice(1).map((p) => '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="7" fill="#f08a00"/>').join('') +
        '<g id="cross" pointer-events="none">' + cross() + '</g></svg></div>' +
        '<div class="acts"><button class="btn main" data-act="check" ' + (complete() ? '' : 'disabled') + '>Check this route</button><button class="btn" data-act="undo" ' + (pts.length > 1 ? '' : 'disabled') + '>Undo corner</button><button class="btn" data-act="zones" aria-pressed="' + zonesOn + '">' + (zonesOn ? 'Hide zones' : 'Show zones') + '</button></div>' +
        '<div class="say ' + (say ? say.k : '') + '" aria-live="polite">' + (say ? say.t : 'You can also move the marker with the arrow keys and add a corner with Enter.') + '</div>';
    }
    function cross() {
      if (!cursor || over) return '';
      const t = cursor.y + ' cm up, ' + (H - cursor.y) + ' cm below ceiling', x = Math.min(Math.max(X(cursor.x), 130), wall.w * k - 130), y = Y(cursor.y) < 60 ? Y(cursor.y) + 44 : Y(cursor.y) - 24;
      return '<path d="M' + X(cursor.x) + ' 0V' + H * k + 'M0 ' + Y(cursor.y) + 'H' + wall.w * k + '" stroke="#10213a" stroke-width="1.5" stroke-dasharray="5 5"/>' + Draw.label(x, y, t);
    }
    function snap(p) {
      const last = pts[pts.length - 1];
      let x = Math.round(p.x / 5) * 5, y = Math.round(p.y / 5) * 5;
      if (Math.abs(x - last.x) <= 10 && Math.abs(y - last.y) > 10) x = last.x;
      else if (Math.abs(y - last.y) <= 10 && Math.abs(x - last.x) > 10) y = last.y;
      return { x: Math.min(Math.max(x, 0), wall.w), y: Math.min(Math.max(y, 0), H) };
    }
    const at = (e) => { const b = host.querySelector('#wall').getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * wall.w, y: H - (e.clientY - b.top) / b.height * H }; };
    function add(p) {
      if (over || complete()) return;
      bad = null; say = null;
      const to = job.runs[r].to;
      if (near(p, to)) {
        const last = pts[pts.length - 1];
        // Slide the last corner a little so that the final piece is straight.
        if (pts.length > 1) {
          if (last.x !== to.x && Math.abs(last.x - to.x) <= 10) pts[pts.length - 1] = { x: to.x, y: last.y };
          else if (last.y !== to.y && Math.abs(last.y - to.y) <= 10) pts[pts.length - 1] = { x: last.x, y: to.y };
        }
        pts.push(to);
      } else pts.push(snap(p));
    }
    host.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.target.closest('#wall') && !over) { cursor = snap(at(e)); host.querySelector('#cross').innerHTML = cross(); } });
    host.addEventListener('keydown', (e) => {
      if (e.target.id !== 'wall') return;
      const d = { ArrowUp: [0, 5], ArrowDown: [0, -5], ArrowLeft: [-5, 0], ArrowRight: [5, 0] }[e.key];
      cursor = cursor || { ...pts[pts.length - 1] };
      if (d) { e.preventDefault(); cursor = { x: Math.min(Math.max(cursor.x + d[0], 0), wall.w), y: Math.min(Math.max(cursor.y + d[1], 0), H) }; host.querySelector('#cross').innerHTML = cross(); }
      if (e.key === 'Enter') { add(cursor); draw(); host.querySelector('#wall').focus({ preventScroll: true }); }
    });
    host.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]');
      if (e.target.closest('#wall')) add(at(e));
      else if (a && a.dataset.act === 'undo') { pts.pop(); bad = null; say = null; } else if (a && a.dataset.act === 'zones') zonesOn = !zonesOn;
      else if (a && a.dataset.act === 'check') {
        bad = null;
        for (let i = 1; i < pts.length && !bad; i++) {
          const why = Zones.checkSegment(wall, pts[i - 1], pts[i]);
          if (why) { bad = [pts[i - 1], pts[i]]; say = { k: 'bad', t: why }; }
        }
        if (bad) api.slip();
        else {
          done.push(pts);
          say = { k: 'good', t: 'Every piece is inside a zone. Someone with a drill in twenty years will thank you.' };
          if (r + 1 < job.runs.length) { r++; pts = [job.runs[r].from]; } else over = true;
        }
      } else return;
      draw();
      if (over && !host.dataset.over) { host.dataset.over = 1; api.finish(); }
    });
    draw();
  }

  /* Cable and breaker sizes */
  function sizing(host, job, api) {
    const pick = {}, verdict = {};
    job.circuits.forEach((c) => { pick[c.id] = {}; });
    let over = false;
    const seg = (c, key, list, unit) => '<div class="pick"><span>' + (key === 'cable' ? 'Cable' : 'Breaker') + '</span><div class="seg">' + list.map((v) => '<button data-k="' + c.id + '|' + key + '|' + v + '" aria-pressed="' + (pick[c.id][key] === v) + '" aria-label="' + c.name + ', ' + key + ' ' + v + ' ' + unit + '">' + v + '</button>').join('') + '</div></div>';
    function draw() {
      host.innerHTML = '<p class="goal">' + job.brief + ' Cable sizes are in mm², breakers in amps.</p><div class="size">' + job.circuits.map((c) => '<div><p><strong>' + c.name + '</strong><small>' + c.note + '</small></p><div>' + seg(c, 'cable', job.cables.map((x) => x.s), 'square millimetres') + seg(c, 'breaker', job.breakers, 'amps') + '</div>' + (verdict[c.id] ? '<p class="verdict ' + (verdict[c.id].ok ? 'good' : 'bad') + '">' + verdict[c.id].t + '</p>' : '') + '</div>').join('') + '</div><div class="acts"><button class="btn main" data-act="check">Check my choices</button></div><div class="say" aria-live="polite"></div>';
    }
    function judge(c) {
      const p = pick[c.id];
      if (!p.cable || !p.breaker) return { t: 'Choose both a cable and a breaker.' };
      const iz = job.cables.find((x) => x.s === p.cable).iz;
      if (p.breaker < c.amps) return { t: 'The load draws about ' + c.amps + ' A, so a ' + p.breaker + ' A breaker would keep tripping.' };
      if (p.breaker > iz) return { t: 'Fire risk: ' + p.cable + ' mm² carries about ' + iz + ' A in an insulated wall, but the breaker lets ' + p.breaker + ' A through all day.' };
      if (c.max && p.breaker > c.max) return { t: 'The cable copes, but the sockets are only made for ' + c.max + ' A. The socket would melt first.' };
      if (p.breaker > c.breaker) return { t: 'It would work, but it is far more than this circuit needs. The smaller breaker clears a fault sooner.' };
      return { ok: true, t: c.amps + ' A load ≤ ' + p.breaker + ' A breaker ≤ ' + iz + ' A cable.' + (p.cable > c.cable ? ' Safe, but thicker than needed: ' + c.cable + ' mm² is enough, and easier to bend into the boxes.' : '') };
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'), a = e.target.closest('[data-act]');
      if (b) { const [id, key, v] = b.dataset.k.split('|'); pick[id][key] = +v; delete verdict[id]; const sel = '[data-k="' + b.dataset.k + '"]'; draw(); host.querySelector(sel).focus({ preventScroll: true }); return; }
      if (!a) return;
      job.circuits.forEach((c) => { verdict[c.id] = judge(c); });
      const bad = job.circuits.filter((c) => !verdict[c.id].ok).length;
      draw();
      const s = host.querySelector('.say');
      s.className = 'say ' + (bad ? 'bad' : 'good');
      s.textContent = bad ? bad + (bad === 1 ? ' circuit needs' : ' circuits need') + ' another look.' : 'Every breaker protects its cable.';
      if (bad) api.slip(); else if (!over) { over = true; api.finish(); }
    });
    draw();
  }

  /* Bathroom placement */
  function place(host, job, api) {
    const R = job.wall, k = 2.1, X = (x) => x * k, Y = (y) => (R.h - y) * k;
    const pos = {}, marks = {};
    let sel = job.items[0].id, say = null, zonesOn = false, over = false;
    function zoneOf(it, p) {
      const left = p.x - it.w / 2, low = p.y - it.h / 2;
      if (low >= R.top) return 3;
      if (left < R.tub) return low < 55 ? 0 : 1;
      return left < R.zone2 ? 2 : 3;
    }
    function judge(it) {
      const p = pos[it.id];
      if (!p) return 'Not placed yet.';
      const z = zoneOf(it, p), zn = z === 0 ? 'inside the bath (zone 0)' : 'in zone ' + z;
      if (z < 3 && it.id === 'ip20') return 'This light is ' + zn + '. An IP20 light has no protection against water. Zone 2 needs at least IPX4.';
      if (z < 2 && it.id === 'ip44') return 'This mirror light is ' + zn + '. A 230 V light belongs in zone 2 or beyond, unless its maker approves it for zone 1.';
      if (z < 3 && it.id !== 'ip44') return it.name + ' is ' + zn + '. No sockets, switches or junction boxes in zones 0, 1 or 2. Move it at least 60 cm from the bath edge.';
      if (it.id === 'socket' && p.y < 30) return 'The socket is too close to the floor. Keep it clear of a flood and reachable above the machine.';
      return null;
    }
    const icon = (it, x, y) => {
      const w = it.w * k, h = it.h * k, l = x - w / 2, t = y - h / 2, light = it.id.startsWith('ip');
      return '<rect x="' + l + '" y="' + t + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (light ? '#ffe58a' : '#fff') + '" stroke="' + (marks[it.id] ? '#c8321f' : sel === it.id ? '#f08a00' : '#6b7177') + '" stroke-width="' + (marks[it.id] || sel === it.id ? 6 : 3) + '"/>' +
        (it.id === 'socket' ? '<circle cx="' + (x - 7) + '" cy="' + y + '" r="3.5"/><circle cx="' + (x + 7) + '" cy="' + y + '" r="3.5"/>' : it.id === 'switch' ? '<rect x="' + (x - 8) + '" y="' + (y - 11) + '" width="16" height="22" fill="#cfd6dd" stroke="#6b7177"/>' : it.id === 'jbox' ? '<path d="M' + (x - 9) + ' ' + (y - 9) + 'l18 18m0-18l-18 18" stroke="#6b7177" stroke-width="3"/>' : Draw.text(x, y + 6, it.id === 'ip44' ? 'IP44' : 'IP20', 'font-weight="700" style="font-size:15px"'));
    };
    function draw() {
      const w2 = X(R.w), h2 = R.h * k;
      const zone = (x, a, y, b, n, o) => '<rect x="' + X(x) + '" y="' + Y(y) + '" width="' + X(a) + '" height="' + (y - b) * k + '" fill="#0b4fa8" opacity="' + o + '"/>' + Draw.label(X(x + a / 2), Y(y) + 24, 'Zone ' + n);
      host.innerHTML = '<p class="goal">' + job.brief + '</p><div class="board fit"><svg id="bathwall" viewBox="0 0 ' + w2 + ' ' + h2 + '" tabindex="0" role="application" aria-label="Bathroom wall. Press to place the selected item."><defs><pattern id="tile" width="42" height="42" patternUnits="userSpaceOnUse"><rect width="42" height="42" fill="#eef4f6"/><path d="M0 0H42V42" fill="none" stroke="#c9d6db" stroke-width="2"/></pattern></defs><rect width="' + w2 + '" height="' + h2 + '" fill="url(#tile)"/>' +
        '<rect x="' + X(214) + '" y="' + Y(200) + '" width="' + X(52) + '" height="' + 80 * k + '" rx="6" fill="#bfe0f2" stroke="#8fa6b1" stroke-width="3"/><rect x="' + X(208) + '" y="' + Y(85) + '" width="' + X(64) + '" height="' + 18 * k + '" rx="10" fill="#fff" stroke="#9aa5b1" stroke-width="3"/><rect x="' + X(234) + '" y="' + Y(67) + '" width="' + X(12) + '" height="' + 67 * k + '" fill="#fff" stroke="#9aa5b1" stroke-width="3"/>' +
        '<rect x="' + X(296) + '" y="' + Y(85) + '" width="' + X(60) + '" height="' + 85 * k + '" rx="6" fill="#fff" stroke="#9aa5b1" stroke-width="3"/><circle cx="' + X(326) + '" cy="' + Y(40) + '" r="44" fill="#6a8aa0" stroke="#c9d1d8" stroke-width="10"/>' +
        '<path d="M' + X(4) + ' ' + Y(55) + 'H' + X(150) + 'V' + Y(20) + 'Q' + X(150) + ' ' + Y(4) + ' ' + X(136) + ' ' + Y(4) + 'H' + X(4) + 'Z" fill="#fff" stroke="#9aa5b1" stroke-width="3"/><path d="M' + X(14) + ' ' + Y(55) + 'V' + Y(195) + 'q0-12 22-12h16" fill="none" stroke="#8b9197" stroke-width="7"/><path d="M' + X(20) + ' ' + Y(187) + 'h44l8 14h-60z" fill="#8b9197"/>' +
        (zonesOn ? zone(0, 150, 225, 55, 1, 0.42) + zone(150, 60, 225, 0, 2, 0.24) + '<rect x="' + X(4) + '" y="' + Y(55) + '" width="' + X(146) + '" height="' + 51 * k + '" fill="#07366f" opacity=".7"/>' + Draw.label(X(76), Y(28), 'Zone 0') : '') +
        job.items.filter((i) => pos[i.id]).map((i) => icon(i, X(pos[i.id].x), Y(pos[i.id].y))).join('') + '</svg></div>' +
        toolbelt(job.items.map((i) => ({ id: i.id, name: i.name + '<br><small>' + i.spec + '</small>', icon: '<span aria-hidden="true">' + (pos[i.id] ? Draw.mark(!marks[i.id]) : '<svg class="mark" viewBox="0 0 22 22"><circle cx="11" cy="11" r="9" fill="none" stroke="currentColor" stroke-width="2"/></svg>') + '</span>' })), sel, 'data-item') +
        '<div class="acts"><button class="btn main" data-act="check" ' + (job.items.every((i) => pos[i.id]) ? '' : 'disabled') + '>Check positions</button><button class="btn" data-act="zones">' + (zonesOn ? 'Hide zones' : 'Show zones') + '</button></div><div class="say ' + (say ? say.k : '') + '" aria-live="polite">' + (say ? say.t : 'Pick an item, then press the wall. Press again to move it. With a keyboard, use the arrow keys on the wall.') + '</div>';
    }
    const put = (x, y) => {
      const it = job.items.find((i) => i.id === sel);
      pos[sel] = { x: Math.round(Math.min(Math.max(x, it.w / 2 + 2), R.w - it.w / 2 - 2)), y: Math.round(Math.min(Math.max(y, it.h / 2 + 2), R.h - it.h / 2 - 2)) };
      delete marks[sel];
      say = null;
    };
    host.addEventListener('keydown', (e) => {
      const d = { ArrowUp: [0, 10], ArrowDown: [0, -10], ArrowLeft: [-10, 0], ArrowRight: [10, 0] }[e.key];
      if (e.target.id !== 'bathwall' || !d) return;
      e.preventDefault();
      const p = pos[sel] || { x: 190, y: 130 };
      put(p.x + d[0], p.y + d[1]);
      draw();
      host.querySelector('#bathwall').focus({ preventScroll: true });
    });
    host.addEventListener('click', (e) => {
      const b = e.target.closest('[data-item]'), a = e.target.closest('[data-act]');
      if (e.target.closest('#bathwall')) {
        const r = host.querySelector('#bathwall').getBoundingClientRect();
        const fresh = !pos[sel];
        put((e.clientX - r.left) / r.width * R.w, R.h - (e.clientY - r.top) / r.height * R.h);
        const next = fresh && job.items.find((i) => !pos[i.id]);
        if (next) sel = next.id;
      } else if (b) sel = b.dataset.item;
      else if (a && a.dataset.act === 'zones') zonesOn = !zonesOn;
      else if (a) {
        const bad = [];
        job.items.forEach((i) => { const why = judge(i); if (why) { marks[i.id] = 1; bad.push(why); } else delete marks[i.id]; });
        if (bad.length) { say = { k: 'bad', t: '<ul>' + bad.map((t) => '<li>' + Draw.mark(false) + '<span>' + t + '</span></li>').join('') + '</ul>' }; api.slip(); zonesOn = true; } else { say = { k: 'good', t: 'Nothing with an open contact is within reach of the bath, and the lights suit their positions.' }; zonesOn = true; }
        keepFocus(host, draw);
        if (!bad.length && !over) { over = true; api.finish(); }
        return;
      } else return;
      keepFocus(host, draw);
    });
    draw();
  }

  root.Engines = { quiz, steps, bench, route, sizing, place };
})(self);
