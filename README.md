# Elektrikas

A short browser game that teaches how a home is rewired, following Lithuanian practice. The game itself is entirely in Lithuanian. You work through a three-room flat (bedroom, living room with kitchen, bathroom) in fourteen jobs, from switching off the power to testing the new panel.

It is for understanding and planning. Panel, supply, bathroom and final measurements belong to a certified electrician.

## Play

Open `index.html` in a browser. There is nothing to install or build. `npm start` serves it on port 8000 if you prefer (needs Python 3).

Elektrikas Vytas gives the instructions and comments on every move, sometimes with builder's swearing. His voice and the music were made with ElevenLabs, and each has its own on/off button and volume slider. If you change a line in `js/lines.js`, record it again or take its name out of `js/recordings.js`.

## Code

| File | What it does |
| --- | --- |
| `js/jobs.js` | All jobs: texts, steps, boards, model answers. Start here to change content |
| `js/circuit.js` | Circuit solver: nets, shorts, voltages |
| `js/checks.js` | Rules that judge a wiring board |
| `js/zones.js` | Wall zones for hidden cables |
| `js/draw.js` | All SVG drawing |
| `js/engines.js` | How each kind of job is played |
| `js/lines.js` | Everything elektrikas Vytas says |
| `js/recordings.js` | Which lines and music have a sound file in `audio/` |
| `js/numbers.js` | Worked calculations and trivia for each job |
| `js/legend.js` | The box that explains the letters, and which ones each job shows |
| `js/vytas.js` | Vytas's picture, bubble, voice and the music |
| `js/main.js` | Screens, navigation, saved progress |

`npm test` runs the rule tests (Node 18 or newer). Sources for the wiring rules are listed in the game's cheat sheet.

## Publishing

GitHub Pages serves this branch at https://zumad.github.io/elektrikas-game/. After changing anything in `js/` or `css/`, run `npm run stamp` before committing. It updates the `?v=` fingerprints in `index.html`, so players get the new files after a refresh. A test fails if you forget.
