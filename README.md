# Elektrikas

A short browser game that teaches how a home is rewired, following Lithuanian practice. The game itself is entirely in Lithuanian. You work through a three-room flat (bedroom, living room with kitchen, bathroom) in fourteen jobs, from switching off the power to testing the new panel.

It is for understanding and planning. Panel, supply, bathroom and final measurements belong to a certified electrician.

## Play

Open `index.html` in a browser. There is nothing to install or build. `npm start` serves it on port 8000 if you prefer (needs Python 3).

## Code

| File | What it does |
| --- | --- |
| `js/jobs.js` | All jobs: texts, steps, boards, model answers. Start here to change content |
| `js/circuit.js` | Circuit solver: nets, shorts, voltages |
| `js/checks.js` | Rules that judge a wiring board |
| `js/zones.js` | Wall zones for hidden cables |
| `js/draw.js` | All SVG drawing |
| `js/engines.js` | How each kind of job is played |
| `js/main.js` | Screens, navigation, saved progress |

`npm test` runs the rule tests (Node 18 or newer). Sources for the wiring rules are listed in the game's cheat sheet.
