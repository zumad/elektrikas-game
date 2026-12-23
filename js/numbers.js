/* Worked calculations and trivia, shown under each job.
   A calculation is [title, formula in words, the same with numbers, what it means].
   In the third part the first result must be in the same units as the inputs: a test recalculates it. */
(function (root) {
  'use strict';
  const NUMBERS = {
    safe: {
      calc: [
        ['Kodėl 230 V pavojinga', 'srovė = įtampa ÷ varža', '230 V ÷ 1000 Ω = 0,23 A = 230 mA', 'Žmogaus kūno varža yra apytikriai 1000 Ω, o šlapios odos dar mažesnė. Širdžiai pavojinga jau didesnė nei 30 mA srovė, taigi čia jos beveik aštuonis kartus per daug.'],
      ],
      trivia: [
        'Maždaug nuo 10 mA raumenys susitraukia taip stipriai, kad žmogus pats nebegali paleisti laido.',
        '230 V yra tik efektinė vertė. Iš tikrųjų įtampa 50 kartų per sekundę svyruoja tarp +325 V ir −325 V, nes 230 × √2 ≈ 325.',
      ],
    },
    remove: {
      calc: [
        ['Kodėl aliuminio laidas turi būti storesnis', 'varža = savitoji varža × ilgis ÷ skerspjūvis', '0,028 × 10 m ÷ 2,5 mm² = 0,11 Ω', 'Tokio pat varinio laido varža būtų 0,07 Ω, nes vario savitoji varža yra 0,0175. Aliuminio varža apie 1,6 karto didesnė, todėl nuo tos pačios srovės jis labiau kaista.'],
        ['Kaip įkaista blogas sujungimas', 'šiluma = srovė × srovė × varža', '16 A × 16 A × 0,1 Ω ≈ 26 W', 'Tiek galios turi nedidelis lituoklis, o čia ji susikaupia viename taške dėžutėje. Srovei padvigubėjus, šilumos būna keturis kartus daugiau.'],
      ],
      trivia: [
        'Pirmoji elektrinė Lietuvoje pradėjo veikti Rietave, Oginskių dvare. Pirmoji lemputė bažnyčioje įsižiebė 1892 m. balandžio 17 d., per Velykas.',
        'Aliuminis daugiau nei tris kartus lengvesnis už varį, todėl oro linijose jis naudojamas iki šiol.',
      ],
    },
    plan: {
      calc: [
        ['Kiek srovės naudoja prietaisas', 'srovė = galia ÷ įtampa', '7200 W ÷ 230 V = 31,3 A', 'Tiek reikia kaitlentei. Galią rasi prietaiso lipduke. Jei ji nurodyta kilovatais, padaugink iš 1000.'],
        ['Kiek galima prijungti prie vienos grandinės', 'galia = įtampa × srovė', '230 V × 16 A = 3680 W ≈ 3,7 kW', 'Virdulys (2,2 kW) ir skrudintuvas (1,2 kW) kartu naudoja 3,4 kW ir dar telpa. Įjungus dar ir 2 kW šildytuvą, jau būtų per daug.'],
        ['Kiek įtampos „pasimeta“ kabelyje', 'kritimas = 2 × ilgis × srovė × savitoji varža ÷ skerspjūvis', '2 × 20 m × 16 A × 0,0225 ÷ 2,5 mm² ≈ 5,8 V', 'Tai 2,5 % nuo 230 V. Įprasta riba yra 5 %, o apšvietimui 3 %. Iš dviejų dauginama todėl, kad srovė teka ten ir atgal. 0,0225 yra įkaitusio vario savitoji varža.'],
      ],
      trivia: [
        '16 A automatas vos viršijus 16 A neišsijungia. Iki 18 A (1,13 karto) jis turi išlaikyti bent valandą, o per valandą privalo išsijungti tik ties 23 A (1,45 karto).',
        'Tas pats 2,5 mm² kabelis apšiltintoje sienoje atlaiko 18,5 A, vamzdyje mūrinėje sienoje 23 A, o tiesiai tinke 27 A. Viskas priklauso nuo to, kaip gerai jis vėsta.',
      ],
    },
    route: {
      calc: [
        ['Kiek kabelio reikia rozetei', 'ilgis = visos atkarpos + atsarga abiejuose galuose', '60 + 200 + 80 + 15 + 15 = 370 cm', 'Čia trasa lubų zona, žemyn palei langą ir grindų zona iki rozetės. Pirkdamas pridėk dar apie 10 %.'],
        ['O jei tiesiai įstrižai?', 'įstrižainė = √(plotis² + aukštis²)', '√(140² + 200²) ≈ 244 cm', 'Sutaupytum beveik metrą kabelio, bet po metų niekas nežinotų, kur jis eina. Metras kabelio pigesnis už pragręžtą.'],
      ],
      trivia: [
        'Elektronai laide juda labai lėtai: tekant 10 A srovei 2,5 mm² gysla, vos apie 0,3 mm per sekundę. Kintamojoje srovėje jie tik virpa vietoje.',
        'Šviesa vis tiek užsidega akimirksniu, nes visi elektronai pajuda beveik vienu metu. Panašiai iš pilnos žarnos vanduo išteka vos atsukus čiaupą.',
      ],
    },
    walls: {
      calc: [
        ['Ką reiškia 500 MΩ', 'nuotėkio srovė = įtampa ÷ izoliacijos varža', '500 V ÷ 500 000 000 Ω = 0,000001 A', 'Tai viena milijoninė ampero dalis. Ties leistina 1 MΩ riba nutekėtų 500 kartų daugiau, bet vis tiek tik 0,5 mA.'],
        ['Tarpas tarp dviejų dėžučių skylių', 'tarpas = atstumas tarp centrų − skylės skersmuo', '71 − 68 = 3 mm', 'Todėl gretimų dėžučių centrus žymėk labai tiksliai: gręžiant arčiau, tarp skylių neliktų sienos, o rėmelis netiktų.'],
      ],
      trivia: [
        'Izoliacijos matuoklis naudoja 500 V nuolatinę įtampą. Paprastas multimetras matuoja vos keliais voltais, todėl silpnos izoliacijos vietos gali ir nepastebėti.',
        'Gofra banguota ne dėl grožio: bangelės leidžia ją lenkti ir kartu saugo nuo suspaudimo.',
      ],
    },
    socket: {
      calc: [
        ['Geras ir blogas kontaktas', 'šiluma = srovė × srovė × varža', '10 A × 10 A × 0,5 Ω = 50 W', 'Tiek kaistų prastai priveržtas gnybtas, kol verda virdulys. Gerai priveržto gnybto varža apie 0,001 Ω, ir jis kaista vos 0,1 W.'],
        ['Kiek galios atlaiko rozetė', 'galia = įtampa × srovė', '230 V × 16 A = 3680 W', 'Tai trumpam. Šildytuvui, veikiančiam ištisas valandas, geriau palikti atsargos.'],
      ],
      trivia: [
        'Tokia rozetė dažnai vadinama „Schuko“. Tai vokiško žodžio „Schutzkontakt“ (apsauginis kontaktas) trumpinys.',
        'Kišant kištuką, įžeminimo kontaktai susiliečia pirmi, o ištraukiant atsiskiria paskutiniai. Todėl prietaisas niekada nelieka su įtampa, bet be įžeminimo.',
      ],
    },
    extend: {
      calc: [
        ['Ar atlaikys virdulį ir šildytuvą kartu', 'srovė = visų prietaisų galia ÷ įtampa', '(2200 W + 2000 W) ÷ 230 V ≈ 18,3 A', 'Per daug 16 A grandinei. Tokią nedidelę perkrovą automatas gali išjungti negreitai, o kabelis ir rozetė visą tą laiką kaista.'],
      ],
      trivia: [
        'Pridėta rozetė galios neprideda. Kad ir kiek jų būtų, visos vienos grandinės rozetės dalijasi tais pačiais 16 A.',
        'Senose girliandose lemputės sujungtos nuosekliai: perdega viena ir užgęsta visos. Rozetės jungiamos lygiagrečiai, todėl viena nuo kitos nepriklauso.',
      ],
    },
    switch: {
      calc: [
        ['Kiek srovės naudoja LED lemputė', 'srovė = galia ÷ įtampa', '10 W ÷ 230 V = 0,043 A = 43 mA', 'Labai mažai. Apšvietimo kabelis 1,5 mm² storio ne dėl lempučių, o dėl tvirtumo ir tam, kad įvykus trumpajam jungimui automatas išsijungtų greitai.'],
        ['Kiek ji sunaudoja per metus', 'energija = galia × laikas', '10 W × 5 h × 365 = 18 250 Wh ≈ 18 kWh', 'Tiek pat šviečianti 75 W kaitrinė lemputė per metus sunaudotų apie 137 kWh. Padaugink iš savo elektros kainos ir pamatysi skirtumą.'],
      ],
      trivia: [
        'Išjungta LED lemputė kartais blausiai šviečia. Dažniausiai kalta jungiklio lemputė arba greta einantis laidas: per juos prateka labai maža srovė, o LED daugiau ir nereikia.',
      ],
    },
    twoway: {
      calc: [
        ['Kiek yra padėčių derinių', 'deriniai = 2 × 2', '2 × 2 = 4', 'Dviejuose deriniuose šviesa dega, dviejuose ne. Paspaudus bet kurį vieną perjungiklį, visada pereinama iš vienos grupės į kitą. Todėl veikia iš abiejų vietų.'],
        ['O su trimis vietomis?', 'deriniai = 2 × 2 × 2', '2 × 2 × 2 = 8', 'Per vidurį įterpiamas kryžminis perjungiklis. Šviesa dega lygiai pusėje derinių, taigi keturiuose. Taip galima pridėti kiek nori vietų.'],
      ],
      trivia: [
        'Ta pačia logika skaičiuoja ir kompiuteriai. Ji vadinama XOR, „išskirtinis arba“: rezultatas pasikeičia pasikeitus bet kuriam vienam iš dviejų signalų.',
      ],
    },
    lamp2: {
      calc: [
        ['Kas būtų sujungus nuosekliai', 'įtampa vienai lemputei = 230 V ÷ lempučių skaičius', '230 V ÷ 2 = 115 V', 'Galia priklauso nuo įtampos kvadrato, tad perpus mažesnė įtampa reiškia maždaug ketvirtadalį galios. Kaitrinės lemputės vos rusentų, o LED galėtų visai neįsijungti.'],
        ['O jungiant lygiagrečiai', 'bendra srovė = abiejų srovių suma', '43 mA + 43 mA = 86 mA', 'Kiekvienas šviestuvas gauna visus 230 V, o susideda tik srovės.'],
      ],
      trivia: [
        'Lygiagretus jungimas įsitvirtino dar Edisono laikais. 1882 m. jo elektrinė Niujorke lemputėms tiekė apie 110 V, ir kiekvieną buvo galima išjungti atskirai.',
      ],
    },
    twogang: {
      calc: [
        ['Kiek srovės teka bendru nuliu', 'nulio srovė = abiejų šviestuvų galia ÷ įtampa', '(60 W + 40 W) ÷ 230 V ≈ 0,43 A', 'Fazės į šviestuvus eina atskirai (0,26 A ir 0,17 A), o atgal abi srovės grįžta vienu nuliu.'],
      ],
      trivia: [
        'Penkių lempučių sietynas su dviklavišiu jungikliu paprastai dalijamas į 2 ir 3 lemputes. Dviem klavišais gauni tris ryškumus: 2, 3 arba visas 5.',
      ],
    },
    bath: {
      calc: [
        ['Kodėl vonioje naudojami 12 V', 'srovė = įtampa ÷ kūno varža', '12 V ÷ 1000 Ω = 0,012 A = 12 mA', 'Nuo 230 V tekėtų 230 mA. Šlapio žmogaus kūno varža dar mažesnė, todėl pačioje vonioje (0 zonoje) leidžiami tik specialūs, ne didesnės kaip 12 V įtampos įrenginiai.'],
        ['Skalbyklės srovė', 'srovė = galia ÷ įtampa', '2300 W ÷ 230 V = 10 A', 'Daugiausia naudoja vandens šildymas. Kai būgnas tik sukasi, pakanka kelių šimtų vatų.'],
      ],
      trivia: [
        'Visiškai grynas vanduo elektros beveik nepraleidžia. Pavojingą jį daro ištirpusios druskos ir muilas.',
        'Skaičius po IPX: 4 reiškia purslus iš visų pusių, 5 vandens srovę, 7 trumpą panardinimą iki 1 m.',
      ],
    },
    panel: {
      calc: [
        ['Kaip skaičiuoja nuotėkio relė', 'nuotėkis = išėjusi srovė − grįžusi srovė', '10,000 A − 9,970 A = 0,030 A = 30 mA', 'Trūkstami 30 mA nuteka kitu keliu, galbūt per žmogų. Relė turi išsijungti per 300 ms, o paprastai spėja dar greičiau.'],
        ['Kiek galios leidžia 40 A įvadas', 'galia = įtampa × srovė', '230 V × 40 A = 9200 W = 9,2 kW', 'Automatų suma didesnė: 10 + 16 + 32 + 16 = 74 A. Tai normalu, nes visi prietaisai vienu metu beveik niekada neveikia visu galingumu.'],
        ['Kada B16 išsijungia akimirksniu', 'srovė = nuo 3 iki 5 × automato srovė', '5 × 16 A = 80 A', 'Raidė B reiškia, kad automatas akimirksniu gali išsijungti jau nuo 48 A, o nuo 80 A privalo. Mažesnę perkrovą jis išjungia lėtai, kaisdamas.'],
      ],
      trivia: [
        'Nuotėkio relėje fazė ir nulis eina per vieną geležinį žiedą. Kol srovės lygios, jų magnetiniai laukai vienas kitą panaikina. Atsiradus skirtumui, žiedas įsimagnetina ir išjungia relę.',
        '30 mA relė gali išsijungti jau nuo 15 mA. Todėl kelių senų prietaisų maži nuotėkiai kartu kartais ją išmuša be jokio didelio gedimo.',
      ],
    },
    tests: {
      calc: [
        ['Iš kur 0,2 Ω', 'varža = savitoji varža × ilgis ÷ skerspjūvis', '0,0175 × 28 m ÷ 2,5 mm² ≈ 0,2 Ω', 'Tiek turi maždaug 28 m ilgio 2,5 mm² varinis laidas. Jei kabelis trumpas, o rodo gerokai daugiau, kažkur blogas kontaktas.'],
        ['Didžiausia leistina kilpos varža', 'varža = įtampa ÷ akimirksniu išjungianti srovė', '230 V ÷ (5 × 32 A) ≈ 1,44 Ω', 'B32 automatui reikia 160 A. Kuo didesnis automatas, tuo mažesnė turi būti kilpos varža: B16 užtenka 2,9 Ω.'],
        ['Kiek nuteka per 0,08 MΩ', 'srovė = įtampa ÷ varža', '230 V ÷ 80 000 Ω ≈ 0,0029 A', 'Tai 2,9 mA. Vienas toks gedimas 30 mA relės dar neišjungs, bet keli susideda, o pažeista vieta laikui bėgant blogėja.'],
      ],
      trivia: [
        'Viena 50 Hz tinklo banga trunka 20 ms. Vadinasi, relė su 24 ms rodmeniu išsijungė maždaug per vieną bangą.',
        'Vienetai pavadinti mokslininkų vardais: voltas pagal Alessandro Voltą, amperas pagal André-Marie Ampère’ą, omas pagal Georgą Ohmą, vatas pagal Jamesą Wattą.',
      ],
    },
  };

  function html(id) {
    const n = NUMBERS[id];
    return '<section class="numbers"><h2>Paskaičiuokim</h2><div class="calcs">' + n.calc.map(([title, words, sum, means]) =>
      '<article><h3>' + title + '</h3><p class="words">' + words + '</p><p class="sum">' + sum.replace(/(\d) (?=[\p{L}Ω])/gu, '$1\u00a0') + '</p><p>' + means + '</p></article>').join('') +
      '</div><h2>Ar žinojai?</h2><ul>' + n.trivia.map((t) => '<li>' + t + '</li>').join('') + '</ul></section>';
  }

  const api = { NUMBERS, html };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Numbers = api;
})(typeof self !== 'undefined' ? self : this);
