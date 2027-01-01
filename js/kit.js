// Drawing helpers. Everything is drawn in greys with a normal canvas, and the
// engine turns each finished frame into pure black and white dots.
const grey = v => { v = Math.round(v); return `rgb(${v},${v},${v})`; };
const INK = '#000', PAPER = '#fff';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

// Random numbers that come out the same every time, so the drawing never changes.
function dice(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const fillOf = f => typeof f === 'number' ? grey(f) : f;

function ink(c, fill, line = 2, col = INK) {
  if (fill != null) { c.fillStyle = fillOf(fill); c.fill(); }
  if (line) { c.lineWidth = line; c.strokeStyle = fillOf(col); c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
// A soft closed (or open) curve through points: [[x,y],...]
function curve(c, p, closed = true) {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  if (closed) c.closePath();
}
function poly(c, p, closed = true) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (closed) c.closePath(); }
function oval(c, x, y, rx, ry = rx, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
function box(c, x, y, w, h) { c.beginPath(); c.rect(x, y, w, h); }
function line(c, p, w = 2, col = INK) { poly(c, p, false); ink(c, null, w, col); }
function glow(c, x, y, r0, r1, a, b) { const g = c.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function fade(c, x0, y0, x1, y1, ...stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, v]) => g.addColorStop(t, fillOf(v))); return g; }
function within(c, path, draw) { c.save(); path(); c.clip(); draw(); c.restore(); }
function at(c, x, y, rot, s, draw) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s !== 1) Array.isArray(s) ? c.scale(s[0], s[1]) : c.scale(s, s); draw(); c.restore(); }
// Lettering is snapped to whole dots before it is drawn, so it stays crisp.
const lettering = {};
function words(c, t, x, y, size = 20, col = INK, align = 'center') {
  const id = [t, size, col].join('|'); let k = lettering[id];
  if (!k) {
    k = lettering[id] = document.createElement('canvas'); let p = k.getContext('2d');
    const font = `${size}px "Jersey 10", monospace`; p.font = font;
    k.width = Math.ceil(p.measureText(t).width) + 2; k.height = size + 4;
    p = k.getContext('2d'); p.font = font; p.textBaseline = 'middle'; p.fillStyle = col; p.fillText(t, 0, k.height / 2);
    const d = p.getImageData(0, 0, k.width, k.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; p.putImageData(d, 0, 0);
  }
  c.drawImage(k, Math.round(align === 'center' ? x - k.width / 2 + 1 : x), Math.round(y - k.height / 2));
}
// White letters on a black plate
function plate(c, t, x, y) { c.font = '20px "Jersey 10", monospace'; const w = Math.round(c.measureText(t).width); x = Math.round(x - w / 2); c.fillStyle = PAPER; c.fillRect(x - 7, y - 11, w + 14, 21); c.fillStyle = INK; c.fillRect(x - 5, y - 9, w + 10, 17); words(c, t, x, y, 20, PAPER, 'left'); }

function cloud(c, x, y, s, wet = 0) {
  const bumps = [[-44, 4, 18], [-22, -10, 24], [8, -16, 28], [36, -3, 20], [52, 8, 12]];
  at(c, x, y, 0, s, () => {
    const shape = grow => { c.beginPath(); for (const [bx, by, r] of bumps) { c.moveTo(bx + r + grow, by); c.arc(bx, by, r + grow, 0, TAU); } c.rect(-50, 2 - grow, 106, 16 + grow * 2); };
    shape(2 / s); c.fillStyle = INK; c.fill();
    within(c, () => shape(0), () => {
      c.fillStyle = fade(c, 0, -40, 0, 22, [0, 255 - wet * 90], [.55, 250 - wet * 130], [1, 130 - wet * 90]); c.fillRect(-80, -60, 170, 90);
    });
  });
}
function star(c, x, y, r) { c.fillStyle = PAPER; c.fillRect(x - r, y, r * 2 + 1, 1); c.fillRect(x, y - r, 1, r * 2 + 1); }

// The moon: a lit ball with craters pressed into it, speckled instead of dithered.
// Each crater is [x, y, size] on a face that runs from -1 to 1. Drawn once per size.
const CRATERS = [[-.34, -.3, .3], [.3, .02, .2], [-.08, .46, .27], [.52, -.46, .17], [-.72, .2, .16], [.1, -.68, .15], [.62, .42, .18], [-.52, .68, .13], [.02, -.06, .09], [-.28, .16, .07], [.24, -.34, .08], [.36, .74, .11], [-.74, -.34, .09], [.84, -.06, .1]];
const moons = {};
function moon(c, x, y, r) {
  let k = moons[r];
  if (!k) {
    k = moons[r] = document.createElement('canvas'); const n = k.width = k.height = r * 2 + 8, p = k.getContext('2d'), d = p.createImageData(n, n), roll = dice(9);
    const L = [.5, -.52, .69];                                // light from the upper right
    for (let j = 0, i = 0; j < n; j++) for (let q = 0; q < n; q++, i += 4) {
      const u = (q + .5 - n / 2) / r, v = (j + .5 - n / 2) / r, a = Math.atan2(v, u), edge = 1 + Math.sin(a * 3 + 1) * .012 + Math.sin(a * 7) * .01, m = Math.hypot(u, v) / edge, dot = roll();
      if (m > 1) { if (m < 1 + 3 / r) d.data[i + 3] = 255; continue; }   // thin black edge
      let nx = u, ny = v, nz = Math.sqrt(Math.max(0, 1 - m * m)), rim = 0;
      for (const [cx, cy, s] of CRATERS) {
        const cz = Math.sqrt(Math.max(.05, 1 - cx * cx - cy * cy)), away = Math.hypot(cx, cy) || 1, ax = cx / away, ay = cy / away;
        const along = ((u - cx) * ax + (v - cy) * ay) / cz, across = -(u - cx) * ay + (v - cy) * ax, e = Math.hypot(along, across) / s;
        if (e < 1) { const w = e * 1.25; nx -= (u - cx) / s * w; ny -= (v - cy) / s * w; }
        else if (e < 1.22) { const w = (1.22 - e) * 3.4; nx += (u - cx) / s * w; ny += (v - cy) / s * w; }
        if (e > .96 && e < 1.1) rim = .2;
      }
      const lit = (nx * L[0] + ny * L[1] + nz * L[2]) / Math.hypot(nx, ny, nz), on = .1 + lit * 1.25 + rim > dot * .94 + .03;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = on ? 255 : 0; d.data[i + 3] = 255;
    }
    p.putImageData(d, 0, 0);
  }
  c.drawImage(k, Math.round(x - k.width / 2), Math.round(y - k.height / 2));
}

// A tuft of grass
function tuft(c, x, y, s, r) {
  for (let i = -2; i <= 2; i++) { const h = s * (.6 + r() * .7); c.beginPath(); c.moveTo(x + i * 2, y); c.quadraticCurveTo(x + i * 2.5, y - h * .6, x + i * 4 + (r() - .5) * 3, y - h); ink(c, null, 1.6); }
}

// Jason's curls: a pile of loops, light on top and dark underneath.
function curls(c, spots, seed, dark = 0) {
  const r = dice(seed);
  for (const [x, y, s] of spots) {
    oval(c, x, y, s, s * .92); ink(c, glow(c, x - s * .3, y - s * .45, 0, s * 1.3, grey(150 - dark), grey(18)), 2);
  }
  for (const [x, y, s] of spots) for (let i = 0; i < 4; i++) {
    const a = r() * TAU, d = r() * s * .55, q = s * (.22 + r() * .4), b = r() * TAU;
    c.beginPath();
    for (let k = 0; k <= 14; k++) { const t = k / 14, rr = q * (1 - t * .75), an = b + t * 7; const px = x + Math.cos(a) * d + Math.cos(an) * rr, py = y + Math.sin(a) * d + Math.sin(an) * rr; k ? c.lineTo(px, py) : c.moveTo(px, py); }
    ink(c, null, 1.5, i % 3 ? INK : 235 - dark);
  }
}

// A Thought. They live in Jason's head and have his hair.
// o: look [-1..1, -1..1], shut, walk, arms [l, r] angles, mouth, goggles, squash
function thought(c, x, y, s, o = {}) {
  const { look = [0, 0], shut = false, walk = 0, arms = [.5, .5], mouth = 'flat', squash = 0, goggles = false, seed = 1, plain = false } = o;
  const r = dice(seed * 77);
  at(c, x, y, 0, s, () => {
    const lift = Math.abs(Math.sin(walk)) * 2;
    for (const sd of [-1, 1]) {
      const k = Math.sin(walk + (sd > 0 ? Math.PI : 0)) * 4;
      line(c, [[sd * 6, -12], [sd * 6 + k, -1]], 2.4); line(c, [[sd * 6 + k, -1], [sd * 6 + k + 5, -1]], 3);
    }
    c.translate(0, -10 - lift); c.scale(1 + squash * .3, 1 - squash * .4);
    for (const [i, sd] of [[0, -1], [1, 1]]) { const a = arms[i]; line(c, [[sd * 11, -11], [sd * (11 + Math.cos(a) * 9), -11 + Math.sin(a) * 9]], 2.2); oval(c, sd * (11 + Math.cos(a) * 10), -11 + Math.sin(a) * 10, 2); ink(c, INK, 0); }
    const pts = []; const n = 34;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, w = 14 + Math.cos(a * 1) * 0 + (Math.sin(a) > 0 ? 2.5 : -1), h = 17; const j = i % 2 ? 1.13 : .97; pts.push([Math.cos(a) * w * j, -14 + Math.sin(a) * h * j + (r() - .5)]); }
    poly(c, pts); ink(c, null, 5, PAPER); ink(c, plain ? PAPER : glow(c, -5, -23, 4, 32, PAPER, grey(135)), plain ? 2.6 : 1.8);   // plain: for small ones
    for (const [hx, hy, q] of [[-5, -31, 4], [1, -34, 5], [6, -30, 4]]) { oval(c, hx, hy, q); ink(c, 40, 1.5); c.beginPath(); c.arc(hx, hy, q * .45, 0, 4); ink(c, null, 1, 220); }
    if (goggles) { c.beginPath(); c.roundRect(-13, -25, 26, 12, 4); ink(c, 30, 1.6); c.fillStyle = PAPER; c.fillRect(-8 + look[0] * 2, -22, 5, 2); }
    else for (const ex of [-5.5, 5.5]) {
      if (shut) { c.beginPath(); c.arc(ex, -20, 4, .3, Math.PI - .3); ink(c, null, 1.6); }
      else { oval(c, ex, -20, 5); ink(c, PAPER, 1.5); oval(c, ex + look[0] * 2.4, -20 + look[1] * 2.4, 2.2); ink(c, INK, 0); }
    }
    c.beginPath();
    if (mouth === 'o') { c.ellipse(0, -8, 3, 4, 0, 0, TAU); ink(c, INK, 0); }
    else if (mouth === 'smile') { c.arc(0, -12, 6, .4, Math.PI - .4); ink(c, null, 1.8); }
    else { c.moveTo(-3, -9); c.lineTo(3, -9); ink(c, null, 1.8); }
  });
}
function ladder(c, x0, y0, x1, y1, w, n, col = PAPER) {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2;
  for (const pass of [[6, INK], [2.4, col]]) {
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t); line(c, [[x - dx, y - dy], [x + dx, y + dy]], pass[0] - 1, pass[1]); }
    for (const s of [-1, 1]) line(c, [[x0 + dx * s, y0 + dy * s], [x1 + dx * s, y1 + dy * s]], pass[0], pass[1]);
  }
}
