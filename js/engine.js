// The world is 1040 x 680 dots. The window shows as much of it as fits, in
// whole-number dots, and every frame is reduced to black and white.
const WORLD = { w: 1040, h: 680 };
const BAYER = Uint8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], v => v * 16 + 8);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const view = document.getElementById('view'), show = view.getContext('2d');
const pad = document.createElement('canvas'), pen = pad.getContext('2d', { willReadFrequently: true });
const sayBox = document.getElementById('say'), spotsBox = document.getElementById('spots');

const nav = document.querySelector('nav'), touch = matchMedia('(pointer: coarse)');
const rail = matchMedia('(max-height: 480px) and (min-width: 560px)');   // same as in style.css

const Scenes = {};
const G = { scene: null, name: '', T: 0, W: 0, H: 0, S: 1, cx: 0, cy: 0, mouse: { x: 520, y: 300, in: false }, night: false, hover: null, focus: null, shake: 0, acts: {}, at: 520, rail: 0, foot: 0 };
let pixels, dots, iris = null, dirty = true, sayTimer = 0;

// Small one-off animations: play('wink', .5), then prog('wink') runs 0..1, else -1
const play = (id, dur = .6) => { G.acts[id] = [performance.now(), dur * 1000]; dirty = true; };
const prog = id => { const a = G.acts[id]; if (!a) return -1; const t = (performance.now() - a[0]) / a[1]; if (t >= 1) { delete G.acts[id]; return -1; } return t; };
const bump = id => { const p = prog(id); return p < 0 ? 0 : Math.sin(p * Math.PI); };

function say(html, secs = 6) {
  clearTimeout(sayTimer);
  sayBox.hidden = !html; sayBox.innerHTML = html || '';
  if (html) sayTimer = setTimeout(() => { if (sayBox.matches(':hover,:focus-within')) say(html, 3); else sayBox.hidden = true; }, secs * 1000);
}

// The page's real size. Some phone browsers report innerHeight as if their own
// toolbars weren't there, so this measures the box the links are placed in.
const pageSize = () => { const b = document.body.getBoundingClientRect(); return [Math.round(b.width) || innerWidth, Math.round(b.height) || innerHeight]; };

function fit() {
  const d = Math.max(1, Math.round(devicePixelRatio || 1)), [vw, vh] = pageSize();
  document.body.style.setProperty('--tall', vh + 'px');
  const step = v => Math.floor(v * d + .001) / d, up = v => Math.ceil(v * d - .001) / d;
  const want = Math.max(Math.min(vw / 560, vh / (touch.matches && !rail.matches ? 430 : 400)), vh / 640);
  G.S = Math.max(step(want), up(Math.max(vw / WORLD.w, vh / WORLD.h)), 1 / d);
  G.W = Math.min(WORLD.w, Math.ceil(vw / G.S)); G.H = Math.min(WORLD.h, Math.ceil(vh / G.S));
  view.width = pad.width = G.W; view.height = pad.height = G.H;
  view.style.width = G.W * G.S + 'px'; view.style.height = G.H * G.S + 'px';
  pixels = show.createImageData(G.W, G.H); dots = new Uint32Array(pixels.data.buffer);
  const bar = nav.getBoundingClientRect();
  G.rail = rail.matches ? (vw - bar.left) / G.S : 0; G.foot = rail.matches ? 0 : (vh - bar.top + 6) / G.S;
  look(G.at ?? 520); dirty = true;
}
// Point the camera. Each scene names the span that matters, top to bottom, and
// at rest that sits in the part of the window the links don't cover: just above
// the links, until there is enough room for a caption over it as well.
function rest() {
  const [top, end] = G.scene?.span ?? [150, 500], free = G.H - G.foot, spare = free - (end - top), caption = (rail.matches ? 56 : 84) / G.S;
  return end + Math.max(clamp(spare, 0, 2), (spare - caption) * .5) - free + G.H / 2;
}
// How far the view may be dragged: only far enough to bring in something to poke
// that doesn't already fit. Where everything fits, and always on the hill, it stays put.
function reach() {
  const x = G.scene?.look ?? 520, y = rest(), r = { x: [x, x], y: [y, y] };
  if (!G.scene || G.scene.still) return r;
  const half = (G.W - G.rail) / 2, up = G.H / 2, down = G.H / 2 - G.foot;
  for (const { box: [a, b, w, h] } of G.scene.spots) {
    const some = Math.max(0, h - 60);                       // part of a tall thing is enough
    r.x[0] = Math.min(r.x[0], a - 12 + half); r.x[1] = Math.max(r.x[1], a + w + 12 - half);
    r.y[0] = Math.min(r.y[0], b + some - 6 + up); r.y[1] = Math.max(r.y[1], b + h - some + 6 - down);
  }
  for (const [k, v] of [['x', x], ['y', y]]) r[k] = r[k].map(e => Math.abs(e - v) < 16 ? v : e);   // not worth moving for
  return r;
}
function look(x, y = rest()) {
  const r = reach();
  G.at = clamp(x, ...r.x); G.cx = clamp(G.at + G.rail / 2, G.W / 2, WORLD.w - G.W / 2);
  G.cy = clamp(clamp(y, ...r.y), G.H / 2, WORLD.h - G.H / 2);
}
// A little while after the last touch, the view goes back to the middle.
let touched = 0;
function settle() {
  const x = G.scene.look ?? 520, y = rest();
  if (drag || G.focus || G.glide || performance.now() - touched < 6000 || Math.abs(G.at - x) + Math.abs(G.cy - clamp(y, G.H / 2, WORLD.h - G.H / 2)) < 1) return;
  if (calm.matches) look(x); else G.glide = { from: G.at, to: x, fromY: G.cy, toY: y, t0: performance.now() };
}
const camX = () => Math.round(G.cx - G.W / 2), camY = () => Math.round(G.cy - G.H / 2);

// Backgrounds that don't move are drawn once and kept.
const kept = {};
function keep(key, draw) {
  if (!kept[key]) {
    const k = document.createElement('canvas'); k.width = WORLD.w; k.height = WORLD.h;
    draw(k.getContext('2d')); kept[key] = k;
  }
  return kept[key];
}
const whole = (key, draw) => pen.drawImage(keep(key, draw), 0, 0);
function backdrop(key, draw) {
  keep(key, draw);
  const x = camX(), y = camY();
  pen.drawImage(kept[key], x, y, G.W, G.H, x, y, G.W, G.H);
}

function frame() {
  settle();
  if (G.glide) { const g = G.glide, t = clamp((performance.now() - g.t0) / 1400), k = 1 - (1 - t) ** 3; look(lerp(g.from, g.to, k), g.toY == null ? undefined : lerp(g.fromY, g.toY, k)); if (t >= 1) G.glide = null; }
  const x0 = camX(), y0 = camY(), sk = G.shake > 0 ? Math.round((Math.random() - .5) * 8) : 0;
  pen.setTransform(1, 0, 0, 1, -x0 + sk, -y0 + (sk >> 1));
  G.scene.draw(pen, G.T);
  if (G.focus) { const [x, y, w, h] = G.focus.box; for (const [k, col] of [[6, INK], [2, PAPER]]) { box(pen, x, y, w, h); ink(pen, null, k, col); } }
  pen.setTransform(1, 0, 0, 1, 0, 0);
  const src = pen.getImageData(0, 0, G.W, G.H).data;
  let rad = 1e9, ix = 0, iy = 0;
  if (iris) {
    const t = clamp((performance.now() - iris.t0) / 420), far = Math.hypot(G.W, G.H);
    rad = (iris.closing ? (1 - t) ** 2 : t * t) * far; ix = iris.x; iy = iris.y;
    if (t >= 1) { if (iris.closing) { arrive(iris.to, iris.look); iris = { closing: false, t0: performance.now(), x: G.W / 2, y: G.H / 2 }; rad = 0; } else iris = null; }
  }
  for (let y = 0, i = 0; y < G.H; y++) {
    const row = ((y + y0) & 3) << 2;
    for (let x = 0; x < G.W; x++, i++) {
      const b = BAYER[row | ((x + x0) & 3)];
      let on = src[i * 4] > b;
      if (on && rad < 1e9) { const d = rad - Math.hypot(x - ix, y - iy); on = d * 7 > b; }
      dots[i] = on ? 0xffffffff : 0xff000000;
    }
  }
  show.putImageData(pixels, 0, 0);
}

let last = 0;
function tick(now) {
  requestAnimationFrame(tick);
  if (now - last < 62) return;              // about 16 frames a second, on purpose
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!calm.matches) G.T += dt;
  if (G.shake > 0) G.shake -= dt;
  if (calm.matches && !dirty && !iris && !Object.keys(G.acts).length && G.shake <= 0) return;
  dirty = false; frame();
}

function go(to, spot, lookAt) {
  if (iris) return;
  const b = spot?.box; Sound.step();
  iris = { closing: true, to, look: lookAt, t0: performance.now(), x: b ? b[0] + b[2] / 2 - camX() : G.W / 2, y: b ? b[1] + b[3] / 2 - camY() : G.H / 2 };
}
function arrive(name, lookAt) {
  G.scene = Scenes[name]; G.name = name; G.acts = {}; G.hover = G.focus = null;
  look(lookAt ?? G.scene.look ?? 520); say('');
  homeBtn.hidden = name === 'hill';
  spotsBox.replaceChildren(...G.scene.spots.map(s => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = s.name;
    b.onclick = () => poke(s);
    b.onfocus = () => { if (!b.matches(':focus-visible')) return; G.focus = s; if (s.box[0] < camX() || s.box[0] + s.box[2] > camX() + G.W) look(s.box[0] + s.box[2] / 2); dirty = true; };
    b.onblur = () => { G.focus = null; dirty = true; };
    return b;
  }));
  // On a narrow screen, arrive with a small pan so it's clear there is more to either side.
  if (G.W < 480 && !calm.matches) { G.glide = { from: G.at - 110, to: G.at, t0: performance.now() }; look(G.at - 110); }
  G.scene.enter?.();
}
function poke(s, p) { if (iris) return; Sound.wake(); s.act(s, p); dirty = true; }

const where = e => ({ x: e.clientX / G.S + camX(), y: e.clientY / G.S + camY() });
function under(p, slack = 0) {
  const l = G.scene.loose?.(p, slack); if (l) return l;
  return G.scene.spots.find(s => { const [x, y, w, h] = s.box; const near = p.x >= x - slack && p.x <= x + w + slack && p.y >= y - slack && p.y <= y + h + slack; return near && (!s.hit || slack || s.hit(p)); });
}
let drag = null;
view.addEventListener('pointerdown', e => {
  if (!G.scene) return;
  touched = performance.now(); G.focus = null; view.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, at: G.at, cy: G.cy, moved: false };
  Object.assign(G.mouse, where(e), { in: true });
  const s = G.scene.playable && under(where(e)); if (s?.keyed) { poke(s); drag.key = s; }
  dirty = true;
});
view.addEventListener('pointermove', e => {
  if (!G.scene) return;
  const p = where(e); Object.assign(G.mouse, p, { in: true });
  if (drag?.key) { const s = under(p); if (s?.keyed && s !== drag.key) { poke(s); drag.key = s; } }
  else if (drag && (e.pointerType !== 'mouse' || G.W < 700)) { const d = e.clientX - drag.x, f = e.clientY - drag.y; if (Math.hypot(d, f) > 8) drag.moved = true; if (drag.moved) { G.glide = null; look(drag.at - d / G.S, drag.cy - f / G.S); } }
  const h = e.pointerType === 'mouse' ? under(p) : null;
  if (h !== G.hover) { G.hover = h; document.documentElement.style.cursor = h ? Hands.point : Hands.open; }
  dirty = true;
});
view.addEventListener('pointerup', e => {
  if (drag && !drag.moved && !drag.key) { const p = where(e), s = under(p) || (e.pointerType !== 'mouse' && under(p, 8)); if (s) poke(s, p); }
  drag = null; touched = performance.now();
});
view.addEventListener('pointercancel', () => { drag = null; touched = performance.now(); });
view.addEventListener('wheel', e => { if (G.W < 700 && Math.abs(e.deltaX) > 1) { touched = performance.now(); G.glide = null; look(G.at + e.deltaX / G.S, G.cy); dirty = true; } }, { passive: true });
addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) G.scene.key?.(e); });
// Turning, folding and unfolding all change the window's size.
let size = '';
new ResizeObserver(() => { const now = pageSize().join('x'); if (G.scene && now !== size) { size = now; fit(); } }).observe(document.body);
addEventListener('resize', () => { if (G.scene) fit(); });

const homeBtn = document.getElementById('home');
homeBtn.onclick = () => go('hill');
document.getElementById('about').onclick = () => { Sound.wake(); Sound.pop(); say('The design for this website was inspired by <a href="https://en.wikipedia.org/wiki/Cosmic_Osmo_and_the_Worlds_Beyond_the_Mackerel" target="_blank" rel="noopener">Cosmic Osmo</a>, one of the first computer games I ever played.', 12); };
const soundBtn = document.getElementById('sound');
soundBtn.onclick = () => { Sound.on = !Sound.on; soundBtn.setAttribute('aria-pressed', Sound.on); if (Sound.on) Sound.pop(); };

// The two hand-drawn cursors
const Hands = (() => {
  const draw = rows => { const k = document.createElement('canvas'); k.width = k.height = 32; const c = k.getContext('2d'); rows.forEach((r, y) => [...r].forEach((v, x) => { if (v !== '.') { c.fillStyle = v === '#' ? '#000' : '#fff'; c.fillRect(x * 2, y * 2, 2, 2); } })); return k.toDataURL(); };
  const open = draw(['##', '#o##', '#ooo##', '.#oooo##', '.#ooooo#', '..#ooo#', '..#oo#oo#', '...#o#ooo#', '....#.#ooo#', '.......#o#', '........#']);
  const point = draw(['....##', '...#oo#', '...#oo#', '...#oo###', '...#oo#oo##', '.###oo#oo#o#', '#oo#oooooooo#', '#ooooooooooo#', '.#oooooooooo#', '..#oooooooo#', '...#ooooooo#', '...#ooooooo#', '...#########']);
  return { open: `url(${open}) 1 1, default`, point: `url(${point}) 9 1, pointer` };
})();

async function start(name) {
  document.documentElement.style.cursor = Hands.open;
  try { await Promise.race([document.fonts.load('20px "Jersey 10"'), new Promise(r => setTimeout(r, 1500))]); } catch {}
  G.scene = Scenes[name]; fit(); arrive(name);
  requestAnimationFrame(tick);
}
