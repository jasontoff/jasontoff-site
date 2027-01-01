// The mouth. The teeth are in tune.
{
  const X = 520, N = 15, WHITE = [0, 2, 4, 5, 7, 9, 11], TW = 31;
  const midi = i => 60 + 12 * Math.floor(i / 7) + WHITE[i % 7];
  const teeth = [...Array(N)].map((_, i) => { const k = i - (N - 1) / 2; return { i, x: X + k * TW, y: 398 - k * k * .55, note: midi(i) }; });
  const gaps = teeth.slice(0, -1).filter(t => ![2, 6].includes(t.i % 7)).map(t => ({ i: t.i, x: t.x + TW / 2, y: t.y - 1 - 0, note: t.note + 1 }));
  const uppers = [...Array(13)].map((_, i) => { const k = i - 6; return { i, x: X + k * 35, y: 206 + k * k * .9 }; });
  // An original little waltz: [beat, midi]
  const TUNE = [[0, 67], [1, 64], [2, 65], [3, 67], [5, 72], [6, 71], [7, 69], [8, 65], [9, 67], [12, 69], [13, 65], [14, 67], [15, 64], [17, 60], [18, 62], [19, 66], [20, 69], [21, 67], [24, 76], [25, 72], [26, 71], [27, 74], [29, 69], [30, 67], [31, 65], [32, 62], [33, 60], [33, 64], [33, 72]];
  // How Beethoven opens the last movement of the Moonlight Sonata (1801)
  const MOON = [56, 61, 64, 68, 61, 64, 68, 73, 64, 68, 73, 76, 68, 73, 76, 80].map((n, i) => [i, n]).concat([[16, 80], [16, 76], [16, 73], [18, 80], [18, 76], [18, 73]]);
  let timers = [];
  const perform = (notes, ms, wait) => { timers.forEach(clearTimeout); timers = notes.map(([b, n]) => setTimeout(() => { if (G.name === 'mouth') { strike(n); dirty = true; } }, wait + b * ms)); };

  function cave(c) {
    const r = dice(6);
    c.fillStyle = '#000'; c.fillRect(0, 0, 1040, 680);
    // roof with ridges, cheeks
    curve(c, [[60, -40], [60, 330], [150, 480], [300, 560], [740, 560], [890, 480], [980, 330], [980, -40]]); ink(c, glow(c, X, 300, 170, 470, grey(130), grey(0)), 0);
    for (let i = 0; i < 9; i++) { const w = 210 + i * 32, y = 176 - i * 24; curve(c, [[X - w, y + 100 + i * 12], [X - w * .6, y + 18], [X, y], [X + w * .6, y + 18], [X + w, y + 100 + i * 12]], false); ink(c, null, 10, 14); c.save(); c.translate(0, 5); ink(c, null, 2.4, 110 - i * 9); c.restore(); }
    // gums
    curve(c, [[X - 262, 330], [X - 190, 236], [X - 90, 200], [X, 190], [X + 90, 200], [X + 190, 236], [X + 262, 330], [X + 290, 300], [X + 215, 190], [X + 100, 152], [X, 144], [X - 100, 152], [X - 215, 190], [X - 290, 300]]); ink(c, fade(c, 0, 145, 0, 260, [0, 60], [1, 185]), 3);
    curve(c, [[X - 268, 350], [X - 200, 404], [X - 100, 428], [X, 434], [X + 100, 428], [X + 200, 404], [X + 268, 350], [X + 290, 400], [X + 210, 470], [X, 492], [X - 210, 470], [X - 290, 400]]); ink(c, fade(c, 0, 380, 0, 480, [0, 200], [1, 70]), 3);
  }
  const opening = c => curve(c, [[X - 246, 322], [X - 170, 250], [X, 218], [X + 170, 250], [X + 246, 322], [X + 170, 376], [X, 402], [X - 170, 376]]);
  function out(c, t) {
    within(c, () => opening(c), () => {
      const nt = G.night; c.fillStyle = nt ? fade(c, 0, 220, 0, 340, [0, 0], [1, 60]) : fade(c, 0, 220, 0, 330, [0, 200], [1, 255]); c.fillRect(250, 200, 540, 220);
      if (nt) { const r = dice(5); for (let i = 0; i < 50; i++) star(c, 280 + r() * 480 | 0, 225 + r() * 80 | 0, r() * 1.6 | 0); }
      cloud(c, X - 90 + Math.sin(t * .1) * 40, 282, .6, nt ? .8 : 0); cloud(c, X + 130, 270, .4, nt ? .8 : 0);
      const mb = bump('moon') * 5, mx = X + 46, my = 288 - mb; oval(c, mx, my, 17); ink(c, nt ? 255 : 245, 2.4); within(c, () => oval(c, mx, my, 17), () => { oval(c, mx + 9, my - 5, 15); ink(c, nt ? 30 : 110, 2); });
      curve(c, [[250, 420], [260, 336], [370, 316], [480, 334], [600, 312], [700, 330], [790, 322], [800, 420]]); ink(c, nt ? 50 : 175, 2);
      curve(c, [[250, 430], [260, 352], [420, 342], [600, 352], [790, 342], [800, 430]]); ink(c, nt ? 80 : 250, 2);
      for (const [x, s] of [[640, 1], [656, .7], [352, .9]]) { curve(c, [[x, 350 - 34 * s], [x + 6 * s, 340], [x, 350], [x - 6 * s, 340]]); ink(c, 20, 1.5); }
    });
    opening(c); ink(c, null, 6);
  }
  function tooth(c, x, y, w, h, up, press, gold) {
    const s = up ? -1 : 1; y += press * 7 * s;
    curve(c, [[x - w / 2 + 1, y + s * 3], [x - w / 4, y - s * 1], [x + w / 4, y - s * 1], [x + w / 2 - 1, y + s * 3], [x + w / 2 - 2, y + s * h * .75], [x + w * .2, y + s * h], [x - w * .2, y + s * h], [x - w / 2 + 2, y + s * h * .75]]);
    ink(c, gold ? fade(c, x - w / 2, 0, x + w / 2, 0, [0, 150], [.4, 235], [1, 40]) : press ? 150 : fade(c, x - w / 2, 0, x + w / 2, 0, [0, 255], [.65, 255], [1, 175]), 2.4);
  }
  const curveTail = c => { c.bezierCurveTo(X + 250, 440, X + 180, 492, X, 494); c.bezierCurveTo(X - 180, 492, X - 250, 440, teeth[0].x - TW, 372); c.closePath(); };
  const hit = (id, note) => { play(id, .35); Sound.key(note); };
  const strike = note => { const w = teeth.find(t => t.note === note), b = gaps.find(g => g.note === note); if (w) play('t' + w.i, .35); if (b) play('g' + b.i, .35); Sound.key(note, { vol: .16 }); };

  // The uvula is drawn once, hanging straight, then put down a row at a time so it can bend.
  let straight = null;
  const dangle = () => {
    if (!straight) { straight = document.createElement('canvas'); straight.width = 100; straight.height = 172; const c = straight.getContext('2d'); at(c, 50, 6, 0, 1.3, () => { curve(c, [[-26, 0], [-11, 52], [-8, 76], [-17, 96], [-11, 116], [0, 121], [11, 116], [17, 96], [8, 76], [11, 52], [26, 0]]); ink(c, fade(c, -18, 0, 18, 0, [0, 245], [.6, 170], [1, 50]), 3); }); }
    return straight;
  };

  const S = Scenes.mouth = {
    span: [176, 520], look: X, playable: true,
    enter() { if (!this.met) { this.met = true; say('I play a little piano.', 5); } },
    draw(c, t) {
      backdrop('mouth', cave); out(c, t);
      for (const u of uppers) { const s = 1 - Math.abs(u.i - 6) * .035; tooth(c, u.x, u.y + 28, 35 * s, 46, true, bump('u' + u.i), u.i === 9); }
      const gleam = Math.max(bump('u9'), (t % 4) < .5 ? Math.sin((t % 4) / .5 * Math.PI) * .75 : 0);   // the gold one twinkles
      if (gleam > .1) { const u = uppers[9], R = 15 * gleam, p = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? R * .2 : R; p.push([u.x - 2 + Math.sin(a) * d, u.y + 4 - Math.cos(a) * d]); } poly(c, p); ink(c, null, 4.5); ink(c, PAPER, 1, PAPER); }
      for (const k of teeth) tooth(c, k.x, k.y, TW, 58, false, bump('t' + k.i));
      for (const g of gaps) { const p = bump('g' + g.i) * 6; c.beginPath(); c.roundRect(g.x - 8, g.y + p, 16, 29, 5); ink(c, fade(c, g.x - 8, 0, g.x + 8, 0, [0, 70], [1, 0]), 2.4); line(c, [[g.x - 4, g.y + 5 + p], [g.x - 4, g.y + 20 + p]], 1.6, PAPER); }
      // gum in front of the roots
      c.beginPath(); c.moveTo(teeth[0].x - TW, 372); for (const k of teeth) c.quadraticCurveTo(k.x, k.y + 64, k.x + TW / 2, k.y + 40 - (k.i - 6) * .5); c.lineTo(teeth[N - 1].x + TW, 372); curveTail(c); ink(c, fade(c, 0, 400, 0, 490, [0, 215], [1, 70]), 2.6);
      // tongue, with someone on it
      const wag = bump('lick') * 20, wob = Math.sin(t * 1.1) * 3;
      curve(c, [[X - 196, 720], [X - 176, 560], [X - 110, 490 - wag + wob], [X - 20, 478 - wag], [X, 484 - wag], [X + 20, 478 - wag], [X + 110, 490 - wag - wob], [X + 176, 560], [X + 196, 720]]); ink(c, glow(c, X - 40, 520, 10, 230, grey(235), grey(70)), 3);
      curve(c, [[X, 486 - wag], [X + 4, 540 - wag * .5], [X - 2, 690]], false); ink(c, null, 3); const r = dice(2); for (let i = 0; i < 70; i++) { oval(c, X + (r() - .5) * 270, 505 + r() * 150 - wag * .7, 2.2, 1.4); ink(c, i % 2 ? 110 : 255, .8); }
      const d = bump('lick'); thought(c, X + 78, 516 - wag - d * 34, 1.15, { look: [clamp((G.mouse.x - 600) / 150, -1, 1), clamp((G.mouse.y - 480) / 100, -1, 1)], arms: d ? [-1.2, -1.2] : [.2 + Math.sin(t * 3) * .3, .2 + Math.cos(t * 3) * .3], mouth: d ? 'o' : 'smile', seed: 7 });
      // uvula
      const u = prog('bell'), sw = u < 0 ? Math.sin(t * .9) * .03 : Math.sin(u * 26) * .2 * (1 - u);   // it bends, so the top stays put and the end swings
      for (let y = 0; y < 172; y++) c.drawImage(dangle(), 0, y, 100, 1, X - 50 - sw * y * y / 130, 62 + y, 100, 1);
      // ladder up
      ladder(c, 262, 480, 262, 60, 24, 20); plate(c, 'EYES', 262, 496);
    },
    key(e) {
      if (e.repeat) return; const a = 'asdfghjkl;\''.indexOf(e.key), b = { w: 0, e: 1, t: 3, y: 4, u: 5, o: 7, p: 8 }[e.key];
      if (a >= 0) { hit('t' + a, midi(a)); dirty = true; } else if (b != null) { const g = gaps.find(g => g.i === b); if (g) { hit('g' + b, g.note); dirty = true; } }
    },
  };
  const NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
  const up = { name: 'Climb up behind the eyes', box: [244, 60, 36, 446], act: s => go('eyes', { box: [244, 120, 36, 40] }) };
  S.spots = [
    { name: 'Uvula. Ring it for a tune', box: [X - 26, 90, 52, 142], act() { play('bell', 1.6); Sound.tone(520, 1.2, { type: 'sine', vol: .25 }); Sound.tone(1310, .8, { type: 'sine', vol: .1 }); perform(TUNE, 235, 700); } },
    up,
    ...gaps.map(g => ({ name: NAMES[g.note % 12] + ' tooth', keyed: true, box: [g.x - 9, g.y - 2, 18, 32], act: () => hit('g' + g.i, g.note) })),
    ...teeth.map(k => ({ name: NAMES[k.note % 12] + ' tooth', keyed: true, box: [k.x - TW / 2, k.y - 3, TW, 62], act: () => hit('t' + k.i, k.note) })),
    ...uppers.map(u => ({ name: u.i === 9 ? 'Gold tooth' : 'Upper tooth', keyed: true, box: [u.x - 17, u.y - 18, 34, 48], act() { play('u' + u.i, .35); if (u.i === 9) { Sound.tone(560, .35, { vol: .15 }); Sound.tone(845, .35, { vol: .12 }); } else Sound.key(48 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][u.i]); } })),
    { name: 'Tongue', box: [X - 170, 482, 340, 170], act() { play('lick', .6); Sound.boing(); Sound.squeak(1.1); } },
    { name: 'Moon', box: [X + 24, 264, 44, 46], act() { play('moon', .5); perform(MOON, 105, 60); say('<a href="https://www.youtube.com/watch?v=ZAzZ8xyLbyc" target="_blank" rel="noopener">The Moonlight Sonata, third movement.</a><br>With fingers, not teeth.', 12); } },
    { name: 'Go outside', box: [X - 200, 256, 400, 118], act: s => go('hill', s) },
  ];
}
