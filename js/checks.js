/* Rules that decide whether a wiring bench is safe and correct.
   Each check returns [{ ok, text }], and the text explains the physical consequence. */
(function (root) {
  'use strict';
  const Circuit = root.Circuit || require('./circuit.js');

  const TWO_POSITION = { switch: 1, twogang: 2, twoway: 1 };

  /* Contacts that are closed for the current positions of the switches. */
  function contacts(parts, pos) {
    const out = [];
    for (const p of parts) {
      const s = pos[p.id];
      if (p.type === 'switch' && s) out.push([p.id + '.L', p.id + '.1']);
      if (p.type === 'twogang') {
        if (s & 1) out.push([p.id + '.L', p.id + '.1']);
        if (s & 2) out.push([p.id + '.L', p.id + '.2']);
      }
      if (p.type === 'twoway') out.push([p.id + '.L', p.id + (s ? '.2' : '.1')]);
      if (p.type === 'main' || p.type === 'rcd') {
        if (s !== 0) out.push([p.id + '.Lin', p.id + '.Lout'], [p.id + '.Nin', p.id + '.Nout']);
      }
      if (p.type === 'breaker' && s !== 0) out.push([p.comb + '.L', p.id + '.out']);
    }
    return out;
  }

  function simulate(bench, wires, pos) {
    const loads = bench.parts
      .filter((p) => p.type === 'lamp')
      .map((p) => ({ id: p.id, a: p.id + '.L', b: p.id + '.N', ohms: 5000 }));
    return Circuit.solve({
      pairs: wires.map((w) => [w.a, w.b]).concat(contacts(bench.parts, pos)),
      loads,
      sources: { L: 'feed.L', N: 'feed.N', PE: 'feed.PE' },
    });
  }

  function positions(parts) {
    let all = [{}];
    for (const p of parts) {
      const gangs = TWO_POSITION[p.type];
      if (!gangs) continue;
      const next = [];
      for (const base of all) for (let s = 0; s < 1 << gangs; s++) next.push({ ...base, [p.id]: s });
      all = next;
    }
    return all;
  }

  function shorts(bench, wires) {
    for (const pos of positions(bench.parts)) {
      const s = simulate(bench, wires, pos);
      if (s.short === 'LN') return [{ ok: false, short: true, text: 'Short circuit: the line is joined straight to neutral. The breaker trips with a bang.' }];
      if (s.short === 'LPE') return [{ ok: false, short: true, text: 'The line is joined to protective earth. Every earthed metal part would go live, and the breaker trips.' }];
      if (s.bridged) return [{ ok: false, text: 'Neutral and earth are joined here. An RCD would trip, and if the neutral ever broke, metal cases would go live. They only meet at the building’s supply point.' }];
    }
    return [{ ok: true, text: 'No short circuits, and neutral stays separate from earth.' }];
  }

  function colours(bench, wires) {
    const on = {};
    bench.parts.forEach((p) => { if (TWO_POSITION[p.type]) on[p.id] = p.type === 'twogang' ? 3 : 1; });
    const s = simulate(bench, wires, on);
    for (const w of wires) {
      const isN = s.on(w.a, 'N'), isPE = s.on(w.a, 'PE');
      if (w.c === 'pe' && !isPE) return [{ ok: false, text: 'A green-yellow wire is being used for something other than earth. That is never allowed: the next person will trust it with their life.' }];
      if (w.c !== 'pe' && isPE) return [{ ok: false, text: 'An earth connection is not green-yellow. Protective earth always is.' }];
      if (w.c === 'n' && !isN) return [{ ok: false, text: 'A blue wire is not on the neutral. Blue is for neutral; use brown, black or grey for anything that can be live.' }];
      if (w.c !== 'n' && isN) return [{ ok: false, text: 'A neutral connection is not blue. Use blue so it can be recognised later.' }];
    }
    return [{ ok: true, text: 'Colours match their jobs: brown, black or grey live, blue neutral, green-yellow earth.' }];
  }

  function lampEarth(bench, s) {
    const bad = bench.parts.filter((p) => p.type === 'lamp' && !s.on(p.id + '.PE', 'PE'));
    return { ok: !bad.length, text: bad.length ? 'A light fitting has no earth. If a wire works loose inside a metal body, the body goes live and nothing trips.' : 'Every light fitting is earthed.' };
  }

  function socketCheck(ids) {
    return (bench, wires) => {
      const out = shorts(bench, wires);
      if (!out[0].ok) return out;
      const s = simulate(bench, wires, {});
      for (const id of ids) {
        const name = bench.parts.find((p) => p.id === id).label;
        const L = s.on(id + '.a', 'L') || s.on(id + '.b', 'L');
        const N = s.on(id + '.a', 'N') || s.on(id + '.b', 'N');
        out.push({ ok: L && N, text: L && N ? name + ': 230 V between the two contacts.' : name + ': no 230 V across the contacts. It needs the line on one and neutral on the other.' });
        const PE = s.on(id + '.PE', 'PE');
        out.push({ ok: PE, text: PE ? name + ': earth clips are connected.' : name + ': the earth clips are not connected. Appliances would seem to work, with no protection if a case goes live.' });
      }
      return out.concat(colours(bench, wires));
    };
  }

  /* want(pos, lampId) says whether a lamp must be lit with the switches in that position. */
  function lampCheck(want, okText) {
    return (bench, wires) => {
      const out = shorts(bench, wires);
      if (!out[0].ok) return out;
      let fail = null;
      const lamps = bench.parts.filter((p) => p.type === 'lamp');
      for (const pos of positions(bench.parts)) {
        const s = simulate(bench, wires, pos);
        for (const l of lamps) {
          const v = s.volts[l.id];
          const lit = want(pos, l.id);
          const name = l.label || 'The light';
          if (lit && v > 5 && v < 220) fail = fail || name + ' only gets ' + Math.round(v) + ' V because the lights are in series. Each one needs its own path to the line and to neutral.';
          else if (lit && v <= 5) fail = fail || name + ' stays dark with the switch on. Follow the line from the supply, through the switch, to the lamp, and neutral back.';
          else if (!lit && v > 5) fail = fail || name + ' is lit when it should be off. Check that the line goes through the switch first.';
          else if (!lit && (s.potential(l.id + '.L') > 50 || s.potential(l.id + '.N') > 50)) fail = fail || name + ' is dark, but its terminals are still at 230 V: the switch is breaking the neutral. Someone changing the bulb could be killed. Always switch the line.';
          else if (lit && s.on(l.id + '.N', 'L')) fail = fail || name + ' has line and neutral swapped. On a screw lampholder the outer thread would be live.';
        }
      }
      out.push(fail ? { ok: false, text: fail } : { ok: true, text: okText });
      const on = {};
      bench.parts.forEach((p) => { on[p.id] = 1; });
      out.push(lampEarth(bench, simulate(bench, wires, on)));
      return out.concat(colours(bench, wires));
    };
  }

  function panelCheck(bench, wires) {
    const out = shorts(bench, wires);
    if (!out[0].ok) return out;
    const circuits = bench.parts.filter((p) => p.type === 'load');
    const all = simulate(bench, wires, {});
    const list = (cs) => cs.map((c) => c.label.toLowerCase()).join(', ');

    const dead = circuits.filter((c) => !(all.on(c.id + '.L', 'L') && all.on(c.id + '.N', 'N')));
    out.push({ ok: !dead.length, text: dead.length ? 'Not fed yet: ' + list(dead) + '. Each circuit needs its line from a breaker and its neutral from a neutral bar.' : 'All four circuits have line and neutral.' });

    const noPE = circuits.filter((c) => !all.on(c.id + '.PE', 'PE'));
    out.push({ ok: !noPE.length, text: noPE.length ? 'No earth on: ' + list(noPE) + '. Bring the supply earth and every circuit earth to the PE bar.' : 'All earths meet on the PE bar.' });
    if (dead.length) return out.concat(colours(bench, wires));

    const off = simulate(bench, wires, { main: 0 });
    const live = circuits.filter((c) => off.on(c.id + '.L', 'L') || off.on(c.id + '.N', 'N'));
    out.push({ ok: !live.length, text: live.length ? 'With the main switch off, something still reaches ' + list(live) + '. Everything has to pass through the main switch, both line and neutral.' : 'The main switch cuts both line and neutral to the whole home.' });

    const wrongBreaker = circuits.filter((c) => simulate(bench, wires, { [c.breaker]: 0 }).on(c.id + '.L', 'L'));
    out.push({ ok: !wrongBreaker.length, text: wrongBreaker.length ? 'The labelled breaker does not control: ' + list(wrongBreaker) + '. A wrong label is what nearly caught you in the first job.' : 'Every breaker controls the circuit written on it.' });

    let rcd = null;
    for (const r of ['rcd1', 'rcd2']) {
      const s = simulate(bench, wires, { [r]: 0 });
      for (const c of circuits.filter((x) => x.rcd === r)) {
        if (s.on(c.id + '.L', 'L')) rcd = rcd || c.label + ' bypasses its RCD, so a leak through a person would not trip anything.';
        else if (s.on(c.id + '.N', 'N')) rcd = rcd || c.label + ': the current goes out through one RCD, but its neutral returns past it. That RCD sees a missing return and trips the moment you switch something on. Use the neutral bar of the same group.';
      }
    }
    out.push({ ok: !rcd, text: rcd || 'Each RCD sees all the current that goes out come back again.' });
    return out.concat(colours(bench, wires));
  }

  const api = { simulate, positions, contacts, shorts, colours, socketCheck, lampCheck, panelCheck };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Checks = api;
})(typeof self !== 'undefined' ? self : this);
