/* All teaching content: one entry per job, in the order a real rewire is done. */
(function (root) {
  'use strict';
  const Checks = root.Checks || require('./checks.js');

  const w = (a, b, c) => ({ a, b, c });
  const LAMP_FEEDS = [
    w('feed.L', 'w1', 'l'), w('w1', 's1.L', 'l'),
    w('s1.1', 'w2', 'k'), w('w2', 'la.L', 'k'),
    w('feed.N', 'w3', 'n'), w('w3', 'la.N', 'n'),
    w('feed.PE', 'w4', 'pe'), w('w4', 'la.PE', 'pe'),
  ];
  const box = { x: 40, y: 130, w: 720, h: 130, label: 'Atšakų dėžutė' };
  const wago = (id, x) => ({ id, type: 'wago', x, y: 195, cap: 5 });

  const jobs = [
    {
      id: 'safe', room: 'hall', title: 'Išjunk ir patikrink', kind: 'steps', scene: 'safe',
      brief: 'Dirbsi su miegamojo rozete. Prieš liesdamas įsitikink, kad joje nėra įtampos.',
      tools: ['hand', 'tester', 'neon', 'lock', 'cutters'],
      steps: [
        { tool: 'hand', spot: 'b3', goal: 'Išjunk automatą su užrašu „Miegam.“', say: 'Automatas išjungtas. Užrašas sako „miegamasis“, bet jį kažkas užrašė prieš daug metų, ir niekas nežino, ar jis teisingas.' },
        { tool: 'tester', spot: 'unit', goal: 'Prieš pasitikėdamas dvipoliu indikatoriumi, išbandyk jį ant tikrinimo šaltinio.', say: 'Tikrinimo šaltinyje rodo 230 V, vadinasi, indikatorius veikia.' },
        { tool: 'tester', spot: 'socket', goal: 'Patikrink miegamojo rozetę.', alarm: true, say: '230 V! Užrašas klaidingas, rozetėje tebėra įtampa. Būtent todėl visada tikrinama.' },
        { tool: 'hand', spot: 'main', goal: 'Užrašais pasitikėti negali. Išjunk įvadinį kirtiklį.', say: 'Dabar išjungtas visas butas. Kabelis, ateinantis į įvadinio kirtiklio viršų, vis dar turi įtampą. Ją gali atjungti tik skirstomųjų tinklų operatorius.' },
        { tool: 'lock', spot: 'main', goal: 'Pasirūpink, kad niekas neįjungtų elektros atgal.', say: 'Užrakinta ir pažymėta. Dabar joks paslaugus šeimos narys netyčia neįjungs įtampos, kol dirbi.' },
        { tool: 'tester', spot: 'socket', goal: 'Dar kartą patikrink rozetę: fazė–nulis, fazė–įžeminimas ir nulis–įžeminimas.', say: 'Visose trijose porose 0 V.' },
        { tool: 'tester', spot: 'unit', goal: 'Dar kartą išbandyk indikatorių. Gal jis ką tik sugedo.', say: 'Tikrinimo šaltinyje vis dar rodo 230 V, tad nulis rozetėje buvo tikras. Įtampos grandinėje nėra.' },
      ],
      wrong: {
        'neon@*': 'Atsuktuvas su lempute nieko neįrodo. Stovint ant sausų, izoliuojančių grindų jis gali nešviesti, nors laide yra įtampa, o kartais šviečia ir ant atjungto laido. Naudok dvipolį indikatorių.',
        'cutters@*': 'Kerpant nepatikrintą kabelį replėse išdega skylė, o gali nutikti ir blogiau. Pirma patikrink.',
        'tester@socket': 'Pirma išbandyk indikatorių ant tikrinimo šaltinio. Sugedęs indikatorius irgi rodo nulį.',
        'hand@socket': 'Niekada netikrink ranka.',
      },
      facts: [
        'Tvarka visada ta pati: išjunk, užrakink, išbandyk indikatorių, patikrink, vėl išbandyk indikatorių.',
        'Tikrink visas tris poras. Sename bute, nutrūkus nuliui, laide gali likti 230 V, nors tarp fazės ir nulio rodo nulį.',
        'Kabelis virš įvadinio kirtiklio ir užplombuotas skaitiklis yra operatoriaus (ESO) atsakomybė. Pats jų niekada neardyk.',
      ],
    },
    {
      id: 'remove', room: 'bedroom', title: 'Išardyk seną instaliaciją', kind: 'steps', scene: 'remove',
      brief: 'Miegamajame yra dviejų gyslų aliuminio kabelis iš 1970-ųjų, užtinkuotas tiesiai sienoje. Išimk jį.',
      tools: ['screwdriver', 'tester', 'detector', 'cutters', 'chisel', 'hand'],
      steps: [
        { tool: 'screwdriver', spot: 'box', goal: 'Atidaryk atšakų dėžutę palubėje.', say: 'Seni susukti sujungimai, apvynioti medžiagine izoliacija. Čia sueina kelių grandinių kabeliai.' },
        { tool: 'tester', spot: 'box', goal: 'Dar kartą patikrink dėžutės viduje. Per ją gali eiti ir kitų grandinių kabeliai.', say: 'Įtampos niekur nėra. Dėžutėje visada tikrink kiekvieną laidą, ne tik tuos, su kuriais dirbsi.' },
        { tool: 'detector', spot: 'wall', goal: 'Prieš ardydamas tinką išsiaiškink, kur eina senas kabelis.', say: 'Jis eina įstrižai, tiesiai nuo dėžutės iki rozetės. Anksčiau taip darydavo dažnai, todėl žmonės iki šiol pragręžia senus kabelius.' },
        { tool: 'screwdriver', spot: 'socket', goal: 'Atsuk ir išimk seną rozetę.', say: 'Du laidai, įžeminimo nėra. Aliuminis trapus: palenkus kelis kartus lūžta.' },
        { tool: 'cutters', spot: 'box', goal: 'Atjunk seną kabelį iš maitinimo pusės, dėžutėje. Kirpk po vieną gyslą.', say: 'Maitinimo galas atjungtas. Kirpti po vieną gyslą yra geras įprotis: perkirpus dvi gyslas su įtampa iškart, replės sukeltų trumpąjį jungimą.' },
        { tool: 'chisel', spot: 'wall', goal: 'Pramušk tinką palei surastą kabelį.', say: 'Tinkas nubyrėjo, kabelis laisvas. Dirbk su akiniais ir respiratoriumi.' },
        { tool: 'hand', spot: 'wall', goal: 'Ištrauk seną kabelį.', say: 'Išėjo visas. Jei kuri nors atkarpa neišsitraukia, atjunk ją iš abiejų galų, kad joje niekada neatsirastų įtampa, ir palik sienoje.' },
      ],
      wrong: {
        'cutters@socket': 'Pradėk nuo maitinimo pusės. Nukirpus čia, dėžutėje likusiame prijungtame gale vėl galėtų atsirasti įtampa.',
        'chisel@wall': 'Dar nežinai, kur eina kabelis, arba jis dar prijungtas. Pirma surask jį ir atjunk.',
        'hand@wall': 'Jį dar laiko tinkas ir sujungimas dėžutėje.',
        'chisel@box': 'Jei dėžutė sveika, verta ją palikti. Atidaryk atsuktuvu.',
        'hand@socket': 'Ji prisukta. Išimk su atsuktuvu.',
      },
      facts: [
        'Senoje dviejų gyslų instaliacijoje nėra atskiro įžeminimo. Nebandyk jo „pasidaryti“ rozetėje sujungdamas nulį su įžeminimo kontaktu: nutrūkus nuliui, prietaiso korpuse atsiras 230 V.',
        'Su aliuminiu susuktas varis oksiduojasi, kaista ir gali užsidegti. Jei senas aliuminio kabelis turi likti, junk jį abiem metalams skirtu gnybtu ir naudok gamintojo nurodytą kontaktinę pastą.',
        'Pagal Lietuvos taisykles aliuminis leidžiamas tik nuo 16 mm², todėl visa nauja buto instaliacija daroma iš vario.',
        'Senose, iki maždaug 2000 m. dėtose plokštėse gali būti asbesto. Negręžk ir nelaužyk jų, kol neišsiaiškinai.',
      ],
    },
    {
      id: 'plan', room: 'living', title: 'Parink kabelius ir automatus', kind: 'sizing',
      brief: 'Kiekvienai grandinei parink varinį kabelį ir automatinį jungiklį. Automatas saugo kabelį, todėl turi išsijungti anksčiau, nei kabelis perkaista.',
      circuits: [
        { id: 'light', name: 'Viso buto apšvietimas', note: 'LED, apie 0,3 kW', watts: 300, amps: 1.3, cable: 1.5, breaker: 10 },
        { id: 'sock', name: 'Miegamojo ir svetainės rozetės', note: '16 A rozetės', amps: 12, max: 16, cable: 2.5, breaker: 16 },
        { id: 'kit', name: 'Virtuvės stalviršio rozetės', note: '16 A rozetės, virdulys ir skrudintuvas', amps: 15, max: 16, cable: 2.5, breaker: 16 },
        { id: 'bath', name: 'Vonia, skalbyklė', note: '2,3 kW, 16 A rozetė', watts: 2300, amps: 10, max: 16, cable: 2.5, breaker: 16 },
        { id: 'hob', name: 'Kaitlentė (vienfazė)', note: '7,2 kW, jungiama tiesiai prie kabelio', watts: 7200, amps: 31.3, cable: 6, breaker: 32 },
      ],
      // IEC 60364-5-52, method A2: a multi-core PVC cable in conduit in an insulated wall, two loaded cores, 30 °C
      cables: [{ s: 1.5, iz: 14 }, { s: 2.5, iz: 18.5 }, { s: 4, iz: 25 }, { s: 6, iz: 32 }],
      breakers: [10, 16, 25, 32],
      facts: [
        'Galvok kaip apie grandinę: prietaisų srovė ≤ automato srovė ≤ srovė, kurią atlaiko kabelis.',
        'Čia imamas blogiausias įprastas atvejis, varinis kabelis vamzdyje apšiltintoje sienoje: 14, 18,5, 25 ir 32 A.',
        'Svarbi ir pati rozetė. 16 A rozetė su 25 A automatu gali išsilydyti, o automatas neišsijungs.',
        'Didesnės nei 16 A srovės prietaisui reikia atskiro kabelio iš skydelio. Daug kaitlenčių jungiama prie trijų fazių penkių plonesnių gyslų kabeliu: žiūrėk kaitlentės schemą.',
        'Viskas turi tilpti į leistinąją naudoti galią, nurodytą sutartyje. Dėl 7 kW kaitlentės ją gali tekti didinti per ESO.',
      ],
    },
    {
      id: 'route', room: 'bedroom', title: 'Suplanuok kabelių trasą', kind: 'route',
      brief: 'Nubrėžk naujus kabelius ant miegamojo sienos. Paslėpti kabeliai tiesiami tik nustatytose zonose, kad kiti žinotų, kur negręžti.',
      wall: { w: 420, h: 260, openings: [{ name: 'door', crosses: 'duris', x: 40, y: 0, w: 90, h: 205 }, { name: 'window', crosses: 'langą', x: 230, y: 90, w: 100, h: 120 }] },
      runs: [
        { from: { x: 150, y: 230 }, to: { x: 150, y: 105 }, label: 'jungiklio', solution: [] },
        { from: { x: 150, y: 230 }, to: { x: 290, y: 30 }, label: 'rozetės po langu', solution: [{ x: 210, y: 230 }, { x: 210, y: 30 }] },
      ],
      facts: [
        'Horizontaliai: 15–45 cm žemiau lubų, 15–45 cm arba 90–120 cm virš grindų.',
        'Vertikaliai: 10–30 cm nuo kambario kampo, durų ar lango krašto.',
        'Jungikliai, rozetės ir atšakų dėžutės irgi montuojami zonose. Iš čia ir įprasti aukščiai: rozetės apie 30 cm, jungikliai apie 105 cm.',
        'Jungikliai ir rozetės turi būti bent 50 cm nuo dujų vamzdžių.',
        'Jungiklis montuojamas prie durų rankenos pusėje, ne už atidarytų durų.',
      ],
    },
    {
      id: 'walls', room: 'bedroom', title: 'Paslėpk kabelį sienoje', kind: 'steps', scene: 'walls',
      brief: 'Trasa suplanuota. Paslėpk naują kabelį sienoje teisinga tvarka.',
      tools: ['pencil', 'chaser', 'holesaw', 'conduit', 'cable', 'megger', 'camera', 'trowel'],
      steps: [
        { tool: 'pencil', spot: 'wall', goal: 'Pažymėk trasą ant sienos.', say: 'Pažymėta pagal gulsčiuką ir detektoriumi patikrinta, ar nėra vamzdžių ir pamirštų kabelių.' },
        { tool: 'chaser', spot: 'wall', goal: 'Išpjauk štrabą.', say: 'Griovelis tokio gylio, kad tilptų gofra ir liktų apie 1 cm tinko. Blokiniame name naudok tinko sluoksnį arba gamyklinius kanalus ir niekada nepjauk armatūros.' },
        { tool: 'holesaw', spot: 'spot', goal: 'Išgręžk skylę rozetės dėžutei.', say: '68 mm karūna tinka standartinei apvaliai dėžutei. Tarp gretimų dėžučių centrų turi būti 71 mm.' },
        { tool: 'conduit', spot: 'wall', goal: 'Pritvirtink gofrą ir dėžutę.', say: 'Pritvirtinta maždaug kas pusę metro, be staigių lenkimų. Dėl gofros kabelį vėliau galėsi pakeisti neardydamas sienos.' },
        { tool: 'cable', spot: 'wall', goal: 'Įverk naują 3×2,5 mm² varinį kabelį.', say: 'Įvertas, kiekviename gale palikta apie 15 cm atsargos, kad sujungimą visada būtų galima perdaryti.' },
        { tool: 'megger', spot: 'spot', goal: 'Išmatuok kabelį, kol dar gali jį pasiekti.', say: 'Tarp visų gyslų daugiau kaip 500 MΩ, matuojant 500 V įtampa. Veriant kabelis nepažeistas.' },
        { tool: 'camera', spot: 'wall', goal: 'Užfiksuok, kur kas eina.', say: 'Nufotografuota su rulete kadre. Po penkerių metų ši nuotrauka bus labai naudinga.' },
        { tool: 'trowel', spot: 'wall', goal: 'Užtaisyk sieną.', say: 'Užtinkuota lygiai su siena. Atšakų dėžutės dangtelis lieka matomas ir pasiekiamas.' },
      ],
      wrong: {
        'trowel@*': 'Dar ne. Jei užtinkavus paaiškės, kad kabelis pažeistas, sieną teks ardyti iš naujo. Pirma išmatuok ir nufotografuok.',
        'cable@*': 'Pirma dedama gofra. Pagal Lietuvos taisykles paslėpta instaliacija turi būti keičiama, todėl tiesiama kanaluose arba vamzdžiuose.',
        'chaser@*': 'Pirma pažymėk trasą. Ne vietoje išpjauta štraba reiškia daug papildomo darbo.',
        'conduit@*': 'Jai dar nėra griovelio arba skylės dėžutei.',
        'megger@*': 'Naujo kabelio dar nėra, nėra ko matuoti.',
        'camera@*': 'Verta, bet palauk, kol kabelis bus įvertas ir išmatuotas. Fotografuok prieš pat tinkuodamas.',
        'holesaw@wall': 'Gręžk ten, kur bus rozetės dėžutė.',
      },
      facts: [
        'Sienoje nepalik jokių sujungimų. Kiekvienas sujungimas turi būti atidaromoje dėžutėje.',
        'Gyslų spalvos: ruda, juoda arba pilka yra fazė, mėlyna yra nulis, geltona-žalia yra įžeminimas.',
        'Niekada netiesk kabelių ventiliacijos šachtose.',
        'Laikančiojoje sienoje horizontalių štrabų nepjauk nepasitaręs su konstruktoriumi.',
      ],
    },
    {
      id: 'socket', room: 'bedroom', title: 'Prijunk rozetę', kind: 'bench',
      brief: 'Kabelis išvestas iš sienos, elektra išjungta ir užrakinta. Prijunk tris jo gyslas prie rozetės gnybtų.',
      prep: [{
        q: 'Kiek izoliacijos nuimti nuo kiekvienos gyslos?',
        opts: [
          { t: 'Tiek, kiek rodo matas rozetės nugarėlėje, apie 11 mm', ok: true, why: 'Teisingai. Visas varis telpa gnybte, o izoliacija po juo nepatenka.' },
          { t: '3 mm, kad tikrai nesimatytų vario', why: 'Gnybtas suspaustų izoliaciją arba tik galiuką. Silpnas kontaktas kaista ir gali užsidegti.' },
          { t: '25 mm, kad kontaktas tikrai būtų geras', why: 'Už rozetės kyšotų plikas varis ir galėtų paliesti kitą laidą ar metalinę dalį.' },
        ],
      }],
      bench: {
        h: 500,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Kabelis 3×2,5 mm²' },
          { id: 'x1', type: 'socket', x: 400, y: 320, label: 'Rozetė', big: true },
        ],
      },
      wires: [],
      solution: [w('feed.L', 'x1.a', 'l'), w('feed.N', 'x1.b', 'n'), w('feed.PE', 'x1.PE', 'pe')],
      check: Checks.socketCheck(['x1']),
      facts: [
        'Įžeminimas jungiamas prie vidurinio gnybto, sujungto su metaliniais kontaktais. Šią gyslą palik truputį ilgesnę, kad traukiant ji atsijungtų paskutinė.',
        'Tokioje rozetėje fazė gali būti kairėje arba dešinėje. Pasirink vieną pusę ir laikykis jos visuose namuose.',
        'Prijungęs kiekvieną laidą timptelėk. Dėžutėje sulenk juos švelnia S raide, kad jų neprispaustų rozetės tvirtinimo kojelės.',
      ],
    },
    {
      id: 'extend', room: 'living', title: 'Pridėk dar vieną rozetę', kind: 'bench',
      brief: 'Rozetė A jau veikia. Nuo jos pajunk naują rozetę B. Jei nori, naudok viršuje esančius gnybtus.',
      prep: [{
        q: 'Paaiškėja, kad į rozetę A ateina tik du seni aliuminio laidai. Ką darai?',
        opts: [
          { t: 'Nuo jos nejungiu. Tiesiu naują trijų gyslų kabelį iš skydelio', ok: true, why: 'Teisingai. Naujai rozetei reikia tikro įžeminimo, o seno aliuminio nereikėtų papildomai apkrauti.' },
          { t: 'Jungiu ir rozetėje B sujungiu nulį su įžeminimo kontaktu', why: 'Jei nulis kur nors nutrūks, prie B prijungto prietaiso metaliniame korpuse atsiras 230 V.' },
          { t: 'Jungiu dviem laidais. Dauguma prietaisų veikia ir be įžeminimo', why: 'Veiks tol, kol kas nors suges. Naujos rozetės turi būti su įžeminimo kontaktu.' },
        ],
      }, {
        q: 'Prie kurios grandinės galima jungti naują rozetę?',
        opts: [
          { t: 'Prie rozečių grandinės: 2,5 mm² varis, 16 A automatas ir 30 mA nuotėkio relė', ok: true, why: 'Teisingai. Visos šios grandinės rozetės dalijasi 16 A, todėl nejunk prie jos virdulio ir šildytuvo vienu metu.' },
          { t: 'Prie artimiausios apšvietimo grandinės', why: 'Ten 1,5 mm² kabelis ir 10 A automatas. Vienas galingesnis šildytuvas su virduliu ją perkrautų.' },
          { t: 'Prie kaitlentės grandinės, nes ji galingiausia', why: '32 A automatas neapsaugo 16 A rozetės. Be to, kaitlentei reikia atskiro kabelio.' },
        ],
      }],
      bench: {
        h: 560,
        parts: [
          { id: 'feed', type: 'feed', x: 200, y: 0, label: 'Kabelis iš skydelio' },
          { id: 'w1', type: 'wago', x: 420, y: 170, cap: 3 },
          { id: 'w2', type: 'wago', x: 550, y: 170, cap: 3 },
          { id: 'w3', type: 'wago', x: 680, y: 170, cap: 3 },
          { id: 'x1', type: 'socket', x: 200, y: 400, label: 'Rozetė A' },
          { id: 'x2', type: 'socket', x: 580, y: 400, label: 'Rozetė B' },
        ],
      },
      wires: [w('feed.L', 'x1.a', 'l'), w('feed.N', 'x1.b', 'n'), w('feed.PE', 'x1.PE', 'pe')],
      solution: [
        w('feed.L', 'x1.a', 'l'), w('feed.N', 'x1.b', 'n'), w('feed.PE', 'x1.PE', 'pe'),
        w('x1.a', 'x2.a', 'l'), w('x1.b', 'x2.b', 'n'), w('x1.PE', 'x2.PE', 'pe'),
      ],
      check: Checks.socketCheck(['x1', 'x2']),
      facts: [
        'Tinka du būdai: jungti toliau iš antros gnybto skylutės arba sujungti gyslas atskiruose gnybtuose ir į kiekvieną rozetę nuvesti trumpą laidą.',
        'Su atskirais gnybtais įžeminimas patikimesnis: rozetė B lieka įžeminta net nuėmus rozetę A. Tam reikia gilios dėžutės.',
        'Niekada nekišk dviejų laidų į vienam skirtą skylutę.',
        'Rozetės visada jungiamos lygiagrečiai: fazė su faze, nulis su nuliu.',
      ],
    },
    {
      id: 'switch', room: 'bedroom', title: 'Prijunk jungiklį ir šviestuvą', kind: 'bench',
      brief: 'Vienas jungiklis ir vienas lubinis šviestuvas. Sujunk gyslas atšakų dėžutėje taip, kad jungiklis nutrauktų fazę.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Apšvietimo kabelis 3×1,5 mm²' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'switch', x: 210, y: 410, label: 'Jungiklis' },
          { id: 'la', type: 'lamp', x: 590, y: 400, label: 'Šviestuvas' },
        ],
      },
      wires: [], solution: LAMP_FEEDS,
      check: Checks.lampCheck((pos) => pos.s1 === 1, 'Šviesa klauso jungiklio, o jį išjungus šviestuve nelieka įtampos.'),
      facts: [
        'Nulis eina tiesiai į šviestuvą. Per jungiklį eina tik fazė.',
        'Iš jungiklio grįžtančiame laide yra įtampa, kai šviesa įjungta. Naudok juodą arba pilką, niekada ne mėlyną.',
        'Jei jungiklio kabelyje grįžtančiai fazei liko tik mėlyna gysla, abu jos galus pažymėk rudu vamzdeliu.',
        'Daugumai išmaniųjų jungiklių reikia ir nulio, todėl iškart atvesk jį į jungiklio dėžutę ir palik izoliuotą.',
        'Iki galo užspausk gnybto svirtelę ir pro skaidrų korpusą patikrink, ar varis įkištas iki pat galo.',
      ],
    },
    {
      id: 'twoway', room: 'bedroom', title: 'Du perjungikliai, viena šviesa', kind: 'bench',
      brief: 'Viena šviesa jungiama prie durų ir prie lovos. Kiekvienas perjungiklis (perjungėjas) turi bendrą gnybtą L ir du išėjimus.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Apšvietimo kabelis' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'twoway', x: 130, y: 410, label: 'Prie durų' },
          { id: 'la', type: 'lamp', x: 400, y: 400, label: 'Šviestuvas' },
          { id: 's2', type: 'twoway', x: 670, y: 410, label: 'Prie lovos' },
        ],
      },
      wires: [],
      solution: [
        w('feed.L', 'w1', 'l'), w('w1', 's1.L', 'l'),
        w('s1.1', 's2.1', 'k'), w('s1.2', 's2.2', 'g'),
        w('s2.L', 'w2', 'k'), w('w2', 'la.L', 'k'),
        w('feed.N', 'w3', 'n'), w('w3', 'la.N', 'n'),
        w('feed.PE', 'w4', 'pe'), w('w4', 'la.PE', 'pe'),
      ],
      check(bench, wires) {
        // Either pairing of the two travellers is right, so accept both phases of the toggle.
        const text = 'Šviesą galima perjungti iš abiejų vietų, nesvarbu, kokioje padėtyje kitas perjungiklis.';
        const same = Checks.lampCheck((pos) => pos.s1 === pos.s2, text)(bench, wires);
        const crossed = Checks.lampCheck((pos) => pos.s1 !== pos.s2, text)(bench, wires);
        const good = (r) => r.every((x) => x.ok);
        if (good(crossed)) return crossed;
        if (good(same) || !same[0].ok || (same[1] && same[1].ok)) return same;
        if (crossed[1] && crossed[1].ok) return crossed;
        const works = same[1].text;
        const own = same[1].follow
          ? 'Šviesa teisingai neklauso abiejų perjungiklių. Fazė jungiama prie vieno perjungiklio bendro gnybto L, abu jo išėjimai prie kito perjungiklio išėjimų, o antrojo bendras gnybtas L prie šviestuvo.'
          : works;
        return [same[0], { ok: false, text: own }].concat(same.slice(2));
      },
      facts: [
        'Fazė ateina į pirmojo perjungiklio bendrą gnybtą ir išeina iš antrojo bendro gnybto. Išėjimus tarpusavyje jungia du laidai.',
        'Nesvarbu, kuris iš šių dviejų laidų eina į 1, o kuris į 2 išėjimą.',
        'Bendras gnybtas dažnai žymimas L arba kitos spalvos varžtu. Dažniausia klaida yra supainioti jį su išėjimu.',
        'Jei reikia trečios vietos, į du jungiamuosius laidus tarp perjungiklių įterpk kryžminį perjungiklį.',
        'Tarp perjungiklių dažnai reikia daugiau gyslų nei įprastame trijų gyslų kabelyje, todėl suplanuok tai prieš užtaisydamas sieną.',
      ],
    },
    {
      id: 'lamp2', room: 'living', title: 'Pridėk antrą šviestuvą', kind: 'bench',
      brief: 'Pirmas šviestuvas jau veikia. Prie to paties jungiklio prijunk antrą, kad abu šviestų visu ryškumu.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Apšvietimo kabelis' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'switch', x: 130, y: 410, label: 'Jungiklis' },
          { id: 'la', type: 'lamp', x: 400, y: 400, label: 'Šviestuvas 1' },
          { id: 'lb', type: 'lamp', x: 660, y: 400, label: 'Šviestuvas 2' },
        ],
      },
      wires: LAMP_FEEDS,
      solution: LAMP_FEEDS.concat([w('w2', 'lb.L', 'k'), w('w3', 'lb.N', 'n'), w('w4', 'lb.PE', 'pe')]),
      check: Checks.lampCheck((pos) => pos.s1 === 1, 'Abu šviestuvai gauna visus 230 V ir išsijungia kartu.'),
      facts: [
        'Imk fazę po jungiklio, ne nuolatinę, kitaip naujas šviestuvas niekada neišsijungs.',
        'Galima jungti ir nuo pirmojo šviestuvo gnybtų, jei juose yra vietos antram laidui.',
        'Šviestuvas metaliniu korpusu turi įžeminimo gnybtą. Dvigubos izoliacijos šviestuvas (ženklas: kvadratas kvadrate) jo neturi: įžeminimo gyslą izoliuok ir palik dėžutėje.',
        'Šviestuvą kabink už kablio ar laikiklio, niekada už laidų.',
      ],
    },
    {
      id: 'twogang', room: 'living', title: 'Dviklavišis jungiklis', kind: 'bench',
      brief: 'Prie durų yra vienas dviklavišis jungiklis. Kairysis klavišas jungia virtuvės, dešinysis svetainės šviesą.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Apšvietimo kabelis' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'twogang', x: 130, y: 410, label: 'Dviklavišis' },
          { id: 'la', type: 'lamp', x: 400, y: 400, label: 'Virtuvės šviestuvas' },
          { id: 'lb', type: 'lamp', x: 660, y: 400, label: 'Svetainės šviestuvas' },
        ],
      },
      wires: [],
      solution: [
        w('feed.L', 's1.L', 'l'),
        w('s1.1', 'w1', 'k'), w('w1', 'la.L', 'k'), w('s1.2', 'w2', 'g'), w('w2', 'lb.L', 'g'),
        w('feed.N', 'w3', 'n'), w('w3', 'la.N', 'n'), w('w3', 'lb.N', 'n'),
        w('feed.PE', 'w4', 'pe'), w('w4', 'la.PE', 'pe'), w('w4', 'lb.PE', 'pe'),
      ],
      check: Checks.lampCheck((pos, l) => !!(pos.s1 & (l === 'la' ? 1 : 2)), 'Kairysis klavišas jungia virtuvę, dešinysis svetainę.'),
      facts: [
        'Viena fazė ateina, dvi išeina į šviestuvus. Vienai naudok juodą, kitai pilką, kad dėžutėje jas atskirtum.',
        'Abiejų šviestuvų nulis ir įžeminimas jungiami prie tų pačių bendrų gnybtų.',
        'Taip pat jungiamas sietynas su dviem lempučių grupėmis: po klavišą kiekvienai grupei.',
      ],
    },
    {
      id: 'bath', room: 'bath', title: 'Vonios zonos', kind: 'place', pro: true,
      brief: 'Išdėstyk visus elementus ant vonios sienos. Čia šalia yra vanduo ir elektra, todėl labai svarbu, kur kas montuojama.',
      prep: [{
        q: 'Vandens vamzdžiai ir radiatorius metaliniai. Ką su jais darai?',
        opts: [
          { t: 'Geltonu-žaliu laidu sujungiu su apsauginiu įžeminimu', ok: true, why: 'Teisingai. Tada tarp vienu metu liečiamų daiktų neatsiras pavojingos įtampos. Tai vadinama potencialų suvienodinimu.' },
          { t: 'Nieko, vamzdžiai ir taip eina į žemę', why: 'Dabar beveik visur yra plastikinių atkarpų. Dėl vieno sugedusio šildytuvo radiatoriuje gali atsirasti įtampa, o apsauga neišsijungs.' },
          { t: 'Vandens vamzdį naudoju rozetei įžeminti', why: 'Niekada. Užtenka vienos plastikinės jungties, ir įžeminimo nebėra, o kaimyno čiaupe gali atsirasti įtampa.' },
        ],
      }],
      wall: { w: 380, h: 250, tub: 150, zone2: 210, top: 225 },
      items: [
        { id: 'socket', name: 'Skalbyklės rozetė', spec: 'IP44 su dangteliu, 30 mA nuotėkio relė', w: 20, h: 20 },
        { id: 'switch', name: 'Jungiklis', spec: 'paprastas', w: 18, h: 18 },
        { id: 'jbox', name: 'Atšakų dėžutė', spec: 'su dangteliu', w: 24, h: 24 },
        { id: 'ip44', name: 'Veidrodžio šviestuvas', spec: 'IP44, atsparus purslams', w: 50, h: 12 },
        { id: 'ip20', name: 'Sieninis šviestuvas', spec: 'IP20, neapsaugotas nuo vandens', w: 26, h: 26 },
      ],
      solution: { socket: { x: 330, y: 105 }, switch: { x: 360, y: 105 }, jbox: { x: 300, y: 215 }, ip44: { x: 240, y: 185 }, ip20: { x: 330, y: 180 } },
      facts: [
        '0 zona yra vonios viduje, 1 zona virš jos iki 2,25 m aukščio, o 2 zona tęsiasi dar 60 cm į šoną.',
        '0, 1 ir 2 zonose negali būti rozečių, jungiklių ir atšakų dėžučių.',
        '2 zonoje šviestuvas turi būti bent IPX4. Rozetės leidžiamos tik už jos ir tik su 30 mA nuotėkio rele.',
        'Paprasčiausia jungiklį ir atšakų dėžutę įrengti už vonios kambario ribų.',
        'Patikrink ir kitą vonios sienos pusę: ten kabeliai turi būti bent 6 cm nuo vonios kambario sienos paviršiaus.',
      ],
    },
    {
      id: 'panel', room: 'hall', title: 'Sujunk skydelį ir įvadą', kind: 'bench', pro: true,
      brief: 'Suvesk visas grandines į skydelį ir prijunk įvadą. Kaitlentė jau prijungta kaip pavyzdys, o apšvietimui trūksta tik nulio.',
      bench: {
        h: 770, w: 900,
        parts: [
          { id: 'feed', type: 'feed', x: 443, y: 0, label: 'Nuo skaitiklio', order: ['L', 'N', 'PE'] },
          { id: 'main', type: 'main', x: 420, y: 180, label: 'Kirtiklis 40 A' },
          { id: 'rcd1', type: 'rcd', x: 190, y: 340, label: 'Relė 1' },
          { id: 'rcd2', type: 'rcd', x: 640, y: 340, label: 'Relė 2' },
          { id: 'comb1', type: 'comb', x: 130, y: 442, label: '1 grupė' },
          { id: 'comb2', type: 'comb', x: 580, y: 442, label: '2 grupė' },
          { id: 'b1', type: 'breaker', x: 85, y: 515, label: 'B10', comb: 'comb1' },
          { id: 'b2', type: 'breaker', x: 175, y: 515, label: 'B16', comb: 'comb1' },
          { id: 'b3', type: 'breaker', x: 535, y: 515, label: 'B32', comb: 'comb2' },
          { id: 'b4', type: 'breaker', x: 625, y: 515, label: 'B16', comb: 'comb2' },
          { id: 'n1', type: 'bar', x: 320, y: 515, w: 190, cap: 4, label: '1 grupės nulis', c: 'n' },
          { id: 'n2', type: 'bar', x: 775, y: 515, w: 190, cap: 4, label: '2 grupės nulis', c: 'n' },
          { id: 'pe', type: 'bar', x: 455, y: 625, w: 830, cap: 7, labelX: 420, label: 'PE šyna', c: 'pe' },
          { id: 'c1', type: 'load', x: 115, y: 725, label: 'Šviesa', breaker: 'b1', rcd: 'rcd1' },
          { id: 'c2', type: 'load', x: 315, y: 725, label: 'Rozetės', breaker: 'b2', rcd: 'rcd1' },
          { id: 'c3', type: 'load', x: 555, y: 725, label: 'Kaitlentė', breaker: 'b3', rcd: 'rcd2' },
          { id: 'c4', type: 'load', x: 755, y: 725, label: 'Vonia', breaker: 'b4', rcd: 'rcd2' },
        ],
      },
      wires: [
        w('main.Lout', 'rcd2.Lin', 'l'), w('main.Nout', 'rcd2.Nin', 'n'),
        w('rcd2.Lout', 'comb2.L', 'l'), w('rcd2.Nout', 'n2', 'n'),
        w('b3.out', 'c3.L', 'l'), w('n2', 'c3.N', 'n'), w('pe', 'c3.PE', 'pe'),
        w('b1.out', 'c1.L', 'l'), w('pe', 'c1.PE', 'pe'),
      ],
      get solution() {
        return this.wires.concat([
          w('feed.L', 'main.Lin', 'l'), w('feed.N', 'main.Nin', 'n'), w('feed.PE', 'pe', 'pe'),
          w('main.Lout', 'rcd1.Lin', 'l'), w('main.Nout', 'rcd1.Nin', 'n'),
          w('rcd1.Lout', 'comb1.L', 'l'), w('rcd1.Nout', 'n1', 'n'),
          w('n1', 'c1.N', 'n'),
          w('b2.out', 'c2.L', 'l'), w('n1', 'c2.N', 'n'), w('pe', 'c2.PE', 'pe'),
          w('b4.out', 'c4.L', 'l'), w('n2', 'c4.N', 'n'), w('pe', 'c4.PE', 'pe'),
        ]);
      },
      check: Checks.panelCheck,
      facts: [
        'Sek srovės kelią: skaitiklis, įvadinis kirtiklis, nuotėkio relė, automatas, grandinė. Atgal ji grįžta per nulio šyną, tą pačią relę ir kirtiklį.',
        'Nuotėkio relė lygina, kiek srovės išeina ir kiek grįžta. Jei trūksta 30 mA, ji išjungia grandinę ir taip labai sumažina mirtino elektros smūgio pavojų.',
        'Kiekvienos nuotėkio relės grupė turi savo nulio šyną. Jas supainiojus naujas skydelis ima „išmušinėti be priežasties“.',
        'Kai yra dvi grupės, dėl vieno gedimo be elektros nelieka visas būstas.',
        'Varinės šukos vienu laidu maitina visus grupės automatus.',
        'Daugiavielei gyslai reikia užspausti antgalį. Varžtus veržk ant aparato nurodytu momentu.',
        'Skydeliai skiriasi: šiame bute įvadas vienfazis, 40 A. Trifaziame įvade kirtiklis ir nuotėkio relės yra keturių polių.',
      ],
    },
    {
      id: 'tests', room: 'hall', title: 'Išmatuok prieš įjungdamas', kind: 'quiz', pro: true,
      brief: 'Viskas sujungta, bet dar išjungta. Elektrikas matuoja kiekvieną grandinę. Perskaityk prietaiso rodmenį ir nuspręsk.',
      quiz: [
        {
          q: 'Įžeminimo laidas nuo skydelio iki miegamojo rozetės. Gerai ar blogai?', meter: ['0,2', 'Ω', 'Įžeminimo laido varža'],
          opts: [
            { t: 'Gerai, tęsiam', ok: true, why: 'Teisingai. Kelios dešimtosios omo dalys reiškia, kad laidas niekur nenutrūkęs.' },
            { t: 'Blogai, turėtų rodyti begalybę', why: 'Begalybė reikštų, kad įžeminimo laidas nutrūkęs. Čia varža turi būti artima nuliui.' },
          ],
        },
        {
          q: 'Svetainės rozečių izoliacija tarp fazės ir įžeminimo, visi prietaisai ištraukti. Gerai ar blogai?', meter: ['0,08', 'MΩ', 'Izoliacijos varža, 500 V'],
          opts: [
            { t: 'Blogai, prieš įjungiant reikia rasti gedimą', ok: true, why: 'Teisingai. Įprasta riba yra 1 MΩ, o naujas kabelis rodo šimtus. Kažkas pažeista: kabelį pervėrė varžtas arba už rozetės prispausta gysla.' },
            { t: 'Gerai, tinka viskas, kas daugiau už nulį', why: 'Per tokią izoliaciją nuteka apie 2,9 mA (230 V ÷ 80 000 Ω). Pažeista vieta laikui bėgant blogėja: gali imti išjunginėti nuotėkio relę arba svilinti izoliaciją sienoje.' },
          ],
        },
        {
          q: 'Randi kabelį, pervertą paveikslo varžtu. Kaip jį sutaisai?',
          opts: [
            { t: 'Per gofrą įveriu naują kabelį', ok: true, why: 'Teisingai. Tam gofra ir buvo reikalinga. Paskui išmatuok iš naujo.' },
            { t: 'Apvynioju izoliacine juosta ir užtinkuoju', why: 'Izoliacinė juosta nėra remontas, o sienoje jos nebepatikrinsi.' },
            { t: 'Sujungiu sienoje ir užtinkuoju', why: 'Kiekvienas sujungimas turi būti atidaromoje dėžutėje.' },
          ],
        },
        {
          q: 'Kaitlentės grandinės kilpos varža, automatas B32. Kad jis išsijungtų akimirksniu, reikia 160 A. Gerai ar blogai?', meter: ['2,1', 'Ω', 'Kilpos „fazė–PE“ varža'],
          opts: [
            { t: 'Blogai, automatas neišsijungs pakankamai greitai', ok: true, why: 'Teisingai. 230 V ÷ 2,1 Ω yra tik 110 A. Ieškok atsilaisvinusio kontakto arba per ilgo ar per plono kabelio.' },
            { t: 'Gerai, du omai yra maža varža', why: 'Padalyk: 230 ÷ 2,1 = 110 A. Automatui reikia 160 A, todėl metaliniame korpuse įtampa galėtų likti daug sekundžių.' },
          ],
        },
        {
          q: 'Nuotėkio relė išbandyta 30 mA nuotėkiu. Gerai ar blogai?', meter: ['24', 'ms', 'Relės išjungimo laikas'],
          opts: [
            { t: 'Gerai', ok: true, why: 'Teisingai. Riba yra 300 ms, o tvarkinga relė paprastai išsijungia greičiau nei per 50 ms.' },
            { t: 'Blogai, ji visai neturėtų išsijungti', why: 'Išsijungti ir yra jos darbas. Pasiekus vardinę 30 mA srovę, ji privalo išsijungti.' },
          ],
        },
        {
          q: 'Nuotėkio relės mygtukas „Test“ veikia. Ar tai įrodo, kad rozetės įžemintos?',
          opts: [
            { t: 'Ne, tai įrodo tik tai, kad veikia pati relė', ok: true, why: 'Teisingai. Spausk jį reguliariai, bet ar įžeminimo laidai geri, parodo tik matavimas.' },
            { t: 'Taip, tam mygtukas ir skirtas', why: 'Mygtukas sukuria nedidelį nuotėkį pačios relės viduje. Jis veikia net tada, kai visame būste nėra įžeminimo.' },
          ],
        },
      ],
      facts: [
        'Pirma apžiūrėk, tada matuok be įtampos, o tada automatus junk po vieną.',
        'Rezultatus surašo atestuotas elektrikas. Rangovo aktas reikalingas kreipiantis į ESO dėl naujo įvado arba didesnės galios.',
        'Aiškiai užrašyk kiekvieną automatą, o grandinių sąrašą ir sienų nuotraukas laikyk skydelyje.',
      ],
    },
  ];

  const rooms = { bedroom: 'Miegamasis', living: 'Svetainė su virtuve', bath: 'Vonia', hall: 'Koridorius' };

  const api = { jobs, rooms };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Game = api;
})(typeof self !== 'undefined' ? self : this);
