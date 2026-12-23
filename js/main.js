/* Screens, navigation and saved progress. */
(function () {
  'use strict';
  const { Game, Draw, Engines, Vytas, Legend, Numbers } = self;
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
  /* Lithuanian plural: 1 klaida, 2 klaidos, 10 klaidų, 21 klaida */
  const plural = (n, one, few, many) => (n % 100 > 10 && n % 100 < 20) || n % 10 === 0 ? many : n % 10 === 1 ? one : few;
  const go = (h) => { if (location.hash === '#' + h) show(); else location.hash = h; };

  function home() {
    const next = nextJob(), count = jobs.filter((j) => j.id in done).length;
    const rooms = {};
    for (const r in Game.rooms) { const own = jobs.filter((j) => j.room === r); rooms[r] = own.filter((j) => j.id in done).length / own.length; }
    app.innerHTML = '<header class="hero band"><div class="in"><div><h1>Atnaujink buto elektrą</h1><div class="vytas">' + Vytas.picture('happy') + '<div class="bubble"><p class="quip">Sveikas! Aš – elektrikas Vytas.</p><p>Trys kambariai, sena aliuminio instaliacija ir 14 darbų: nuo elektros išjungimo iki naujo skydelio patikros. Aš sakau, ką daryti, tu darai. O jei ką ne taip sujungsi, tai ir išgirsi.</p></div></div><button class="btn go" data-job="' + (next ? next.id : jobs[0].id) + '">' + (next ? (count ? 'Tęsti: ' : 'Pradėti: ') + next.title : 'Žaisti iš pradžių') + '</button><p class="count">Atlikta darbų: ' + count + ' iš ' + jobs.length + '</p><div class="sounds">' + Vytas.controls() + '</div></div>' +
      Draw.plan(rooms, jobs.map((j, i) => ({ id: j.id, n: i + 1, title: j.title, x: PINS[j.id][0], y: PINS[j.id][1], done: j.id in done, next: j === next }))) + '</div></header>' +
      '<div class="warn band"><p class="in"><strong>Tai žaidimas, o ne leidimas dirbti.</strong> Jis paremtas Lietuvos taisyklėmis ir padeda suprasti bei suplanuoti darbus. Skydelį, įvadą, vonią ir galutinius matavimus palik atestuotam elektrikui. Prieš įjungiant elektrą, tegul jis patikrina ir visa kita.</p></div>' +
      '<main class="jobs band"><div class="in"><h2>Darbai tokia tvarka, kokia jie atliekami iš tikrųjų</h2><ol>' +
      jobs.map((j, i) => '<li class="' + (j.id in done ? 'done' : j === next ? 'next' : '') + '"><button data-job="' + j.id + '"><span class="num">' + (i + 1) + '</span><span><b>' + j.title + '</b><small>' + Game.rooms[j.room] + '</small></span><span class="tag">' + (j.id in done ? (done[j.id] ? done[j.id] + ' ' + plural(done[j.id], 'klaida', 'klaidos', 'klaidų') : 'Be klaidų') : j.pro ? 'Elektriko darbas' : '') + '</span></button></li>').join('') +
      '</ol><div class="acts" style="margin-top:24px"><button class="btn" data-go="cheat-sheet">Atidaryti špargalkę</button>' + (count ? '<button class="btn" data-clear>Ištrinti pažangą</button>' : '') + '</div></div></main>';
  }

  function jobScreen(job) {
    const n = jobs.indexOf(job);
    app.innerHTML = '<header class="top band"><div class="in"><button class="btn" data-go="home">Į butą</button><div><h1>' + job.title + '</h1><p>' + (n + 1) + ' darbas · ' + Game.rooms[job.room] + '</p></div><div class="sounds">' + Vytas.controls() + '</div></div></header>' +
      '<main class="band"><div class="in job"><div><div><div id="vytas" class="vytas"></div><div id="stage"></div><div id="finish" aria-live="polite"></div></div>' + Numbers.html(job.id) + '</div><aside><h2>Tikrame darbe</h2>' +
      (job.pro ? '<p class="pro" style="margin-top:12px">Šį darbą išmok, kad galėtum susikalbėti su elektriku ir įvertinti rezultatą. Pats jo nedaryk.</p>' : '') +
      '<ul>' + job.facts.map((f) => '<li>' + f + '</li>').join('') + '</ul></aside></div></main>' + Legend.html(job.id);
    let slips = 0;
    const stage = document.getElementById('stage'), vytas = Vytas.mount(document.getElementById('vytas'));
    const api = {
      auto: true,
      tell: vytas.tell,
      react: vytas.react,
      clear: vytas.clear,
      slip() { slips++; },
      finish(why) {
        vytas.tell('');
        vytas.react('done', why);
        done[job.id] = job.id in done ? Math.min(done[job.id], slips) : slips;
        save();
        const next = jobs[n + 1], all = !nextJob(), f = document.getElementById('finish');
        f.innerHTML = '<div class="finish"><h2>' + (all ? 'Butas šviečia' : 'Darbas atliktas') + '</h2><p>' + (slips ? 'Padarei ' + slips + ' ' + plural(slips, 'klaidą', 'klaidas', 'klaidų') + '. Čia jos nieko nekainuoja.' : 'Be klaidų.') + (job.kind === 'bench' && job.id !== 'panel' && !/socket|extend/.test(job.id) ? ' Paspaudyk jungiklius lentoje ir išbandyk savo schemą.' : '') + (all ? ' Visi 14 darbų atlikti. Špargalkė pravers tikram remontui.' : '') + '</p><div class="acts">' +
          (next ? '<button class="btn go" data-job="' + next.id + '">Toliau: ' + next.title + '</button>' : '<button class="btn go" data-go="home">Pažiūrėti butą</button>') + (all ? '<button class="btn" data-go="cheat-sheet">Špargalkė</button>' : '') + '</div></div>';
        f.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      },
    };
    const start = () => {
      const fresh = document.createElement('div'); // drops the listeners of the questions
      stage.replaceChildren(fresh);
      if (job.kind === 'quiz') {
        vytas.tell('Klausinėsiu, o tu sakyk, ką darytum.');
        Engines.quiz(fresh, job.quiz, api);
      } else Engines[job.kind](fresh, job, api);
    };
    if (job.prep) {
      vytas.tell('Pirma pažiūrėsiu, ar žinai, ką darai. Atsakyk į ' + (job.prep.length > 1 ? 'klausimus' : 'klausimą') + '.');
      Engines.quiz(stage, job.prep, { ...api, auto: false, finish() { vytas.clear(); start(); } });
    } else start();
    vytas.react('hello');
  }

  function sheet() {
    const t = (rows) => '<table>' + rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table>';
    app.innerHTML = '<header class="top band"><div class="in"><button class="btn" data-go="home">Į butą</button><div><h1>Špargalkė</h1><p>Svarbiausi skaičiai ir sąvokos</p></div></div></header><main class="band"><div class="in sheet"><div class="cols"><div><h2>Prieš ką nors liesdamas</h2>' +
      t([['1. Išjunk', 'Įvadinį kirtiklį, ne tik užrašytą automatą'], ['2. Užrakink', 'Spyna ir ženklas „Neįjungti!“'], ['3. Išbandyk', 'Dvipolį indikatorių ant šaltinio, kuriame tikrai yra įtampa'], ['4. Patikrink', 'L–N, L–PE ir N–PE visur turi būti 0 V'], ['5. Vėl išbandyk', 'Indikatorių ant to paties šaltinio']]) +
      '<h2>Laidų spalvos</h2>' + t([['Ruda, juoda, pilka', 'Fazė, taip pat fazė po jungiklio'], ['Mėlyna', 'Tik nulis (neutralusis laidas)'], ['Geltona-žalia', 'Tik apsauginis įžeminimas (PE)']]) +
      '<h2>Kabelis ir automatas</h2>' + t([['Apšvietimas', '1,5 mm², 10 A'], ['Rozetės', '2,5 mm², 16 A, 30 mA nuotėkio relė'], ['Vienfazė kaitlentė, 7 kW', '6 mm², 32 A, atskiras kabelis'], ['Daugiau kaip 16 A', 'Visada atskiras kabelis iš skydelio']]) + '</div><div><h2>Kur tiesiami paslėpti kabeliai</h2>' +
      t([['Žemiau lubų', '15–45 cm, horizontaliai'], ['Virš grindų', '15–45 cm ir 90–120 cm, horizontaliai'], ['Nuo durų, langų, kampų', '10–30 cm, vertikaliai'], ['Nuo dujų vamzdžių', 'Jungikliai ir rozetės bent 50 cm']]) +
      '<h2>Vonia</h2>' + t([['0 zona', 'Vonios viduje'], ['1 zona', 'Virš vonios iki 2,25 m'], ['2 zona', 'Dar 60 cm į šoną. Šviestuvai bent IPX4'], ['Toliau', 'Rozetės leidžiamos su 30 mA nuotėkio rele']]) +
      '<h2>Sąvokos</h2>' + t([['Įvadas', 'Vieta, kur elektra ateina į būstą'], ['Įvadinis kirtiklis', 'Išjungia visą būstą, ir fazę, ir nulį'], ['Automatas', 'Automatinis jungiklis. Saugo kabelį nuo perkrovos ir trumpojo jungimo'], ['Nuotėkio relė', 'Saugo žmogų. Išsijungia, kai dalis srovės negrįžta'], ['Perjungiklis', 'Perjungėjas. Dviem perjungikliais valdoma viena šviesa iš dviejų vietų'], ['Atšakų dėžutė', 'Atidaroma dėžutė laidų sujungimams'], ['Štraba', 'Griovelis sienoje kabeliui'], ['Gofra', 'Lankstus vamzdis, per kurį kabelį galima pakeisti'], ['PE', 'Apsauginis įžeminimo laidas']]) + '</div></div>' +
      '<h2>Formulės</h2>' + t([['Srovė', 'I = P ÷ U. Galia vatais, padalyta iš 230 V. 2300 W ÷ 230 V = 10 A'], ['Galia', 'P = U × I. 230 V × 16 A ≈ 3,7 kW'], ['Omo dėsnis', 'I = U ÷ R. Kuo mažesnė varža, tuo didesnė srovė'], ['Šiluma laide ar kontakte', 'P = I² × R. Dvigubai didesnė srovė, keturis kartus daugiau šilumos'], ['Laido varža', 'R = ρ × ilgis ÷ S. Vario ρ = 0,0175, aliuminio 0,028'], ['Įtampos kritimas', 'ΔU = 2 × ilgis × I × ρ ÷ S. Rozetėms iki 5 %, apšvietimui iki 3 %. Įkaitusio vario ρ = 0,0225'], ['Kilpos varža', 'Z ≤ 230 V ÷ (5 × B automato srovė). B16: 2,9 Ω, B32: 1,44 Ω'], ['Energija', 'E = P × t. 1 kW per 1 valandą yra 1 kWh'], ['Automato parinkimas', 'Prietaiso srovė ≤ automato srovė ≤ kabelio srovė']]) + '<p style="margin-top:12px">U yra įtampa (V), I srovė (A), P galia (W), R varža (Ω), Z kilpos varža (Ω), ρ savitoji varža (Ω·mm²/m), S skerspjūvis (mm²), t laikas (h). Ilgis metrais.</p>' +
      '<h2>Iš kur šios taisyklės</h2><ul><li><a href="https://e-seimas.lrs.lt/rs/legalact/TAD/TAIS.444266/">Specialiųjų patalpų ir technologinių procesų elektros įrenginių įrengimo taisyklės</a>: būstui 25, 27, 37–39 ir 57–64 punktai, voniai 121–131 punktai.</li><li><a href="https://suvirinimopasaulis.lt/wp-content/uploads/2022/05/ELEKTROS-LINIJU-IR-INSTALIACIJOS-IRENGIMO-TAISYKLES.pdf">Elektros linijų ir instaliacijos įrengimo taisyklės</a> (2022 m. redakcija): sujungimams 13–19 punktai, zonoms 53 punktas.</li><li><a href="https://www.wago.com/global/building-technology/electrical-installers/practical-tip-connecting-aluminum-and-copper-conductors">WAGO apie aliuminio ir vario sujungimą</a> (anglų kalba).</li><li><a href="https://www.eso.lt/duk/rangovo-aktas-23">ESO apie rangovo aktą</a>.</li><li><a href="https://library.e.abb.com/public/a19220198bd04e058074627e0d8f1523/2CDC400027D0104_Rev_E_Kabel_Leitungsdimensionierung_DE_2023-10_WEB.pdf">ABB kabelių parinkimo vadovas</a> (vokiečių kalba): kabelių leistinosios srovės ir automatų išjungimo ribos.</li><li><a href="https://cabledatasheet.com/faq-about-cable/maximum-value-of-voltage-drop-iec-60364-5-52">Įtampos kritimo ribos pagal IEC 60364-5-52</a> (anglų kalba).</li><li><a href="https://www.vle.lt/straipsnis/lietuvos-energetika/">Visuotinė lietuvių enciklopedija</a> ir <a href="https://laikrastisplunge.lt/rietavo-baznycioje-suzibusi-lempute-paskelbe-elektros-eros-pradzia-lietuvoje">„Plungė“</a> apie Rietavo elektrinę.</li><li>Laidų spalvos ir matavimų ribos yra įprastos IEC 60445 ir IEC 60364 vertės.</li></ul><p style="margin-top:14px">Taisyklės keičiasi. Prieš pradėdamas paklausk elektriko, kuri redakcija galioja.</p></div></main>';
  }

  function show() {
    Vytas.hush();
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
    else if (b.dataset.sure) { done = {}; save(); show(); } else { b.dataset.sure = 1; b.textContent = 'Tikrai ištrinti?'; }
  }
  app.addEventListener('click', act);
  app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest('.pin')) act(e); });
  addEventListener('hashchange', show);
  show();
})();
