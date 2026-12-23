/* What the letters mean. Each job shows only the ones it uses, in a box in the bottom right corner. */
(function (root) {
  'use strict';
  const LETTERS = {
    L: ['L', 'Fazė. Laidas, kuriame yra įtampa', 'l'],
    N: ['N', 'Nulis. Juo srovė grįžta atgal', 'n'],
    PE: ['PE', 'Apsauginis įžeminimas. Saugo žmogų, kai kas nors sugenda', 'pe'],
    Lsw: ['L ant jungiklio', 'Čia ateina fazė'],
    Ltwo: ['L ant perjungiklio', 'Bendras gnybtas'],
    out: ['1', 'Jungiklio išėjimas į šviestuvą'],
    outs: ['1, 2', 'Du jungiklio išėjimai, po vieną kiekvienai šviesai'],
    ways: ['1, 2', 'Du išėjimai į kitą perjungiklį'],
    onoff: ['ĮJ. / IŠJ.', 'Įjungta / išjungta'],
    names: ['Rozetė A, B', 'Tik rozečių pavadinimai'],
    B: ['B10, B16, B32', 'Automatas: B yra tipas, skaičius yra srovė amperais'],
    V: ['V', 'Voltai, įtampa. Rozetėje 230 V'],
    A: ['A', 'Amperai, srovė'],
    mA: ['mA', 'Miliamperai. 1000 mA = 1 A'],
    kW: ['kW', 'Kilovatai, galia'],
    mm2: ['mm²', 'Gyslos skerspjūvis (storis). 3×2,5 reiškia tris gyslas po 2,5 mm²'],
    ohm: ['Ω', 'Omai, varža'],
    Mohm: ['MΩ', 'Megaomai. Milijonas omų'],
    ms: ['ms', 'Milisekundės. 1000 ms = 1 s'],
    IP: ['IP20, IP44', 'Korpuso apsauga. Antras skaičius rodo apsaugą nuo vandens: 0 jokios, 4 nuo purslų'],
    IPX4: ['IPX4', 'X reiškia, kad pirmas skaičius čia nesvarbus'],
    LED: ['LED', 'Šviesos diodų lemputės, naudoja mažai elektros'],
    ESO: ['ESO', 'Elektros skirstymo operatorius'],
  };
  const wires = ['L', 'N', 'PE'];
  const BY_JOB = {
    safe: [...wires, 'onoff', 'V', 'ESO'],
    remove: ['V', 'mm2'],
    plan: ['A', 'mm2', 'kW', 'LED', 'ESO'],
    route: [], // only centimetres
    walls: ['mm2', 'Mohm', 'V'],
    socket: [...wires, 'V', 'mm2'],
    extend: [...wires, 'names', 'V', 'A', 'mA', 'mm2'],
    switch: [...wires, 'Lsw', 'out', 'V', 'mm2'],
    twoway: [...wires, 'Ltwo', 'ways', 'V'],
    lamp2: [...wires, 'Lsw', 'out', 'V'],
    twogang: [...wires, 'Lsw', 'outs', 'V'],
    bath: ['IP', 'IPX4', 'V', 'mA'],
    panel: [...wires, 'B', 'A', 'mA'],
    tests: ['PE', 'ohm', 'Mohm', 'V', 'A', 'mA', 'ms', 'B', 'ESO'],
  };
  const KEY = 'elektrikas-raides';

  function html(id) {
    if (!BY_JOB[id].length) return '';
    let open = null;
    try { open = localStorage.getItem(KEY); } catch (e) { /* decide by the screen */ }
    // Beside the drawing on a wide screen; on a narrow one it would cover it, so it starts closed.
    if (open === null) open = matchMedia('(min-width: 901px)').matches ? '1' : '';
    return '<details class="legend"' + (open ? ' open' : '') + '><summary>Ką reiškia raidės</summary><dl>' + BY_JOB[id].map((k) => {
      const [sign, means, wire] = LETTERS[k];
      return '<div><dt>' + sign + (wire ? '<i class="swatch ' + wire + '"></i>' : '') + '</dt><dd>' + means + '</dd></div>';
    }).join('') + '</dl></details>';
  }
  if (root.document) document.addEventListener('click', (e) => {
    const s = e.target.closest('.legend summary');
    if (s) try { localStorage.setItem(KEY, s.parentElement.open ? '' : '1'); } catch (err) { /* this job only */ }
  });

  const api = { LETTERS, BY_JOB, html };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Legend = api;
})(typeof self !== 'undefined' ? self : this);
