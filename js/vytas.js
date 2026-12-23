/* Elektrikas Vytas: his picture, his bubble, his voice and the background music. */
(function (root) {
  'use strict';
  const { Lines, Recordings } = root;
  const pick = Lines.makeBag();
  const KEY = 'elektrikas-garsas';
  // Slider positions, 0 to 100. The starting ones are the loudness that testing settled on.
  const sound = { voiceLevel: 75, musicLevel: 33, voice: true, music: true };
  try { Object.assign(sound, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* defaults */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(sound)); } catch (e) { /* this visit only */ } };
  // Squared, because ears hear equal steps that way.
  const gain = (k) => (sound[k + 'Level'] / 100) ** 2;
  // iPhones keep every sound at full volume, so there we offer on and off only and use a quieter music file.
  const probe = new Audio();
  probe.volume = 0.5;
  const canSet = probe.volume === 0.5;

  const MOOD = {
    calm: { brow: 'M42 55q7-4 14-1M66 54q7-3 14 1', eyes: 4, mouth: '<path d="M52 85q9 5 18 0" fill="none" stroke="#7b2f20" stroke-width="3" stroke-linecap="round"/>' },
    happy: { brow: 'M41 52q8-6 15-1M66 51q7-5 15 1', eyes: 4, mouth: '<path d="M49 83q12 16 24 0z" fill="#7b2f20"/><path d="M52 84.500h18v3h-17z" fill="#fff"/>' },
    angry: { brow: 'M41 50l15 7M81 50l-15 7', eyes: 3.4, mouth: '<path d="M51 91q10-11 20 0z" fill="#7b2f20"/>' },
    shock: { brow: 'M41 47q8-7 15-2M66 45q7-5 15 2', eyes: 5.4, mouth: '<ellipse cx="61" cy="88" rx="7" ry="8" fill="#7b2f20"/>' },
  };
  function picture(mood) {
    const m = MOOD[mood];
    return '<svg class="face" viewBox="0 0 122 140" role="img" aria-label="Elektrikas Vytas">' +
      // shoulders, overalls, hi-vis braces
      '<path d="M8 140q2-30 32-34h42q30 4 32 34z" fill="#8c9aa8"/><path d="M34 140v-32l12-3v15h30v-15l12 3v32z" fill="#0a3f86"/><path d="M34 108l12-3v15h-12zM76 105l12 3v12H76z" fill="#d3e21d"/><rect x="50" y="126" width="22" height="14" rx="2" fill="#07306a"/><path d="M56 122v10" stroke="#c8321f" stroke-width="4"/><path d="M63 122v10" stroke="#f3a33a" stroke-width="4"/>' +
      // neck, ears, head
      '<path d="M48 92h26v18q-13 9-26 0z" fill="#d49a72"/><circle cx="32" cy="66" r="7" fill="#e0a982"/><circle cx="90" cy="66" r="7" fill="#e0a982"/><path d="M33 48h56v26q0 28-28 28T33 74z" fill="#efbd95"/><path d="M33 74q0 28 28 28t28-28q-3 12-12 17-16 7-32 0-9-5-12-17z" fill="#c9a185"/>' +
      // eyes, brows, nose
      '<circle cx="49" cy="64" r="' + (m.eyes + 3) + '" fill="#fff"/><circle cx="73" cy="64" r="' + (m.eyes + 3) + '" fill="#fff"/><circle cx="50" cy="65" r="' + m.eyes * 0.8 + '" fill="#2b2320"/><circle cx="74" cy="65" r="' + m.eyes * 0.8 + '" fill="#2b2320"/><path d="' + m.brow + '" fill="none" stroke="#6b4a33" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="jaw">' + m.mouth + '</g><path d="M39 81q4-11 22-8 18-3 22 8-8 3-15-1-7 3-14 0-7 4-15 1z" fill="#6b4a33"/><ellipse cx="61" cy="70" rx="8" ry="6.500" fill="#e2957a"/>' +
      // helmet
      '<path d="M28 47q0-35 33-35t33 35z" fill="#f08a00"/><path d="M28 47q0-35 33-35-24 6-25 35z" fill="#ffab33"/><path d="M55 13h12v34H55z" fill="#d97700"/><rect x="21" y="44" width="80" height="8" rx="4" fill="#d97700"/><path d="M64 23l-8 11h5l-3 9 9-12h-5l3-8z" fill="#fff"/></svg>';
  }

  /* Sound */
  let voice = null, music = null;
  const has = { voice: () => Recordings.vytas.length > 0, music: () => Recordings.music.length > 0 };
  const talking = (on) => document.querySelectorAll('.face').forEach((f) => f.classList.toggle('talking', on));
  /* The music steps back while Vytas talks. */
  const setMusic = () => { if (music) music.volume = gain('music') * (voice ? 0.43 : 1); };
  function speak(id) {
    if (voice) { voice.pause(); voice = null; talking(false); setMusic(); }
    if (!sound.voice || !Recordings.vytas.includes(id)) return;
    const a = voice = new Audio('audio/vytas/' + id + '.mp3');
    const stop = () => { if (voice === a) { voice = null; talking(false); } setMusic(); };
    a.addEventListener('ended', stop);
    a.addEventListener('error', stop);
    a.volume = gain('voice');
    setMusic();
    a.play().then(() => talking(true)).catch(stop);
  }
  function playMusic() {
    if (!sound.music || !has.music()) { if (music) music.pause(); return; }
    if (!music) {
      music = new Audio('audio/' + Recordings.music[canSet ? 0 : 1] + '.mp3');
      music.loop = true;
      setMusic();
    }
    music.play().catch(() => { /* the browser wants a press first; the next press tries again */ });
  }
  function controls() {
    const one = (k, name) => (has[k]() ? '<div class="sound" data-on="' + sound[k] + '"><button class="btn" data-sound="' + k + '" aria-pressed="' + sound[k] + '" aria-label="' + name + ': garsas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path class="on" d="M16 8.500q3 3.500 0 7M18.500 5.500q5.500 6.500 0 13" /><path class="off" d="M16 9l6 6M22 9l-6 6"/></svg>' + name + '</button>' +
      (canSet ? '<input type="range" min="0" max="100" data-level="' + k + '" value="' + (sound[k] ? sound[k + 'Level'] : 0) + '" aria-label="' + name + ': garsumas">' : '') + '</div>' : '');
    return one('voice', 'Vytas') + one('music', 'Muzika');
  }
  function refresh(k) {
    const box = document.querySelector('[data-sound="' + k + '"]').parentElement, range = box.querySelector('input');
    box.dataset.on = sound[k];
    box.firstElementChild.setAttribute('aria-pressed', sound[k]);
    if (range && document.activeElement !== range) range.value = sound[k] ? sound[k + 'Level'] : 0;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sound]');
    if (b) {
      const k = b.dataset.sound;
      sound[k] = !sound[k];
      keep();
      if (k === 'voice') speak(sound.voice ? pick('hello').id : null);
      refresh(k);
    }
    playMusic();
  });
  document.addEventListener('input', (e) => {
    const k = e.target.dataset.level;
    if (!k) return;
    const v = +e.target.value;
    sound[k] = v > 0; // all the way down is off; the last level comes back with the button
    if (v) sound[k + 'Level'] = v;
    if (voice) voice.volume = sound.voice ? gain('voice') : 0;
    setMusic();
    if (k === 'music') playMusic();
    refresh(k);
  });
  document.addEventListener('change', (e) => {
    if (!e.target.dataset.level) return;
    keep();
    if (e.target.dataset.level === 'voice' && !voice) speak(pick('hello').id); // a sample at the new level
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (music) music.pause(); if (voice) speak(null); } else if (music) playMusic(); });

  /* The bubble in a job: one quip, why, and what to do next. */
  const MOODS = { right: 'happy', done: 'happy', hello: 'calm', wrong: 'angry', tool: 'angry', bang: 'shock' };
  function mount(el) {
    let goal = '', quip = '', why = '';
    el.innerHTML = '<div>' + picture('calm') + '</div><div class="bubble" aria-live="polite"></div>';
    const [face, bubble] = el.children;
    const draw = () => {
      bubble.innerHTML = [['quip', quip], ['why', why], ['goal', goal]].map((p) => (p[1] ? '<p class="' + p[0] + '">' + p[1] + '</p>' : '')).join('');
    };
    return {
      tell(text) { if (text !== goal) { goal = text; draw(); } },
      react(kind, detail = '', look) {
        const line = pick(kind);
        quip = line.text;
        why = detail;
        face.innerHTML = picture(look || MOODS[kind]);
        el.dataset.kind = kind;
        draw();
        speak(line.id);
      },
      clear() { quip = why = ''; face.innerHTML = picture('calm'); el.dataset.kind = ''; draw(); },
    };
  }

  root.Vytas = { picture, mount, controls, hush: () => speak(null) };
})(self);
