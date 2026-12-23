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
      if (s.short === 'LN') return [{ ok: false, short: true, text: 'Trumpasis jungimas: fazė sujungta tiesiai su nuliu. Pokšt, ir automatas išsijungia.' }];
      if (s.short === 'LPE') return [{ ok: false, short: true, text: 'Fazė sujungta su apsauginiu įžeminimu. Įtampa atsirastų visose įžemintose metalinėse dalyse, automatas išsijungia.' }];
      if (s.bridged) return [{ ok: false, text: 'Čia nulis sujungtas su įžeminimu. Nuotėkio relė išsijungtų, o nutrūkus nuliui įtampa atsirastų prietaisų korpusuose. Jie sujungiami tik pastato įvade.' }];
    }
    return [{ ok: true, text: 'Trumpojo jungimo nėra, nulis atskirtas nuo įžeminimo.' }];
  }

  function colours(bench, wires) {
    const on = {};
    bench.parts.forEach((p) => { if (TWO_POSITION[p.type]) on[p.id] = p.type === 'twogang' ? 3 : 1; });
    const s = simulate(bench, wires, on);
    for (const w of wires) {
      const isN = s.on(w.a, 'N'), isPE = s.on(w.a, 'PE');
      if (w.c === 'pe' && !isPE) return [{ ok: false, text: 'Geltonas-žalias laidas panaudotas ne įžeminimui. Tai draudžiama visada: kitas žmogus juo pasitikės ir rizikuos gyvybe.' }];
      if (w.c !== 'pe' && isPE) return [{ ok: false, text: 'Įžeminimas sujungtas ne geltonu-žaliu laidu. Apsauginis įžeminimas visada būna geltonas-žalias.' }];
      if (w.c === 'n' && !isN) return [{ ok: false, text: 'Mėlynas laidas prijungtas ne prie nulio. Mėlyna skirta tik nuliui, o fazei naudok rudą, juodą arba pilką.' }];
      if (w.c !== 'n' && isN) return [{ ok: false, text: 'Nulis sujungtas ne mėlynu laidu. Naudok mėlyną, kad vėliau jį būtų galima atpažinti.' }];
    }
    return [{ ok: true, text: 'Spalvos teisingos: ruda, juoda ar pilka yra fazė, mėlyna yra nulis, geltona-žalia yra įžeminimas.' }];
  }

  function lampEarth(bench, s) {
    const bad = bench.parts.filter((p) => p.type === 'lamp' && !s.on(p.id + '.PE', 'PE'));
    return { ok: !bad.length, text: bad.length ? 'Šviestuvas neįžemintas. Jei metaliniame korpuse atsilaisvins laidas, korpuse atsiras įtampa, o apsauga neišsijungs.' : 'Visi šviestuvai įžeminti.' };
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
        out.push({ ok: L && N, text: L && N ? name + ': tarp kontaktų yra 230 V.' : name + ': tarp kontaktų nėra 230 V. Prie vieno reikia fazės, prie kito nulio.' });
        const PE = s.on(id + '.PE', 'PE');
        out.push({ ok: PE, text: PE ? name + ': įžeminimo kontaktas prijungtas.' : name + ': įžeminimo kontaktas neprijungtas. Prietaisai veiktų, bet korpuse atsiradus įtampai niekas neapsaugotų.' });
      }
      return out.concat(colours(bench, wires));
    };
  }

  /* want(pos, lampId) says whether a lamp must be lit with the switches in that position. */
  function lampCheck(want, okText) {
    return (bench, wires) => {
      const out = shorts(bench, wires);
      if (!out[0].ok) return out;
      let fail = null, wrongSwitching = false;
      const follow = (text) => { wrongSwitching = true; return text; };
      const lamps = bench.parts.filter((p) => p.type === 'lamp');
      for (const pos of positions(bench.parts)) {
        const s = simulate(bench, wires, pos);
        for (const l of lamps) {
          const v = s.volts[l.id];
          const lit = want(pos, l.id);
          const name = l.label;
          if (lit && v > 5 && v < 220) fail = fail || name + ': tik ' + Math.round(v) + ' V, nes šviestuvai sujungti nuosekliai. Kiekvienam reikia atskiro kelio iki fazės ir iki nulio.';
          else if (lit && v <= 5) fail = fail || follow(name + ': nešviečia, nors jungiklis įjungtas. Pasek fazę nuo maitinimo per jungiklį iki šviestuvo ir nulį atgal.');
          else if (!lit && v > 5) fail = fail || follow(name + ': šviečia, kai turėtų būti išjungta. Patikrink, ar fazė pirma eina per jungiklį.');
          else if (!lit && (s.potential(l.id + '.L') > 50 || s.potential(l.id + '.N') > 50)) fail = fail || name + ': nešviečia, bet jo gnybtuose tebėra 230 V, nes jungiklis nutraukia nulį. Keičiant lemputę gali žūti žmogus. Jungiklis visada turi nutraukti fazę.';
          else if (lit && s.on(l.id + '.N', 'L')) fail = fail || name + ': fazė ir nulis sukeisti. Įsukamos lemputės lizde įtampa būtų išoriniame sriegyje.';
        }
      }
      out.push(fail ? { ok: false, text: fail, follow: wrongSwitching } : { ok: true, text: okText });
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
    out.push({ ok: !dead.length, text: dead.length ? 'Dar be maitinimo: ' + list(dead) + '. Kiekvienai grandinei reikia fazės iš automato ir nulio iš nulio šynos.' : 'Visos keturios grandinės turi fazę ir nulį.' });

    const noPE = circuits.filter((c) => !all.on(c.id + '.PE', 'PE'));
    out.push({ ok: !noPE.length, text: noPE.length ? 'Neįžeminta: ' + list(noPE) + '. Prie PE šynos prijunk įvado ir visų grandinių įžeminimą.' : 'Visi įžeminimo laidai sujungti PE šynoje.' });
    if (dead.length) return out.concat(colours(bench, wires));

    const off = simulate(bench, wires, { main: 0 });
    const live = circuits.filter((c) => off.on(c.id + '.L', 'L') || off.on(c.id + '.N', 'N'));
    out.push({ ok: !live.length, text: live.length ? 'Išjungus įvadinį kirtiklį, dar lieka prijungta: ' + list(live) + '. Per kirtiklį turi eiti viskas, ir fazė, ir nulis.' : 'Įvadinis kirtiklis visame būste nutraukia ir fazę, ir nulį.' });

    const wrongBreaker = circuits.filter((c) => simulate(bench, wires, { [c.breaker]: 0 }).on(c.id + '.L', 'L'));
    out.push({ ok: !wrongBreaker.length, text: wrongBreaker.length ? 'Užrašytas automatas nevaldo šių grandinių: ' + list(wrongBreaker) + '. Dėl klaidingo užrašo vos nenukentėjai pirmame darbe.' : 'Kiekvienas automatas valdo ant jo užrašytą grandinę.' });

    let rcd = null;
    for (const r of ['rcd1', 'rcd2']) {
      const s = simulate(bench, wires, { [r]: 0 });
      for (const c of circuits.filter((x) => x.rcd === r)) {
        if (s.on(c.id + '.L', 'L')) rcd = rcd || c.label + ': grandinė apeina nuotėkio relę, todėl srovei tekant per žmogų niekas neišsijungtų.';
        else if (s.on(c.id + '.N', 'N')) rcd = rcd || c.label + ': srovė išeina per nuotėkio relę, bet nulis grįžta ją aplenkdamas. Relė pastebi, kad srovės trūksta, ir vos ką nors įjungus išsijungia. Naudok tos pačios grupės nulio šyną.';
      }
    }
    out.push({ ok: !rcd, text: rcd || 'Per kiekvieną nuotėkio relę grįžta visa išėjusi srovė.' });
    return out.concat(colours(bench, wires));
  }

  const api = { simulate, positions, contacts, shorts, colours, socketCheck, lampCheck, panelCheck };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Checks = api;
})(typeof self !== 'undefined' ? self : this);
