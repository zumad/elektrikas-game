/* Small DC-style circuit solver used by every wiring bench.
   Wires and closed contacts join terminals into nets. Lamps and appliances are resistors
   between nets. The supply holds L at 230 V, N at 0 V and PE at 0 V. */
(function (root) {
  'use strict';

  const SUPPLY = { L: 230, N: 0, PE: 0 };

  function makeNets(pairs) {
    const parent = {};
    const find = (t) => {
      if (!(t in parent)) parent[t] = t;
      while (parent[t] !== t) t = parent[t] = parent[parent[t]];
      return t;
    };
    for (const [a, b] of pairs) parent[find(a)] = find(b);
    return find;
  }

  /* pairs:   [[terminal, terminal], ...] wires and closed contacts
     loads:   [{ id, a, b, ohms }]
     sources: { L: terminal, N: terminal, PE: terminal } */
  function solve({ pairs, loads = [], sources }) {
    const net = makeNets(pairs);
    const src = { L: net(sources.L), N: net(sources.N), PE: net(sources.PE) };
    const on = (t, name) => net(t) === src[name];
    const short = src.L === src.N ? 'LN' : src.L === src.PE ? 'LPE' : null;
    const result = { net, on, short, bridged: src.N === src.PE, volts: {}, level: {} };
    if (short) {
      loads.forEach((l) => { result.volts[l.id] = 0; });
      result.potential = () => 0;
      return result;
    }

    const fixed = {};
    for (const k of ['L', 'N', 'PE']) fixed[src[k]] = SUPPLY[k];
    const free = [];
    for (const l of loads) {
      for (const t of [l.a, l.b]) {
        const n = net(t);
        if (!(n in fixed) && !free.includes(n)) free.push(n);
      }
    }

    // Nodal analysis; 1 GOhm to earth keeps floating nets solvable.
    const size = free.length;
    const m = free.map(() => new Array(size + 1).fill(0));
    free.forEach((_, i) => { m[i][i] = 1e-9; });
    for (const l of loads) {
      const g = 1 / l.ohms;
      const ends = [net(l.a), net(l.b)];
      if (ends[0] === ends[1]) continue;
      ends.forEach((n, k) => {
        const i = free.indexOf(n);
        if (i < 0) return;
        const other = ends[1 - k];
        m[i][i] += g;
        if (other in fixed) m[i][size] += g * fixed[other];
        else m[i][free.indexOf(other)] -= g;
      });
    }
    for (let i = 0; i < size; i++) {
      let p = i;
      for (let r = i + 1; r < size; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r;
      [m[i], m[p]] = [m[p], m[i]];
      for (let r = 0; r < size; r++) {
        if (r === i) continue;
        const f = m[r][i] / m[i][i];
        for (let c = i; c <= size; c++) m[r][c] -= f * m[i][c];
      }
    }
    const v = Object.assign({}, fixed);
    free.forEach((n, i) => { v[n] = m[i][size] / m[i][i]; });

    result.potential = (t) => v[net(t)] || 0;
    for (const l of loads) result.volts[l.id] = Math.abs(result.potential(l.a) - result.potential(l.b));
    return result;
  }

  const api = { solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Circuit = api;
})(typeof self !== 'undefined' ? self : this);
