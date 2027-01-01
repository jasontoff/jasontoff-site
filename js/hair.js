// Up in the hair.
{
  const X = 520;
  function sky(c, nt) {
    const r = dice(14);
    c.fillStyle = nt ? fade(c, 0, 0, 0, 470, [0, 0], [.6, 10], [1, 110]) : fade(c, 0, 0, 0, 440, [0, 45], [.4, 130], [.85, 235], [1, 255]); c.fillRect(0, 0, 1040, 680);
    if (nt) for (let i = 0; i < 190; i++) star(c, r() * 1040 | 0, r() * 380 | 0, r() < .15 ? 2 : r() < .4 ? 1 : 0);
    // the land, a long way down
    curve(c, [[-30, 700], [-30, 410], [120, 398], [330, 406], [560, 396], [800, 406], [1070, 396], [1070, 700]]); ink(c, nt ? 50 : 200, 2);
    for (let i = 0; i < 60; i++) { const x = r() * 1040, y = 408 + r() * 30; oval(c, x, y, 3 + r() * 5, 1.5); ink(c, nt ? 10 : 90, 0); }
    // hair, back to front
    const rows = [[430, 30, 60], [462, 36, 30], [505, 44, 0], [560, 54, 0], [625, 62, 0]];
    rows.forEach(([y, s, d], k) => { const spots = []; for (let x = -20; x < 1080; x += s * 1.15) { const e = Math.abs(x - X) / 520; spots.push([x + (r() - .5) * 12, y + e * e * 90 + (r() - .5) * 16, s * (.85 + r() * .3)]); } curls(c, spots, 50 + k, (nt ? 70 : 0) + d); });
  }
  const BOARDS = [['LinkedIn', 'https://www.linkedin.com/in/jasontoff'], ['X', 'https://x.com/jasontoff'], ['Instagram', 'https://www.instagram.com/toff/'], ['YouTube', 'https://www.youtube.com/jasonfolds5'], ['Things', 'https://things.inc'], ['PALS', 'https://www.palsprograms.org/']].map(([t, href], i) => ({ t, href, d: i % 2 ? -1 : 1, y: 220 + i * 33 }));
  const PX = 520;
  const S = Scenes.hair = {
    span: [172, 498], look: X,
    draw(c, t) {
      const nt = G.night; backdrop('sky' + nt, k => sky(k, nt));
      const dr = Math.sin(t * .06) * 40;
      cloud(c, 250 + dr, 330, 1, nt ? .9 : 0); cloud(c, 850 - dr, 356, .8, nt ? .9 : 0); cloud(c, 120 - dr, 200, .7, nt ? .9 : 0); cloud(c, 900 + dr, 170, 1.1, nt ? .9 : 0);
      if (nt) G.W < 500 ? moon(c, 630, 150, 32) : moon(c, 690, 192, 40);
      // balloon
      const b = prog('fly'), up = b < 0 ? 0 : (1 - Math.cos(b * TAU)) * 150, bx = 352 + Math.sin(t * .8) * 5 + (b < 0 ? 0 : Math.sin(b * TAU * 2) * Math.sin(b * Math.PI) * 24), by = 300 - up;
      curve(c, [[bx, by - 62], [bx + 40, by - 40], [bx + 34, by + 4], [bx + 9, by + 34], [bx - 9, by + 34], [bx - 34, by + 4], [bx - 40, by - 40]]); ink(c, glow(c, bx - 14, by - 36, 4, 74, PAPER, grey(70)), 3);
      for (const k of [-22, 0, 22]) { curve(c, [[bx + k * .2, by - 61], [bx + k * 1.1, by - 20], [bx + k * .3, by + 33]], false); ink(c, null, 1.8); }
      for (const k of [-9, 9]) line(c, [[bx + k, by + 34], [bx + k, by + 72]], 2);
      thought(c, bx, by + 85, .8, { arms: b < 0 ? [.4, .4] : [-1.1, -1.1], mouth: b < 0 ? 'flat' : 'o', look: [clamp((G.mouse.x - bx) / 150, -1, 1), b < 0 ? 0 : 1], seed: 9 });
      box(c, bx - 16, by + 72, 32, 24); ink(c, 215, 2.6); for (let i = 0; i < 4; i++) line(c, [[bx - 16, by + 77 + i * 5], [bx + 16, by + 77 + i * 5]], 1);
      curve(c, b < 0 ? [[bx, by + 96], [bx + 6, by + 118], [372, 440]] : [[bx, by + 96], [bx + 3 + Math.sin(t * 5) * 3, by + 110], [bx + 1 + Math.sin(t * 5 - 1) * 6, by + 126]], false); ink(c, null, 2);
      // comb, left in
      at(c, 236, 470, -.18, 1, () => { for (let i = 0; i < 12; i++) { box(c, -62 + i * 11, -48, 5, 70); ink(c, 235, 2); } c.beginPath(); c.roundRect(-70, -72, 142, 27, 9); ink(c, fade(c, 0, -72, 0, -45, [0, 255], [1, 130]), 3); });
      // signpost
      box(c, PX - 5, 190, 10, 262); ink(c, fade(c, PX - 5, 0, PX + 5, 0, [0, 255], [1, 80]), 2.6); oval(c, PX, 187, 8); ink(c, PAPER, 2.6);
      BOARDS.forEach((s, i) => { const h = G.hover?.href === s.href, w = 104;
        at(c, PX, s.y, 0, 1, () => { const d = s.d; poly(c, [[-d * w * .42, -13], [d * w * .5, -13], [d * (w * .5 + 14), 0], [d * w * .5, 13], [-d * w * .42, 13]]); ink(c, h ? 0 : 250, 3);
          if (h) { poly(c, [[-d * (w * .42 - 2.3), -10.7], [d * (w * .5 - 1), -10.7], [d * (w * .5 + 11), 0], [d * (w * .5 - 1), 10.7], [-d * (w * .42 - 2.3), 10.7]]); ink(c, null, 1.6, PAPER); }   // keeps its edge at night
          words(c, s.t, d * 7, 0, 20, h ? PAPER : INK); }); });
      // nest and egg
      const e = prog('egg'), hatch = e > .25;
      if (hatch) { const q = (e - .25) / .75; thought(c, 690, 418 - Math.sin(q * Math.PI) * 26, .8, { mouth: 'smile', arms: [-1 + Math.sin(t * 20) * .4, -1 + Math.cos(t * 20) * .4], seed: 11 }); }
      const wob = e >= 0 && !hatch ? Math.sin(t * 50) * .12 : 0;
      at(c, 690, 422, wob, 1, () => { if (!hatch) { oval(c, 0, -18, 18, 24); ink(c, glow(c, -6, -28, 2, 38, PAPER, grey(110)), 2.6); for (const [a, b2] of [[-6, -10], [7, -22], [3, -4], [-3, -30]]) { oval(c, a, b2, 2); ink(c, 60, 0); } } else { poly(c, [[-18, -18], [-11, -25], [-5, -17], [2, -25], [8, -17], [18, -24], [17, -6], [0, 6], [-16, -6]]); ink(c, 245, 2.6); } });
      const r = dice(21); for (let i = 0; i < 40; i++) { const a = r() * Math.PI, x = 690 + Math.cos(a) * 34; line(c, [[x - 14, 424 + r() * 14], [x + 14, 422 + r() * 16]], 2.4, i % 3 ? INK : 225); }
      // hatch down
      // The rim and hole are the same open or shut; open, the lid slides off to the right.
      const o = G.hover === down; oval(c, 600, 470, 34, 12); ink(c, 0, 5, 240);
      if (o) within(c, () => oval(c, 600, 470, 32, 10), () => ladder(c, 592, 492, 592, 456, 20, 4));
      const lx = o ? 645 : 600, ly = o ? 470 : 466; if (o) { oval(c, lx, ly + 3, 30, 10); ink(c, INK, 2); }
      oval(c, lx, ly, 30, 10); ink(c, 175, 2.6); c.beginPath(); c.ellipse(lx, ly - 2, 8, 5, 0, Math.PI, 0); ink(c, null, 3);
      // rope down the front
      line(c, [[820, 440], [820, 700]], 6); line(c, [[820, 440], [820, 700]], 2.4, PAPER); for (let y = 452; y < 690; y += 9) line(c, [[818, y], [822, y + 3]], 1.4); oval(c, 820, 438, 10, 7); ink(c, PAPER, 3);
      plate(c, 'HILL', 820, 416); plate(c, 'EYES', 600, 440);
    },
  };
  const down = { name: 'Hatch. Go behind the eyes', box: [562, 428, 76, 56], act: s => go('eyes', s) };
  S.spots = [
    ...BOARDS.map(b => ({ name: b.t, href: b.href, box: b.d > 0 ? [PX - 44, b.y - 15, 112, 30] : [PX - 68, b.y - 15, 112, 30], act() { Sound.clunk(); const a = document.createElement('a'); a.href = b.href; a.click(); } })),
    { name: 'Balloon', box: [308, 236, 88, 164], act() { if (prog('fly') >= 0) return; play('fly', 7); Sound.noise(1.6, { f: 500, to: 1600, vol: .3, attack: .3 }); Sound.squeak(1.2); } },
    { name: 'Egg', box: [656, 372, 68, 70], act() { if (prog('egg') >= 0) return; play('egg', 3.4); for (let i = 0; i < 4; i++) Sound.noise(.04, { f: 1800, vol: .4, at: i * .2 }); Sound.squeak(1.5); setTimeout(() => G.name === 'hair' && Sound.squeak(1.7), 1000); } },
    down,
    { name: 'Rope. Slide down to the hill', box: [796, 404, 48, 250], act: s => { Sound.tone(900, .6, { to: 200, type: 'sine', vol: .2 }); go('hill', s); } },
    { name: 'Comb', box: [160, 390, 150, 90], act() { [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].forEach((n, i) => Sound.tone(523 * 2 ** (n / 12), .12, { type: 'triangle', vol: .14, at: i * .045 })); G.shake = .2; say('So that’s where my comb went.', 4); } },
  ];
}
