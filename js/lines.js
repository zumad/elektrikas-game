/* Everything elektrikas Vytas says. The key is also the name of the recording: audio/vytas/<kind>-<number>.mp3
   `say` is the text for the recording when it differs from the bubble; tags in [brackets] steer the voice. */
(function (root) {
  'use strict';

  const LINES = {
    // The right move
    right: [
      { t: 'Malacius!', say: '[pleased] Malacius, malacius!' /* the second word is used */ },
      { t: 'Šaunuolis!', say: '[pleased] Šaunuolis!' },
      { t: 'O, bachūras!', say: '[impressed] O, bahūras!' /* "ch" was read as "č" */ },
      { t: 'Davai, judam toliau!', say: '[upbeat] Davai, judam toliau!' },
      { t: 'Va, čia tai aš suprantu!', say: '[impressed] Va, čia tai aš suprantu!' },
      { t: 'Gražiai, gražiai.', say: '[approving] Gražiai, gražiai.' },
      { t: 'Nu matai, kai nori, tai gali!', say: '[chuckles] Nu matai, kai nori, tai gali!' },
      { t: 'Auksinės rankos!', say: '[pleased] Auksinės rankos!' },
      { t: 'Kaip iš vadovėlio!', say: '[impressed] Kaip iš vadovėlio!' },
      { t: 'Tvarkelė, varom!', say: '[upbeat] Tvarkelė, varom!' },
      { t: 'Jau galėčiau ir į objektą imti.', say: '[chuckles] Jau galėčiau ir į objektą imti.' },
      { t: 'Normaliai dirbi, normaliai.', say: '[approving] Normaliai dirbi, normaliai.' },
    ],
    // A mistake
    wrong: [
      { t: 'Blet!', say: '[annoyed] Blet!' },
      { t: 'Ką čia darai?!', say: '[angry] Ką čia darai?!' },
      { t: 'Ką tu, blet, jungi?!', say: '[angry] Ką tu, blet, jungi?!' },
      { t: 'Nu ne, ne, ne…', say: '[sighs] Nu ne, ne, ne…' },
      { t: 'Stok! Rankas nuo laidų!', say: '[shouting] Stok! Rankas nuo laidų!' },
      { t: 'Tu ką, pirmą kartą laidą matai?', say: '[sarcastic] Tu ką, pirmą kartą laidą matai?' },
      { t: 'Eina sau… Perdaryk.', say: '[sighs] Eina sau… Perdaryk.' },
      { t: 'Čia tau ne lego, galvok!', say: '[annoyed] Čia tau ne lego, galvok!' },
      { t: 'Blemba, vos infarkto negavau!', say: '[startled] Blemba, vos infarkto negavau!' },
      { t: 'Taip tik mano uošvis jungia.', say: '[sarcastic] Taip tik mano uošvis jungia.' },
      { t: 'Einu parūkyt, o tu pagalvok.', say: '[tired] Einu parūkyt, o tu pagalvok.' },
      { t: 'Jėzau Marija, kas čia per menas?', say: '[shocked] Jėzau Marija, kas čia per menas?' },
    ],
    // The wrong tool
    tool: [
      { t: 'Kas čia per įrankis, stuobry?', say: '[annoyed] Kas čia per įrankis, stuobry?' },
      { t: 'Padėk tą daiktą ir imk, ką reikia!', say: '[annoyed] Padėk tą daiktą ir imk, ką reikia!' },
      { t: 'Ne tą sakiau, gi!', say: '[exasperated] Ne tą sakiau, gi!' },
      { t: 'Ir ką tu su tuo darysi?', say: '[sarcastic] Ir ką tu su tuo darysi?' },
      { t: 'Dėk atgal į dėžę.', say: '[tired] Dėk atgal į dėžę.' },
      { t: 'Dar kirvį atsinešk…', say: '[sarcastic] Dar kirvį atsinešk…' },
      { t: 'Kitą įrankį, kitą!', say: '[impatient] Kitą įrankį, kitą!' },
      { t: 'Su tuo tik riešutus daužyt.', say: '[sarcastic] Su tuo tik riešutus daužyt.' },
      { t: 'Klausyk ausim, o ne batais!', say: '[annoyed] Klausyk ausim, o ne batais!' },
      { t: 'Tai gal dar šaukštą paimk?', say: '[sarcastic] Tai gal dar šaukštą paimk?' },
    ],
    // Short circuit
    bang: [
      { t: 'Oi, blet! Trumpas!', say: '[shouting] Oi, blet! Trumpas!' },
      { t: 'Matei, kaip pokštelėjo?!', say: '[startled] Matei, kaip pokštelėjo?!' },
      { t: 'Viskas, visas namas be šviesos!', say: '[exasperated] Viskas, visas namas be šviesos!' },
      { t: 'Va dabar kaimynai mus myli.', say: '[sarcastic] Va dabar kaimynai mus myli.' },
      { t: 'Antakiai dar vietoj?', say: '[deadpan] Antakiai dar vietoj?' },
    ],
    // A whole job finished
    done: [
      { t: 'Viskas, galim kavos!', say: '[happy] Viskas, galim kavos!' },
      { t: 'Darbas padarytas, alus šeimininko!', say: '[laughs] Darbas padarytas, alus šeimininko!' },
      { t: 'Priimta! Kitas darbas.', say: '[upbeat] Priimta! Kitas darbas.' },
      { t: 'Nu, meistre, spaudžiu ranką!', say: '[proud] Nu, meistre, spaudžiu ranką!' },
      { t: 'Čia šimtui metų padaryta!', say: '[proud] Čia šimtui metų padaryta!' },
      { t: 'Va šitą ir žmonai galima rodyt.', say: '[chuckles] Va šitą ir žmonai galima rodyt.' },
    ],
    // Starting a job
    hello: [
      { t: 'Nu ką, varom!', say: '[upbeat] Nu ką, varom!' },
      { t: 'Klausyk čia, ką darysim.', say: '[calm] Klausyk čia, ką darysim.' },
      { t: 'Taip, kitas reikalas.', say: '[calm] Taip, kitas reikalas.' },
      { t: 'Įrankius turi? Tai pradedam.', say: '[upbeat] Įrankius turi? Tai pradedam.' },
      { t: 'Žiūrėk ir mokykis.', say: '[confident] Žiūrėk ir mokykis.' },
    ],
  };

  /* Draws lines in random order and repeats one only after all the others were used. */
  function makeBag(random = Math.random) {
    const left = {}, last = {};
    return (kind) => {
      if (!left[kind] || !left[kind].length) {
        left[kind] = LINES[kind].map((_, i) => i);
        if (LINES[kind].length > 1) left[kind] = left[kind].filter((i) => i !== last[kind]);
      }
      const i = left[kind].splice(Math.floor(random() * left[kind].length), 1)[0];
      last[kind] = i;
      return { id: kind + '-' + (i + 1), text: LINES[kind][i].t };
    };
  }

  const api = { LINES, makeBag };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Lines = api;
})(typeof self !== 'undefined' ? self : this);
