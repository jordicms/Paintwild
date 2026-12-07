'use strict';
/* Paintwild · el estudio: motor de trazo, simetrías, relleno, locuras, repetición, galería e interfaz */

const bgC = $('#cBg'), paintC = $('#cPaint'), tmpC = $('#cTmp'), animC = $('#cAnim'), lineC = $('#cLine'), fxC = $('#cFx');
[bgC, paintC, tmpC, animC, lineC, fxC].forEach(c => { c.width = c.height = S; });
const bgX = bgC.getContext('2d'), paintX = paintC.getContext('2d', { willReadFrequently: true }), tmpX = tmpC.getContext('2d'),
  lineX = lineC.getContext('2d'), fxX = fxC.getContext('2d'), animX = animC.getContext('2d');
let animDirty = false;
const maskC = mk(S), maskX = maskC.getContext('2d');
let lineA = new Uint8Array(S * S);           // opacidad de las líneas de la plantilla (barrera del relleno)
const mark = new Uint16Array(S * S), labels = new Uint16Array(S * S);   // labels: a qué zona de la plantilla pertenece cada píxel
const veilC = mk(S), veilX = veilC.getContext('2d');
let zones = [], hl = { key: '' };
window.__m = mark;
let stroke = null, tmpDirty = false, maskOn = false;

/* ───── Avisos ───── */
let toastT;
function toast(msg, ms = 2200) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }

/* ───── Música: pintar toca notas de una escala pentatónica ───── */
const Snd = window.Snd = {
  ctx: null, last: 0,
  init() {
    if (this.ctx || !W.sound) return;
    try {
      const A = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.out = A.createGain(); this.out.gain.value = .16; this.out.connect(A.destination);
      const d = A.createDelay(); d.delayTime.value = .24; const fb = A.createGain(); fb.gain.value = .32;
      this.out.connect(d); d.connect(fb); fb.connect(d); const wet = A.createGain(); wet.gain.value = .5; d.connect(wet); wet.connect(A.destination);
    } catch (e) { this.ctx = null; }
  },
  note(f, type = 'sine', dur = .22, vol = .5, pan = 0, slide = 0) {
    if (!W.sound || !this.ctx) return; const A = this.ctx, t = A.currentTime;
    const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * (type === 'sine' || type === 'triangle' ? 1 : .35), t + .012); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    let n = g; if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; }
    o.connect(g); n.connect(this.out); o.start(t); o.stop(t + dur + .02);
  },
  stroke(x, y, type) {
    const now = performance.now(); if (now - this.last < 85) return; this.last = now;
    const sc = [0, 2, 4, 7, 9], i = clamp(Math.floor((1 - y / S) * 15), 0, 14);
    this.note(196 * Math.pow(2, (Math.floor(i / 5) * 12 + sc[i % 5]) / 12), type, .25, .45, x / S * 1.6 - .8);
  },
  pop() { this.note(520 + Math.random() * 300, 'sine', .18, .5, 0, .35); },
  whoosh() { this.note(90, 'sawtooth', .7, .5, 0, 6); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.note(f, 'triangle', .4, .6), i * 110)); },
};

/* ───── Simetrías ───── */
const SYMS = [
  ['none', 'Ninguna', 'sym_none'], ['v', 'Espejo', 'sym_v'], ['h', 'Espejo vertical', 'sym_h'], ['4', 'Cuatro esquinas', 'sym_4'],
  ['r5', 'Molinillo ×5', 'sym_r5'], ['k6', 'Caleidoscopio ×6', 'sym_k6'], ['k8', 'Caleidoscopio ×8', 'sym_k8'], ['k12', 'Caleidoscopio ×12', 'sym_k12'],
];
function symList(mode) {
  const rot = (a, flip) => { const cs = Math.cos(a), sn = Math.sin(a); return p => { const x = (flip ? C - p.x : p.x - C), y = p.y - C; return { x: C + x * cs - y * sn, y: C + x * sn + y * cs }; }; };
  const id = p => p;
  if (mode === 'v') return [id, p => ({ x: S - p.x, y: p.y })];
  if (mode === 'h') return [id, p => ({ x: p.x, y: S - p.y })];
  if (mode === '4') return [id, p => ({ x: S - p.x, y: p.y }), p => ({ x: p.x, y: S - p.y }), p => ({ x: S - p.x, y: S - p.y })];
  const m = /^([rk])(\d+)$/.exec(mode); if (!m) return [id];
  const n = +m[2], out = [];
  for (let i = 0; i < n; i++) { out.push(rot(i * TAU / n, false)); if (m[1] === 'k') out.push(rot(i * TAU / n, true)); }
  return out;
}

/* ───── Relleno por inundación ───── */
function flood(sx, sy, test, id, mark = window.__m) {
  if (mark[sy * S + sx] || !test(sy * S + sx)) return null;
  const st = [sx, sy]; let x0 = sx, x1 = sx, y0 = sy, y1 = sy, n = 0;
  while (st.length) {
    const y = st.pop(); let x = st.pop(), i = y * S + x;
    if (mark[i] || !test(i)) continue;
    while (x > 0 && !mark[i - 1] && test(i - 1)) { x--; i--; }
    let up = false, dn = false;
    if (x < x0) x0 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (; ;) {
      mark[i] = id; n++;
      if (y > 0) { const j = i - S, ok = !mark[j] && test(j); if (ok && !up) st.push(x, y - 1); up = ok; }
      if (y < S - 1) { const j = i + S, ok = !mark[j] && test(j); if (ok && !dn) st.push(x, y + 1); dn = ok; }
      x++; i++;
      if (x >= S || mark[i] || !test(i)) break;
    }
    if (x - 1 > x1) x1 = x - 1;
  }
  return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, n, id };
}
function maskFrom(bb, mark = window.__m) {
  const raw = mk(bb.w, bb.h), rx = raw.getContext('2d'), im = rx.createImageData(bb.w, bb.h), d = im.data;
  for (let y = 0; y < bb.h; y++) { let i = (bb.y0 + y) * S + bb.x0, o = y * bb.w * 4 + 3; for (let x = 0; x < bb.w; x++, i++, o += 4) if (mark[i] === bb.id) d[o] = 255; }
  rx.putImageData(im, 0, 0);
  const c = mk(bb.w + 8, bb.h + 8), cx = c.getContext('2d');
  for (const [dx, dy] of [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5], [1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]]) cx.drawImage(raw, 4 + dx, 4 + dy);
  return { c, x: bb.x0 - 4, y: bb.y0 - 4, w: bb.w + 8, h: bb.h + 8 };
}
const lineTest = i => lineA[i] < 110;

/* ───── Motor de trazo ───── */
function flushTmp() {
  if (!tmpDirty) return;
  if (maskOn) { tmpX.globalCompositeOperation = 'destination-in'; tmpX.drawImage(maskC, 0, 0); tmpX.globalCompositeOperation = 'source-over'; }
  paintX.drawImage(tmpC, 0, 0); tmpX.clearRect(0, 0, S, S); tmpDirty = false;
}
function resetCtx(P) { P.shadowBlur = 0; P.globalAlpha = 1; P.globalCompositeOperation = 'source-over'; P.lineCap = P.lineJoin = 'round'; }
function beginStroke(x, y, pr, seed) {
  flushTmp();
  const br = W.brush, syms = symList(W.sym);
  W.R = mulberry(seed);
  let P = paintX; maskOn = false;
  if (W.inside && W.tpl && !br.raw && !br.live) {
    let xi = clamp(x | 0, 0, S - 1), yi = clamp(y | 0, 0, S - 1);
    if (!lineTest(yi * S + xi)) for (const [dx, dy] of [[7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, -5], [5, -5], [-5, 5]]) { const a = clamp(xi + dx, 0, S - 1), b = clamp(yi + dy, 0, S - 1); if (lineTest(b * S + a)) { xi = a; yi = b; break; } }
    if (lineTest(yi * S + xi)) {
      mark.fill(0); maskX.clearRect(0, 0, S, S);
      syms.forEach((T, k) => { const q = T({ x: xi, y: yi }); const bb = flood(clamp(q.x | 0, 0, S - 1), clamp(q.y | 0, 0, S - 1), lineTest, k + 1); if (bb) { const m = maskFrom(bb); maskX.drawImage(m.c, m.x, m.y); } });
      P = tmpX; maskOn = true;
      if (!W.replaying) { veilX.globalCompositeOperation = 'source-over'; veilX.clearRect(0, 0, S, S); veilX.fillStyle = PAPER[W.paper].dark ? 'rgba(255,255,255,.22)' : 'rgba(20,15,45,.42)'; veilX.fillRect(0, 0, S, S); veilX.globalCompositeOperation = 'destination-out'; veilX.drawImage(maskC, 0, 0); W.veil = true; }
    }
  }
  W.P = P; resetCtx(P);
  const h0 = Math.floor(W.R() * 360);
  stroke = { br, syms, seed, pts: [[x | 0, y | 0, +pr.toFixed(2)]], last: { x, y }, mid: { x, y }, d: 0, v: 1, pr, moved: false, subs: syms.map(() => ({ h0, d: 0, v: 1 })), P };
  if (br.begin) stroke.subs.forEach(s => br.begin(s));
}
function emit(a, b) {
  const st = stroke, L = dist(a, b); st.d += L; st.moved = true;
  const w = W.size * (.4 + st.pr * 1.2), P = st.P;
  for (let i = 0; i < st.syms.length; i++) {
    const s = st.subs[i]; s.d = st.d; s.v = st.v;
    st.br.seg(P, st.syms[i](a), st.syms[i](b), w, s, L); resetCtx(P);
  }
  if (P === tmpX) tmpDirty = true;
}
function moveStroke(x, y, pr) {
  const st = stroke; if (!st) return;
  if (Math.hypot(x - st.last.x, y - st.last.y) < 1.2) return;
  st.pts.push([x | 0, y | 0, +pr.toFixed(2)]); st.pr = lerp(st.pr, pr, .4);
  const m = { x: (st.last.x + x) / 2, y: (st.last.y + y) / 2 }, p0 = st.mid, p1 = st.last;
  const len = dist(p0, p1) + dist(p1, m), n = Math.max(1, Math.ceil(len / st.br.sp));
  st.v = lerp(st.v, clamp(1.3 - len / 55, .35, 1.15), .3);
  let a = p0;
  for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, b = { x: u * u * p0.x + 2 * u * t * p1.x + t * t * m.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * m.y }; emit(a, b); a = b; }
  st.last = { x, y }; st.mid = m;
  applyMask();
}
function endStroke() {
  const st = stroke; if (!st) return;
  if (dist(st.mid, st.last) > .5) emit(st.mid, st.last);
  if (!st.moved) emit(st.last, { x: st.last.x + .5, y: st.last.y + .5 });
  applyMask(); stroke = null; W.veil = false;
  return st;
}
function applyMask() { if (maskOn && tmpDirty) { tmpX.globalCompositeOperation = 'destination-in'; tmpX.drawImage(maskC, 0, 0); tmpX.globalCompositeOperation = 'source-over'; } }

/* ───── Cubo mágico y «colorear solo» ───── */
const FILLS = [['liso', 'Liso'], ['degradado', 'Degradado'], ['lunares', 'Lunares'], ['rayas', 'Rayas'], ['cuadros', 'Cuadros'], ['brillos', 'Brillos']];
function drawFill(c, m, style, seed) {
  const s = { h0: seed % 360, d: 0 }, rb = W.color.mode === 'rainbow', c1 = col(s), c2 = col(s, W.color.l > 70 ? -16 : 18, 1, 12);
  const { x, y, w, h } = m;
  if (rb && (style === 'liso' || style === 'degradado')) { const g = c.createLinearGradient(x, y, x + w, y + h); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${s.h0 + i * 55},95%,60%)`); c.fillStyle = g; c.fillRect(x, y, w, h); return; }
  c.fillStyle = c1; c.fillRect(x, y, w, h);
  if (style === 'degradado') { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col(s, 20, 1, 35)); g.addColorStop(1, col(s, -6, 1, -15)); c.fillStyle = g; c.fillRect(x, y, w, h); }
  c.fillStyle = c2;
  if (style === 'lunares') for (let j = Math.floor(y / 40); j * 40 < y + h + 40; j++) for (let i = Math.floor(x / 46) - 1; i * 46 < x + w + 46; i++) { c.beginPath(); c.arc(i * 46 + (j % 2 ? 23 : 0), j * 40, 11, 0, TAU); c.fill(); }
  if (style === 'rayas') { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineWidth = 15; c.strokeStyle = c2; c.beginPath(); for (let k = Math.floor((x - y - h) / 42) * 42; k < x + w + 42; k += 42) { c.moveTo(k, y - 8); c.lineTo(k + h + 16, y + h + 8); } c.stroke(); c.restore(); }
  if (style === 'cuadros') for (let j = Math.floor(y / 36); j * 36 < y + h; j++) for (let i = Math.floor(x / 36); i * 36 < x + w; i++) if ((i + j) & 1) c.fillRect(i * 36, j * 36, 36, 36);
  if (style === 'brillos') { const R = mulberry(seed); for (let i = 0, n = w * h / 700; i < n; i++) { const px = x + R() * w, py = y + R() * h, k = 2 + R() * 6; c.fillStyle = R() < .3 ? 'rgba(255,255,255,.95)' : col(s, 10 + R() * 30, 1, (R() - .5) * 50); starPath(c, px, py, k, k * .22, 4, 0); c.fill(); } }
}
function paintRegion(m, cx, cy, style, seed, delay) {
  const piece = mk(m.w, m.h), px = piece.getContext('2d');
  px.translate(-m.x, -m.y); drawFill(px, m, style, seed); px.setTransform(1, 0, 0, 1, 0, 0);
  px.globalCompositeOperation = 'destination-in'; px.drawImage(m.c, 0, 0);
  const rmax = Math.max(Math.hypot(cx - m.x, cy - m.y), Math.hypot(cx - m.x - m.w, cy - m.y), Math.hypot(cx - m.x, cy - m.y - m.h), Math.hypot(cx - m.x - m.w, cy - m.y - m.h)) + 4;
  const N = 16; let f = -delay;
  W.agents.push(() => {
    if (++f <= 0) return true;
    if (f === 1) Snd.pop();
    paintX.save(); paintX.beginPath(); paintX.arc(cx, cy, rmax * ease(f / N), 0, TAU); paintX.clip(); paintX.drawImage(piece, m.x, m.y); paintX.restore();
    if (f >= N) { paintX.drawImage(piece, m.x, m.y); return false; }
    return true;
  });
}
function doFills(x, y, style, seed) {
  flushTmp();
  const d = paintX.getImageData(0, 0, S, S).data, syms = symList(W.sym); mark.fill(0); let any = false;
  syms.forEach((T, k) => {
    const q = T({ x, y }), qx = clamp(q.x | 0, 0, S - 1), qy = clamp(q.y | 0, 0, S - 1), i0 = (qy * S + qx) * 4, r = d[i0], g = d[i0 + 1], b = d[i0 + 2], a = d[i0 + 3];
    const bb = flood(qx, qy, i => { if (lineA[i] >= 110) return false; const j = i * 4; return Math.abs(d[j] - r) + Math.abs(d[j + 1] - g) + Math.abs(d[j + 2] - b) + Math.abs(d[j + 3] - a) < 96; }, k + 1);
    if (bb) { paintRegion(maskFrom(bb), qx, qy, style, seed + k * 37, k * 2); any = true; }
  });
  return any;
}
const PALETTES = [
  [[338, 100, 62], [45, 100, 62], [182, 78, 54], [268, 72, 62], [88, 84, 62], [18, 100, 60], [210, 100, 62]],
  [[350, 80, 78], [28, 90, 78], [55, 90, 76], [150, 60, 74], [200, 80, 78], [265, 70, 80], [320, 70, 80]],
  [[12, 85, 55], [35, 90, 55], [48, 95, 58], [95, 50, 45], [175, 60, 40], [200, 60, 30], [340, 60, 45]],
  [[285, 90, 60], [320, 100, 60], [190, 100, 55], [150, 100, 55], [60, 100, 58], [255, 90, 66], [10, 100, 62]],
  [[200, 80, 52], [185, 70, 62], [165, 60, 55], [220, 75, 40], [45, 90, 68], [330, 70, 72], [260, 50, 62]],
];
function autoColor(seed) {
  flushTmp(); mark.fill(0);
  const R = mulberry(seed), pal = PALETTES[R() * PALETTES.length | 0], regs = []; let id = 0;
  for (let y = 9; y < S; y += 13) for (let x = 9; x < S; x += 13) {
    if (mark[y * S + x] || !lineTest(y * S + x) || id > 60000) continue;
    const bb = flood(x, y, lineTest, ++id); if (bb && bb.n > 140) regs.push({ bb, x, y });
  }
  regs.sort((a, b) => Math.hypot(a.x - C, a.y - C) - Math.hypot(b.x - C, b.y - C));
  const keep = W.color; let last = -1;
  regs.forEach((r, k) => {
    let pi; do pi = R() * pal.length | 0; while (pi === last && pal.length > 1); last = pi;
    const [h, s, l] = pal[pi]; W.color = { mode: 'solid', h: h + (R() - .5) * 14, s, l: l + (R() - .5) * 10 };
    const t = R(); paintRegion(maskFrom(r.bb), r.x, r.y, t < .72 ? 'liso' : t < .86 ? 'degradado' : t < .93 ? 'lunares' : 'rayas', seed + k, Math.min(k * 2, 90));
  });
  W.color = keep; return regs.length;
}

/* ───── Deshacer, rehacer y registro para la repetición ───── */
function copyPaint() { const c = mk(S); c.getContext('2d').drawImage(paintC, 0, 0); return c; }
function restorePaint(c) { paintX.setTransform(1, 0, 0, 1, 0, 0); resetCtx(paintX); paintX.clearRect(0, 0, S, S); if (c) paintX.drawImage(c, 0, 0); }
function killAgents() { W.agents.length = 0; tmpX.clearRect(0, 0, S, S); tmpDirty = false; W.overDraw = null; W.veil = false; paintC.style.opacity = 1; }
function pushUndo() { flushTmp(); W.undo.push({ c: copyPaint(), eyes: W.eyes.slice(), live: W.live.slice() }); if (W.undo.length > 12) W.undo.shift(); W.redo.length = 0; W.redoLog.length = 0; W.dirty = true; syncButtons(); }
function act(entry) { W.log.push(entry); }
function undo() {
  if (W.busy || !W.undo.length) return; killAgents();
  W.redo.push({ c: copyPaint(), eyes: W.eyes.slice(), live: W.live.slice() }); const u = W.undo.pop(); restorePaint(u.c); W.eyes = u.eyes; W.live = u.live;
  if (W.log.length) W.redoLog.push(W.log.pop()); syncButtons();
}
function redo() {
  if (W.busy || !W.redo.length) return; killAgents();
  W.undo.push({ c: copyPaint(), eyes: W.eyes.slice(), live: W.live.slice() }); const u = W.redo.pop(); restorePaint(u.c); W.eyes = u.eyes; W.live = u.live;
  if (W.redoLog.length) W.log.push(W.redoLog.pop()); syncButtons();
}
function resetPaint() { killAgents(); restorePaint(W.base); W.eyes = []; W.live = []; }
function syncButtons() { $('#bUndo').disabled = !W.undo.length; $('#bRedo').disabled = !W.redo.length; }

/* ───── Locuras: efectos sobre todo el dibujo ───── */
function anim(n, fn) { return new Promise(res => { let i = 0; W.agents.push(() => { fn(i, (i + 1) / n); if (++i < n) return true; res(); return false; }); }); }
const FX = {
  derretir: ['Derretir', '🫠', async seed => {
    const R = mulberry(seed), p1 = R() * 9, p2 = R() * 9, v = [];
    for (let x = 0; x < S; x += 8) v.push(Math.max(.6, 6 + 5 * Math.sin(x * .013 + p1) + 3.5 * Math.sin(x * .041 + p2) + R() * 3));
    await anim(46, (i, t) => { for (let k = 0; k < v.length; k++) paintX.drawImage(paintC, k * 8, 0, 8, S, k * 8, v[k] * (1 - t * .7), 8, S); });
  }],
  remolino: ['Remolino', '🌀', async seed => {
    const snap = copyPaint(), dir = seed & 1 ? 1 : -1, N = 44, RM = S * .72;
    await anim(40, (i, t) => {
      const ang = 2.6 * ease(t) * dir; paintX.clearRect(0, 0, S, S); paintX.drawImage(snap, 0, 0);
      for (let k = N; k >= 1; k--) { const f = k / N; paintX.save(); paintX.beginPath(); paintX.arc(C, C, RM * f, 0, TAU); paintX.clip(); paintX.clearRect(0, 0, S, S); paintX.translate(C, C); paintX.rotate(ang * Math.pow(1 - f, 1.4)); paintX.drawImage(snap, -C, -C); paintX.restore(); }
    });
  }],
  caleido: ['Caleidoscopio', '💠', async seed => {
    const snap = copyPaint(), out = mk(S), o = out.getContext('2d'), M = 12, A = TAU / M;
    for (let i = 0; i < M; i++) { o.save(); o.translate(C, C); if (i % 2) { o.rotate((i + 1) * A); o.scale(1, -1); } else o.rotate(i * A); o.beginPath(); o.moveTo(0, 0); o.arc(0, 0, S, -.004, A + .004); o.closePath(); o.clip(); o.drawImage(snap, -C, -C); o.restore(); }
    await anim(24, (i, t) => { paintX.clearRect(0, 0, S, S); paintX.globalAlpha = 1 - t; paintX.drawImage(snap, 0, 0); paintX.globalAlpha = t; paintX.save(); paintX.translate(C, C); paintX.rotate((1 - ease(t)) * .8); paintX.drawImage(out, -C, -C); paintX.restore(); paintX.globalAlpha = 1; });
  }],
  explotar: ['Explosión', '💥', async seed => {
    const snap = copyPaint(), R = mulberry(seed), T = 40, tiles = [];
    for (let y = 0; y < S; y += T) for (let x = 0; x < S; x += T) { const a = Math.atan2(y + T / 2 - C, x + T / 2 - C) + (R() - .5), d = 150 + R() * 650; tiles.push([x, y, Math.cos(a) * d, Math.sin(a) * d, (R() - .5) * 7]); }
    paintC.style.opacity = 0; let e = 0;
    W.overDraw = c => { for (const [x, y, dx, dy, r] of tiles) { c.save(); c.translate(x + T / 2 + dx * e, y + T / 2 + dy * e); c.rotate(r * e); c.drawImage(snap, x, y, T, T, -T / 2, -T / 2, T, T); c.restore(); } };
    await anim(84, (i, t) => { e = Math.sin(Math.PI * t) ** 1.5; });
    W.overDraw = null; paintC.style.opacity = 1;
  }],
  psico: ['Psicodelia', '🍭', async () => {
    const a = 18 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const m = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .140, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
    await anim(24, i => { if (i % 3) return; const im = paintX.getImageData(0, 0, S, S), d = im.data; for (let k = 0; k < d.length; k += 4) { if (!d[k + 3]) continue; const r = d[k], g = d[k + 1], b = d[k + 2]; d[k] = r * m[0] + g * m[1] + b * m[2]; d[k + 1] = r * m[3] + g * m[4] + b * m[5]; d[k + 2] = r * m[6] + g * m[7] + b * m[8]; } paintX.putImageData(im, 0, 0); });
  }],
  glitch: ['Glitch', '📺', async seed => {
    const snap = copyPaint(), R = mulberry(seed);
    await anim(26, (i, t) => {
      paintX.clearRect(0, 0, S, S); paintX.drawImage(snap, 0, 0);
      for (let k = 0; k < 11; k++) { const y = R() * S | 0, h = 14 + R() * 90 | 0, dx = (R() - .5) * 260 * (1.2 - t * .6); paintX.clearRect(0, y, S, h); paintX.drawImage(snap, 0, y, S, h, dx, y, S, h); }
      paintX.globalAlpha = .35; paintX.drawImage(snap, 12 * (1 - t) + 5, 0); paintX.globalAlpha = 1;
    });
  }],
  espejo: ['Espejo', '🪞', async () => {
    const snap = copyPaint();
    await anim(20, (i, t) => { paintX.save(); paintX.beginPath(); paintX.rect(C, 0, C * ease(t), S); paintX.clip(); paintX.clearRect(0, 0, S, S); paintX.translate(S, 0); paintX.scale(-1, 1); paintX.drawImage(snap, 0, 0); paintX.restore(); });
  }],
  mosaico: ['Mosaico', '🧩', async () => {
    const snap = copyPaint();
    await anim(14, (i, t) => { const g = 4 + Math.round(t * 22), n = Math.ceil(S / g), sm = mk(n), sx = sm.getContext('2d'); sx.drawImage(snap, 0, 0, n, n); paintX.clearRect(0, 0, S, S); paintX.imageSmoothingEnabled = false; paintX.drawImage(sm, 0, 0, n, n, 0, 0, n * g, n * g); paintX.imageSmoothingEnabled = true; });
  }],
  ondas: ['Ondas', '🌊', async seed => {
    const snap = copyPaint(), ph = (seed % 100) / 10;
    await anim(34, (i, t) => { paintX.clearRect(0, 0, S, S); const A = 46 * ease(t); for (let y = 0; y < S; y += 5) paintX.drawImage(snap, 0, y, S, 5, Math.sin(y * .018 + ph + t * 3) * A, y, S, 5); });
  }],
};
async function runFx(id, seed, replaying) {
  if (!replaying) { if (W.busy) return; pushUndo(); act({ t: 'fx', id, seed }); }
  W.busy = true; Snd.whoosh();
  try { await FX[id][2](seed); } finally { resetCtx(paintX); if (!W.replaying) W.busy = false; }
}

/* ───── Zonas de la plantilla: se iluminan antes de pintar ───── */
function buildZones() {
  zones = [null]; labels.fill(0); hl = { key: '' }; if (!W.tpl) return; let id = 0;
  for (let y = 3; y < S; y += 6) for (let x = 3; x < S; x += 6) { const i = y * S + x; if (!labels[i] && lineTest(i) && id < 65000) { const bb = flood(x, y, lineTest, ++id, labels); zones[id] = { bb }; } }
}
function hoverZone(c, now) {
  const b = W.brush; if (!W.tpl || !W.ptr.on || stroke || W.busy || !(b.fillTool || (W.inside && !b.raw && !b.live))) return;
  const x = W.ptr.x | 0, y = W.ptr.y | 0; if (x < 0 || y < 0 || x >= S || y >= S) return;
  const id = labels[y * S + x]; if (!id) return;
  const z = zones[id]; if (!z.m) z.m = maskFrom(z.bb, labels);
  const rb = W.color.mode === 'rainbow', key = id + '|' + (rb ? 'rb' : W.color.h + ',' + W.color.s + ',' + W.color.l);
  if (hl.key !== key) {
    const m = z.m, t = mk(m.w, m.h), tx = t.getContext('2d');
    if (rb) { const g = tx.createLinearGradient(0, 0, m.w, m.h); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${i * 55},95%,60%)`); tx.fillStyle = g; } else tx.fillStyle = col({ h0: 0, d: 0 });
    tx.fillRect(0, 0, m.w, m.h);
    tx.strokeStyle = 'rgba(255,255,255,.6)'; tx.lineWidth = 7; tx.beginPath(); for (let k = -m.h; k < m.w; k += 26) { tx.moveTo(k, 0); tx.lineTo(k + m.h, m.h); } tx.stroke();
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m.c, 0, 0);
    hl = { key, c: t, x: m.x, y: m.y };
  }
  c.globalAlpha = .4 + .12 * Math.sin(now / 200); c.drawImage(hl.c, hl.x, hl.y); c.globalAlpha = 1;
}

/* ───── Capa viva: ojos saltones, guías, cursor y confeti ───── */
function drawEyes(c, now) {
  for (const e of W.eyes) {
    const dx = W.ptr.x - e.x, dy = W.ptr.y - e.y, d = Math.hypot(dx, dy) || 1, k = Math.min(e.r * .42, d * .12), bl = ((now + e.b) % 4300) < 130;
    c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = Math.max(2, e.r * .12);
    c.beginPath(); c.ellipse(e.x, e.y, e.r, bl ? e.r * .12 : e.r, 0, 0, TAU); c.fill(); c.stroke();
    if (bl) continue;
    const px = e.x + dx / d * k, py = e.y + dy / d * k;
    c.fillStyle = '#111'; c.beginPath(); c.arc(px, py, e.r * .48, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px - e.r * .16, py - e.r * .18, e.r * .14, 0, TAU); c.fill();
  }
}
function confetti(n = 140) { for (let i = 0; i < n; i++) W.over.push({ x: C + (Math.random() - .5) * 300, y: S * .55, vx: (Math.random() - .5) * 34, vy: -14 - Math.random() * 30, r: Math.random() * TAU, h: Math.random() * 360, l: 90 + Math.random() * 60 }); }
function renderFx(now) {
  const c = fxX; c.clearRect(0, 0, S, S);
  if (W.veil) c.drawImage(veilC, 0, 0);
  hoverZone(c, now);
  if (W.overDraw) W.overDraw(c);
  drawEyes(c, now);
  Lesson.draw(c, now);
  if (W.sym !== 'none' && (W.ptr.on || stroke)) {
    c.save(); c.strokeStyle = PAPER[W.paper].dark ? 'rgba(255,255,255,.22)' : 'rgba(40,20,90,.18)'; c.lineWidth = 2; c.setLineDash([10, 12]); c.beginPath();
    const m = /(\d+)/.exec(W.sym), n = W.sym === 'v' ? 2 : W.sym === 'h' ? 2 : W.sym === '4' ? 4 : +m[1], off = W.sym === 'h' ? 0 : Math.PI / 2;
    for (let i = 0; i < n; i++) { const a = off + i * TAU / n; c.moveTo(C, C); c.lineTo(C + Math.cos(a) * S, C + Math.sin(a) * S); }
    c.stroke(); c.restore();
  }
  if (W.over.length) {
    W.over = W.over.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += .9; p.vx *= .985; p.r += .2; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = `hsl(${p.h},95%,60%)`; c.fillRect(-10, -6, 20, 12); c.restore(); return --p.l > 0 && p.y < S + 40; });
  }
  if (W.ptr.on && W.ptr.mouse && !W.busy && !W.brush.fillTool) {
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(W.ptr.x, W.ptr.y, Math.max(3, W.size / 2), 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.stroke();
  }
}
function compose(c, size, now) {
  c.drawImage(bgC, 0, 0, size, size); c.drawImage(paintC, 0, 0, size, size); if (tmpDirty) c.drawImage(tmpC, 0, 0, size, size); if (W.live.length) { animX.clearRect(0, 0, S, S); drawLive(animX, now); c.drawImage(animC, 0, 0, size, size); } c.drawImage(lineC, 0, 0, size, size);
  c.save(); c.scale(size / S, size / S); drawEyes(c, now); c.restore();
}
function loop(now) {
  requestAnimationFrame(loop);
  if ($('#studio').hidden) return;
  if (W.agents.length) {
    const ag = W.agents; W.agents = [];
    for (const a of ag) { if (a()) W.agents.push(a); }
    resetCtx(paintX); resetCtx(tmpX);
    if (W.P === tmpX) { tmpDirty = true; applyMask(); }
  }
  if (!stroke && !W.agents.length && tmpDirty) flushTmp();
  if (W.live.length || animDirty) { animX.clearRect(0, 0, S, S); animDirty = W.live.length > 0; if (animDirty) drawLive(animX, now); }
  renderFx(now);
  if (W.rec) compose(W.rec.x, W.rec.c.width, now);
  if (W.cap && ++W.cap.k % W.cap.every === 0) grab(now);
}

/* ───── Repetición a cámara rápida (y vídeo) ───── */
const frame = () => new Promise(r => requestAnimationFrame(r));
const frames = async n => { while (n-- > 0) await frame(); };
async function replay(record) {
  if (W.busy) return;
  if (!W.log.length) { toast('Pinta algo primero y luego lo repetimos'); return; }
  flushTmp(); killAgents();
  const final = copyPaint(), finalEyes = W.eyes.slice(), finalLive = W.live.slice(), keep = { brush: W.brush, color: W.color, size: W.size, sym: W.sym };
  W.busy = W.replaying = true; W.stop = false; resetPaint(); toast(record ? 'Grabando cómo lo pintaste…' : 'Repetición. Toca el lienzo para saltarla', 2600);
  if (record === 'gif') W.cap = { frames: [], every: 3, k: 0 };
  let mr = null, chunks = [];
  if (record === true) {
    try {
      const c = mk(720); W.rec = { c, x: c.getContext('2d') };
      const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
      mr = new MediaRecorder(c.captureStream(30), { mimeType: mime, videoBitsPerSecond: 5e6 }); mr.ondataavailable = e => e.data.size && chunks.push(e.data); mr.start();
    } catch (e) { W.rec = null; mr = null; toast('Este navegador no puede grabar vídeo'); }
  }
  try {
  await frames(12);
  for (const e of W.log) {
    if (W.stop) break;
    if (e.t === 'stroke') {
      W.brush = BRUSH[e.b]; W.color = e.c; W.size = e.z; W.sym = e.s;
      beginStroke(e.p[0][0], e.p[0][1], e.p[0][2], e.seed);
      const k = Math.max(2, Math.ceil(e.p.length / 26));
      for (let i = 1; i < e.p.length; i++) { moveStroke(e.p[i][0], e.p[i][1], e.p[i][2]); if (i % k === 0) { Snd.stroke(e.p[i][0], e.p[i][1], W.brush.snd); await frame(); if (W.stop) break; } }
      endStroke(); await frames(2);
    } else if (e.t === 'fill') { W.color = e.c; W.sym = e.s; doFills(e.x, e.y, e.f, e.seed); await frames(9); }
    else if (e.t === 'auto') { autoColor(e.seed); await frames(70); }
    else if (e.t === 'fx') await runFx(e.id, e.seed, true);
    else if (e.t === 'clear') resetPaint();
  }
  for (let i = 0; i < 50 && W.agents.length && !W.stop; i++) await frame();
  } catch (err) { console.error(err); }
  stroke = null; Object.assign(W, keep); killAgents(); restorePaint(final); W.eyes = finalEyes; W.live = finalLive;
  if (mr) {
    await frames(40);
    try { await new Promise(res => { mr.onstop = res; mr.stop(); setTimeout(res, 3000); }); } catch (e) { } W.rec = null;
    const blob = new Blob(chunks, { type: mr.mimeType }); showShare(blob, mr.mimeType.includes('mp4') ? 'mp4' : 'webm', 'Tu vídeo');
  }
  let capFrames = null; if (W.cap) { await frames(2); const now = performance.now(); for (let i = 0; i < 4; i++) grab(now + i * 120); capFrames = W.cap.frames; W.cap = null; }
  W.busy = W.replaying = false; selectUI(); return capFrames;
}

/* ───── Guardar, descargar y galería (IndexedDB) ───── */
const stamp = () => new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const to = setTimeout(() => rej(new Error('almacenamiento sin respuesta')), 4000);
    let rq; try { rq = indexedDB.open('paintwild', 1); } catch (e) { return rej(e); }
    rq.onupgradeneeded = () => rq.result.createObjectStore('obras', { keyPath: 'id' });
    rq.onerror = rq.onblocked = () => rej(rq.error);
    rq.onsuccess = () => { try { const db = rq.result, tx = db.transaction('obras', mode), r = fn(tx.objectStore('obras')); tx.oncomplete = () => { clearTimeout(to); db.close(); res(r.result); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); }; } catch (e) { rej(e); } };
  });
}
/* guarda una foto del estado actual; nunca bloquea la interfaz aunque el almacenamiento tarde o falle */
function saveWork(quiet) {
  flushTmp();
  const th = mk(360); compose(th.getContext('2d'), 360, performance.now());
  W.id = W.id || Date.now(); W.dirty = false;
  const rec = { id: W.id, t: Date.now(), tpl: W.tpl ? W.tpl.id : null, seed: W.seed, paper: W.paper, name: W.name || (W.tpl ? W.tpl.n : PAPER[W.paper].n), lesson: !!W.name, thumb: th.toDataURL('image/jpeg', .85), eyes: W.eyes.slice(), live: W.live.slice() };
  return new Promise(done => {
    const fail = () => { if (!quiet) toast('No se pudo guardar aquí. Usa Descargar para no perderlo'); done(); };
    try { paintC.toBlob(async blob => { rec.paint = blob; try { await idb('readwrite', s => s.put(rec)); if (!quiet) { toast('Guardado en tus obras'); confetti(60); Snd.fanfare(); } done(); } catch (e) { fail(); } }, 'image/png'); } catch (e) { fail(); }
  });
}
function exportPng() {
  flushTmp(); const c = mk(S); compose(c.getContext('2d'), S, performance.now());
  c.toBlob(b => { showShare(b, 'png', 'Tu obra'); confetti(80); Snd.fanfare(); }, 'image/png');
}
/* ───── Animación en GIF: bucle de las pinturas animadas o, si no hay, cómo se pintó el dibujo ───── */
const GIF = 400, gifC = mk(GIF), gifX = gifC.getContext('2d', { willReadFrequently: true });
function grab(now) {
  const cp = W.cap; compose(gifX, GIF, now); cp.frames.push(gifX.getImageData(0, 0, GIF, GIF).data);
  if (cp.frames.length >= 96) { cp.frames = cp.frames.filter((_, i) => i % 2 === 0); cp.every *= 2; }
}
async function exportGif() {
  if (W.busy) return; flushTmp();
  let fr, delays;
  if (W.live.length || W.eyes.length) {
    const t0 = performance.now(); W.cap = { frames: [], every: 1, k: 0 }; for (let i = 0; i < 36; i++) grab(t0 + i * 85); fr = W.cap.frames; W.cap = null; delays = fr.map(() => 8);
  } else if (W.log.length) {
    fr = await replay('gif'); if (!fr || !fr.length) return; delays = fr.map((_, i) => i >= fr.length - 4 ? 45 : 9);
  } else return toast('Aún no hay nada que animar: usa una pintura animada o pinta algo y grabo cómo lo haces', 4500);
  W.busy = true; toast('Creando el GIF…', 60000);
  try { const blob = await gifEncode(fr, GIF, GIF, delays, k => { $('#toast').textContent = 'Creando el GIF… ' + Math.round(k * 100) + '%'; }); $('#toast').classList.remove('show'); showShare(blob, 'gif', 'Tu animación'); confetti(80); Snd.fanfare(); }
  catch (e) { console.error(e); toast('No se pudo crear el GIF'); }
  W.busy = false;
}
/* ───── Ventana de resultado: vista previa, compartir (WhatsApp y demás) y descargar ───── */
let shareItem = null;
function showShare(blob, ext, title) {
  const name = 'paintwild-' + stamp() + '.' + ext, file = new File([blob], name, { type: blob.type });
  if (shareItem) URL.revokeObjectURL(shareItem.url);
  shareItem = { blob, name, file, url: URL.createObjectURL(blob) };
  const vid = ext === 'mp4' || ext === 'webm', img = $('#shImg'), v = $('#shVid');
  img.hidden = vid; v.hidden = !vid; if (vid) { v.src = shareItem.url; } else { v.removeAttribute('src'); img.src = shareItem.url; }
  let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { }
  $('#shShare').hidden = !can; $('#shTitle').textContent = title;
  $('#shNote').textContent = (can ? 'Pulsa Compartir y elige WhatsApp o la app que quieras.' : 'Este dispositivo no deja compartir directamente: descárgalo y adjúntalo en WhatsApp.') + ' Pesa ' + (blob.size > 1e6 ? (blob.size / 1e6).toFixed(1) + ' MB' : Math.ceil(blob.size / 1e3) + ' KB') + '.';
  $('#share').hidden = false;
}
function initShare() {
  const close = () => { $('#share').hidden = true; $('#shVid').pause(); };
  $('#shClose').onclick = close; $('#share').onclick = e => { if (e.target.id === 'share') close(); };
  $('#shDown').onclick = () => { download(shareItem.blob, shareItem.name); toast('Descargado'); };
  $('#shShare').onclick = async () => { try { await navigator.share({ files: [shareItem.file], title: 'Paintwild' }); } catch (e) { if (e.name !== 'AbortError') toast('No se pudo compartir. Prueba a descargarlo'); } };
}

/* ───── Abrir el estudio ───── */
function paintLine() {
  const im = lineX.createImageData(S, S), d = im.data, v = PAPER[W.paper].dark ? 255 : 18;
  for (let i = 0, o = 0; i < lineA.length; i++, o += 4) { d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = lineA[i]; }
  lineX.putImageData(im, 0, 0);
}
function setPaper(id) { W.paper = id; bgX.setTransform(1, 0, 0, 1, 0, 0); PAPER[id].draw(bgX); paintLine(); }
async function openStudio(o) {
  Lesson.stop();
  $('#home').hidden = true; $('#studio').hidden = false; closePop();
  try { if (!history.state || !history.state.studio) history.pushState({ studio: 1 }, ''); } catch (e) { }
  Object.assign(W, { tpl: o.tpl ? TEMPLATES[o.tpl] : null, seed: o.seed || newSeed(), id: o.id || null, name: o.name || null, base: null, log: [], undo: [], redo: [], redoLog: [], eyes: o.eyes || [], live: o.live || [], dirty: false, busy: false, sym: 'none', chaos: false });
  killAgents(); stopDare(); clearInterval(chaosT);
  lineA = new Uint8Array(S * S);
  if (W.tpl) {
    const t = mk(S), tx = t.getContext('2d', { willReadFrequently: true }); renderTemplate(tx, S, W.tpl, W.seed);
    const d = tx.getImageData(0, 0, S, S).data; for (let i = 0, o2 = 0; i < lineA.length; i++, o2 += 4) lineA[i] = 255 - d[o2 + 1];
  }
  setPaper(o.paper || 'blanco');
  paintX.clearRect(0, 0, S, S);
  if (o.paint) { try { const bmp = await createImageBitmap(o.paint); paintX.drawImage(bmp, 0, 0); W.base = copyPaint(); } catch (e) { } }
  else if (PAPER[W.paper].scratch) { paintX.fillStyle = '#14111f'; paintX.fillRect(0, 0, S, S); W.base = copyPaint(); }
  W.inside = !!W.tpl; $('#bInside').hidden = !W.tpl; buildZones();
  if (PAPER[W.paper].scratch && !o.paint) { W.brush = BRUSH.goma; W.size = 22; toast('Rasca con la goma y descubre los colores', 3200); }
  else if (!W.brush || W.brush.id === 'goma') W.brush = BRUSH.tinta;
  const g0 = groupOf(W.brush.id); if (g0 >= 0) W.gLast[g0] = W.brush.id;
  selectUI(); syncButtons(); fitStage();
}
function goHome() {
  if ($('#studio').hidden) return;
  finishStroke(); closePop(); Lesson.stop();
  if (W.busy) W.stop = true; else if (W.dirty) saveWork(true).then(buildGallery);
  stopDare(); W.chaos = false; $('#studio').hidden = true; $('#home').hidden = false; buildGallery();
}
function fitStage() { const w = $('#stageWrap'), s = Math.max(120, Math.min(w.clientWidth - 16, w.clientHeight - (Lesson.cur ? $('#lesson').offsetHeight + 20 : 46))), st = $('#stage').style; st.width = st.height = s + 'px'; }
addEventListener('resize', fitStage);

/* ───── Puntero ───── */
function pos(e) { const r = fxC.getBoundingClientRect(); return { x: (e.clientX - r.left) * S / r.width, y: (e.clientY - r.top) * S / r.height }; }
const press = e => e.pointerType === 'pen' && e.pressure ? e.pressure : .5;
fxC.addEventListener('pointerdown', e => {
  if (e.button > 0) return; e.preventDefault(); closePop(); Snd.init();
  if (W.replaying) { W.stop = true; return; }
  if (W.busy) return;
  finishStroke();                                   // un trazo que se quedó sin «soltar» no bloquea el lienzo
  const p = pos(e); W.ptr.x = p.x; W.ptr.y = p.y; W.ptr.mouse = e.pointerType === 'mouse'; W.ptr.on = true;
  const seed = newSeed();
  if (W.brush.fillTool) {
    pushUndo(); const c = { ...W.color };
    if (doFills(p.x, p.y, W.fill, seed)) act({ t: 'fill', x: p.x, y: p.y, c, s: W.sym, f: W.fill, seed });
    else { W.undo.pop(); syncButtons(); toast('Ahí hay una línea. Toca dentro de una zona'); }
    return;
  }
  pushUndo(); try { fxC.setPointerCapture(e.pointerId); } catch (_) { }
  stroke = null; beginStroke(p.x, p.y, press(e), seed); stroke.pid = e.pointerId; stroke.c = { ...W.color }; Lesson.pt(p.x, p.y, true);
  Snd.stroke(p.x, p.y, W.brush.snd);
});
fxC.addEventListener('pointermove', e => {
  const p = pos(e); W.ptr.x = p.x; W.ptr.y = p.y; W.ptr.on = true; W.ptr.mouse = e.pointerType === 'mouse';
  if (!stroke || stroke.pid !== e.pointerId || W.replaying) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) { const q = pos(ev); moveStroke(q.x, q.y, press(ev)); Lesson.pt(q.x, q.y); }
  Snd.stroke(p.x, p.y, W.brush.snd);
});
function finishStroke() {
  if (!stroke || W.replaying) return;
  const c = stroke.c, st = endStroke(); if (!c) return;
  act({ t: 'stroke', b: st.br.id, c, z: W.size, s: W.sym, seed: st.seed, p: st.pts });
  Lesson.up();
}
const pointerEnd = e => { if (stroke && stroke.pid === e.pointerId) finishStroke(); };
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) fxC.addEventListener(ev, pointerEnd);
addEventListener('blur', finishStroke); document.addEventListener('visibilitychange', finishStroke);
fxC.addEventListener('pointerleave', () => { W.ptr.on = false; });
addEventListener('keydown', e => {
  if ($('#studio').hidden) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  else if (e.key === '[') setSize(W.size - 6); else if (e.key === ']') setSize(W.size + 6);
  else if (e.key === 'Escape') { closePop(); $('#share').hidden = true; }
});

/* ───── Interfaz del estudio ───── */
const SWATCHES = ['#111111', '#ffffff', '#8d99ae', '#8b5a2b', '#ff3d81', '#ff5a36', '#ff9f1c', '#ffd23f', '#a6f04b', '#2fbf71', '#0fa3b1', '#2de2e6', '#3a86ff', '#5e60ce', '#9d4edd', '#f15bb5', '#ff99c8', '#ffe5b4', '#d4a373', '#0b132b'];
const RAINBOW = { mode: 'rainbow', h: 0, s: 95, l: 58 };
const GROUPS = [
  ['Clásicos', 'Clásicos', ['tinta', 'cali', 'acuarela', 'tiza', 'spray']],
  ['Telas', 'Telas', ['punto', 'escoces', 'vaquero', 'estampado', 'seda', 'encaje', 'bordado', 'costura']],
  ['Animadas', 'Animadas', ['rio', 'luces', 'desfile', 'serpiente', 'latido', 'llama', 'chispas', 'electricidad', 'lava', 'cometas', 'corazonesv', 'hormigas', 'telaviva']],
  ['Naturaleza viva', 'Naturaleza', ['agua', 'hierba', 'viento', 'lluvia', 'nieve', 'burbujas2', 'luciernagas', 'peces', 'olas', 'humo', 'hojas', 'mariposas', 'aurora']],
  ['Luz y brillo', 'Brillo', ['neon', 'arco', 'tubo', 'purpu', 'galaxia', 'rayo']],
  ['Crecen solos', 'Crecen', ['vid', 'flores', 'fuego', 'gota', 'cohetes']],
  ['Texturas', 'Texturas', ['tela', 'pelo', 'pixel', 'confeti', 'burb']],
  ['Sellos', 'Sellos', ['estrellas', 'cora', 'emoji', 'ojos']],
  ['Retocar', 'Retocar', ['goma', 'dedo']],
];
const SHORT = { arco: 'Arcoíris', flores: 'Flores', gota: 'Goteo', cohetes: 'Fuegos', ojos: 'Ojos', pelo: 'Pelo', emoji: 'Pegatinas', punto: 'Lana', escoces: 'Escocesa', vaquero: 'Vaquera', estampado: 'Estampado', seda: 'Seda', bordado: 'Bordado', rio: 'Río', luces: 'Luces', latido: 'Latido', hierba: 'Hierba', lluvia: 'Lluvia', burbujas2: 'Burbujas', hojas: 'Hojas', aurora: 'Aurora', corazonesv: 'Latidos', telaviva: 'Telaraña' };
const SIZES = [6, 14, 26, 44, 70, 110];
W.gLast = GROUPS.map(g => g[2][0]);
const groupOf = id => GROUPS.findIndex(g => g[2].includes(id));
const mkEl = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
function setColor(hex) { W.color = Object.assign({ mode: 'solid', hex }, hex2hsl(hex)); selectUI(); }
function setSize(v) { W.size = clamp(v, 4, 130); selectUI(); }
function setBrush(id) { W.brush = BRUSH[id]; const g = groupOf(id); if (g >= 0) W.gLast[g] = id; selectUI(); }

/* ───── Desplegables: un solo panel flotante para la columna de herramientas y los menús de arriba ───── */
let popKey = null;
function closePop() { $('#pop').hidden = true; popKey = null; $$('.open').forEach(e => e.classList.remove('open')); }
function openPop(anchor, key, build) {
  const p = $('#pop'); closePop(); p.innerHTML = ''; build(p); popKey = key; anchor.classList.add('open'); p.hidden = false; p.scrollTop = 0;
  const r = anchor.getBoundingClientRect(), sr = $('#studio').getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight, inRail = !!anchor.closest('#rail'), rail = $('#rail');
  let x, y;
  if (!inRail) { x = r.left - sr.left; y = r.bottom - sr.top + 8; }
  else if (rail.offsetWidth > rail.offsetHeight) { x = r.left - sr.left + r.width / 2 - pw / 2; y = rail.getBoundingClientRect().top - sr.top - ph - 8; }
  else { x = rail.getBoundingClientRect().right - sr.left + 8; y = r.top - sr.top - 12; }
  p.style.left = clamp(x, 8, Math.max(8, sr.width - pw - 8)) + 'px'; p.style.top = clamp(y, 8, Math.max(8, sr.height - ph - 8)) + 'px';
}
const optBtn = (cls, html, title, fn) => { const b = mkEl('button', cls, html); b.dataset.opt = 1; if (title) b.title = title; b.onclick = fn; return b; };
function flyout(p, key) {
  if (typeof key === 'number') {
    const [name, , ids] = GROUPS[key]; p.append(mkEl('h3', '', name)); const g = mkEl('div', 'pg'); g.style.setProperty('--n', Math.min(4, ids.length));
    ids.forEach(id => g.append(optBtn('br' + (W.brush.id === id ? ' on' : ''), `<i>${ic(id)}</i>${SHORT[id] || BRUSH[id].n}`, BRUSH[id].n, () => { setBrush(id); closePop(); })));
    p.append(g);
  } else if (key === 'color') {
    const rb = W.color.mode === 'rainbow', inSw = !rb && SWATCHES.includes(W.color.hex);
    p.append(mkEl('h3', '', 'Color')); const cb = mkEl('div', 'cbtns');
    cb.append(optBtn('btn' + (rb ? ' on' : ''), '<i class="chip rb2"></i>Arcoíris', '', () => { W.color = { ...RAINBOW }; selectUI(); closePop(); }),
      optBtn('btn' + (!rb && !inSw ? ' on' : ''), `<i>${ic('pick')}</i>Otro color`, '', () => { closePop(); const c = $('#colorPick'); try { c.showPicker ? c.showPicker() : c.click(); } catch (e) { c.click(); } }),
      optBtn('btn', `<i>${ic('dice')}</i>Al azar`, '', () => { setColor('#' + [0, 0, 0].map(() => (60 + Math.random() * 195 | 0).toString(16).padStart(2, '0')).join('')); closePop(); }));
    const sw = mkEl('div'); sw.id = 'swatches';
    SWATCHES.forEach(h => { const b = optBtn('sw' + (!rb && W.color.hex === h ? ' on' : ''), '', 'Color ' + h, () => { setColor(h); closePop(); }); b.style.background = h; sw.append(b); });
    p.append(cb, sw);
  } else if (key === 'size') {
    p.append(mkEl('h3', '', 'Grosor')); const row = mkEl('div', '', '<input id="size" type="range" min="4" max="130" aria-label="Grosor"><span id="dot"><i></i></span>'); row.id = 'sizeRow';
    const pr = mkEl('div', 'presets'); SIZES.forEach(z => { const b = optBtn('btn', '<b></b>', 'Grosor ' + z, () => { setSize(z); closePop(); }); const d = clamp(z * .28, 4, 30); b.firstChild.style.cssText = `width:${d}px;height:${d}px`; pr.append(b); });
    p.append(row, pr); row.firstChild.value = W.size; row.firstChild.oninput = e => { W.size = +e.target.value; selectUI(); };
  } else if (key === 'cubo') {
    p.append(mkEl('h3', '', 'Cubo: elige el relleno')); const g = mkEl('div', 'pg'); g.style.setProperty('--n', 3);
    FILLS.forEach(([id, n]) => { const b = optBtn('fl' + (W.fill === id ? ' on' : ''), '<span></span>' + n, 'Relleno: ' + n, () => { W.fill = id; W.brush = BRUSH.cubo; selectUI(); closePop(); }); b.dataset.id = id; g.append(b); });
    p.append(g);
  }
}
function menu(anchor, key, sections) {
  if (popKey === key) return closePop();
  openPop(anchor, key, p => sections.forEach(([title, items]) => {
    if (!items.length) return; p.append(mkEl('h3', '', title)); const g = mkEl('div', 'pg'); g.style.setProperty('--n', Math.min(4, Math.max(2, items.length)));
    items.forEach(it => g.append(optBtn('btn' + (it.on ? ' on' : ''), `<i>${ic(it.i)}</i>${it.n}`, '', () => { if (!it.keep) closePop(); it.fn(); selectUI(); })));
    p.append(g);
  }));
  selectUI();
}
/* tocar abre el desplegable; mantener y deslizar hasta una opción la elige al soltar */
function railDown(e, key, el) {
  e.preventDefault(); Snd.init(); try { el.releasePointerCapture(e.pointerId); } catch (_) { }
  if (popKey === key) return closePop();
  if (typeof key === 'number') setBrush(W.gLast[key]); else if (key === 'cubo') { W.brush = BRUSH.cubo; selectUI(); }
  openPop(el, key, p => flyout(p, key)); selectUI();
  const at = ev => { const t = document.elementFromPoint(ev.clientX, ev.clientY); return t && t.closest('#pop [data-opt]'); };
  const clear = () => $$('#pop .hov').forEach(x => x.classList.remove('hov'));
  const mv = ev => { clear(); const o = at(ev); if (o) o.classList.add('hov'); };
  const up = ev => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); clear(); const o = ev.type === 'pointerup' && at(ev); if (o) o.click(); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
}
function buildStudioUI() {
  const rail = $('#rail');
  const add = (key, label, inner) => { const el = mkEl('button', 'rb', `${inner}<span>${label}</span>`); el.dataset.k = key; el.title = label; el.addEventListener('pointerdown', e => railDown(e, key, el)); el.onclick = e => { if (e.detail === 0) railDown(e, key, el); }; rail.append(el); };
  add('color', 'Color', '<i class="disc"></i>'); add('size', 'Grosor', '<i class="szd"><b></b></i>');
  GROUPS.slice(0, 8).forEach((g, k) => add(k, g[1], '<i></i>'));
  add('cubo', 'Cubo', `<i>${ic('cubo')}</i>`); add(8, 'Retocar', '<i></i>');
  $('#colorPick').oninput = e => setColor(e.target.value);
  $('#bBack').onclick = () => { const st = history.state && history.state.studio; goHome(); if (st) try { history.back(); } catch (e) { } };
  $('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
  $('#bClear').onclick = () => { if (W.busy) return; pushUndo(); act({ t: 'clear' }); resetPaint(); Snd.whoosh(); toast('Borrado. Pulsa Deshacer si era sin querer'); };
  $('#bInside').onclick = () => { W.inside = !W.inside; selectUI(); };
  $('#bSym').onclick = e => menu(e.currentTarget, 'sym', [['Simetría', SYMS.map(([id, n, i]) => ({ i, n, on: W.sym === id, fn: () => { W.sym = id; } }))]]);
  const papers = el => menu(el, 'paper', [['Papel', PAPERS.filter(p => !p.scratch).map(p => ({ i: p.dark ? 'paperDark' : 'paper', n: p.n, on: W.paper === p.id, fn: () => setPaper(p.id) }))]]);
  $('#bMagic').onclick = e => menu(e.currentTarget, 'magic', [
    ['Magia', W.tpl ? [{ i: 'wand', n: 'Colorear solo', fn: () => { if (W.busy) return; const seed = newSeed(); pushUndo(); act({ t: 'auto', seed }); autoColor(seed); } }] : []],
    ['Locuras: transforman todo el dibujo', Object.entries(FX).map(([id, [n]]) => ({ i: 'fx_' + id, n, fn: () => runFx(id, newSeed()) }))]]);
  $('#bMore').onclick = e => { const el = e.currentTarget; menu(el, 'more', [
    ['Lienzo', [{ i: 'paper', n: 'Cambiar papel', keep: true, fn: () => papers(el) }]],
    ['Juego', [{ i: 'watch', n: 'Reto', fn: startDare }, { i: 'chaos', n: 'Modo caos', on: !!W.chaos, fn: toggleChaos }]],
    ['Repetición', [{ i: 'play', n: 'Ver cómo lo pintaste', fn: () => replay(false) }].concat(window.MediaRecorder ? [{ i: 'rec', n: 'Grabar vídeo', fn: () => replay(true) }] : [])],
    ['Sonido', [{ i: 'sound', n: W.sound ? 'Música: sí' : 'Música: no', on: W.sound, fn: () => { W.sound = !W.sound; Snd.init(); } }]]]); };
  $('#bSave').onclick = e => menu(e.currentTarget, 'save', [['Guardar', [{ i: 'save', n: 'En tus obras', fn: () => saveWork(false) }]], ['Descargar o compartir', [{ i: 'image', n: 'Imagen', fn: exportPng }, { i: 'replay', n: 'Animación GIF', fn: exportGif }]]]);
  initShare();
  document.addEventListener('pointerdown', e => { if (popKey !== null && !e.target.closest('#pop') && !e.target.closest('.rb') && !e.target.closest('.btn.menu')) closePop(); });
}
function hintHTML() {
  const b = W.brush;
  if (b.fillTool) return W.tpl ? '<b>Cubo:</b> toca una zona del dibujo y se rellena entera.' : '<b>Cubo:</b> toca dentro de una forma cerrada para rellenarla.';
  if (b.id === 'goma') return '<b>Goma:</b> borra tu pintura' + (W.tpl ? ', nunca las líneas del dibujo.' : '.');
  if (b.id === 'dedo') return '<b>Dedo:</b> arrastra para emborronar la pintura.';
  if (b.anim) return '<b>' + b.n + ':</b> pintura animada. La goma no la borra; usa Deshacer.';
  if (b.live) return '<b>Ojos:</b> toca para pegar ojos que siguen al puntero.';
  const sym = W.sym !== 'none' ? ' Simetría activada.' : '';
  if (W.tpl) return '<b>' + b.n + '.</b> ' + (W.inside ? 'Sin salirse activado: solo pintas dentro de la zona iluminada.' : 'Pincel libre: pintas por encima de todo el dibujo.') + sym;
  return '<b>' + b.n + ':</b> arrastra sobre el lienzo para pintar.' + sym;
}
const CONIC = 'conic-gradient(#ff3d81,#ffd23f,#a6f04b,#2de2e6,#3a86ff,#9d4edd,#ff3d81)';
function selectUI() {
  const rb = W.color.mode === 'rainbow', g = groupOf(W.brush.id);
  $$('.rb').forEach(el => {
    const k = el.dataset.k, i = el.firstChild;
    if (k === 'color') i.style.background = rb ? CONIC : W.color.hex;
    else if (k === 'size') { const d = clamp(W.size * .22, 4, 26); i.firstChild.style.cssText = `width:${d}px;height:${d}px`; }
    else if (k === 'cubo') el.classList.toggle('on', !!W.brush.fillTool);
    else { const id = W.gLast[+k]; if (i.dataset.id !== id) { i.innerHTML = ic(id); i.dataset.id = id; } el.classList.toggle('on', +k === g); }
  });
  const c1 = rb ? '#ff3d81' : W.color.hex, c2 = rb ? '#2de2e6' : `hsl(${W.color.h + 12},${W.color.s}%,${clamp(W.color.l + (W.color.l > 70 ? -16 : 18), 0, 100)}%)`;
  const bgs = { liso: c1, degradado: `linear-gradient(${c2},${c1})`, lunares: `radial-gradient(${c2} 30%,transparent 34%) 0 0/12px 12px ${c1}`, rayas: `repeating-linear-gradient(45deg,${c1} 0 6px,${c2} 6px 11px)`, cuadros: `repeating-conic-gradient(${c1} 0 25%,${c2} 0 50%) 0 0/16px 16px`, brillos: `radial-gradient(#fff 12%,transparent 16%) 0 0/9px 9px ${c1}` };
  $$('.fl').forEach(el => { el.firstChild.style.background = bgs[el.dataset.id]; });
  const dot = $('#dot i'); if (dot) { const ds = clamp(W.size * .4, 3, 52); dot.style.width = dot.style.height = ds + 'px'; dot.style.background = rb ? CONIC : W.color.hex; }
  $('#bInside').classList.toggle('on', W.inside && !!W.tpl);
  $('#bSym').classList.toggle('on', W.sym !== 'none'); $('#symName').textContent = SYMS.find(x => x[0] === W.sym)[1].toLowerCase();
  $('#workName').textContent = W.name ? W.name : W.tpl ? W.tpl.n : W.paper ? PAPER[W.paper].n : '';
  $('#hint').innerHTML = hintHTML();
}

/* ───── Modo caos y retos ───── */
let chaosT, dareT;
function toggleChaos() {
  W.chaos = !W.chaos; selectUI(); clearInterval(chaosT);
  if (!W.chaos) return toast('Caos apagado');
  const wild = BR.filter(b => !b.raw && !b.fillTool && !b.live);
  const tick = () => {
    if (!W.chaos || $('#studio').hidden) return clearInterval(chaosT);
    if (stroke || W.busy) return;
    W.brush = wild[Math.random() * wild.length | 0]; W.gLast[groupOf(W.brush.id)] = W.brush.id;
    if (Math.random() < .3) W.color = { ...RAINBOW }; else setColor(SWATCHES[4 + Math.random() * 12 | 0]);
    if (Math.random() < .35) W.sym = SYMS[Math.random() * SYMS.length | 0][0];
    setSize(14 + Math.random() * 60 | 0); toast('¡Ahora ' + W.brush.n.toLowerCase() + '!', 1300); Snd.pop();
  };
  tick(); chaosT = setInterval(tick, 5000);
}
const DARE = [
  ['un dragón', 'una pizza', 'un gato astronauta', 'un robot', 'una ballena', 'un fantasma', 'un cactus', 'un dinosaurio', 'una abuela pirata', 'un calcetín', 'un pulpo', 'un unicornio', 'una patata', 'un caracol', 'un monstruo peludo'],
  ['bailando', 'comiendo espaguetis', 'en monopatín', 'tocando la guitarra', 'haciendo surf', 'con gafas de sol', 'cantando ópera', 'de vacaciones', 'muy enfadado', 'enamorado', 'volando una cometa', 'disfrazado de superhéroe'],
  ['en la Luna', 'bajo el mar', 'dentro de un volcán', 'en la selva', 'en una nube', 'en el desierto', 'en un castillo', 'en una fiesta', 'en el Polo Norte', 'encima de un arcoíris'],
];
function stopDare() { clearInterval(dareT); $('#dare').hidden = true; }
function startDare() {
  stopDare(); const txt = 'Dibuja ' + DARE.map(a => a[Math.random() * a.length | 0]).join(' ');
  $('#dareText').textContent = txt; $('#dare').hidden = false; const t0 = Date.now(), T = 75000; Snd.init(); Snd.pop();
  dareT = setInterval(() => {
    const k = 1 - (Date.now() - t0) / T; $('#dareBar').style.width = Math.max(0, k * 100) + '%';
    if (k <= 0) { stopDare(); confetti(200); Snd.fanfare(); toast('¡Tiempo! Guarda tu obra maestra', 3500); }
  }, 200);
}

/* ───── Inicio ───── */
function card(grid, label, draw, onOpen) {
  const el = document.createElement('div'); el.className = 'card'; el.tabIndex = 0; el.setAttribute('role', 'button');
  const c = mk(220); draw(c.getContext('2d')); const b = document.createElement('b'); b.textContent = label; el.append(c, b);
  el.onclick = onOpen; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } };
  grid.appendChild(el); return el;
}
function miniBtn(el, txt, label, fn, cls = '') { const m = document.createElement('button'); m.className = 'mini ' + cls; m.innerHTML = txt; m.title = m.ariaLabel = label; m.onclick = e => { e.stopPropagation(); fn(); }; m.onkeydown = e => e.stopPropagation(); el.appendChild(m); }
const VIEWS = { libre: 'Dibujo libre', plantillas: 'Plantillas', aprende: 'Aprende a dibujar' };
let homeView = '', nWorks = 0;
function setView(v) {
  homeView = v; $('.hero').hidden = $('#modes').hidden = !!v; $('#viewBar').hidden = !v; $('#viewTitle').textContent = VIEWS[v] || '';
  $$('#home section[data-v]').forEach(s => { s.hidden = s.dataset.v !== v; }); $('#secGallery').hidden = !!v || !nWorks; $('#home').scrollTop = 0;
}
function buildHome() {
  const logo = $('#logo'), cols = ['#ff3d81', '#ff9f1c', '#ffd23f', '#a6f04b', '#2de2e6', '#3a86ff', '#9d4edd', '#f15bb5', '#ff5a36'];
  [...'Paintwild'].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch; s.style.color = cols[i]; s.style.animationDelay = (-i * .27) + 's'; s.setAttribute('aria-hidden', 'true'); logo.appendChild(s); });
  PAPERS.forEach(p => card($('#gridPapers'), p.n, c => { c.scale(220 / S, 220 / S); p.draw(c); if (p.scratch) { c.fillStyle = '#14111f'; c.fillRect(0, 0, S, S); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 70; c.lineCap = 'round'; c.beginPath(); c.moveTo(200, 900); c.bezierCurveTo(400, 100, 700, 1200, 1050, 300); c.stroke(); c.globalCompositeOperation = 'destination-over'; p.draw(c); } }, () => openStudio({ paper: p.id })));
  DRAWINGS.forEach(([id, n]) => card($('#gridDrawings'), n, c => renderTemplate(c, 220, TEMPLATES[id], 1), () => openStudio({ tpl: id })));
  GENERATORS.forEach(([id, n]) => {
    let seed = newSeed();
    const el = card($('#gridGens'), n, c => renderTemplate(c, 220, TEMPLATES[id], seed), () => openStudio({ tpl: id, seed }));
    miniBtn(el, ic('dice'), 'Otro ' + n.toLowerCase(), () => { seed = newSeed(); renderTemplate(el.querySelector('canvas').getContext('2d'), 220, TEMPLATES[id], seed); });
  });
  $$('#modes .mode').forEach(b => { b.onclick = () => { try { history.pushState({ view: b.dataset.go }, ''); } catch (e) { } setView(b.dataset.go); }; });
  $('#btnViewBack').onclick = () => setView('');
  Lesson.init(); setView('');
  $('#btnSurprise').onclick = () => {
    const ids = Object.keys(TEMPLATES), id = ids[Math.random() * ids.length | 0], dark = Math.random() < .3;
    openStudio({ tpl: id, paper: dark ? ['negro', 'noche', 'pizarra'][Math.random() * 3 | 0] : 'blanco' });
    const wild = BR.filter(b => !b.raw && !b.fillTool && !b.live); W.brush = wild[Math.random() * wild.length | 0]; W.gLast[groupOf(W.brush.id)] = W.brush.id;
    W.color = { ...RAINBOW }; if (Math.random() < .4) W.sym = ['v', 'k6', 'k8', '4'][Math.random() * 4 | 0];
    selectUI(); toast('Te ha tocado: ' + TEMPLATES[id].n + ' con ' + W.brush.n.toLowerCase(), 3200);
  };
  buildGallery(); homeFx();
}
async function buildGallery() {
  let works = []; try { works = await idb('readonly', s => s.getAll()); } catch (e) { }
  const g = $('#gridGallery'); g.innerHTML = ''; nWorks = works.length; $('#secGallery').hidden = !nWorks || !!homeView;
  works.sort((a, b) => b.t - a.t).forEach(w => {
    const el = card(g, w.name || 'Obra', c => { const im = new Image(); im.onload = () => c.drawImage(im, 0, 0, 220, 220); im.src = w.thumb; }, () => openStudio({ tpl: w.tpl, seed: w.seed, paper: w.paper, paint: w.paint, id: w.id, name: w.lesson ? w.name : null, eyes: w.eyes, live: w.live }));
    miniBtn(el, '✕', 'Borrar esta obra', async () => { if (!confirm('¿Borrar esta obra para siempre?')) return; await idb('readwrite', s => s.delete(w.id)); buildGallery(); }, 'del');
  });
}
/* fondo del inicio: pintura viva que sigue al puntero */
function homeFx() {
  const c = $('#homeFx'), x = c.getContext('2d'); let w, h, px = -1, py = -1, t = 0, last = 0;
  const fit = () => { w = c.width = innerWidth; h = c.height = innerHeight; x.fillStyle = '#140f2d'; x.fillRect(0, 0, w, h); };
  fit(); addEventListener('resize', fit);
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; last = performance.now(); });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const blobs = [0, 1, 2].map(i => ({ a: i * 2.1, b: i * 1.3 + 1, hx: 0, hy: 0 }));
  (function tick(now) {
    requestAnimationFrame(tick); if ($('#home').hidden) return; t += .006;
    x.fillStyle = 'rgba(20,15,45,.045)'; x.fillRect(0, 0, w, h);
    blobs.forEach((b, i) => {
      const user = i === 0 && now - last < 1500 && px >= 0;
      const tx = user ? px : w * (.5 + .46 * Math.sin(t * (1.3 + i * .4) + b.a)), ty = user ? py : h * (.5 + .44 * Math.cos(t * (1.7 - i * .3) + b.b));
      if (!b.hx) { b.hx = tx; b.hy = ty; }
      const ox = b.hx, oy = b.hy; b.hx = lerp(b.hx, tx, user ? .35 : 1); b.hy = lerp(b.hy, ty, user ? .35 : 1);
      x.strokeStyle = `hsla(${(t * 420 + i * 120) % 360},95%,60%,.55)`; x.lineWidth = 10 + 8 * Math.sin(t * 9 + i); x.lineCap = 'round'; x.beginPath(); x.moveTo(ox, oy); x.lineTo(b.hx, b.hy); x.stroke();
    });
    if (still) t -= .0045;
  })(0);
}

/* ───── Que el navegador no se meta: ni zoom, ni atrás/adelante, ni menús ───── */
addEventListener('popstate', () => { if ($('#studio').hidden) setView(''); else goHome(); });                       // el gesto «atrás» vuelve al inicio (y guarda) en vez de salir
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault());
addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('dragstart', e => e.preventDefault());

/* ───── App instalable ───── */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
(function () {
  const btn = $('#btnInstall'), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask = null; if (standalone) return;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; btn.hidden = false; });
  addEventListener('appinstalled', () => { btn.hidden = true; toast('Paintwild instalada'); });
  if (ios) btn.hidden = false;
  btn.onclick = async () => { if (ask) { ask.prompt(); await ask.userChoice; ask = null; btn.hidden = true; } else toast('En Safari: pulsa Compartir y después «Añadir a pantalla de inicio»', 6000); };
})();
$$('[data-ic]').forEach(el => { el.innerHTML = ic(el.dataset.ic); });

buildStudioUI(); buildHome(); W.brush = BRUSH.tinta; W.paper = 'blanco'; selectUI(); requestAnimationFrame(loop);
