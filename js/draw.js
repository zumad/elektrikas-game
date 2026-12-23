/* SVG drawing: tools, floor plan, wall scenes and electrical parts. Everything returns markup strings. */
(function (root) {
  'use strict';

  const WIRE = { l: '#7a431d', k: '#26282b', g: '#8b9197', n: '#1f6fd6', pe: '#3f9b2f' };
  const WIRE_NAME = { l: 'Ruda', k: 'Juoda', g: 'Pilka', n: 'Mėlyna', pe: 'Geltona-žalia' };
  const WIRE_USE = { l: 'fazė', k: 'fazė po jungiklio', g: 'kita fazė po jungiklio', n: 'nulis', pe: 'įžeminimas' };

  const TOOL = {
    hand: ['Ranka', '<path d="M9 28V15a2 2 0 014 0V8a2 2 0 014 0v-2a2 2 0 014 0v3a2 2 0 014 0v13c0 5-3 8-8 8-4 0-6-1-8-2z" fill="#e9b98e" stroke="#8a5a34" stroke-width="1.5"/>'],
    tester: ['Dvipolis indikatorius', '<rect x="5" y="3" width="8" height="20" rx="3" fill="#c8321f"/><rect x="21" y="3" width="8" height="20" rx="3" fill="#26282b"/><path d="M9 23v8M25 23v8" stroke="#8b9197" stroke-width="2.5"/><path d="M13 7c4-4 5 4 8 0" fill="none" stroke="#26282b" stroke-width="2"/><rect x="7" y="7" width="4" height="8" fill="#d3e21d"/>'],
    neon: ['Atsuktuvas su lempute', '<rect x="13" y="2" width="8" height="17" rx="3" fill="#f3a33a" stroke="#9b5a08"/><path d="M17 19v12" stroke="#8b9197" stroke-width="3"/>'],
    lock: ['Spyna ir ženklas', '<path d="M11 15v-5a6 6 0 0112 0v5" fill="none" stroke="#8b9197" stroke-width="3.5"/><rect x="7" y="14" width="20" height="16" rx="3" fill="#c8321f"/><circle cx="17" cy="22" r="2.5" fill="#fff"/>'],
    cutters: ['Kirpimo replės', '<path d="M14 14L7 31M20 14l7 17" stroke="#c8321f" stroke-width="5" stroke-linecap="round"/><path d="M12 4l5 11 5-11c4 5 2 11-5 13-7-2-9-8-5-13z" fill="#8b9197" stroke="#4d5358"/>'],
    screwdriver: ['Atsuktuvas', '<rect x="12" y="2" width="10" height="15" rx="4" fill="#c8321f"/><path d="M17 17v14" stroke="#8b9197" stroke-width="4"/>'],
    detector: ['Kabelių detektorius', '<rect x="9" y="3" width="16" height="28" rx="5" fill="#f3a33a" stroke="#9b5a08"/><rect x="12" y="7" width="10" height="8" fill="#26282b"/><circle cx="17" cy="23" r="4" fill="#c8321f"/>'],
    chisel: ['Plaktukas ir kaltas', '<rect x="4" y="5" width="16" height="8" rx="2" fill="#6b7177"/><path d="M12 13v18" stroke="#a9713b" stroke-width="4"/><path d="M27 6v18l-2 7-2-7V6z" fill="#8b9197" stroke="#4d5358"/>'],
    pencil: ['Pieštukas ir gulsčiukas', '<rect x="2" y="21" width="30" height="8" rx="2" fill="#d3e21d" stroke="#7f8a00"/><rect x="13" y="23" width="8" height="4" fill="#fff" stroke="#7f8a00"/><path d="M6 17L24 4l3 4L9 20l-5 1z" fill="#f3a33a" stroke="#9b5a08"/>'],
    chaser: ['Štraborezas', '<rect x="3" y="8" width="18" height="10" rx="4" fill="#0b4fa8"/><circle cx="23" cy="18" r="9" fill="#a9afb5" stroke="#4d5358" stroke-width="1.5"/><circle cx="23" cy="18" r="2" fill="#26282b"/>'],
    holesaw: ['68 mm karūna', '<rect x="6" y="3" width="22" height="15" rx="2" fill="#8b9197" stroke="#4d5358"/><path d="M6 6l3-4 3 4 3-4 3 4 3-4 3 4 4-4v4" fill="#4d5358"/><path d="M17 18v13" stroke="#4d5358" stroke-width="4"/>'],
    conduit: ['Gofra', '<path d="M4 26C4 8 30 30 30 7" fill="none" stroke="#565c62" stroke-width="8"/><path d="M4 26C4 8 30 30 30 7" fill="none" stroke="#a9afb5" stroke-width="7" stroke-dasharray="2 2"/>'],
    cable: ['Naujas kabelis', '<circle cx="17" cy="17" r="11" fill="none" stroke="#f4f4f1" stroke-width="6"/><circle cx="17" cy="17" r="14" fill="none" stroke="#8b9197"/><circle cx="17" cy="17" r="8" fill="none" stroke="#8b9197"/><path d="M28 17l5 10" stroke="#7a431d" stroke-width="3"/>'],
    megger: ['Izoliacijos matuoklis', '<rect x="4" y="3" width="26" height="28" rx="4" fill="#0b4fa8"/><rect x="8" y="7" width="18" height="9" fill="#d8ecc0"/><circle cx="17" cy="23" r="4.5" fill="#fff"/><path d="M17 23l3-3" stroke="#c8321f" stroke-width="2"/>'],
    camera: ['Fotoaparatas', '<rect x="3" y="9" width="28" height="19" rx="3" fill="#26282b"/><rect x="11" y="5" width="12" height="6" fill="#26282b"/><circle cx="17" cy="18" r="6.5" fill="#6fa8e8" stroke="#fff" stroke-width="2"/>'],
    trowel: ['Tinkas', '<path d="M3 20L17 4l14 16z" fill="#a9afb5" stroke="#4d5358"/><path d="M17 16v9" stroke="#4d5358" stroke-width="3"/><rect x="13" y="23" width="8" height="9" rx="3" fill="#a9713b"/>'],
  };
  const toolIcon = (id) => '<svg viewBox="0 0 34 34" aria-hidden="true">' + TOOL[id][1] + '</svg>';
  const mark = (ok) => '<svg class="mark" viewBox="0 0 22 22" role="img" aria-label="' + (ok ? 'Teisingai' : 'Klaida') + '"><circle cx="11" cy="11" r="11" fill="' + (ok ? '#1c7a3d' : '#c8321f') + '"/><path d="' + (ok ? 'M6 11.5l3.5 3.5L16 8' : 'M7 7l8 8M15 7l-8 8') + '" fill="none" stroke="#fff" stroke-width="2.6"/></svg>';

  const text = (x, y, s, o = '') => '<text x="' + x + '" y="' + y + '" font-size="16" text-anchor="middle" fill="#10213a" ' + o + '>' + s + '</text>';
  const label = (x, y, s) => { const wd = s.length * 7.8 + 16; return '<rect x="' + (x - wd / 2) + '" y="' + (y - 16) + '" width="' + wd + '" height="23" rx="4" fill="#fffffff0"/>' + text(x, y + 1, s, 'font-weight="600"'); };

  /* Floor plan of the flat; rooms brighten as their jobs are finished. */
  function plan(rooms, pins) {
    const lit = (id) => 'color-mix(in srgb, #ffe58a ' + Math.round(rooms[id] * 100) + '%, #2b4468)';
    const rect = (x, y, a, b, f) => '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + b + '" fill="' + f + '"/>';
    const f = '#ffffff30';
    const name = (x, y, s, id) => '<text x="' + x + '" y="' + y + '" font-size="19" font-weight="700" font-family="Barlow Semi Condensed, Arial Narrow, sans-serif" fill="' + (rooms[id] > 0.45 ? '#10213a' : '#fff') + '">' + s + '</text>';
    return '<svg class="plan" viewBox="0 0 800 480" role="group" aria-label="Buto planas su sunumeruotais darbais">' +
      rect(10, 10, 780, 460, '#06254d') +
      rect(24, 24, 250, 432, lit('bedroom')) + rect(286, 24, 300, 432, lit('living')) + rect(598, 24, 178, 200, lit('bath')) + rect(598, 236, 178, 220, lit('hall')) +
      // bed, sofa, table, kitchen, bath, washer
      rect(40, 250, 120, 180, f) + rect(48, 260, 48, 40, f) + rect(104, 260, 48, 40, f) + rect(300, 330, 150, 60, f) + rect(300, 390, 150, 24, f) +
      '<circle cx="520" cy="350" r="38" fill="' + f + '"/>' + rect(300, 36, 272, 46, f) + '<circle cx="340" cy="59" r="13" fill="' + f + '"/><circle cx="374" cy="59" r="13" fill="' + f + '"/>' + rect(500, 42, 50, 34, f) +
      '<rect x="610" y="36" width="70" height="140" rx="26" fill="' + f + '"/>' + rect(716, 36, 48, 48, f) +
      // doors and windows
      rect(272, 380, 16, 60, '#8fb4e6') + rect(584, 270, 16, 60, '#8fb4e6') + rect(650, 222, 60, 16, '#8fb4e6') + rect(774, 340, 16, 66, '#8fb4e6') +
      rect(90, 10, 110, 14, '#cfe6ff') + rect(370, 456, 130, 14, '#cfe6ff') +
      rect(612, 384, 44, 58, '#e9edf2') + rect(618, 394, 32, 12, '#26282b') + rect(618, 414, 32, 12, '#26282b') +
      name(40, 52, 'Miegamasis', 'bedroom') + name(300, 112, 'Svetainė su virtuve', 'living') + name(612, 212, 'Vonia', 'bath') + name(612, 264, 'Koridorius', 'hall') +
      pins.map((p) => '<g class="pin" tabindex="0" role="button" data-job="' + p.id + '" aria-label="Darbas ' + p.n + ': ' + p.title + (p.done ? ', atliktas' : '') + '"><circle cx="' + p.x + '" cy="' + p.y + '" r="24" fill="' + (p.done ? '#1c7a3d' : p.next ? '#d3e21d' : '#fff') + '" stroke="#06254d" stroke-width="3"/><text x="' + p.x + '" y="' + (p.y + 7) + '" text-anchor="middle" font-size="20" font-weight="700" fill="' + (p.done ? '#fff' : '#10213a') + '" pointer-events="none">' + p.n + '</text></g>').join('') +
      '</svg>';
  }

  /* Wall scenes for the tool-based jobs. `n` is the number of finished steps. */
  const hot = (id, name, inner, halo) => '<g class="hot" data-spot="' + id + '" tabindex="0" role="button" aria-label="' + name + '">' + inner + '<rect class="halo" x="' + halo[0] + '" y="' + halo[1] + '" width="' + halo[2] + '" height="' + halo[3] + '" rx="8"/></g>';
  const wallBase = (h) => '<rect width="800" height="' + h + '" fill="#dcd7cf"/><rect width="800" height="26" fill="#f6f5f2"/><rect y="' + (h - 44) + '" width="800" height="44" fill="#a37a52"/><rect y="' + (h - 58) + '" width="800" height="14" fill="#f6f5f2"/>';
  const oldSocket = (x, y) => '<ellipse cx="' + (x + 4) + '" cy="' + (y + 6) + '" rx="43" ry="43" fill="#0002"/><circle cx="' + x + '" cy="' + y + '" r="42" fill="#efe3c4" stroke="#b9a77c" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="27" fill="#ddcda4"/><circle cx="' + (x - 11) + '" cy="' + y + '" r="4.5" fill="#26282b"/><circle cx="' + (x + 11) + '" cy="' + y + '" r="4.5" fill="#26282b"/>';
  const readout = (x, y, lines, live) => '<g><rect x="' + x + '" y="' + y + '" width="172" height="' + (18 + lines.length * 24) + '" rx="8" fill="' + (live ? '#c8321f' : '#10213a') + '"/>' + lines.map((l, i) => '<text x="' + (x + 14) + '" y="' + (y + 29 + i * 24) + '" font-size="19" font-weight="600" fill="#fff">' + l + '</text>').join('') + '</g>';

  const SCENE = {
    safe(n) {
      const br = (id, x, nm, off, big) => hot(id, 'Automatas ' + nm,
        '<rect x="' + x + '" y="120" width="' + (big ? 66 : 48) + '" height="120" rx="4" fill="#fff" stroke="#9aa5b1" stroke-width="2"/><rect x="' + (x + (big ? 22 : 13)) + '" y="' + (off ? 182 : 142) + '" width="22" height="34" rx="3" fill="' + (big ? '#c8321f' : '#26282b') + '"/>' +
        '<text x="' + (x + (big ? 33 : 24)) + '" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="' + (off ? '#1c7a3d' : '#c8321f') + '">' + (off ? 'IŠJ.' : 'ĮJ.') + '</text>' + text(x + (big ? 33 : 24), 262, nm, 'font-weight="600" style="font-size:14px"'), [x - 5, 112, big ? 76 : 58, 160]);
      return '<svg viewBox="0 0 800 440">' + wallBase(440) +
        '<rect x="34" y="66" width="380" height="226" rx="10" fill="#0003"/><rect x="28" y="58" width="380" height="226" rx="10" fill="#f3f5f7" stroke="#9aa5b1" stroke-width="3"/>' + text(218, 92, 'Skydelis', 'font-weight="700"') + '<rect x="44" y="168" width="348" height="14" fill="#b8c0c8"/>' +
        '<path d="M75 58V26" stroke="#26282b" stroke-width="12"/>' +
        br('main', 48, 'Kirtiklis', n > 3, true) + br('b2', 138, 'Šviesa', false) + br('b3', 204, 'Miegam.', n > 0) + br('b4', 272, 'Virtuvė', false) + br('b5', 338, 'Vonia', false) +
        (n > 4 ? '<g pointer-events="none"><path d="M70 214v-10a11 11 0 0122 0v10" fill="none" stroke="#6b7177" stroke-width="5"/><rect x="62" y="212" width="38" height="28" rx="4" fill="#c8321f"/><rect x="96" y="222" width="104" height="38" rx="4" fill="#fff" stroke="#c8321f" stroke-width="3"/><text x="148" y="247" text-anchor="middle" font-size="16" font-weight="700" fill="#c8321f">Neįjungti!</text></g>' : '') +
        hot('unit', 'Tikrinimo šaltinis', '<rect x="462" y="286" width="120" height="78" rx="8" fill="#f3a33a" stroke="#9b5a08" stroke-width="2"/><circle cx="500" cy="318" r="7" fill="#26282b"/><circle cx="544" cy="318" r="7" fill="#26282b"/>' + text(522, 352, '230 V šaltinis', 'style="font-size:14px" font-weight="600"'), [454, 278, 136, 94]) + label(522, 266, 'Tikrinimo šaltinis') +
        hot('socket', 'Miegamojo rozetė', oldSocket(690, 300), [636, 246, 108, 108]) + label(690, 232, 'Miegamojo rozetė') +
        (n === 2 ? readout(446, 160, ['230 V'], true) : n === 3 ? readout(600, 90, ['L–N  230 V', 'Yra įtampa!'], true) : n === 6 ? readout(600, 90, ['L–N  0 V', 'L–PE  0 V', 'N–PE  0 V'].slice(0, 3)) : n === 7 ? readout(446, 160, ['230 V'], true) : '') + '</svg>';
    },
    remove(n) {
      const boxOpen = n > 0;
      return '<svg viewBox="0 0 800 440">' + wallBase(440) +
        hot('wall', 'Siena tarp dėžutės ir rozetės',
          '<rect x="60" y="150" width="560" height="190" fill="transparent"/><path d="M200 96L590 304" stroke="transparent" stroke-width="90"/>' +
          (n > 5 ? '<path d="M200 96L590 304" stroke="#b4694c" stroke-width="34"/><path d="M200 96L590 304" stroke="#8c4a32" stroke-width="16"/>' : '') +
          (n > 2 && n < 6 ? '<path d="M200 96L590 304" stroke="#f08a00" stroke-width="7" stroke-dasharray="14 10"/>' : '') +
          (n === 6 ? '<path d="M222 108L590 304" stroke="#d9d0b8" stroke-width="13"/><path d="M222 108L590 304" stroke="#a59b7f" stroke-width="2"/>' : ''), [90, 150, 540, 190]) +
        hot('box', 'Atšakų dėžutė', '<circle cx="180" cy="92" r="46" fill="' + (boxOpen ? '#3a3f45' : '#f2f0ea') + '" stroke="#9aa5b1" stroke-width="3"/>' +
          (boxOpen ? '<path d="M180 47V80M150 92h26" stroke="#d9d0b8" stroke-width="9"/><path d="M178 84c-14 8-10 24 2 22s14-20 4-22" fill="none" stroke="#c7ccd1" stroke-width="5"/>' + (n < 5 ? '<path d="M184 96l32 20" stroke="#d9d0b8" stroke-width="9"/>' : '') : '<path d="M170 92h20" stroke="#9aa5b1" stroke-width="4"/>'), [126, 38, 108, 108]) + label(180, 166, 'Atšakų dėžutė') +
        hot('socket', 'Sena rozetė', n < 4 ? oldSocket(620, 320) : '<circle cx="620" cy="320" r="36" fill="#3a3f45" stroke="#9aa5b1" stroke-width="3"/>' + (n < 7 ? '<path d="M592 306l22 8M592 312l18 16" stroke="#c7ccd1" stroke-width="5"/>' : ''), [566, 266, 108, 108]) + label(620, 254, n < 4 ? 'Sena rozetė' : 'Tuščia dėžutė') +
        (n === 2 ? readout(250, 40, ['Visur  0 V']) : '') +
        (n === 7 ? '<path d="M320 372c60-30 130 24 200-4" fill="none" stroke="#d9d0b8" stroke-width="13"/><path d="M320 372c60-30 130 24 200-4" fill="none" stroke="#a59b7f" stroke-width="2"/>' : '') + '</svg>';
    },
    walls(n) {
      const d = 'M150 78H400V330H560';
      const line = (c, wd, x) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + wd + '" stroke-linejoin="round" ' + (x || '') + '/>';
      const shut = n > 7;
      return '<svg viewBox="0 0 800 440">' + wallBase(440) +
        '<rect x="450" y="120" width="220" height="140" fill="#fff"/><rect x="460" y="130" width="95" height="120" fill="#a9d2f2"/><rect x="565" y="130" width="95" height="120" fill="#a9d2f2"/><rect x="440" y="258" width="240" height="12" fill="#f6f5f2" stroke="#b9b4ab"/>' +
        hot('wall', 'Suplanuota trasa sienoje', line('transparent', 90) + (shut ? line('#cfcac1', 30) : (n === 0 ? '' : n === 1 ? line('#3b4a63', 3, 'stroke-dasharray="10 6"') : line('#b4694c', 34) + line('#7d412c', 24)) +
          (n > 3 ? line('#565c62', 20) + line('#a9afb5', 18, 'stroke-dasharray="4 4"') : '') + (n > 4 ? line('#f4f4f1', 7) : '')), [120, 46, 330, 316]) +
        '<circle cx="150" cy="78" r="38" fill="#f2f0ea" stroke="#9aa5b1" stroke-width="3"/>' + label(150, 146, 'Atšakų dėžutė') +
        hot('spot', 'Rozetės vieta', '<rect x="548" y="288" width="96" height="86" fill="transparent"/>' + (n > 2 ? '<circle cx="596" cy="330" r="37" fill="#3a3f45" stroke="' + (n > 3 ? '#f08a00' : '#7d412c') + '" stroke-width="6"/>' + (n > 4 ? '<path d="M562 330c20-14 20 14 44 -10M562 332c20 0 20 6 50 0M562 334c20 14 20-6 44 16" fill="none" stroke-width="5" stroke="#7a431d"/><path d="M562 332c20 0 20 6 50 0" fill="none" stroke-width="5" stroke="#3f9b2f"/><path d="M562 334c20 14 20-6 44 16" fill="none" stroke-width="5" stroke="#1f6fd6"/>' : '') : '<path d="M596 314v32M580 330h32" stroke="#3b4a63" stroke-width="' + (n ? 4 : 2) + '"/><circle cx="596" cy="330" r="37" fill="none" stroke="#3b4a63" stroke-width="2" stroke-dasharray="6 5"/>'), [546, 282, 100, 98]) + label(712, 336, 'Nauja rozetė') +
        (n === 6 ? readout(600, 30, ['> 500 MΩ']) : '') + (n === 7 ? '<g fill="none" stroke="#10213a" stroke-width="6"><path d="M60 90V46h44M740 90V46h-44M60 350v44h44M740 350v44h-44"/></g>' : '') + '</svg>';
    },
  };

  /* Electrical parts for the bench. terms(): terminal positions, dir -1 = wire leaves upwards. */
  const nodeW = (p) => p.w || (p.type === 'bar' ? 260 : p.cap * 26);
  const slotX = (p, i) => p.x + (i - (p.cap - 1) / 2) * (nodeW(p) / p.cap);
  const feedX = (p, id) => ((p.order || ['L', 'PE', 'N']).indexOf(id) - 1) * 46;
  function terms(p) {
    const T = (id, x, y, dir, lab, cap = 1) => ({ id: p.id + '.' + id, x, y, dir, lab, cap });
    switch (p.type) {
      case 'feed': return ['L', 'PE', 'N'].map((id) => T(id, p.x + feedX(p, id), 84, 1, id));
      case 'load': return [T('L', p.x - 40, p.y - 48, -1, 'L'), T('PE', p.x, p.y - 48, -1, 'PE'), T('N', p.x + 40, p.y - 48, -1, 'N')];
      case 'socket': return [T('a', p.x - 58, p.y - 104, -1, '', 2), T('PE', p.x, p.y - 104, -1, 'PE', 2), T('b', p.x + 58, p.y - 104, -1, '', 2)];
      case 'switch': return [T('L', p.x - 32, p.y - 82, -1, 'L'), T('1', p.x + 32, p.y - 82, -1, '1')];
      case 'twogang': case 'twoway': return [T('1', p.x - 50, p.y - 82, -1, '1'), T('L', p.x, p.y - 82, -1, 'L'), T('2', p.x + 50, p.y - 82, -1, '2')];
      case 'lamp': return [T('L', p.x - 48, p.y - 72, -1, 'L', 2), T('PE', p.x, p.y - 72, -1, 'PE', 2), T('N', p.x + 48, p.y - 72, -1, 'N', 2)];
      case 'main': case 'rcd': {
        const c = p.type === 'main' ? 2 : 1;
        return [T('Lin', p.x - 30, p.y - 58, -1, 'L'), T('Nin', p.x + 30, p.y - 58, -1, 'N'), T('Lout', p.x - 30, p.y + 58, 1, 'L', c), T('Nout', p.x + 30, p.y + 58, 1, 'N', c)];
      }
      case 'comb': return [T('L', p.x, p.y, -1, '')];
      case 'breaker': return [T('out', p.x, p.y + 48, 1, '')];
      case 'wago': case 'bar': return [{ id: p.id, x: p.x, y: p.y, dir: 0, cap: p.cap, node: true, w: nodeW(p), half: p.type === 'bar' ? 15 : 24 }];
    }
    return [];
  }

  function part(p, st) {
    const { x, y } = p, on = st.pos[p.id];
    const comp = (name, inner) => '<g class="comp" data-comp="' + p.id + '" tabindex="0" role="button" aria-label="' + name + '">' + inner + '</g>';
    switch (p.type) {
      case 'feed': return '<rect x="' + (x - 26) + '" y="-4" width="52" height="42" rx="6" fill="#f4f4f1" stroke="#8b9197" stroke-width="2"/>' +
        [['l', feedX(p, 'L')], ['pe', feedX(p, 'PE')], ['n', feedX(p, 'N')]].map(([c, d]) => wirePath([x + d * 0.3, 36], [x + d, 84], c, 1, -1)).join('') + label(x + (x > 600 ? -150 : 150), 28, p.label);
      case 'load': return '<rect x="' + (x - 26) + '" y="' + (y - 4) + '" width="52" height="70" rx="6" fill="#f4f4f1" stroke="#8b9197" stroke-width="2"/>' +
        [['l', -40], ['pe', 0], ['n', 40]].map(([c, d]) => wirePath([x + d * 0.3, y], [x + d, y - 48], c, -1, 1)).join('') +
        '<g class="lampglow"><circle cx="' + (x + 62) + '" cy="' + (y + 24) + '" r="11" fill="' + (st.fed && st.fed(p.id) ? '#ffd23e' : '#8b9197') + '" stroke="#10213a" stroke-width="2"/></g>' + label(x, y + 34, p.label);
      case 'socket': return '<rect x="' + (x - 92) + '" y="' + (y - 126) + '" width="184" height="44" rx="6" fill="#c9ced4" stroke="#8b9197" stroke-width="2"/><rect x="' + (x - 86) + '" y="' + (y - 78) + '" width="180" height="180" rx="14" fill="#0002"/><rect x="' + (x - 92) + '" y="' + (y - 84) + '" width="184" height="180" rx="14" fill="#fff" stroke="#b8c0c8" stroke-width="2"/><circle cx="' + x + '" cy="' + (y + 6) + '" r="68" fill="#e6eaee" stroke="#b8c0c8" stroke-width="2"/><circle cx="' + (x - 24) + '" cy="' + (y + 6) + '" r="8" fill="#26282b"/><circle cx="' + (x + 24) + '" cy="' + (y + 6) + '" r="8" fill="#26282b"/><rect x="' + (x - 9) + '" y="' + (y - 62) + '" width="18" height="16" fill="#c9a24a"/><rect x="' + (x - 9) + '" y="' + (y + 58) + '" width="18" height="16" fill="#c9a24a"/>' + label(x, y + 116, p.label);
      case 'switch': case 'twoway': return comp(p.label + ', paspausk perjungti', '<rect x="' + (x - 68) + '" y="' + (y - 104) + '" width="136" height="44" rx="6" fill="#c9ced4" stroke="#8b9197" stroke-width="2"/><rect x="' + (x - 56) + '" y="' + (y - 58) + '" width="124" height="124" rx="12" fill="#0002"/><rect x="' + (x - 62) + '" y="' + (y - 64) + '" width="124" height="124" rx="12" fill="#fff" stroke="#b8c0c8" stroke-width="2"/>' + rocker(x - 42, y - 44, 84, on) + label(x, y + 84, p.label));
      case 'twogang': return comp(p.label + ', paspausk klavišą', '<rect x="' + (x - 76) + '" y="' + (y - 104) + '" width="152" height="44" rx="6" fill="#c9ced4" stroke="#8b9197" stroke-width="2"/><rect x="' + (x - 62) + '" y="' + (y - 64) + '" width="124" height="124" rx="12" fill="#fff" stroke="#b8c0c8" stroke-width="2"/><g data-gang="1">' + rocker(x - 44, y - 44, 42, on & 1) + '</g><g data-gang="2">' + rocker(x + 2, y - 44, 42, on & 2) + '</g>' + label(x, y + 84, p.label));
      case 'lamp': {
        const b = Math.min(1, (st.volts[p.id] || 0) / 230);
        return '<circle cx="' + x + '" cy="' + (y + 26) + '" r="96" fill="url(#glow)" opacity="' + b + '"/><rect x="' + (x - 72) + '" y="' + (y - 94) + '" width="144" height="44" rx="6" fill="#c9ced4" stroke="#8b9197" stroke-width="2"/><rect x="' + (x - 5) + '" y="' + (y - 50) + '" width="10" height="30" fill="#6b7177"/><path d="M' + (x - 60) + ' ' + (y + 28) + 'q8-50 60-50t60 50z" fill="#0b4fa8"/><path d="M' + (x - 34) + ' ' + (y + 28) + 'a34 30 0 0068 0z" fill="' + (b > 0.05 ? 'color-mix(in srgb, #ffe04d ' + Math.round(b * 100) + '%, #d9dde2)' : '#d9dde2') + '" stroke="#9aa5b1" stroke-width="2"/>' + label(x, y + 90, p.label);
      }
      case 'main': case 'rcd': return '<rect x="' + (x - 56) + '" y="' + (y - 76) + '" width="112" height="152" rx="6" fill="#fff" stroke="#8b9197" stroke-width="2"/><rect x="' + (x - 22) + '" y="' + (y - 9) + '" width="44" height="18" rx="4" fill="' + (p.type === 'main' ? '#c8321f' : '#0b4fa8') + '"/>' + text(x, y - 13, p.label, 'font-weight="700"') + (p.type === 'rcd' ? text(x, y + 26, '40 A · 30 mA', 'style="font-size:14px"') : text(x, y + 26, 'įvadinis', 'style="font-size:14px"'));
      case 'comb': return '<rect x="' + (x - 72) + '" y="' + (y - 7) + '" width="144" height="14" fill="#c77b3b" stroke="#87481a" stroke-width="2"/><path d="M' + (x - 45) + ' ' + (y + 6) + 'v14M' + (x + 45) + ' ' + (y + 6) + 'v14" stroke="#c77b3b" stroke-width="8"/>';
      case 'breaker': return '<rect x="' + (x - 32) + '" y="' + (y - 54) + '" width="64" height="120" rx="5" fill="#fff" stroke="#8b9197" stroke-width="2"/><rect x="' + (x - 11) + '" y="' + (y - 44) + '" width="22" height="28" rx="3" fill="#26282b"/>' + text(x, y + 6, p.label, 'font-weight="700"') + text(x, y + 24, p.for, 'style="font-size:14px"');
      case 'wago': {
        const bw = nodeW(p);
        let s = '<rect x="' + (x - bw / 2) + '" y="' + (y - 24) + '" width="' + bw + '" height="48" rx="7" fill="#eef2f5" stroke="#6b7177" stroke-width="2"/>';
        for (let i = 0; i < p.cap; i++) s += '<rect x="' + (slotX(p, i) - 8) + '" y="' + (y - 18) + '" width="16" height="36" rx="3" fill="#f08a00" stroke="#a85c00"/>';
        return s;
      }
      case 'bar': {
        let s = '<rect x="' + (x - nodeW(p) / 2) + '" y="' + (y - 15) + '" width="' + nodeW(p) + '" height="30" rx="5" fill="' + WIRE[p.c] + '"/>';
        for (let i = 0; i < p.cap; i++) s += '<circle cx="' + slotX(p, i) + '" cy="' + y + '" r="9" fill="#e3d29b" stroke="#8c7630" stroke-width="2"/><path d="M' + (slotX(p, i) - 5) + ' ' + y + 'h10" stroke="#8c7630" stroke-width="2"/>';
        return s;
      }
    }
    return '';
  }
  const rocker = (x, y, wd, on) => '<rect x="' + x + '" y="' + y + '" width="' + wd + '" height="84" rx="5" fill="#eef1f4" stroke="#b8c0c8" stroke-width="2"/><rect x="' + x + '" y="' + (on ? y : y + 42) + '" width="' + wd + '" height="42" rx="5" fill="#cfd6dd"/><circle cx="' + (x + wd / 2) + '" cy="' + (on ? y + 63 : y + 21) + '" r="4" fill="' + (on ? '#1c7a3d' : '#8b9197') + '"/>';

  function wirePath(a, b, c, da, db) {
    const k = Math.max(24, Math.min(110, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.42));
    const d = 'M' + a[0] + ' ' + a[1] + 'C' + a[0] + ' ' + (a[1] + da * k) + ' ' + b[0] + ' ' + (b[1] + db * k) + ' ' + b[0] + ' ' + b[1];
    return '<path class="wire" d="' + d + '" stroke="#0004" stroke-width="11"/><path class="wire" d="' + d + '" stroke="' + WIRE[c] + '" stroke-width="8"/>' +
      (c === 'pe' ? '<path class="wire" d="' + d + '" stroke="#f2dc1f" stroke-width="8" stroke-dasharray="9 11" style="stroke-linecap:butt"/>' : '') + '<path class="wirehit" d="' + d + '"/>';
  }

  root.Draw = { WIRE, WIRE_NAME, WIRE_USE, TOOL, toolIcon, mark, plan, SCENE, terms, part, wirePath, slotX, label, text, wallBase };
})(self);
