/* Installation zones for concealed wiring in living rooms.
   Point 53 of the Lithuanian wiring rules: horizontal zones are 30 cm wide and start 15 cm below
   the ceiling and 15 cm and 90 cm above the floor; vertical zones are 20 cm wide and start 10 cm
   from room corners and from the edges of doors and windows. All sizes in cm, y up from the floor. */
(function (root) {
  'use strict';

  function zones(wall) {
    const z = [
      { dir: 'h', lo: wall.h - 45, hi: wall.h - 15 },
      { dir: 'h', lo: 90, hi: 120 },
      { dir: 'h', lo: 15, hi: 45 },
      { dir: 'v', lo: 10, hi: 30 },
      { dir: 'v', lo: wall.w - 30, hi: wall.w - 10 },
    ];
    for (const o of wall.openings) {
      z.push({ dir: 'v', lo: o.x - 30, hi: o.x - 10 }, { dir: 'v', lo: o.x + o.w + 10, hi: o.x + o.w + 30 });
    }
    return z;
  }

  function checkSegment(wall, a, b) {
    const horizontal = a.y === b.y, vertical = a.x === b.x;
    if (!horizontal && !vertical) return 'This piece runs diagonally. Nobody hanging a shelf would guess there is a cable there. Run only straight up, down or sideways.';
    for (const o of wall.openings) {
      const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
      if (x1 > o.x && x0 < o.x + o.w && y1 > o.y && y0 < o.y + o.h) return 'This piece crosses the ' + o.name + '. Go around it.';
    }
    const inZone = zones(wall).some((z) => (z.dir === 'h' ? horizontal && a.y >= z.lo && a.y <= z.hi : vertical && a.x >= z.lo && a.x <= z.hi));
    if (inZone) return null;
    return horizontal
      ? 'This sideways piece is outside the zones. Sideways runs belong 15–45 cm below the ceiling, or 15–45 cm or 90–120 cm above the floor.'
      : 'This vertical piece is outside the zones. Go up or down only 10–30 cm from a corner, door edge or window edge.';
  }

  const api = { zones, checkSegment };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Zones = api;
})(typeof self !== 'undefined' ? self : this);
