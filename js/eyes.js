// Behind the eyes, where the Thoughts work.
{
  const X = 520, WIN = [[X - 104, 238], [X + 104, 238]];
  const pane = (c, [x, y], g = 0) => curve(c, [[x - 84 - g, y + 8], [x - 52, y - 38 - g], [x + 4, y - 52 - g], [x + 56, y - 36 - g], [x + 84 + g, y + 8], [x + 48, y + 38 + g], [x - 4, y + 46 + g], [x - 52, y + 36 + g]]);

  function room(c) {
    const r = dice(3);
    c.fillStyle = glow(c, X, 260, 60, 520, grey(120), grey(0)); c.fillRect(0, 0, 1040, 680);
    // folds of the walls
    for (let i = 0; i < 46; i++) {
      let x = r() * 1040, y = r() * 390, a = r() * TAU; const p = [[x, y]];
      for (let k = 0; k < 9; k++) { a += (r() - .5) * 2.4; x += Math.cos(a) * 17; y += Math.sin(a) * 12; p.push([x, y]); }
      curve(c, p, false); ink(c, null, 9, 0); curve(c, p.map(([a, b]) => [a - 1, b - 2]), false); ink(c, null, 3, 95 + r() * 60);
    }
    // floor
    curve(c, [[-40, 720], [-40, 412], [200, 398], [520, 392], [840, 398], [1080, 412], [1080, 720]]); 
    poly(c, [[0, 402], [260, 394], [520, 391], [780, 394], [1040, 402], [1040, 680], [0, 680]]); ink(c, fade(c, 0, 392, 0, 660, [0, 150], [.4, 90], [1, 10]), 3);
    for (let i = -13; i <= 13; i++) line(c, [[X + i * 42, 391 + Math.abs(i) * .8], [X + i * 125, 690]], 1.6, 20);
    for (const y of [408, 432, 468, 520, 592]) line(c, [[0, y + 6], [520, y], [1040, y + 6]], 1.4, 20);
    // light from the eyes
    for (const [x, s] of [[X - 118, -1], [X + 118, 1]]) { c.save(); c.globalAlpha = .75; curve(c, [[x - 70, 420], [x, 408], [x + 70, 420], [x + 92 + s * 20, 456], [x + s * 24, 474], [x - 92 + s * 20, 456]]); ink(c, 255, 0); c.restore(); }
    // window frames
    for (const w of WIN) { pane(c, w, 13); ink(c, 20, 0); pane(c, w, 9); ink(c, fade(c, 0, w[1] - 60, 0, w[1] + 60, [0, 255], [1, 110]), 3); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; oval(c, w[0] + Math.cos(a) * 88, w[1] - 2 + Math.sin(a) * 52, 1.8); ink(c, INK, 0); } }
    // ear door, far left
    c.beginPath(); c.moveTo(212, 404); c.lineTo(212, 312); c.arc(246, 312, 34, Math.PI, 0); c.lineTo(280, 404); c.closePath(); ink(c, 235, 5);
    c.beginPath(); c.moveTo(220, 402); c.lineTo(220, 314); c.arc(246, 314, 26, Math.PI, 0); c.lineTo(272, 402); c.closePath(); ink(c, fade(c, 220, 0, 272, 0, [0, 190], [1, 90]), 2);
    for (const k of [233, 246, 259]) line(c, [[k, 292], [k, 402]], 1.4); oval(c, 265, 356, 3); ink(c, PAPER, 1.5);
    plate(c, 'EAR', 246, 264);
    // shelf
    box(c, 190, 236, 116, 9); ink(c, 220, 2.4); for (const x of [202, 286]) { poly(c, [[x, 245], [x + 9, 245], [x, 258]]); ink(c, 120, 2); }
    for (const y of [298, 368]) { box(c, 756, y, 126, 9); ink(c, 220, 2.4); for (const x of [772, 862]) { poly(c, [[x, y + 9], [x + 9, y + 9], [x, y + 22]]); ink(c, 120, 2); } }
    // hatch at the top
    oval(c, X, 158, 34, 12); ink(c, 0, 4, 230);
  }
  function outside(c, w, t) {
    within(c, () => pane(c, w), () => {
      const nt = G.night, px = -(G.mouse.x - X) * .03;
      c.fillStyle = nt ? fade(c, 0, 180, 0, 270, [0, 0], [1, 70]) : fade(c, 0, 180, 0, 250, [0, 170], [1, 255]); c.fillRect(300, 170, 440, 130);
      if (nt) { const r = dice(8); for (let i = 0; i < 40; i++) star(c, 320 + r() * 400 | 0, 185 + r() * 50 | 0, r() * 1.6 | 0); }
      c.save(); c.translate(px, 0);
      oval(c, X + 128, 212, 11); ink(c, PAPER, nt ? 0 : 2);
      cloud(c, X - 130 + Math.sin(t * .1) * 24, 212, .42, nt ? .8 : 0);
      curve(c, [[280, 330], [300, 256], [380, 242], [470, 258], [560, 246], [650, 238], [760, 258], [780, 330]]); ink(c, nt ? 50 : 170, 2);
      curve(c, [[280, 340], [300, 270], [420, 260], [540, 270], [660, 260], [760, 272], [780, 340]]); ink(c, nt ? 80 : 250, 2);
      const sx = 330 + (t * 9) % 420; for (const k of [-4, 4]) line(c, [[sx + k, 268], [sx + k, 274]], 1.6); oval(c, sx, 265, 8, 5.5); ink(c, PAPER, 1.8); oval(c, sx + 8, 264, 3.4, 2.6); ink(c, INK, 0);
      c.restore();
      const auto = (t % 5.3) > 5.12 ? 1 : 0, bl = Math.max(auto, Math.min(1, bump('blink') * 1.8));
      if (bl) {   // eyelids: two curved edges that meet, with creases so they read as skin and not as wall
        const edge = (y, dip) => { c.moveTo(w[0] - 100, y); c.quadraticCurveTo(w[0], y + dip, w[0] + 100, y); };
        const lid = (y, far, v) => { c.beginPath(); edge(y, 30 * bl); c.lineTo(w[0] + 100, far); c.lineTo(w[0] - 100, far); c.closePath(); ink(c, v, 4); };
        lid(w[1] + 58 - 60 * bl, w[1] + 90, 150); lid(w[1] - 62 + 60 * bl, w[1] - 90, 190);
        for (const k of [11, 21]) { c.beginPath(); edge(w[1] - 62 + 60 * bl - k, 30 * bl - k * .8); ink(c, null, 1.6, 90); }
      }
    });
    pane(c, w); ink(c, null, 3);
  }
  function lever(c, x, y, id) {
    const a = -.5 + bump(id) * .85;
    at(c, x, y, a, 1, () => { line(c, [[0, 0], [0, -32]], 6); line(c, [[0, 0], [0, -32]], 2, PAPER); oval(c, 0, -34, 6); ink(c, PAPER, 2); });
    box(c, x - 19, y - 3, 38, 8); ink(c, 60, 2);
  }
  // Someone on the television: a few whole dots, so the dance can be followed.
  function dancer(c, x, y, [l, r], duck, step) {
    const d = duck ? 5 : 0;
    for (const [s, up] of [[-1, l], [1, r]]) { line(c, [[x + s * 2, y - 7], [x + s * (step === s > 0 ? 5 : 2), y]], 2); line(c, up ? [[x + s * 3, y - 10 + d], [x + s * 6, y - 12 + d], [x + s * 6, y - 25 + d]] : [[x + s * 3, y - 10 + d], [x + s * 7, y - 8 + d], [x + s * 6, y - 3 + d]], 2); }
    c.beginPath(); c.roundRect(x - 4, y - 19 + d, 8, 14 - d, 3); ink(c, PAPER, 2);
    c.fillStyle = INK; c.fillRect(x - 4, y - 22 + d, 8, 5); c.fillRect(x - 3, y - 15 + d, 2, 2); c.fillRect(x + 1, y - 15 + d, 2, 2);
  }
  const vineLen = t => (t % 6) / 6;
  // The ear door, open. The frame stays as it is in the room; the doorway shows the
  // hill outside and the top of the ladder, and the door has swung in to the left.
  const openDoor = c => {
    const hole = () => { c.beginPath(); c.moveTo(220, 402); c.lineTo(220, 314); c.arc(246, 314, 26, Math.PI, 0); c.lineTo(272, 402); c.closePath(); };
    within(c, hole, () => {
      box(c, 218, 286, 56, 118); ink(c, G.night ? 0 : fade(c, 0, 288, 0, 370, [0, 190], [1, 250]), 0);
      if (G.night) for (const [x, y] of [[236, 304], [258, 318], [244, 336], [265, 346]]) { box(c, x, y, 2, 2); ink(c, PAPER, 0); }
      curve(c, [[210, 372], [232, 362], [256, 358], [284, 366], [284, 420], [210, 420]]); ink(c, G.night ? 50 : 215, 2, G.night ? 150 : INK);
      for (const x of [240, 260]) line(c, [[x, 378], [x, 404]], 5); for (const x of [240, 260]) line(c, [[x, 378], [x, 404]], 2, PAPER);
      line(c, [[240, 390], [260, 390]], 5); line(c, [[240, 390], [260, 390]], 2, PAPER);
    });
    hole(); ink(c, null, 2);
    c.beginPath(); c.moveTo(220, 402); c.lineTo(220, 312); c.bezierCurveTo(219, 296, 212, 284, 205, 284); c.bezierCurveTo(198, 284, 194, 296, 194, 314); c.lineTo(194, 411); c.closePath(); ink(c, fade(c, 194, 0, 220, 0, [0, 190], [1, 90]), 2.4);
    line(c, [[203, 287], [203, 407]], 1.4); line(c, [[212, 290], [212, 404]], 1.4); oval(c, 198.5, 358, 2.2, 3); ink(c, PAPER, 1.5);
  };
  const S = Scenes.eyes = {
    span: [150, 498], look: X,
    enter() { if (!this.met) { this.met = true; say('This is where I sit.', 5); } },
    draw(c, t) {
      backdrop('eyes', room);
      WIN.forEach(w => outside(c, w, t));
      if (G.hover?.ear) openDoor(c);
      const J = bump('ACHOO') * 18, look = [clamp((G.mouse.x - X) / 200, -1, 1), clamp((G.mouse.y - 380) / 150, -1, 1)];
      ladder(c, X, 396, X, 152, 22, 15);
      // hole to the mouth
      oval(c, 388, 470, 42, 12); ink(c, 0, 4, 235); ladder(c, 388, 476, 388, 418, 22, 5);
      plate(c, 'MOUTH', 388, 407);
      // vine
      const L = vineLen(t), n = 24, p = []; for (let i = 0; i <= n * L; i++) { const q = i / n; p.push([790 + Math.sin(q * 11) * 13 * q + q * 14, 282 - q * 118]); }
      if (p.length > 1) { curve(c, p, false); ink(c, null, 5); curve(c, p, false); ink(c, null, 2, PAPER); p.forEach(([x, y], i) => { if (i % 3 === 2) { const s = i % 2 ? 1 : -1; oval(c, x + s * 8, y - 3, 7, 4, -s * .5); ink(c, i % 4 ? 210 : 130, 1.6); } }); }
      poly(c, [[776, 278], [804, 278], [800, 298], [780, 298]]); ink(c, fade(c, 776, 0, 804, 0, [0, 255], [1, 90]), 2.4);
      // a very small room
      at(c, 846, 294 - bump('room') * 10, 0, 1, () => {
        poly(c, [[0, -44], [25, -32], [0, -20], [-25, -32]]); 
        poly(c, [[-25, -30], [0, -43], [0, -16], [-25, -3]]); ink(c, 225, 2); poly(c, [[25, -30], [0, -43], [0, -16], [25, -3]]); ink(c, 130, 2); poly(c, [[-25, -3], [0, -16], [25, -3], [0, 10]]); ink(c, 250, 2);
        poly(c, [[-17, -24], [-8, -29], [-8, -19], [-17, -14]]); ink(c, 90, 1.5); box(c, 4, -11, 8, 7); ink(c, 60, 1.5); line(c, [[-6, 0], [-6, -9]], 1.5); poly(c, [[-11, -8], [-1, -8], [-4, -14], [-8, -14]]); ink(c, PAPER, 1.5);
      });
      // Camp PALS, on a shelf of its own
      c.save(); c.translate(248, 236); c.scale(.74, .74); c.translate(-246, -495);
      const cheer = bump('pals');
      const pw = Math.sin(t * 4) * 2; poly(c, [[246, 398], [216, 406 + pw], [246, 415]]); ink(c, PAPER, 3); line(c, [[246, 428], [246, 398]], 6); line(c, [[246, 428], [246, 398]], 2.6, PAPER);
      poly(c, [[246, 428], [300, 490], [192, 490]]); ink(c, fade(c, 192, 0, 300, 0, [0, 255], [1, 175]), 3);
      poly(c, [[246, 428], [262, 490], [230, 490]]); ink(c, 20, 2);
      thought(c, 206, 496 - cheer * 14, .8, { mouth: 'smile', arms: [cheer ? -1.1 : .4, -.5], seed: 13, plain: true });
      thought(c, 288, 496 - cheer * 18, .9, { mouth: 'smile', arms: [-.5, cheer ? -1.1 : .4], seed: 17, plain: true });
      c.restore();
      // a jar of pin-back buttons
      const jb = bump('jar') * 12;
      c.beginPath(); c.roundRect(786, 322, 62, 44, 8); ink(c, 245, 2.6);
      const bt = dice(19); for (let i = 0; i < 15; i++) { const x = 796 + (i % 5) * 10.5 + bt() * 3, y = 359 - Math.floor(i / 5) * 11 - bt() * 2 - (i > 9 ? jb * (.6 + i * 7 % 5 * .12) : 0); oval(c, x, y, 6.4); ink(c, [255, 40, 150][i % 3], 1.8); if (i % 3 === 0) { c.fillStyle = INK; c.fillRect(x - 3, y - 2, 2, 2); c.fillRect(x + 1, y - 2, 2, 2); c.fillRect(x - 2, y + 2, 4, 1); } else if (i % 3 === 1) { oval(c, x, y, 2); ink(c, PAPER, 0); } else line(c, [[x - 3, y], [x + 3, y]], 1.6, PAPER); }
      at(c, 817, 320.5 - jb * .8, -jb * .006, 1, () => { box(c, -35, -3.5, 70, 7); ink(c, 120, 2.4); });   // the lid hops too
      // television: four Thoughts who have rehearsed
      const beat = t * (prog('tv') >= 0 ? 7 : 3.4);
      line(c, [[806, 404], [792, 386]], 3, PAPER); line(c, [[812, 404], [828, 384]], 3, PAPER);
      for (const k of [780, 840]) line(c, [[k, 470], [k + (k < 800 ? -4 : 4), 480]], 5);
      c.beginPath(); c.roundRect(764, 404, 94, 68, 7); ink(c, fade(c, 764, 0, 858, 0, [0, 235], [1, 110]), 3);
      const screen = () => { c.beginPath(); c.roundRect(771, 411, 64, 53, 9); };
      screen(); ink(c, 255, 2.6);
      within(c, screen, () => { line(c, [[765, 452], [840, 452]], 1.6); const turn = Math.floor(beat / 4) % 3;
        for (let i = 0; i < 4; i++) { const up = Math.sin(beat) > 0; dancer(c, 780 + i * 16 + Math.round(Math.sin(beat * .5) * 3), 460 - (i % 2) * 2, turn === 0 ? [up, up] : turn === 1 ? [up, !up] : [i % 2 > 0, i % 2 > 0], turn === 2 && up === i % 2 > 0, up); } });
      for (const y of [422, 436]) { oval(c, 846, y, 4); ink(c, PAPER, 1.8); } for (const y of [449, 454, 459]) line(c, [[842, y], [851, y]], 1.4);
      // toy box
      const o = prog('toys'), lid = o < 0 ? 0 : Math.min(1, Math.sin(o * Math.PI) * 3);
      if (lid) {   // the lid stands up at the back, the toys come out of the dark inside, and drop back in
        poly(c, [[664, 426], [738, 426], [744, 426 - 24 * lid], [658, 426 - 24 * lid]]); ink(c, 235, 3);
        poly(c, [[662, 434], [740, 434], [736, 425], [666, 425]]); ink(c, INK, 3);
      }
      if (o >= 0) [['ball', -34], ['fish', 0], ['horn', 34]].forEach(([k, dx], i) => { const q = clamp(o * 1.3 - i * .06), up = Math.sin(q * Math.PI), x = 701 + dx * (.55 + up * .6), y = 456 - up * (126 + i * 10);
        if (up > 0) at(c, x, y, q * TAU, 1, () => { if (k === 'ball') { oval(c, 0, 0, 11); ink(c, PAPER, 2); c.beginPath(); c.arc(0, 0, 11, 0, Math.PI); c.closePath(); ink(c, 70, 1); } else if (k === 'fish') { oval(c, 0, 0, 13, 8); ink(c, 200, 2); poly(c, [[11, 0], [21, -8], [21, 8]]); ink(c, 120, 2); oval(c, -6, -2, 1.6); ink(c, INK, 0); } else { poly(c, [[-14, -2], [6, -3], [15, -10], [15, 10], [6, 3], [-14, 2]]); ink(c, PAPER, 2); } }); });
      box(c, 662, 432, 78, 42); ink(c, fade(c, 662, 0, 740, 0, [0, 255], [1, 150]), 3); words(c, 'THINGS', 701, 454, 20);
      if (!lid) { box(c, 657, 422, 88, 11); ink(c, 235, 3); }
      // desk and pilot
      thought(c, X + 50, 436 - J, 1.25, { look, arms: [bump('BLINK') || bump('ACHOO') ? -.9 : .3, .2 + Math.sin(t * 7) * .15], mouth: J ? 'o' : bump('pilot') ? 'smile' : 'flat', squash: bump('pilot') });
      poly(c, [[440, 432], [640, 432], [652, 452], [428, 452]]); ink(c, 235, 3); box(c, 434, 452, 212, 42); ink(c, fade(c, 0, 452, 0, 494, [0, 170], [1, 60]), 3);
      for (let i = 0; i < 9; i++) { oval(c, 566 + i % 5 * 16 + (i > 4 ? 8 : 0), i > 4 ? 478 : 462, 4); ink(c, Math.sin(t * 3 + i * 2.3) > .2 ? 255 : 0, 1.5); }
      lever(c, 466, 438, 'BLINK'); lever(c, 522, 438, 'ACHOO');
      plate(c, 'BLINK', 466, 468); plate(c, 'SNEEZE', 522, 468);
      // hammock
      const sw = Math.sin(t * 1.3) * 3; for (const [x, e] of [[292, 309], [376, 359]]) { line(c, [[x, 330], [e + sw, 370]], 2, PAPER); oval(c, x, 329, 3.4); ink(c, PAPER, 2); }
      const wk = prog('nap'); at(c, 334 + sw, 392 - J - (wk >= 0 ? Math.sin(wk * Math.PI) * 7 : 0), 0, 1, () => thought(c, 0, 0, .85, { shut: wk < 0, mouth: wk >= 0 ? 'smile' : 'flat', arms: wk >= 0 ? [-1.1, -1.1] : [.9, .9], seed: 5 }));
      curve(c, [[308 + sw, 368], [334 + sw, 382], [360 + sw, 368], [354 + sw, 390], [334 + sw, 399], [314 + sw, 390]]); ink(c, 210, 2.4); for (const k of [-12, 0, 12]) line(c, [[334 + sw + k, 379], [334 + sw + k * .8, 397]], 1.2);
      if (wk >= 0) { oval(c, 334 + sw, 314, 11); ink(c, PAPER, 2); box(c, 329 + sw, 324, 10, 6); ink(c, 120, 2); for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; line(c, [[334 + sw + Math.cos(a) * 16, 314 + Math.sin(a) * 16], [334 + sw + Math.cos(a) * 23, 314 + Math.sin(a) * 23]], 2, PAPER); } }
      else { const q = (t * .4) % 1; words(c, 'Z', 352 + q * 12, 345 - q * 26, 20, PAPER); }
    },
  };
  const hole = { name: 'Slide down to the mouth', box: [346, 396, 84, 90], act: s => go('mouth', s) };
  const IDEAS = ['A piano, but edible.', 'What if hats had pockets?', 'Socks. Just the one.', 'A door for the other door.', 'Soup you can lend people.', 'A smaller moon, for indoors.']; let idea = 0;
  S.spots = [
    { name: 'Blink lever', box: [446, 396, 40, 60], act() { play('BLINK', .5); play('blink', .5); Sound.clunk(); } },
    { name: 'Sneeze lever', box: [500, 396, 42, 60], act() { play('ACHOO', .9); play('blink', .9); G.shake = .5; Sound.clunk(); Sound.noise(.6, { f: 700, to: 200, vol: .7, at: .12 }); } },
    { name: 'The Thought at the controls', box: [544, 376, 48, 56], act() { play('pilot', .5); Sound.squeak(1); say('By day we work on AI at Meta.'); } },
    { name: 'Climb up to the hair', box: [500, 140, 40, 250], act: s => go('hair', { box: [500, 145, 40, 24] }) },
    { name: 'Nap', box: [300, 340, 68, 64], act() { if (prog('nap') >= 0) return; play('nap', 3); Sound.squeak(1.3); Sound.tone(1200, .5, { type: 'sine', vol: .15, at: .25 }); say('New idea: ' + IDEAS[idea++ % IDEAS.length], 4); } },
    hole,
    { name: 'Back out through the ear', ear: true, box: [208, 276, 76, 130], act: s => go('hill', s) },
    { name: 'A vine', box: [768, 160, 48, 138], act() { Sound.tone(200, .6, { to: 900, type: 'triangle', vol: .15 }); say('It’s a vine. It lasts six seconds.<br>I used to look after it.'); } },
    { name: 'A very small room', box: [818, 246, 58, 62], act() { play('room', .4); Sound.pop(); say('We made an app called <a href="https://rooms.xyz">Rooms</a>.<br>People filled it with little rooms like this one.', 9); } },
    { name: 'Camp PALS', box: [192, 168, 112, 78], act() { play('pals', .7); Sound.squeak(1.1); Sound.squeak(.9); say('I helped start <a href="https://www.palsprograms.org/" target="_blank" rel="noopener">PALS</a>, camps where people with and without Down syndrome become friends.', 10); } },
    { name: 'Jar of buttons', box: [782, 314, 70, 54], act() { play('jar', .5); for (let i = 0; i < 6; i++) Sound.tone(1400 + i * 130, .05, { type: 'triangle', vol: .14, at: i * .05 }); say('I used to sell custom buttons.<br><a href="https://www.youtube.com/watch?v=RDWPanrYkqM" target="_blank" rel="noopener">It made the news.</a>', 10); } },
    { name: 'Television', box: [762, 384, 98, 96], act() { play('tv', 3); [0, 0, 7, 0, 3, 5, 0, 7].forEach((n, i) => { Sound.tone(110 * 2 ** (n / 12), .14, { vol: .1, at: i * .17 }); Sound.noise(.04, { f: i % 2 ? 1800 : 300, vol: .3, at: i * .17 }); }); say('In college, we learned <a href="https://www.youtube.com/watch?v=vKtLIpz8tWY" target="_blank" rel="noopener">the OK Go dance</a>.', 10); } },
    { name: 'Box of things', box: [654, 418, 94, 58], act() { if (prog('toys') >= 0) return; play('toys', 1.9); Sound.clunk(); [0, .1, .2].forEach((a, i) => Sound.tone(400 + i * 130, .5, { to: 1000 + i * 200, type: 'sine', vol: .15, at: a })); say('I started a company that makes <a href="https://things.inc">Things</a>.', 9); } },
    ...WIN.map(([x, y], i) => ({ name: i ? 'Right eye window' : 'Left eye window', box: [x - 80, y - 48, 160, 92], act() { play('blink', .4); Sound.pop(); } })),
  ];
}
