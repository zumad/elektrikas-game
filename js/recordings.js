/* Which sound files exist. Leave a name out and the game shows the text without sound.
   Recorded with ElevenLabs: voice "Žilvinas" on Eleven v4, music on Eleven Music v2.5. */
self.Recordings = {
  // audio/vytas/<kind>-<number>.mp3, numbered as in lines.js
  vytas: Object.entries({ right: 12, wrong: 12, tool: 10, bang: 5, done: 6, hello: 5 })
    .flatMap(([kind, n]) => Array.from({ length: n }, (_, i) => kind + '-' + (i + 1))),
  music: ['muzika', 'muzika-tyli'], // the second is for phones that ignore the volume slider
};
