/* Screens, navigation and saved progress. */
(function () {
  'use strict';
  const { Game, Draw, Engines } = self;
  const app = document.getElementById('app');
  const KEY = 'elektrikas-v1';
  const PINS = {
    safe: [700, 320], panel: [630, 340], tests: [730, 420], remove: [120, 90], route: [200, 90], walls: [230, 150], socket: [200, 260],
    switch: [230, 340], twoway: [200, 420], plan: [350, 165], extend: [340, 290], lamp2: [440, 200], twogang: [540, 270], bath: [732, 130],
  };
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* private mode: progress lasts for this visit */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* same */ } };
  const jobs = Game.jobs;
  const nextJob = () => jobs.find((j) => !(j.id in done));
  const go = (h) => { if (location.hash === '#' + h) show(); else location.hash = h; };

  function home() {
    const next = nextJob(), count = jobs.filter((j) => j.id in done).length;
    const rooms = {};
    for (const r in Game.rooms) { const own = jobs.filter((j) => j.room === r); rooms[r] = own.filter((j) => j.id in done).length / own.length; }
    app.innerHTML = '<header class="hero band"><div class="in"><div><h1>Rewire this flat</h1><p>Three rooms, old aluminium wiring and fourteen jobs, from switching off the power to testing the new panel. Each finished job brings some light back.</p><button class="btn go" data-job="' + (next ? next.id : jobs[0].id) + '">' + (next ? (count ? 'Continue: ' : 'Start: ') + next.title : 'Play again from the start') + '</button><p class="count">' + count + ' of ' + jobs.length + ' jobs done</p></div>' +
      Draw.plan(rooms, jobs.map((j, i) => ({ id: j.id, n: i + 1, title: j.title, x: PINS[j.id][0], y: PINS[j.id][1], done: j.id in done, next: j === next }))) + '</div></header>' +
      '<div class="warn band"><p class="in"><strong>This is a game, not a licence.</strong> It follows Lithuanian practice so you can understand the work and plan it. Leave the panel, the supply, the bathroom and the final measurements to a certified electrician (atestuotas elektrikas), and let them check the rest before it is switched on.</p></div>' +
      '<main class="jobs band"><div class="in"><h2>Jobs, in the order you would really do them</h2><ol>' +
      jobs.map((j, i) => '<li class="' + (j.id in done ? 'done' : j === next ? 'next' : '') + '"><button data-job="' + j.id + '"><span class="num">' + (i + 1) + '</span><span><b>' + j.title + '</b><small>' + j.lt + '</small></span><span class="tag">' + (j.id in done ? (done[j.id] ? done[j.id] + (done[j.id] === 1 ? ' slip' : ' slips') : 'No slips') : j.pro ? 'Electrician’s job' : '') + '</span></button></li>').join('') +
      '</ol><div class="acts" style="margin-top:24px"><button class="btn" data-go="cheat-sheet">Open the cheat sheet</button>' + (count ? '<button class="btn" data-clear>Clear my progress</button>' : '') + '</div></div></main>';
  }

  function jobScreen(job) {
    const n = jobs.indexOf(job);
    app.innerHTML = '<header class="top band"><div class="in"><button class="btn" data-go="home">Back to flat</button><div><h1>' + job.title + '</h1><p>Job ' + (n + 1) + ' · ' + job.lt + '</p></div></div></header>' +
      '<main class="band"><div class="in job"><div><div id="stage"></div><div id="finish" aria-live="polite"></div></div><aside><h2>On a real job</h2>' +
      (job.pro ? '<p class="pro" style="margin-top:12px">Learn this one so you can talk to your electrician and check the result. Do not do it yourself.</p>' : '') +
      '<ul>' + job.facts.map((f) => '<li>' + f + '</li>').join('') + '</ul></aside></div></main>';
    let slips = 0;
    const stage = document.getElementById('stage');
    const api = {
      auto: true,
      slip() { slips++; },
      finish() {
        done[job.id] = job.id in done ? Math.min(done[job.id], slips) : slips;
        save();
        const next = jobs[n + 1], all = !nextJob(), f = document.getElementById('finish');
        f.innerHTML = '<div class="finish"><h2>' + (all ? 'The flat is lit' : 'Job done') + '</h2><p>' + (slips ? 'You made ' + slips + (slips === 1 ? ' slip' : ' slips') + '. Here they cost nothing.' : 'No slips.') + (job.kind === 'bench' && job.id !== 'panel' && !/socket|extend/.test(job.id) ? ' Press the switches on the board to try your wiring.' : '') + (all ? ' All fourteen jobs are finished. Keep the cheat sheet for the real thing.' : '') + '</p><div class="acts">' +
          (next ? '<button class="btn go" data-job="' + next.id + '">Next: ' + next.title + '</button>' : '<button class="btn go" data-go="home">See the flat</button>') + (all ? '<button class="btn" data-go="cheat-sheet">Cheat sheet</button>' : '') + '</div></div>';
        f.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      },
    };
    const start = () => {
      const fresh = document.createElement('div'); // drops the listeners of the questions
      stage.replaceChildren(fresh);
      if (job.kind === 'quiz') Engines.quiz(fresh, job.quiz, api);
      else Engines[job.kind](fresh, job, api);
    };
    if (job.prep) Engines.quiz(stage, job.prep, { slip: api.slip, finish: start });
    else start();
  }

  function sheet() {
    const t = (rows) => '<table>' + rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table>';
    app.innerHTML = '<header class="top band"><div class="in"><button class="btn" data-go="home">Back to flat</button><div><h1>Cheat sheet</h1><p>Špargalė</p></div></div></header><main class="band"><div class="in sheet"><div class="cols"><div><h2>Before you touch anything</h2>' +
      t([['1. Switch off', 'Main switch, not only the labelled breaker'], ['2. Lock', 'Lock and tag it: “Neįjungti!”'], ['3. Prove', 'Two-pole tester on a known live source'], ['4. Test', 'L–N, L–PE and N–PE all read 0 V'], ['5. Prove again', 'Tester back on the live source']]) +
      '<h2>Wire colours</h2>' + t([['Brown, black, grey', 'Line and switched line (fazė)'], ['Blue', 'Neutral (nulis, neutralė), nothing else'], ['Green-yellow', 'Protective earth (įžeminimas), nothing else']]) +
      '<h2>Cable and breaker</h2>' + t([['Lights', '1.5 mm², 10 A'], ['Sockets', '2.5 mm², 16 A, 30 mA RCD'], ['Single-phase hob, 7 kW', '6 mm², 32 A, own cable'], ['Above 16 A', 'Always its own cable from the panel']]) + '</div><div><h2>Where cables may hide</h2>' +
      t([['Below the ceiling', '15–45 cm, sideways'], ['Above the floor', '15–45 cm and 90–120 cm, sideways'], ['Beside doors, windows, corners', '10–30 cm, up and down'], ['Gas pipes', 'Switches and sockets at least 50 cm away']]) +
      '<h2>Bathroom</h2>' + t([['Zone 0', 'Inside the bath'], ['Zone 1', 'Above it, up to 2.25 m'], ['Zone 2', '60 cm further. Lights at least IPX4'], ['Beyond', 'Sockets allowed, with a 30 mA RCD']]) +
      '<h2>Words</h2>' + t([['Įvadas', 'Incoming supply'], ['Skydelis', 'Distribution panel'], ['Automatinis jungiklis', 'Circuit breaker'], ['Nuotėkio relė', 'RCD, residual current device'], ['Rozetė, kištukinis lizdas', 'Socket'], ['Jungiklis', 'Switch'], ['Perjungiklis', 'Two-way switch'], ['Šviestuvas', 'Light fitting'], ['Atšakų dėžutė', 'Junction box'], ['Štraba, gofra', 'Chase in the wall, flexible conduit']]) + '</div></div>' +
      '<h2>Where the rules come from</h2><ul><li><a href="https://e-seimas.lrs.lt/rs/legalact/TAD/TAIS.444266/">Rules for special premises</a> (Specialiųjų patalpų ir technologinių procesų elektros įrenginių įrengimo taisyklės): points 25, 27, 37–39, 57–64 for homes and 121–131 for bathrooms.</li><li><a href="https://suvirinimopasaulis.lt/wp-content/uploads/2022/05/ELEKTROS-LINIJU-IR-INSTALIACIJOS-IRENGIMO-TAISYKLES.pdf">Rules for lines and wiring</a> (Elektros linijų ir instaliacijos įrengimo taisyklės, 2022 edition): points 13–19 for joints and 53 for zones.</li><li><a href="https://www.wago.com/global/building-technology/electrical-installers/practical-tip-connecting-aluminum-and-copper-conductors">WAGO on joining aluminium and copper</a>.</li><li><a href="https://www.eso.lt/duk/rangovo-aktas-23">ESO on the contractor’s act</a> (rangovo aktas).</li><li>Cable capacities, colours and test limits are the common IEC 60364 and IEC 60445 values.</li></ul><p style="margin-top:14px">Rules change. Ask your electrician which edition applies before you start.</p></div></main>';
  }

  function show() {
    const h = location.hash.slice(1);
    const job = jobs.find((j) => 'job-' + j.id === h);
    if (job) jobScreen(job); else if (h === 'cheat-sheet') sheet(); else home();
    document.title = 'Elektrikas';
    scrollTo(0, 0);
  }
  function act(e) {
    const b = e.target.closest('[data-job], [data-go], [data-clear]');
    if (!b) return;
    if (b.dataset.job) go('job-' + b.dataset.job);
    else if (b.dataset.go) go(b.dataset.go);
    else if (b.textContent === 'Really clear?') { done = {}; save(); show(); } else b.textContent = 'Really clear?';
  }
  app.addEventListener('click', act);
  app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest('.pin')) act(e); });
  addEventListener('hashchange', show);
  show();
})();
