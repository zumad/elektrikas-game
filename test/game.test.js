const test = require('node:test');
const assert = require('node:assert');
const Checks = require('../js/checks.js');
const Zones = require('../js/zones.js');
const { jobs } = require('../js/jobs.js');

const job = (id) => jobs.find((j) => j.id === id);
const failing = (id, wires) => job(id).check(job(id).bench, wires).filter((r) => !r.ok).map((r) => r.text).join(' | ');
const w = (a, b, c) => ({ a, b, c });
const without = (id, a, b) => job(id).solution.filter((x) => !(x.a === a && x.b === b));

for (const j of jobs.filter((x) => x.kind === 'bench')) {
  test(j.id + ': the model answer passes and the starting board does not', () => {
    assert.equal(failing(j.id, j.solution), '');
    assert.notEqual(failing(j.id, j.wires), '');
  });
  test(j.id + ': the model answer respects terminal capacity', () => {
    const cap = (t) => {
      const p = j.bench.parts.find((x) => x.id === t.split('.')[0]);
      if (p.cap) return p.cap;
      if (p.type === 'socket' || p.type === 'lamp' || t === 'main.Lout' || t === 'main.Nout') return 2;
      return 1;
    };
    const used = {};
    j.solution.forEach((x) => [x.a, x.b].forEach((t) => { used[t] = (used[t] || 0) + 1; }));
    for (const t in used) assert.ok(used[t] <= cap(t), t);
  });
}

test('switch in the neutral is reported as dangerous', () => {
  const wires = [
    w('feed.L', 'la.L', 'l'), w('la.N', 's1.1', 'n'), w('s1.L', 'feed.N', 'n'), w('feed.PE', 'la.PE', 'pe'),
  ];
  assert.match(failing('switch', wires), /nutraukia nulį/);
});
test('a direct line to neutral link is a short, even behind an open switch', () => {
  assert.match(failing('switch', [w('feed.L', 's1.L', 'l'), w('s1.1', 'feed.N', 'l')]), /Trumpasis jungimas/);
});
test('neutral linked to earth in a socket is refused', () => {
  assert.match(failing('socket', job('socket').solution.concat([w('x1.b', 'x1.PE', 'n')])), /nulis sujungtas su įžeminimu/);
});
test('missing socket earth is reported', () => {
  assert.match(failing('socket', without('socket', 'feed.PE', 'x1.PE')), /įžeminimo kontaktas neprijungtas/);
});
test('lights in series are dim', () => {
  const wires = without('lamp2', 'w3', 'la.N').filter((x) => !(x.a === 'w2' && x.b === 'lb.L'))
    .concat([w('la.N', 'lb.L', 'k')]);
  assert.match(failing('lamp2', wires), /tik 115 V/);
});
test('two-way switches: crossed travellers also pass, a common swapped with an output fails', () => {
  const base = job('twoway').solution.filter((x) => !/^s1\.[12]$/.test(x.a));
  assert.equal(failing('twoway', base.concat([w('s1.1', 's2.2', 'k'), w('s1.2', 's2.1', 'g')])), '');
  const swap = { 's2.L': 's2.1', 's2.1': 's2.L' };
  const bad = job('twoway').solution.map((x) => ({ a: swap[x.a] || x.a, b: swap[x.b] || x.b, c: x.c }));
  assert.match(failing('twoway', bad), /neklauso abiejų/);
});
test('panel: neutral on the other group’s bar trips the RCD', () => {
  const wires = without('panel', 'n1', 'c2.N').concat([w('n2', 'c2.N', 'n')]);
  assert.match(failing('panel', wires), /srovės trūksta/);
});
test('panel: a neutral that skips the main switch is found', () => {
  const wires = without('panel', 'main.Nout', 'rcd1.Nin').concat([w('feed.N', 'rcd1.Nin', 'n')]);
  assert.match(failing('panel', wires), /Išjungus įvadinį kirtiklį/);
});
test('wrong colours are reported', () => {
  const wires = job('socket').solution.map((x) => ({ ...x, c: x.c === 'pe' ? 'n' : x.c }));
  assert.match(failing('socket', wires), /geltonu-žaliu/);
});

test('route: model answers stay in the zones, a diagonal and a mid-wall drop do not', () => {
  const { wall, runs } = job('route');
  for (const r of runs) {
    const pts = [r.from, ...r.solution, r.to];
    for (let i = 1; i < pts.length; i++) assert.equal(Zones.checkSegment(wall, pts[i - 1], pts[i]), null);
  }
  assert.match(Zones.checkSegment(wall, runs[1].from, runs[1].to), /įstrižai/);
  assert.match(Zones.checkSegment(wall, { x: 180, y: 230 }, { x: 180, y: 30 }), /už zonų ribų/);
  assert.match(Zones.checkSegment(wall, { x: 210, y: 105 }, { x: 350, y: 105 }), /langą/);
});
test('sizing: the model answer obeys load ≤ breaker ≤ cable', () => {
  const { circuits, cables } = job('plan');
  for (const c of circuits) {
    assert.ok(c.amps <= c.breaker && c.breaker <= cables.find((x) => x.s === c.cable).iz && c.breaker <= (c.max || 99), c.id);
  }
});
test('every step uses a tool that is on the belt, and every question has one right answer', () => {
  for (const j of jobs) {
    (j.steps || []).forEach((s) => assert.ok(j.tools.includes(s.tool)));
    [...(j.prep || []), ...(j.quiz || [])].forEach((q) => assert.equal(q.opts.filter((o) => o.ok).length, 1));
  }
});

/* Vytas */
const { LINES, makeBag } = require('../js/lines.js');
test('Vytas has at least five lines for every moment and never repeats one early', () => {
  const next = makeBag();
  for (const kind in LINES) {
    const n = LINES[kind].length;
    assert.ok(n >= 5, kind);
    assert.equal(new Set(LINES[kind].map((l) => l.t)).size, n, kind);
    const round = Array.from({ length: n }, () => next(kind).id);
    assert.equal(new Set(round).size, n, kind);
    assert.notEqual(next(kind).id, round[n - 1], kind);
  }
});
test('every line Vytas says has a recording and the music file exists', () => {
  const fs = require('node:fs'), path = require('node:path');
  global.self = {};
  require('../js/recordings.js');
  const { vytas, music } = global.self.Recordings;
  const ids = Object.entries(LINES).flatMap(([k, l]) => l.map((_, i) => k + '-' + (i + 1)));
  assert.deepEqual([...vytas].sort(), ids.sort());
  for (const f of [...vytas.map((v) => 'vytas/' + v), ...music]) assert.ok(fs.statSync(path.join(__dirname, '../audio', f + '.mp3')).size > 2000, f);
});

/* Calculations */
const { NUMBERS } = require('../js/numbers.js');
test('every job has calculations and trivia, and the calculations are right', () => {
  for (const j of jobs) {
    assert.ok(NUMBERS[j.id].calc.length && NUMBERS[j.id].trivia.length, j.id);
    for (const [title, , sum] of NUMBERS[j.id].calc) {
      const plain = sum.replace(/mm²|[\p{L}Ω]/gu, '').replace(/ /g, '').replace(/,/g, '.');
      const js = (s) => s.replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
      const [left, right] = plain.split(/[=≈]/).map((s) => Function('return ' + js(s))());
      assert.ok(Math.abs(left - right) <= Math.abs(left) * 0.03, title + ': ' + left + ' is not ' + right);
    }
  }
});

/* Legend */
test('the legend explains every letter that a job uses', () => {
  const { LETTERS, BY_JOB } = require('../js/legend.js');
  const uses = {
    V: /\d V(?!\p{L})/u, W: /\d W(?!\p{L})/u, kWh: /kWh/, A: /\d A(?!\p{L})/u, mA: /\d mA/, kW: /\d kW(?!h)/, mm2: /mm²/, ohm: /(^|[^M])Ω/, Mohm: /MΩ/, ms: /\d ms/,
    B: /"B\d\d|B32/, IP: /IP\d\d/, IPX4: /IPX4/, LED: /LED/, ESO: /ESO/, PE: /PE(?!\p{L})/u,
  };
  for (const j of jobs) {
    BY_JOB[j.id].forEach((k) => assert.ok(LETTERS[k], k));
    const content = JSON.stringify([j, NUMBERS[j.id]]);
    for (const k in uses) if (uses[k].test(content)) assert.ok(BY_JOB[j.id].includes(k), j.id + ' uses ' + k);
  }
});

test('index.html carries the fingerprints of the current files (npm run stamp)', () => {
  const { stamp, page } = require('../tools/stamp.js');
  const html = require('node:fs').readFileSync(page, 'utf8');
  assert.equal(html, stamp(html));
  assert.equal(html.match(/\?v=\w{8}"/g).length, 13);
});
