// The hill, with Jason on it.
{
  const X = 520;
  // Three ways of drawing Jason. Pick one by setting Head.style.
  // size: how big the head stands. shade: how much shadow is on the skin. beard: how many hairs.
  // locks, thick: how many strands of hair and how bold. wild: 1 pushes his features further.
  const STYLES = {
    engraved:   { size: .815, shade: 1,   beard: 1,   locks: 400, thick: 1,   wild: 0 },
    ink:        { size: .815, shade: .22, beard: 0,   locks: 70,  thick: 2.9, wild: 0 },
    caricature: { size: .745, shade: .8,  beard: .8,  locks: 230, thick: 1.5, wild: 1 },
  };
  let look = STYLES.engraved, SIZE = look.size;
  // The face is measured from Jason's portrait. F turns a place in that photo into a place here.
  const F = ([x, y]) => {
    if (look.wild) {
      const up = clamp((300 - y) / 240), low = clamp((y - 470) / 210);
      x = 1200 + (x - 1200) * (1 + up * .2 - low * .1); y -= up ** 1.2 * 62;
    }
    return [X + (x - 1200) * .53, 440 + (y - 685) * .53];
  }, FF = p => p.map(F);
  const JAW = [[1029, 430], [1031, 500], [1050, 548], [1080, 600], [1113, 640], [1150, 671], [1200, 686], [1248, 676], [1292, 645], [1330, 600], [1354, 550], [1372, 500], [1376, 430]];
  const faceShape = c => curve(c, FF([[1032, 230], [1029, 330], ...JAW, [1374, 330], [1362, 230], [1290, 150], [1100, 150]]));
  const HAIR = [[1030, 490], [1020, 430], [1012, 375], [1000, 335], [993, 285], [990, 258], [966, 236], [982, 200], [978, 158], [1006, 112], [1040, 76], [1085, 50], [1135, 33], [1190, 25], [1245, 36], [1295, 55], [1340, 92], [1378, 130], [1402, 172], [1413, 228], [1421, 280], [1412, 332], [1398, 374], [1391, 430], [1378, 492], [1374, 440], [1377, 380], [1370, 312], [1360, 268], [1352, 228], [1330, 214], [1300, 234], [1256, 246], [1214, 238], [1176, 250], [1138, 264], [1104, 284], [1068, 298], [1046, 308], [1034, 340], [1030, 400]];
  const hairShape = c => curve(c, FF(HAIR));
  function hair(c, dark) {
    const r = dice(12), lit = v => clamp(v - dark, 12, 255);
    hairShape(c); ink(c, 14, 2);
    // One loose, wavy lock. They sweep away from the crown and curl at the end.
    const lock = (x, y, len, w, col) => {
      let a = Math.atan2(y - 40, x - 1215) + (r() - .5) * 1.5; const bend = (r() < .5 ? -1 : 1) * (.03 + r() * .085), p = [[x, y]];
      for (let k = 1; k < 11; k++) { a += bend * (.5 + k * .32); x += Math.cos(a) * len / 10; y += Math.sin(a) * len / 10; p.push([x, y]); }
      curve(c, FF(p), false); ink(c, null, w, col);
    };
    within(c, () => hairShape(c), () => {
      for (let i = 0; i < look.locks; i++) {
        const x = 965 + r() * 460, y = 20 + (i / look.locks) * 300 + r() * 40, light = clamp(1.15 - Math.hypot(x - 1110, y - 90) / 330) * (.45 + r() * .75);
        lock(x, y, 70 + r() * 80, 5 * look.thick, 8); lock(x, y, 64 + r() * 80, 2 * look.thick, lit(50 + light * 175));
      }
      for (const [x0, x1] of [[998, 1028], [1378, 1412]]) for (let i = 0; i < 46; i++) { const x = lerp(x0, x1, r()), y = 290 + r() * 170; line(c, FF([[x, y], [x + (r() - .5) * 8, y + 26]]), 1.5, lit(i % 2 ? 110 : 20)); }
    });
    // flyaways over the top, and the fringe curling on to the forehead
    for (let i = 0; i < 74; i++) { const t = r(), [x, y] = HAIR[5 + Math.floor(t * 15)]; lock(x + (r() - .5) * 46, y + (r() - .5) * 20 + 6, 26 + r() * 34, 1.5, INK); }
    for (let i = 0; i < 46; i++) { const t = r(), x = 1046 + t * 262, y = (t < .5 ? lerp(296, 240, t * 2) : 236) + r() * 8 - 8, d = r() < .5 ? 1 : -1, q = 7 + r() * 9, p = []; for (let k = 0; k < 9; k++) { const a = k * .55; p.push([x + d * (1 - Math.cos(a)) * q, y + Math.sin(a) * q * 1.3 + k * 1.1]); } curve(c, FF(p), false); ink(c, null, 1.6); }
  }

  function paint(c, night) {
    const r = dice(4), n = v => night ? v * .32 : v;
    // sky
    c.fillStyle = night ? fade(c, 0, 0, 0, 420, [0, 0], [.5, 8], [1, 95]) : fade(c, 0, 0, 0, 400, [0, 70], [.35, 150], [.8, 245], [1, 255]);
    c.fillRect(0, 0, 1040, 680);
    if (night) for (let i = 0; i < 150; i++) star(c, r() * 1040 | 0, r() * 330 | 0, r() < .15 ? 2 : r() < .4 ? 1 : 0);
    // far hills, each a different weave
    const hill = (pts, a, b, y0, y1) => { poly(c, [[-20, 700], [-20, pts[0][1]]]); curve(c, [[-60, 720], ...pts, [1100, 720]], false); c.closePath(); ink(c, fade(c, 0, y0, 0, y1, [0, n(a)], [1, n(b)]), 2); };
    hill([[-20, 372], [90, 330], [200, 356], [330, 322], [470, 360], [640, 336], [780, 318], [900, 350], [1060, 326]], 225, 150, 320, 400);
    hill([[-20, 400], [120, 378], [260, 398], [420, 380], [640, 392], [800, 366], [950, 390], [1060, 376]], 120, 215, 366, 440);
    for (const [x, y, s] of [[70, 392, 1], [92, 388, 1.3], [118, 386, .9], [836, 377, 1.2], [856, 380, .9], [940, 392, 1.4], [962, 392, 1], [250, 400, .8]]) { // cypress trees
      line(c, [[x, y], [x, y + 6 * s]], 2); curve(c, [[x, y - 34 * s], [x + 6 * s, y - 12 * s], [x + 4 * s, y + 1], [x - 4 * s, y + 1], [x - 6 * s, y - 12 * s]]); ink(c, fade(c, x - 6 * s, 0, x + 6 * s, 0, [0, n(130)], [.6, 10], [1, 0]), 1.6);
    }
    // near hill
    hill([[-20, 470], [150, 436], [330, 418], [520, 412], [700, 420], [890, 440], [1060, 474]], 255, 160, 410, 640);
    // path from the front up to the ladder
    curve(c, [[300, 700], [330, 610], [270, 556], [300, 505], [360, 470], [385, 446], [398, 446], [378, 476], [330, 512], [322, 550], [400, 606], [410, 700]]); ink(c, n(250), 2);
    for (let i = 0; i < 90; i++) { const x = r() * 1040, y = 455 + r() * 215; if (Math.abs(x - 345) > 75) tuft(c, x, y, 4 + r() * 6, r); }
  }

  function headStill(c, night) {
    const r = dice(9), n = v => night ? v * .55 : v;
    const hairs = (x, y, dx, dy, w = 1.5) => line(c, FF([[x, y], [x + dx, y + dy]]), w);
    // shadow on the grass
    oval(c, X + 70, 446, 170, 20); ink(c, night ? 10 : 110, 0);
    // ears: tall, set low, and they stick out a bit
    curve(c, FF([[1034, 372], [1010, 367], [991, 364], [983, 384], [991, 424], [1004, 470], [1019, 502], [1040, 512]])); ink(c, n(245), 2.6);
    curve(c, FF([[1372, 380], [1400, 372], [1424, 363], [1434, 382], [1425, 424], [1412, 470], [1396, 502], [1368, 512]])); ink(c, n(195), 2.6);
    curve(c, FF([[1396, 388], [1418, 380], [1416, 410], [1402, 436], [1406, 458], [1392, 482]]), false); ink(c, null, 2);
    faceShape(c); ink(c, n(look.beard ? 244 : 255), look.beard ? 3 : 4);
    within(c, () => faceShape(c), () => {
      const sh = (px, py, rx, ry, a) => { const [x, y] = F([px, py]); rx *= .53; ry *= .53; a *= look.shade; c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = glow(c, 0, 0, 0, rx, `rgba(0,0,0,${a})`, 'rgba(0,0,0,0)'); c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
      sh(1400, 420, 120, 330, .6); sh(1005, 430, 70, 260, .35);          // the sides turn away
      sh(1180, 268, 220, 58, .5);                                          // under the fringe
      sh(1160, 388, 34, 44, .5); sh(1238, 386, 36, 44, .55);                // either side of the bridge
      sh(1112, 420, 60, 22, .26); sh(1288, 418, 60, 22, .3);                // under the eyes
      sh(1244, 455, 26, 74, .42); sh(1154, 480, 18, 34, .28);               // side of the nose
      sh(1200, 520, 66, 24, .42); sh(1200, 606, 50, 16, .45);                // under the nose and lip
      sh(1200, 704, 190, 84, .55); sh(1060, 590, 74, 110, .42); sh(1342, 590, 78, 110, .46); sh(1200, 545, 104, 34, .38);
      if (look.shade < .5) { sh(1200, 700, 210, 130, 3); sh(1056, 580, 76, 130, 3); sh(1346, 580, 78, 130, 3); sh(1200, 534, 100, 32, 3.4); sh(1122, 580, 30, 60, 2); sh(1282, 580, 30, 60, 2); sh(1390, 420, 80, 320, .9); sh(1199, 622, 34, 40, 3.2); } // flat five o'clock shadow
      // beard shadow
      // jaw: dense along the edge, thinning up the cheek
      for (let i = 0; i < 640 * look.beard; i++) {
        const q = r() * (JAW.length - 1), k = Math.floor(q), a = JAW[k], b = JAW[Math.min(k + 1, JAW.length - 1)], jx = lerp(a[0], b[0], q - k), jy = lerp(a[1], b[1], q - k);
        const d = r() ** 2.4 * 62, vx = 1200 - jx, vy = 500 - jy, l = Math.hypot(vx, vy), x = jx + vx / l * d, y = jy + vy / l * d;
        if (y > 478 + d * .5) hairs(x, y, (x < 1200 ? 1 : -1) * r() * 7, 8 + r() * 9, d < 10 ? 1.7 : 1.2);
      }
      // a solid moustache under the loose hairs, so it holds together when it is small or dark
      if (look.beard) { curve(c, FF([[1200, 526], [1218, 519], [1246, 531], [1268, 548], [1276, 558], [1256, 555], [1236, 549], [1216, 545], [1200, 549], [1184, 545], [1164, 550], [1144, 557], [1124, 561], [1132, 550], [1154, 532], [1182, 519]])); c.fillStyle = `rgba(0,0,0,${night ? .62 : .35})`; c.fill(); }
      // moustache: full under the nose, running down past the corners of the mouth
      for (let i = 0; i < 190 * Math.min(1, look.beard * 1.1); i++) { const t = r() * 2 - 1, u = Math.abs(t), x = 1200 + t * 84, y = 517 + u ** 1.6 * 44 + r() * (30 - u * 8); hairs(x, y, t * 9, 9, u < .5 ? 1.5 : 1.15); }
      for (let i = 0; i < 36 * look.beard; i++) { const sd = i % 2 ? 1 : -1, y = 560 + r() * 74; hairs(1200 + sd * (84 + r() * 20 - (y - 560) * .1), y, sd * 2, 11, 1.2); }
      for (let i = 0; i < 34 * look.beard; i++) { const y = 608 + r() * 46; hairs(1199 + (r() - .5) * (40 - (y - 604) * .3), y, (r() - .5) * 5, 11, 1.6); }
    });
    // nose: soft bridge, round wings
    curve(c, FF([[1166, 462], [1154, 482], [1156, 502], [1170, 509], [1180, 504]]), false); ink(c, null, 1.8);
    curve(c, FF([[1232, 440], [1246, 474], [1247, 498], [1234, 509], [1222, 504]]), false); ink(c, null, 2.2);
    curve(c, FF([[1180, 505], [1200, 513], [1222, 505]]), false); ink(c, null, 2);
    for (const k of [-1, 1]) { const [x, y] = F([1201 + k * 23, 501]); oval(c, x, y, 5, 2.4, k * .25); ink(c, INK, 0); }
  }

  // The letters stand in the grass and each has a note.
  const GLYPH = { J: [[[.8, 0], [.8, .75], [.55, 1], [.2, .95], [.05, .72]]], A: [[[0, 1], [.5, 0], [1, 1]], [[.24, .7], [.76, .7]]], S: [[[.95, .15], [.55, 0], [.12, .12], [.1, .38], [.85, .58], [.92, .85], [.5, 1], [.05, .86]]], O: [[[.5, 0], [.95, .25], [.95, .75], [.5, 1], [.05, .75], [.05, .25], [.5, 0]]], N: [[[.05, 1], [.05, 0], [.95, 1], [.95, 0]]], T: [[[0, .02], [1, .02]], [[.5, 0], [.5, 1]]], F: [[[.95, .02], [.08, .02], [.08, 1]], [[.1, .5], [.75, .5]]] };
  const LETTERS = [...'JASON TOFF'].map((ch, i) => ({ ch, x: X - 134 + i * 28 - (i > 4 ? 8 : 0), note: [60, 62, 64, 67, 69, 0, 72, 69, 67, 64][i], i })).filter(l => l.ch !== ' ');
  function letters(c) {
    for (const l of LETTERS) {
      const h = bump('L' + l.i) * 26, y = 466 + Math.sin(l.i * 2.1) * 2;
      oval(c, l.x + 12, y + 32, 13 - h * .2, 3.5); ink(c, G.night ? 0 : 60, 0);
      at(c, l.x, y - h, Math.sin(l.i * 5) * .05, 1, () => {
        const go = (dx, dy, w, col) => { for (const s of GLYPH[l.ch]) line(c, s.map(([a, b]) => [a * 19 + 2 + dx, b * 28 + dy]), w, col); };
        for (let k = 4; k >= 0; k--) go(k, k, 9.6, INK); go(0, 0, 5.4, PAPER);
      });
    }
  }

  const BROWS = { '-1': [[1046, 378], [1054, 362], [1074, 348], [1104, 342], [1142, 349], [1178, 358], [1177, 369], [1140, 368], [1104, 363], [1072, 364]], 1: [[1220, 370], [1224, 356], [1260, 346], [1304, 335], [1332, 340], [1350, 360], [1358, 380], [1340, 364], [1314, 353], [1290, 359], [1254, 366]] };
  function eye(c, s, shutBy, t) {
    const [x, y] = F(s < 0 ? [1119, 388] : [1281, 385]); c.save(); if (look.wild) { c.translate(x, y); c.scale(1.24, 1.3); c.translate(-x, -y); }
    const wide = bump('brow') * .5 + bump('ah') * .35, open = 1 - shutBy;
    if (open > .12) {
      const top = 7.5 + wide * 4, shape = () => curve(c, [[x - 21, y + 5 - (s > 0 ? 1 : 0)], [x - 12, y - 4], [x - 1, y - top], [x + 11, y - 4.5], [x + 22, y + 5], [x + 10, y + 7.5], [x - 9, y + 7.5]]);
      shape(); ink(c, 250, 0);
      let dx = clamp((G.mouse.x - x) / 26, -8, 8), dy = clamp((G.mouse.y - y) / 50, -2, 3);
      if (!G.mouse.in) { dx = Math.sin(t * .5) * 5; dy = 0; }
      within(c, shape, () => { oval(c, x + dx, y + dy, 8.8); ink(c, glow(c, x + dx, y + dy + 4, 1, 10, grey(120), grey(5)), 1.5); oval(c, x + dx, y + dy, 4); ink(c, INK, 0); c.fillStyle = PAPER; c.fillRect(x + dx - 4, y + dy - 5, 3, 3); });
      shape(); ink(c, null, 1.3);
      curve(c, [[x - 23, y + 6], [x - 12, y - 4.5], [x - 1, y - top - .5], [x + 11, y - 5], [x + 23, y + 6]], false); ink(c, null, 3);
      curve(c, [[x - 17, y - 5], [x - 2, y - top - 5], [x + 14, y - 8], [x + 24, y + 1]], false); ink(c, null, 1.3);   // the crease
      curve(c, [[x - 12, y + 14], [x + 1, y + 16], [x + 14, y + 13]], false); ink(c, null, 1.2, 120);
    } else { curve(c, [[x - 21, y + 1], [x - 8, y + 7], [x + 8, y + 7], [x + 21, y + 1]], false); ink(c, null, 3.2); for (const k of [-14, -5, 5, 14]) line(c, [[x + k, y + 6], [x + k * 1.2, y + 11]], 1.6); }
    c.restore();
    const up = (look.wild ? 5 : 0) + bump('brow') * 11 + bump('ah') * 5;
    at(c, 0, -up, 0, 1, () => { curve(c, FF(BROWS[s])); ink(c, INK, look.wild ? 5 : 1.6); const r = dice(40 + s); for (let i = 0; i < 34; i++) { const t2 = r(), px = s < 0 ? lerp(1058, 1176, t2) : lerp(1222, 1344, t2), py = s < 0 ? 356 - Math.sin(t2 * 3) * 9 : 360 - Math.sin(t2 * 2.5) * 20; line(c, FF([[px, py + 6], [px + s * 9, py - 5]]), 1.4); } });
  }

  function sheep(c, x, y, t, dir) {
    const hop = bump('sheep') * 22, chew = Math.sin(t * 6) * 1.2;
    oval(c, x, y + 1, 18, 3); ink(c, G.night ? 0 : 70, 0);
    at(c, x, y - hop, 0, [dir, 1], () => {
      for (const k of [-8, -3, 5, 10]) line(c, [[k, -8], [k + lerp(Math.sin(t * 5 + k) * 1.5, 3, hop / 22), 0]], 2.6);
      const w = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, k = i % 2 ? 1.1 : .93; w.push([Math.cos(a) * 16 * k, -15 + Math.sin(a) * 10 * k]); }
      curve(c, w); ink(c, fade(c, 0, -26, 0, -4, [0, 255], [1, 150]), 2);
      at(c, 17, -14 + lerp(2 + chew, -5, hop / 22), .5, 1, () => { oval(c, 0, 0, 7, 5); ink(c, INK, 1); oval(c, -4, -4, 4, 2, -.6); ink(c, INK, 1); c.fillStyle = PAPER; c.fillRect(1, -2, 2, 2); });
    });
  }
  // On a narrow screen it keeps to a shorter walk, so it stays in sight.
  const sheepX = t => G.W < 500 ? 650 + Math.sin(t * .17) * 22 : 676 + Math.sin(t * .17) * 62;

    const mouthOpen = () => { const p = prog('ah'); return p < 0 ? 0 : Math.min(1, Math.sin(p * Math.PI) * 2.2); };

  // On a narrow screen the sun moves to the left and the rain cloud to the right, where there is room.
  const sunAt = () => G.W < 500 ? [414, Math.max(118, camY() + 42), .8] : [745, G.H < 420 ? 210 : 178, 1];
  const rainAt = () => G.W < 500 ? [Math.min(664, camX() + G.W - 24), Math.max(150, camY() + 30), .56, 8] : [262, 190, 1.05, 30];   // x, y, size, drift

  // The open mouth. top: where the upper lip starts. m: how open, 0 to 1.
  function wideOpen(c, m, top, nt) {
    const end = top + 10 + m * 46, mid = lerp(top + 10, end, .5), dim = nt ? .5 : 1;
    const shape = () => curve(c, [[X - 35, top + 9 + m * 4], [X - 23, top + 1], [X - 8, top - 3], [X, top - 1], [X + 8, top - 3], [X + 23, top + 1], [X + 35, top + 9 + m * 4], [X + 32, mid + 5], [X + 19, end - 3], [X, end], [X - 19, end - 3], [X - 32, mid + 5]]);
    shape(); ink(c, null, 13); shape(); ink(c, null, 9.5, 150 * dim); shape(); ink(c, 0, 3);          // lips
    within(c, shape, () => {
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X + s * 13, top + 19, 13, 12, 0, Math.PI, 0); ink(c, null, 1.6, 95 * dim); }
      oval(c, X, top + 22, 3, 6.5); ink(c, 130 * dim, 0);
      oval(c, X, end + 1, 23, 8 + m * 11); ink(c, glow(c, X - 5, end - 12, 2, 30, grey(215 * dim), grey(95 * dim)), 2); line(c, [[X, end - 6 - m * 5], [X + 1, end - 1]], 1.6);
      curve(c, [[X - 19, end - 1], [X - 16, end - 5.5], [X, end - 4], [X + 16, end - 5.5], [X + 19, end - 1], [X, end + 6]]); ink(c, 255 * dim, 1.6);   // lower teeth
      let x = X;                                                                                       // teeth, biggest in the middle
      [11, 9, 9.4, 7.5, 6].forEach((w, i) => { const low = top + [15.5, 14, 14.6, 12.6, 11.5][i]; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s > 0 ? x : 2 * X - x - w, top - 12, w, low - top + 12, [0, 0, 3.2, 3.2]); ink(c, 255 * dim, 1.1, 40); } x += w; });
    });
  }

  // What comes out of the nose. They bounce off the ground, the letters and each
  // other, and can be poked. Each lasts a while, and a poke makes it last longer.
  const balls = []; let sneezed = false, then = 0, lastTap = 0;
  const FLOOR = 505;
  function launch() {
    for (let i = 0; i < 16; i++) {
      const a = .25 + i / 15 * (Math.PI - .5), v = 150 + Math.random() * 230;
      balls.push({ x: X + (i % 2 ? 7 : -7) + Math.cos(a) * 6, y: 368 + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - 110 - Math.random() * 130, r: 5 + Math.random() * 5, left: 35 + Math.random() * 15 });
    }
    const most = G.W < 500 ? 36 : 64; if (balls.length > most) balls.splice(0, balls.length - most);
  }
  const boing = (b, hard) => { const now = performance.now(); if (hard < 90 || now - lastTap < 70) return; lastTap = now; Sound.tone(1500 - b.r * 95, .07, { to: 900 - b.r * 50, type: 'sine', vol: Math.min(.12, hard / 3000) }); };
  function roll(dt) {
    const x0 = camX(), x1 = x0 + G.W - G.rail, steps = 4, h = dt / steps;
    const blocks = LETTERS.map(l => { const p = prog('L' + l.i), up = p < 0 ? 0 : Math.sin(p * Math.PI) * 26; return [l.x + 1, 466 - up, l.x + 25, 500 - up, p >= 0 && p < .5 ? -260 : 0]; });
    for (let n = 0; n < steps; n++) {
      for (const b of balls) {
        b.vy += 620 * h; b.x += b.vx * h; b.y += b.vy * h;
        for (const [l, t, r, d, push] of blocks) {
          const qx = clamp(b.x, l, r), qy = clamp(b.y, t, d); let nx = b.x - qx, ny = b.y - qy, far = Math.hypot(nx, ny);
          if (far >= b.r) continue;
          if (far < .01) { nx = 0; ny = -1; far = 0; b.y = t - b.r; } else { nx /= far; ny /= far; b.x = qx + nx * b.r; b.y = qy + ny * b.r; }
          const hit = b.vx * nx + (b.vy - push) * ny; if (hit < 0) { boing(b, -hit); const k = hit < -35 ? 1.66 : 1; b.vx -= hit * nx * k; b.vy -= hit * ny * k; }
          b.vx *= 1 - .5 * h;
        }
        if (b.y > FLOOR - b.r) { b.y = FLOOR - b.r; boing(b, b.vy); b.vy = b.vy > 35 ? -b.vy * .7 : 0; b.vx *= 1 - .9 * h; }
        if (b.x < x0 + b.r) { b.x = x0 + b.r; b.vx = Math.abs(b.vx) * .8; } else if (b.x > x1 - b.r) { b.x = x1 - b.r; b.vx = -Math.abs(b.vx) * .8; }
      }
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, gap = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= gap * gap) continue;
        const d = Math.sqrt(d2) || .01, nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, over = (gap - d) / (ma + mb);
        a.x -= nx * over * mb; a.y -= ny * over * mb; b.x += nx * over * ma; b.y += ny * over * ma;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v >= 0) continue;
        boing(a, -v); const k = -(v < -30 ? 1.75 : 1) * v / (ma + mb); a.vx -= k * mb * nx; a.vy -= k * mb * ny; b.vx += k * ma * nx; b.vy += k * ma * ny;
      }
    }
    for (const b of balls) b.left -= dt;
    for (let i = balls.length - 1; i >= 0; i--) if (balls[i].left <= 0) balls.splice(i, 1);
  }
  const ball = { name: 'Ball', act(s, p) {
    for (const b of balls) {
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d > 46) continue;
      const f = d < b.r + 10 ? 1 : .55 * (1 - d / 46);
      b.vx += (dx / (d || 1) * 170 + (Math.random() - .5) * 160) * f; b.vy = Math.min(b.vy, 0) - (330 + Math.random() * 120) * f; b.left = Math.max(b.left, 30);
    }
    Sound.pop();
  } };

  const S = Scenes.hill = {
    span: [136, 508], look: X, still: true,
    enter() { if (!this.met) { this.met = true; say('Hi, I’m Jason. Come on in.', 7); } },
    loose: (p, slack) => balls.some(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 3 + slack) && ball,
    draw(c, t) {
      const nt = G.night;
      backdrop('hill' + nt, k => paint(k, nt));
      // sun or moon
      const [sx, sy0, sz] = sunAt(), sy = sy0 + bump('sun') * 10;
      if (nt) moon(c, sx, sy, Math.round(50 * sz));
      else at(c, sx, sy, 0, sz, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .12; poly(c, [[Math.cos(a - .1) * 34, Math.sin(a - .1) * 34], [Math.cos(a) * 48, Math.sin(a) * 48], [Math.cos(a + .1) * 34, Math.sin(a + .1) * 34]]); ink(c, PAPER, 2); } oval(c, 0, 0, 29); ink(c, PAPER, 2.5); });
      const drift = Math.sin(t * .05) * 30;
      const [rx, ry, rz, rd] = rainAt(), rcx = rx + drift * rd / 30; cloud(c, rcx, ry, rz, nt ? .9 : bump('rain') * .9); cloud(c, 930 - drift, 250, .8, nt ? .9 : 0); cloud(c, 70 + drift, 120, .9, nt ? .9 : 0); cloud(c, 620 + drift * 2, 60, 1.1, nt ? .9 : 0);
      if (prog('rain') >= 0) { const r = dice(77); for (let i = 0; i < 30; i++) { const x = rcx + (i * 37 % 100 - 47) * rz, q = (r() + t * 2.2) % 1; line(c, [[x, ry + 22 * rz + q * 190], [x - 2, ry + 22 * rz + 10 + q * 190]], 1.6, nt ? PAPER : INK); } }

      const sn = prog('sneeze'), rear = sn >= 0 && sn < .4 ? Math.sin(sn / .4 * Math.PI / 2) : 0, blow = sn >= .4 ? Math.sin((sn - .4) / .6 * Math.PI) : 0;
      const snore = nt ? Math.sin(t * 1.4) * 2 : 0;
      c.save(); c.translate(X, 446 - rear * 9 + blow * 8 - snore); c.scale(SIZE, SIZE); c.translate(-X, -446);
      // When he opens wide the top of the head goes up and the jaw stretches down to the grass.
      const m = Math.max(mouthOpen(), blow * .7), my = 379, lift = m > .05 ? m * 18 : 0, still = keep('head' + Head.style + nt, k => headStill(k, nt)), cut = 376;
      if (!lift) c.drawImage(still, 0, 0);
      else { c.drawImage(still, 0, cut, WORLD.w, 84, 0, cut - lift, WORLD.w, 84 + lift); c.drawImage(still, 0, 0, WORLD.w, cut + 1, 0, -lift, WORLD.w, cut + 1); }
      c.save(); c.translate(0, -lift);
      // eyes
      const auto = (t % 5.3) > 5.12 ? 1 : 0;
      const shut = nt || sn >= 0 ? 1 : auto;
      eye(c, -1, Math.max(shut, bump('winkL') > .3 ? 1 : 0), t); eye(c, 1, Math.max(shut, bump('winkR') > .3 ? 1 : 0), t);
      c.restore();
      // mouth
      if (lift) wideOpen(c, m, 374 - lift, nt);
      else {
        // closed, with a small smile. Asleep, the lower lip moves a little with each breath.
        const br = nt ? Math.sin(t * 1.4) * 2 : 0;
        curve(c, FF([[1146, 567], [1172, 569], [1202, 572], [1232, 568], [1258, 565], [1238, 585 + br], [1202, 594 + br], [1166, 586 + br]])); ink(c, nt ? 165 : 215, 0);
        curve(c, FF([[1168, 590 + br], [1202, 597 + br], [1236, 589 + br]]), false); ink(c, null, 1.5);
        curve(c, FF([[1138, 564], [1162, 558], [1186, 552], [1201, 556], [1216, 552], [1240, 557], [1266, 562], [1232, 569], [1202, 573], [1168, 570]])); ink(c, nt ? 70 : 130, 0);
        curve(c, FF([[1130, 560], [1142, 567], [1172, 570], [1202, 573], [1232, 569], [1260, 565], [1272, 557]]), false); ink(c, null, 3);
      }
      // hair
      c.save(); c.translate(0, -lift);
      // a bird that lives in there: it comes up from behind and flies off over the top
      const b = prog('bird'); if (b >= 0) at(c, X - 46 - b * 250, 128 - b * 250 - Math.sin(b * 9) * 8, -.12, 1.25, () => {
        const up = Math.sin(t * 15) > 0;
        poly(c, [[9, -3], [25, -8], [24, 3], [10, 5]]); ink(c, PAPER, 2);                    // tail
        oval(c, 0, 0, 14, 8.5); ink(c, PAPER, 2); oval(c, -13, -6, 7.5, 7); ink(c, PAPER, 2);
        c.fillStyle = PAPER; c.fillRect(-15, -6, 10, 6); poly(c, [[-20, -8], [-29, -4], [-20, -2]]); ink(c, INK, 1); oval(c, -15, -8, 1.6); ink(c, INK, 0);
        poly(c, up ? [[-5, -2], [2, -27], [13, -3]] : [[-5, -1], [5, 20], [13, 0]]); ink(c, INK, 2, PAPER);   // wing
      });
      const rs = bump('hair'); at(c, rs ? Math.sin(t * 60) * 3 : 0, 0, 0, 1, () => whole('hair' + Head.style + nt, k => hair(k, nt ? 90 : 0)));
      // flag in the hair
      c.save(); if (look.wild) c.translate(0, -28);
      const fy = 84; line(c, [[X + 34, 110], [X + 34, fy - 12]], 4); line(c, [[X + 34, 110], [X + 34, fy - 12]], 1.2, PAPER);
      const w = Math.sin(t * 5) * 3; curve(c, [[X + 35, fy - 12], [X + 48, fy - 15 + w], [X + 64, fy - 10 - w], [X + 64, fy + 3 - w], [X + 48, fy - 1 + w], [X + 35, fy + 3]]); ink(c, PAPER, 2);
      c.restore();
      // door in the ear
      // The frame and doorway are the same open or shut; only the door itself moves.
      const dx = X - 102, op = G.hover === ear; oval(c, dx, 302, 9, 16); ink(c, null, 4.4, PAPER); ink(c, op ? INK : 190, 2);
      if (!op) { for (const k of [-3, 2]) line(c, [[dx + k, 289], [dx + k, 315]], 1.2); oval(c, dx + 6, 303, 1.8); ink(c, INK, 0); }
      else {   // swung out to the left, on hinges at the left edge of the doorway
        curve(c, [[dx - 10, 293], [dx - 14, 286], [dx - 19, 288], [dx - 21, 302], [dx - 19, 317], [dx - 14, 318], [dx - 10, 311]]); ink(c, 225, 2);
        line(c, [[dx - 15, 290], [dx - 15, 314]], 1.2); oval(c, dx - 18, 303, 1.6); ink(c, INK, 0);
      }
      c.restore();
      ladder(c, X - 150, 456, X - 105, 322 - lift, 19, 9);
      c.restore();
      // grass in front of the chin
      const r = dice(31); for (let i = 0; i < 46; i++) { const x = X - 105 + i * 4.7; tuft(c, x, 446 + r() * 9, 7 + r() * 7, r); }
      // sneeze cloud
      if (blow && calm.matches) for (let i = 0; i < 16; i++) { const a = .5 + i * .14, d = (sn - .4) * 300 * (.6 + (i % 4) * .16); oval(c, X + Math.cos(a) * d, 366 + Math.sin(a) * d * .5, 5 + sn * 9); ink(c, PAPER, 2); }
      if (nt) for (let i = 0; i < 3; i++) { const q = (t * .28 + i / 3) % 1; words(c, 'Z', X + 60 + q * 70 + Math.sin(q * 9) * 6, 372 - q * 120, 20 + Math.round(q * 2) * 10, PAPER); }
      const sx2 = sheepX(t); sheep(c, sx2, 458, t, Math.cos(t * .17) > 0 ? 1 : -1); woolly.box[0] = sx2 - 24;
      letters(c);
      if (sn >= .42 && !sneezed && !calm.matches) { sneezed = true; launch(); } else if (sn < .4) sneezed = false;
      const now = performance.now(), dt = Math.min(.1, (now - then) / 1000); then = now;
      if (balls.length) roll(dt);
      for (const b of balls) { const q = b.r * Math.min(1, b.left * 2); oval(c, b.x, b.y, q); ink(c, PAPER, 2); if (q > 5) { c.beginPath(); c.arc(b.x, b.y, q * .55, .2, 1.4); ink(c, null, 1.2, 90); } }
    },
  };
  const sized = ([x, y, w, h]) => [X + (x - X) * SIZE, 446 + (y - 446) * SIZE, w * SIZE, h * SIZE];
  const big = (...raw) => Object.assign(sized(raw), { raw });
  const ear = { name: 'Climb the ladder and go in through the ear', box: big(X - 168, 276, 74, 184), act: () => go('eyes', { box: sized([X - 113, 284, 22, 36]) }) };
  const BAHS = ['bah', 'baah', 'baaah', 'bahh', 'baahh', 'baaaaah', 'bahhh', 'baa', 'bah!', 'baaah?', 'baaaaaaaaah']; let lastBah = '';
  const woolly = { name: 'Sheep', box: [666, 424, 48, 40], act() {
    let b; do b = BAHS[Math.floor(Math.random() * BAHS.length)]; while (b === lastBah); lastBah = b;
    const len = .22 + b.length * .07, f = 300 + Math.random() * 70;   // longer words get longer bleats
    play('sheep', .5); Sound.tone(f, len, { type: 'sawtooth', to: f * .87, vol: .1 }); Sound.tone(f * 1.025, len, { type: 'square', to: f * .86, vol: .04 }); say(b, 2.5);
  } };
  const wake = () => { if (!G.night) return false; G.night = false; Sound.tone(300, .5, { to: 700, type: 'triangle' }); play('brow', .8); return true; };
  S.spots = [
    ear, woolly,
    ...LETTERS.map(l => ({ name: 'Letter ' + l.ch, box: [l.x - 4, 460, 28, 44], act() { play('L' + l.i, .45); Sound.key(l.note); } })),
    { name: 'Nose', box: big(X - 26, 300, 52, 50), act() { if (wake() || prog('sneeze') >= 0) return; play('sneeze', 1.6); Sound.tone(260, .5, { to: 520, type: 'triangle', vol: .2 }); Sound.noise(.55, { f: 2400, to: 500, vol: .7, at: .62 }); setTimeout(() => G.name === 'hill' && (G.shake = .3), 640); } },
    { name: 'Mouth. Poke it twice to go in', box: big(X - 42, 362, 84, 60), act(s) { if (wake()) return; if (mouthOpen() > .2) return go('mouth', s); play('ah', 3.2); Sound.tone(150, .9, { to: 210, type: 'sawtooth', vol: .1, attack: .1 }); Sound.tone(302, .9, { to: 420, type: 'sine', vol: .1, attack: .1 }); } },
    { name: 'Left eye', box: big(X - 70, 268, 52, 32), act() { if (wake()) return; play('winkL', .4); Sound.pop(); } },
    { name: 'Right eye', box: big(X + 18, 268, 52, 32), act() { if (wake()) return; play('winkR', .4); Sound.pop(); } },
    { name: 'Eyebrows', box: big(X - 82, 244, 166, 24), act() { if (wake()) return; play('brow', .5); Sound.tone(300, .25, { to: 800, type: 'sine', vol: .2 }); } },
    { name: 'Flag. Go up to the hair', box: big(X + 26, 48, 46, 58), act: s => go('hair', s) },
    { name: 'Hair', box: big(X - 124, 86, 242, 150), hit: p => p.y < 446 - 245 * SIZE || Math.abs(p.x - X) > 93 * SIZE, act() { if (prog('bird') >= 0) return; play('hair', 1.5); play('bird', 2.6); Sound.noise(.3, { f: 3000, vol: .3 }); for (let i = 0; i < 5; i++) Sound.tone(1900, .07, { to: 2700, type: 'sine', vol: .1, at: .3 + i * .16 }); } },
    { name: 'Sun and moon', get box() { const [x, y, z] = sunAt(); return [x - 48 * z, y - 48 * z, 96 * z, 96 * z]; }, act() { G.night = !G.night; play('sun', .4); Sound.tone(G.night ? 660 : 330, .6, { to: G.night ? 220 : 880, type: 'triangle', vol: .2 }); } },
    { name: 'Cloud', get box() { const [x, y, z] = rainAt(); return [x - 57 * z, y - 40 * z, 119 * z, 60 * z]; }, act() { play('rain', 2.4); Sound.noise(2.2, { f: 3800, vol: .16, attack: .3 }); } },
  ];

  // Changing the head also moves the places you can poke.
  window.Head = {
    style: 'engraved', names: Object.keys(STYLES),
    set(name) { this.style = name; look = STYLES[name]; SIZE = look.size; for (const s of S.spots) if (s.box.raw) s.box = Object.assign(sized(s.box.raw), { raw: s.box.raw }); dirty = true; },
  };
}
