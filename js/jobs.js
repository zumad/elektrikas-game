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
  const box = { x: 40, y: 130, w: 720, h: 130, label: 'Junction box · atšakų dėžutė' };
  const wago = (id, x) => ({ id, type: 'wago', x, y: 195, cap: 5 });

  const jobs = [
    {
      id: 'safe', room: 'hall', title: 'Make it dead', lt: 'Išjungti ir patikrinti', kind: 'steps', scene: 'safe',
      brief: 'You are about to work on the bedroom socket. Prove that it is dead before you touch it.',
      tools: ['hand', 'tester', 'neon', 'lock', 'cutters'],
      steps: [
        { tool: 'hand', spot: 'b3', goal: 'Switch off the breaker labelled “Bedroom”.', say: 'Breaker off. The label says bedroom, but a label is only a promise somebody made years ago.' },
        { tool: 'tester', spot: 'unit', goal: 'Before trusting your two-pole tester, try it on the proving unit.', say: 'It reads 230 V on the proving unit, so the tester works.' },
        { tool: 'tester', spot: 'socket', goal: 'Test the bedroom socket.', alarm: true, say: '230 V! The label was wrong and the socket is still live. This is why you test.' },
        { tool: 'hand', spot: 'main', goal: 'You cannot trust the labels. Switch off the main switch (įvadinis kirtiklis).', say: 'The whole flat is off now. The cable that feeds the top of the main switch is still live, and always will be until the grid operator cuts it.' },
        { tool: 'lock', spot: 'main', goal: 'Stop anyone from switching it back on.', say: 'Locked and tagged. A helpful family member can no longer kill you.' },
        { tool: 'tester', spot: 'socket', goal: 'Test the socket again: line–neutral, line–earth and neutral–earth.', say: '0 V, 0 V, 0 V across all three pairs.' },
        { tool: 'tester', spot: 'unit', goal: 'Prove the tester once more. It might have died in the last minute.', say: 'Still reads 230 V on the proving unit, so the zero at the socket was real. The circuit is dead.' },
      ],
      wrong: {
        'neon@*': 'A neon screwdriver is not proof. It can stay dark on a live wire if you stand on a dry, insulating floor, and glow on a dead one. Use a two-pole tester.',
        'cutters@*': 'Cutting an untested cable is how side cutters get a hole melted in them, or worse. Test first.',
        'tester@socket': 'Prove the tester on the proving unit first. A dead tester also reads zero.',
        'hand@socket': 'Never touch it to find out.',
      },
      facts: [
        'The order never changes: switch off, lock, prove the tester, test, prove the tester again.',
        'Test all three pairs. In an old flat a broken neutral can hold a wire at 230 V while line–neutral reads zero.',
        'The cable above your main switch and the sealed meter belong to the grid operator (ESO). You never open them.',
      ],
    },
    {
      id: 'remove', room: 'bedroom', title: 'Take out the old wiring', lt: 'Senos instaliacijos išardymas', kind: 'steps', scene: 'remove',
      brief: 'The bedroom has a two-core aluminium cable from the 1970s, plastered straight into the wall. Remove it.',
      tools: ['screwdriver', 'tester', 'detector', 'cutters', 'chisel', 'hand'],
      steps: [
        { tool: 'screwdriver', spot: 'box', goal: 'Open the junction box near the ceiling.', say: 'Old twisted joints wrapped in cloth tape. Cables for several circuits meet here.' },
        { tool: 'tester', spot: 'box', goal: 'Test again inside the box. Cables from other circuits can pass through it.', say: 'All dead. Always test every wire in a box, not only the ones you plan to touch.' },
        { tool: 'detector', spot: 'wall', goal: 'Find out where the old cable runs before you break any plaster.', say: 'It runs diagonally, straight from the box to the socket. That was common then, and it is why people still drill into old cables.' },
        { tool: 'screwdriver', spot: 'socket', goal: 'Unscrew and take out the old socket.', say: 'Two wires, no earth. The aluminium is brittle: bend it twice and it snaps.' },
        { tool: 'cutters', spot: 'box', goal: 'Disconnect the old cable at its supply end, in the box. One core at a time.', say: 'The supply end is free. Cutting one core at a time is a habit worth having: across two live cores the cutters would make a short.' },
        { tool: 'chisel', spot: 'wall', goal: 'Open the plaster along the cable you traced.', say: 'The plaster comes away and the cable is loose. Wear glasses and a dust mask.' },
        { tool: 'hand', spot: 'wall', goal: 'Pull the old cable out.', say: 'Out in one piece. If a length will not come out, disconnect it at both ends so it can never become live, and leave it dead in the wall.' },
      ],
      wrong: {
        'cutters@socket': 'Start at the supply end. If you cut here first, the piece still joined in the box could become live again.',
        'chisel@wall': 'You do not know where the cable is yet, or it is still connected. Trace it and disconnect it first.',
        'hand@wall': 'It is still held by the plaster and connected in the box.',
        'chisel@box': 'The box is worth keeping if it is sound. Open it with a screwdriver.',
        'hand@socket': 'It is screwed in. Take it out with the screwdriver.',
      },
      facts: [
        'Old two-core wiring has no separate earth. Do not “make” one by linking neutral to the earth clip in the socket: if the neutral breaks, the appliance case goes to 230 V.',
        'Copper twisted onto aluminium corrodes, heats up and burns. If one old aluminium cable has to stay, join it with a connector approved for both metals and the contact paste its maker specifies.',
        'Lithuanian rules allow aluminium only from 16 mm², so everything new in a flat is copper.',
        'Boards and panels from before the 1990s can contain asbestos. Do not drill or break them until you know.',
      ],
    },
    {
      id: 'plan', room: 'living', title: 'Choose cables and breakers', lt: 'Kabeliai ir automatiniai jungikliai', kind: 'sizing',
      brief: 'Give each circuit a copper cable and a breaker. The breaker protects the cable, so it must trip before the cable overheats.',
      circuits: [
        { id: 'light', name: 'Lights, all rooms', note: 'LED, about 0.3 kW', amps: 1.5, cable: 1.5, breaker: 10 },
        { id: 'sock', name: 'Bedroom and living room sockets', note: '16 A sockets', amps: 12, max: 16, cable: 2.5, breaker: 16 },
        { id: 'kit', name: 'Kitchen worktop sockets', note: '16 A sockets, kettle and toaster', amps: 15, max: 16, cable: 2.5, breaker: 16 },
        { id: 'bath', name: 'Bathroom, washing machine', note: '2.3 kW, 16 A socket', amps: 10, max: 16, cable: 2.5, breaker: 16 },
        { id: 'hob', name: 'Hob (single-phase)', note: '7.2 kW, wired in directly', amps: 31.3, cable: 6, breaker: 32 },
      ],
      cables: [{ s: 1.5, iz: 14.5 }, { s: 2.5, iz: 19.5 }, { s: 4, iz: 26 }, { s: 6, iz: 34 }],
      breakers: [10, 16, 25, 32],
      facts: [
        'Read it as a chain: what the load draws ≤ the breaker ≤ what the cable can carry.',
        'Capacities here are for copper in conduit inside an insulated wall, the worst usual case: 14.5, 19.5, 26 and 34 A.',
        'A sockets circuit also has to respect the socket itself. A 16 A socket behind a 25 A breaker can melt without tripping it.',
        'Anything rated above 16 A needs its own cable from the panel. Many hobs use three phases instead, with five thinner cores: follow the hob’s own diagram.',
        'The total has to fit your permitted power (leistinoji naudoti galia), written in your ESO contract. A 7 kW hob may need an increase.',
      ],
    },
    {
      id: 'route', room: 'bedroom', title: 'Plan the cable route', lt: 'Instaliacijos zonos', kind: 'route',
      brief: 'Draw the new cables on the bedroom wall. Cables may hide only in fixed zones, so the next person knows where not to drill.',
      wall: { w: 420, h: 260, openings: [{ name: 'door', x: 40, y: 0, w: 90, h: 205 }, { name: 'window', x: 230, y: 90, w: 100, h: 120 }] },
      runs: [
        { from: { x: 150, y: 230 }, to: { x: 150, y: 105 }, label: 'light switch', solution: [] },
        { from: { x: 150, y: 230 }, to: { x: 290, y: 30 }, label: 'socket under the window', solution: [{ x: 210, y: 230 }, { x: 210, y: 30 }] },
      ],
      facts: [
        'Sideways runs: 15–45 cm below the ceiling, 15–45 cm above the floor, or 90–120 cm above the floor.',
        'Up and down: 10–30 cm from a room corner, door edge or window edge.',
        'Switches, sockets and junction boxes sit in the zones too. That gives the usual heights: sockets near 30 cm, switches near 105 cm.',
        'Keep switches and sockets at least 50 cm from gas pipes.',
        'Light switches go by the door on the handle side, not behind the open door.',
      ],
    },
    {
      id: 'walls', room: 'bedroom', title: 'Put cable in the wall', lt: 'Štrabos, gofra ir kabelis', kind: 'steps', scene: 'walls',
      brief: 'The route is planned. Get the new cable into the wall, in the right order.',
      tools: ['pencil', 'chaser', 'holesaw', 'conduit', 'cable', 'megger', 'camera', 'trowel'],
      steps: [
        { tool: 'pencil', spot: 'wall', goal: 'Mark the route on the wall.', say: 'Marked with a level, and checked with the detector for pipes and forgotten cables.' },
        { tool: 'chaser', spot: 'wall', goal: 'Cut the chase (štraba).', say: 'A groove just deep enough for the conduit plus about 1 cm of plaster over it. In a concrete panel block, stay in the plaster layer or the factory channels and never cut steel reinforcement.' },
        { tool: 'holesaw', spot: 'spot', goal: 'Drill the hole for the socket box.', say: 'A 68 mm core bit fits a standard round box. Boxes side by side sit 71 mm apart, centre to centre.' },
        { tool: 'conduit', spot: 'wall', goal: 'Fix the flexible conduit (gofra) and the box.', say: 'Clipped every half metre or so, with gentle bends. The conduit is what lets you replace the cable later without breaking the wall again.' },
        { tool: 'cable', spot: 'wall', goal: 'Pull the new 3×2.5 mm² copper cable through.', say: 'Pulled through with about 15 cm spare at each end, so a joint can always be redone.' },
        { tool: 'megger', spot: 'spot', goal: 'Test the cable while you can still reach it.', say: 'Over 500 MΩ between all cores at 500 V. No damage from pulling.' },
        { tool: 'camera', spot: 'wall', goal: 'Record where everything runs.', say: 'Photographed with a tape measure in the picture. In five years this will be the most useful photo you own.' },
        { tool: 'trowel', spot: 'wall', goal: 'Close the wall.', say: 'Plastered flush. The junction box lid stays visible and reachable.' },
      ],
      wrong: {
        'trowel@*': 'Not yet. Once it is plastered, a damaged cable means opening the wall again. Test and photograph first.',
        'cable@*': 'Conduit goes in first. Lithuanian rules want hidden wiring to be replaceable, in channels or pipes.',
        'chaser@*': 'Mark the route first. A chase in the wrong place is a long afternoon.',
        'conduit@*': 'There is no groove or box hole for it yet.',
        'megger@*': 'There is no new cable to test yet.',
        'camera@*': 'Worth doing, but wait until the cable is in, just before you plaster.',
        'holesaw@wall': 'Aim at the socket position, where the box will sit.',
      },
      facts: [
        'Leave no joints inside the wall. Every joint lives in a box you can open.',
        'Core colours: brown, black or grey for line, blue for neutral, green-yellow for earth.',
        'Never use ventilation shafts for cables.',
        'Do not chase sideways across a load-bearing wall without asking a structural engineer.',
      ],
    },
    {
      id: 'socket', room: 'bedroom', title: 'Connect a socket', lt: 'Rozetės prijungimas', kind: 'bench',
      brief: 'The cable is out of the wall and the power is locked off. Connect its three cores to the back of the socket.',
      prep: [{
        q: 'How much insulation do you strip from each core?',
        opts: [
          { t: 'What the gauge on the back of the socket shows, about 11 mm', ok: true, why: 'Right. All of the copper sits inside the terminal and no insulation is trapped under it.' },
          { t: '3 mm, so that no copper can show', why: 'The terminal would grip insulation or only the tip. A weak grip heats up and burns.' },
          { t: '25 mm, to be sure of good contact', why: 'Bare copper would stick out behind the socket, where it can touch another wire or a metal part.' },
        ],
      }],
      bench: {
        h: 500,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'New cable 3×2.5 mm²' },
          { id: 'x1', type: 'socket', x: 400, y: 320, label: 'Socket', big: true },
        ],
      },
      wires: [],
      solution: [w('feed.L', 'x1.a', 'l'), w('feed.N', 'x1.b', 'n'), w('feed.PE', 'x1.PE', 'pe')],
      check: Checks.socketCheck(['x1']),
      facts: [
        'Earth goes to the middle terminal, the one joined to the metal clips. Leave that core a little longer, so it is the last to pull out.',
        'With this type of plug, line may be left or right. Pick one side and keep it the same in the whole home.',
        'Tug every wire after connecting it. Fold them in a soft S into the box so none is pinched by the mounting claws.',
      ],
    },
    {
      id: 'extend', room: 'living', title: 'Add another socket', lt: 'Papildoma rozetė', kind: 'bench',
      brief: 'Socket A already works. Feed a new socket B from it. The connectors between them are there if you want them.',
      prep: [{
        q: 'Socket A turns out to have only two old aluminium wires. What do you do?',
        opts: [
          { t: 'Do not extend it. Run a new three-core cable from the panel', ok: true, why: 'Right. A new socket needs a real earth, and the old aluminium should not carry more load.' },
          { t: 'Extend it, and link neutral to the earth clip in socket B', why: 'If the neutral breaks anywhere upstream, the metal case of whatever is plugged into B rises to 230 V.' },
          { t: 'Extend it with two wires. Most plugs work without earth', why: 'It would work until something fails. New sockets need an earth contact.' },
        ],
      }, {
        q: 'Which circuit may feed the new socket?',
        opts: [
          { t: 'A sockets circuit in 2.5 mm² copper, with a 16 A breaker and a 30 mA RCD', ok: true, why: 'Right. All sockets on it share 16 A, so do not put a kettle and a heater on the same one.' },
          { t: 'The nearest lighting circuit', why: 'That is 1.5 mm² behind a 10 A breaker. One heater would overload it.' },
          { t: 'The hob circuit, since it has the most capacity', why: 'A 32 A breaker does not protect a 16 A socket. The hob also needs a cable of its own.' },
        ],
      }],
      bench: {
        h: 560,
        parts: [
          { id: 'feed', type: 'feed', x: 200, y: 0, label: 'Cable from the panel' },
          { id: 'w1', type: 'wago', x: 420, y: 170, cap: 3 },
          { id: 'w2', type: 'wago', x: 550, y: 170, cap: 3 },
          { id: 'w3', type: 'wago', x: 680, y: 170, cap: 3 },
          { id: 'x1', type: 'socket', x: 200, y: 400, label: 'Socket A' },
          { id: 'x2', type: 'socket', x: 580, y: 400, label: 'Socket B' },
        ],
      },
      wires: [w('feed.L', 'x1.a', 'l'), w('feed.N', 'x1.b', 'n'), w('feed.PE', 'x1.PE', 'pe')],
      solution: [
        w('feed.L', 'x1.a', 'l'), w('feed.N', 'x1.b', 'n'), w('feed.PE', 'x1.PE', 'pe'),
        w('x1.a', 'x2.a', 'l'), w('x1.b', 'x2.b', 'n'), w('x1.PE', 'x2.PE', 'pe'),
      ],
      check: Checks.socketCheck(['x1', 'x2']),
      facts: [
        'Two ways work: loop on from the second hole of each terminal, or join the cores in connectors with a short tail to each socket.',
        'The connector method is kinder to the earth: socket B keeps its earth even when socket A is taken off the wall. It needs a deep box.',
        'Never push two wires into a hole made for one.',
        'Sockets are always joined line to line and neutral to neutral, side by side (in parallel).',
      ],
    },
    {
      id: 'switch', room: 'bedroom', title: 'Wire a light switch', lt: 'Jungiklis ir šviestuvas', kind: 'bench',
      brief: 'One switch, one ceiling light. Join the cores in the junction box so that the switch interrupts the line.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Lighting cable 3×1.5 mm²' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'switch', x: 210, y: 410, label: 'Switch' },
          { id: 'la', type: 'lamp', x: 590, y: 400, label: 'The light' },
        ],
      },
      wires: [], solution: LAMP_FEEDS,
      check: Checks.lampCheck((pos) => pos.s1 === 1, 'The light follows the switch, and the lampholder is dead when the switch is off.'),
      facts: [
        'Neutral goes straight to the light. Only the line passes through the switch.',
        'The wire coming back from the switch is live whenever the light is on. Use black or grey for it, never blue.',
        'If a cable to a switch only has a blue core left over for the switched line, mark both of its ends with brown sleeve.',
        'Most smart switches also need neutral in the switch box, so bring one there now, capped off.',
        'Close spring connectors fully, and check through the clear body that the copper reaches the end.',
      ],
    },
    {
      id: 'twoway', room: 'bedroom', title: 'Two switches, one light', lt: 'Perjungikliai (perjungėjai)', kind: 'bench',
      brief: 'One light, switched from the door and from the bed. Each two-way switch has a common terminal (L) and two outputs.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Lighting cable' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'twoway', x: 130, y: 410, label: 'By the door' },
          { id: 'la', type: 'lamp', x: 400, y: 400, label: 'The light' },
          { id: 's2', type: 'twoway', x: 670, y: 410, label: 'By the bed' },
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
        const text = 'Either switch changes the light, whatever position the other one is in.';
        const same = Checks.lampCheck((pos) => pos.s1 === pos.s2, text)(bench, wires);
        const crossed = Checks.lampCheck((pos) => pos.s1 !== pos.s2, text)(bench, wires);
        const good = (r) => r.every((x) => x.ok);
        if (good(crossed)) return crossed;
        if (good(same) || !same[0].ok || (same[1] && same[1].ok)) return same;
        if (crossed[1] && crossed[1].ok) return crossed;
        const works = same[1].text;
        const own = /lit when it should|stays dark/.test(works)
          ? 'The light does not respond correctly to both switches. Line goes to the common of one switch, the two outputs of one go to the two outputs of the other, and the common of the second goes to the light.'
          : works;
        return [same[0], { ok: false, text: own }].concat(same.slice(2));
      },
      facts: [
        'The line enters the common of the first switch and leaves from the common of the second. The two wires between the outputs are called travellers.',
        'It does not matter which traveller goes to output 1 or 2.',
        'The common is often marked L or with a different screw colour. Mixing it with an output is the most common mistake here.',
        'For a third place, add a cross switch (kryžminis perjungiklis) into the two travellers between the other two.',
        'You need at least three live-coloured cores plus earth between the two switches, so plan that cable before closing the wall.',
      ],
    },
    {
      id: 'lamp2', room: 'living', title: 'Add a second light', lt: 'Papildomas šviestuvas', kind: 'bench',
      brief: 'The first light already works. Connect a second one to the same switch, at full brightness.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Lighting cable' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'switch', x: 130, y: 410, label: 'Switch' },
          { id: 'la', type: 'lamp', x: 400, y: 400, label: 'Light 1' },
          { id: 'lb', type: 'lamp', x: 660, y: 400, label: 'Light 2' },
        ],
      },
      wires: LAMP_FEEDS,
      solution: LAMP_FEEDS.concat([w('w2', 'lb.L', 'k'), w('w3', 'lb.N', 'n'), w('w4', 'lb.PE', 'pe')]),
      check: Checks.lampCheck((pos) => pos.s1 === 1, 'Both lights get the full 230 V and go off together.'),
      facts: [
        'Take the switched line, not the permanent one, or the new light will never turn off.',
        'You can also loop on from the first light’s own terminal block if it has room for a second wire.',
        'A light with a metal body has an earth terminal. A double-insulated one (a square inside a square) has none: cap the earth core and leave it in the box.',
        'Hang the fitting from its hook or bracket, never from the wires.',
      ],
    },
    {
      id: 'twogang', room: 'living', title: 'Double switch', lt: 'Dviklavišis jungiklis', kind: 'bench',
      brief: 'One double switch by the door. The left key controls the kitchen light, the right key the living room light.',
      bench: {
        h: 540, box,
        parts: [
          { id: 'feed', type: 'feed', x: 400, y: 0, label: 'Lighting cable' },
          wago('w1', 130), wago('w2', 310), wago('w3', 490), wago('w4', 670),
          { id: 's1', type: 'twogang', x: 130, y: 410, label: 'Double switch' },
          { id: 'la', type: 'lamp', x: 400, y: 400, label: 'Kitchen light' },
          { id: 'lb', type: 'lamp', x: 660, y: 400, label: 'Living room light' },
        ],
      },
      wires: [],
      solution: [
        w('feed.L', 's1.L', 'l'),
        w('s1.1', 'w1', 'k'), w('w1', 'la.L', 'k'), w('s1.2', 'w2', 'g'), w('w2', 'lb.L', 'g'),
        w('feed.N', 'w3', 'n'), w('w3', 'la.N', 'n'), w('w3', 'lb.N', 'n'),
        w('feed.PE', 'w4', 'pe'), w('w4', 'la.PE', 'pe'), w('w4', 'lb.PE', 'pe'),
      ],
      check: Checks.lampCheck((pos, l) => !!(pos.s1 & (l === 'la' ? 1 : 2)), 'Left key for the kitchen, right key for the living room.'),
      facts: [
        'One line in, two switched lines out. Use black for one and grey for the other so you can tell them apart in the box.',
        'Both lights share the same neutral and earth connectors.',
        'A chandelier with two groups of bulbs is wired the same way: one key per group.',
      ],
    },
    {
      id: 'bath', room: 'bath', title: 'Bathroom zones', lt: 'Vonios zonos', kind: 'place', pro: true,
      brief: 'Place each item on the bathroom wall. Water and electricity share this room, so position decides what is allowed.',
      prep: [{
        q: 'The water pipes and the radiator are metal. What do you do with them?',
        opts: [
          { t: 'Bond them to protective earth with green-yellow wire', ok: true, why: 'Right. Then nothing you can touch at the same time can be at a different voltage. This is called equipotential bonding.' },
          { t: 'Nothing, pipes are already in the ground', why: 'Plastic sections are everywhere now. One faulty heater could make a radiator live with no path to trip anything.' },
          { t: 'Use a water pipe as the earth for the socket', why: 'Never. A plastic joint anywhere removes the earth and leaves your neighbour’s tap live.' },
        ],
      }],
      wall: { w: 380, h: 250, tub: 150, zone2: 210, top: 225 },
      items: [
        { id: 'socket', name: 'Washing machine socket', spec: 'IP44 lid, 30 mA RCD', w: 20, h: 20 },
        { id: 'switch', name: 'Light switch', spec: 'ordinary', w: 18, h: 18 },
        { id: 'jbox', name: 'Junction box', spec: 'with lid', w: 24, h: 24 },
        { id: 'ip44', name: 'Mirror light', spec: 'IP44, splash-proof', w: 50, h: 12 },
        { id: 'ip20', name: 'Wall light', spec: 'IP20, no water protection', w: 26, h: 26 },
      ],
      solution: { socket: { x: 330, y: 105 }, switch: { x: 360, y: 105 }, jbox: { x: 300, y: 215 }, ip44: { x: 240, y: 185 }, ip20: { x: 330, y: 180 } },
      facts: [
        'Zone 0 is inside the bath. Zone 1 is above it, up to 2.25 m. Zone 2 reaches 60 cm further.',
        'No sockets, switches or junction boxes in zones 0, 1 and 2.',
        'In zone 2 a light needs at least IPX4. Sockets start beyond it, and only behind a 30 mA RCD.',
        'The simplest place for the light switch and the junction box is outside the bathroom.',
        'Check the other side of the bathroom wall too: cables there must be at least 6 cm from the bathroom surface.',
      ],
    },
    {
      id: 'panel', room: 'hall', title: 'Bring it to the panel', lt: 'Įvadas ir skydelis', kind: 'bench', pro: true,
      brief: 'Collect the circuits at the įvadas. The hob is already done as an example, and the lights still need their neutral.',
      bench: {
        h: 770, w: 900,
        parts: [
          { id: 'feed', type: 'feed', x: 443, y: 0, label: 'From the meter', order: ['L', 'N', 'PE'] },
          { id: 'main', type: 'main', x: 420, y: 180, label: 'Main 40 A' },
          { id: 'rcd1', type: 'rcd', x: 190, y: 340, label: 'RCD 1' },
          { id: 'rcd2', type: 'rcd', x: 640, y: 340, label: 'RCD 2' },
          { id: 'comb1', type: 'comb', x: 130, y: 442, label: 'Group 1' },
          { id: 'comb2', type: 'comb', x: 580, y: 442, label: 'Group 2' },
          { id: 'b1', type: 'breaker', x: 85, y: 515, label: 'B10', comb: 'comb1' },
          { id: 'b2', type: 'breaker', x: 175, y: 515, label: 'B16', comb: 'comb1' },
          { id: 'b3', type: 'breaker', x: 535, y: 515, label: 'B32', comb: 'comb2' },
          { id: 'b4', type: 'breaker', x: 625, y: 515, label: 'B16', comb: 'comb2' },
          { id: 'n1', type: 'bar', x: 320, y: 515, w: 190, cap: 4, label: 'Neutral bar 1', c: 'n' },
          { id: 'n2', type: 'bar', x: 775, y: 515, w: 190, cap: 4, label: 'Neutral bar 2', c: 'n' },
          { id: 'pe', type: 'bar', x: 455, y: 625, w: 830, cap: 7, labelX: 420, label: 'PE bar', c: 'pe' },
          { id: 'c1', type: 'load', x: 115, y: 725, label: 'Lights', breaker: 'b1', rcd: 'rcd1' },
          { id: 'c2', type: 'load', x: 315, y: 725, label: 'Sockets', breaker: 'b2', rcd: 'rcd1' },
          { id: 'c3', type: 'load', x: 555, y: 725, label: 'Hob', breaker: 'b3', rcd: 'rcd2' },
          { id: 'c4', type: 'load', x: 755, y: 725, label: 'Bathroom', breaker: 'b4', rcd: 'rcd2' },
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
        'Follow the current: meter, main switch, RCD (nuotėkio relė), breaker, circuit. It returns by neutral bar, the same RCD and the main switch.',
        'An RCD compares what goes out with what comes back. At 30 mA missing, it switches off before a shock is likely to kill.',
        'Each RCD group has its own neutral bar. Mixing them is the classic reason why a new panel “trips for no reason”.',
        'Two RCD groups mean one fault does not leave the whole home dark.',
        'The comb busbar (šukos) under each group feeds its breakers from one wire.',
        'Fine-stranded wire needs a crimped ferrule. Tighten screws to the torque printed on the device.',
        'Panels differ: this home has a single-phase 40 A supply. Three-phase homes have a four-pole main switch and RCDs.',
      ],
    },
    {
      id: 'tests', room: 'hall', title: 'Test before power', lt: 'Matavimai ir įjungimas', kind: 'quiz', pro: true,
      brief: 'Everything is connected and still switched off. An electrician measures each circuit. Read the meter and decide.',
      quiz: [
        {
          q: 'Earth wire from the panel to the bedroom socket. Good or bad?', meter: ['0.4', 'Ω', 'Earth continuity'],
          opts: [
            { t: 'Good, carry on', ok: true, why: 'Right. A few tenths of an ohm means unbroken copper all the way.' },
            { t: 'Bad, it should read infinity', why: 'Infinity would mean the earth wire is broken. For continuity you want close to zero.' },
          ],
        },
        {
          q: 'Insulation between line and earth on the living room sockets, everything unplugged. Good or bad?', meter: ['0.08', 'MΩ', 'Insulation, 500 V DC'],
          opts: [
            { t: 'Bad, find the fault before powering up', ok: true, why: 'Right. The usual minimum is 1 MΩ, and new cable reads in the hundreds. Something is damaged: a screw through the cable, or a core pinched behind a socket.' },
            { t: 'Good, any reading above zero is fine', why: 'At 0.08 MΩ, current leaks through damaged insulation. It would trip the RCD, or slowly char inside the wall.' },
          ],
        },
        {
          q: 'You find a picture screw through the cable. How do you repair it?',
          opts: [
            { t: 'Pull a new length through the conduit', ok: true, why: 'Right. This is what the conduit was for. Then measure again.' },
            { t: 'Wrap the damage in tape and plaster over it', why: 'Tape is not a repair, and it cannot be inspected inside the wall.' },
            { t: 'Join it inside the wall and plaster over the joint', why: 'Every joint must be in a box that you can open.' },
          ],
        },
        {
          q: 'Fault loop at the hob, behind its B32 breaker. A B32 needs 160 A to trip at once. Good or bad?', meter: ['2.1', 'Ω', 'Loop impedance (kilpos varža)'],
          opts: [
            { t: 'Bad, the breaker will not trip fast enough', ok: true, why: 'Right. 230 V ÷ 2.1 Ω is only 110 A. Look for a loose connection, or a cable that is too long or too thin.' },
            { t: 'Good, two ohms is a low resistance', why: 'Divide: 230 ÷ 2.1 = 110 A. The breaker needs 160 A, so a live metal case could stay live for many seconds.' },
          ],
        },
        {
          q: 'RCD tested with a 30 mA leak. Good or bad?', meter: ['24', 'ms', 'RCD trip time'],
          opts: [
            { t: 'Good', ok: true, why: 'Right. The limit is 300 ms, and healthy ones usually trip in well under 50 ms.' },
            { t: 'Bad, it should not trip at all', why: 'Tripping is its whole job. At its rated 30 mA it must switch off.' },
          ],
        },
        {
          q: 'The RCD’s own test button works. Does that prove your sockets are earthed?',
          opts: [
            { t: 'No, it only proves the RCD’s mechanism', ok: true, why: 'Right. Press it regularly, but only measuring shows that the earth wires are good.' },
            { t: 'Yes, that is what the button is for', why: 'The button makes a small leak inside the RCD itself. It works even with no earth in the whole home.' },
          ],
        },
      ],
      facts: [
        'First look, then measure dead, then switch on one breaker at a time.',
        'A certified electrician writes the results down. In Lithuania the rangovo aktas is needed when you apply to ESO for a new connection or more power.',
        'Label every breaker clearly and keep the circuit list and wall photos in the panel door.',
      ],
    },
  ];

  const rooms = { bedroom: 'Bedroom', living: 'Living room and kitchen', bath: 'Bathroom', hall: 'Hall and panel' };

  const api = { jobs, rooms };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Game = api;
})(typeof self !== 'undefined' ? self : this);
