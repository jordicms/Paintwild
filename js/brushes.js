'use strict';
/* Paintwild · pinceles. Cada pincel recibe tramos cortos y suaves (a → b). */
const BR = [], BRUSH = {};
function B(id, n, i, o) { const b = Object.assign({ id, n, i, sp: 3 }, o); BR.push(b); BRUSH[id] = b; }
const circ = (P, x, y, r) => { P.beginPath(); P.arc(x, y, r, 0, TAU); P.fill(); };
const ln = (P, a, b) => { P.beginPath(); P.moveTo(a.x, a.y); P.lineTo(b.x, b.y); P.stroke(); };
function every(s, L, gap) { if (s.acc === undefined) { s.acc = 0; return true; } s.acc += L; if (s.acc >= gap) { s.acc = 0; return true; } return false; }
const jit = k => (rnd() - .5) * 2 * k;

/* agentes: pequeñas animaciones que siguen pintando solas */
function bloom(x, y, r, c1, c2, n) {
  let f = 0; const N = 14, rot = Math.random() * TAU;
  W.agents.push(() => {
    const P = W.P, k = ease(++f / N) * r;
    P.fillStyle = c1;
    for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; P.beginPath(); P.ellipse(x + Math.cos(a) * k * .62, y + Math.sin(a) * k * .62, k * .5, k * .3, a, 0, TAU); P.fill(); }
    P.fillStyle = c2; circ(P, x, y, k * .3);
    return f < N;
  });
}
function curl(x, y, ang, w, green, c1, c2) {
  const n = 16 + Math.random() * 26 | 0; let life = n, turn = (Math.random() < .5 ? -1 : 1) * (.05 + Math.random() * .12);
  const lw = Math.max(1.5, w * .1), big = Math.random() < .55;
  W.agents.push(() => {
    const P = W.P, nx = x + Math.cos(ang) * 4.5, ny = y + Math.sin(ang) * 4.5;
    P.strokeStyle = green; P.lineCap = 'round'; P.lineWidth = lw * (life / n) + .8; ln(P, { x, y }, { x: nx, y: ny });
    x = nx; y = ny; ang += turn; turn *= 1.045;
    if (--life > 0) return true;
    if (big) bloom(x, y, w * (.35 + Math.random() * .3), c1, c2, 5 + (Math.random() * 3 | 0));
    else { P.fillStyle = green; P.beginPath(); P.ellipse(x, y, w * .32, w * .14, ang, 0, TAU); P.fill(); }
    return false;
  });
}
function bolt(P, a, b, d, depth) {
  if (depth <= 0) { P.lineTo(b.x, b.y); return; }
  const m = { x: (a.x + b.x) / 2 + jit(d), y: (a.y + b.y) / 2 + jit(d) };
  bolt(P, a, m, d / 2, depth - 1); bolt(P, m, b, d / 2, depth - 1);
}

B('tinta', 'Pincel', '🖌️', { seg(P, a, b, w, s) { P.strokeStyle = col(s); P.lineWidth = w * s.v; ln(P, a, b); } });
B('cubo', 'Cubo mágico', '🪣', { fillTool: true });
B('goma', 'Goma', '🧽', { raw: true, seg(P, a, b, w) { P.globalCompositeOperation = 'destination-out'; P.strokeStyle = '#000'; P.lineWidth = w; ln(P, a, b); } });
B('dedo', 'Dedo', '👆', {
  raw: true, sp: 4, seg(P, a, b, w) {
    const r = Math.max(8, w * .7);
    P.save(); P.beginPath(); P.arc(b.x, b.y, r, 0, TAU); P.clip(); P.globalAlpha = .6;
    P.drawImage(P.canvas, a.x - r, a.y - r, r * 2, r * 2, b.x - r, b.y - r, r * 2, r * 2); P.restore();
  }
});
B('cali', 'Caligrafía', '✒️', {
  seg(P, a, b, w, s) {
    const dx = w * .38, dy = -w * .38; P.fillStyle = P.strokeStyle = col(s); P.lineWidth = 1;
    P.beginPath(); P.moveTo(a.x + dx, a.y + dy); P.lineTo(b.x + dx, b.y + dy); P.lineTo(b.x - dx, b.y - dy); P.lineTo(a.x - dx, a.y - dy); P.closePath(); P.fill(); P.stroke();
  }
});
B('acuarela', 'Acuarela', '💧', {
  seg(P, a, b, w, s) { for (let i = 0; i < 2; i++) { P.fillStyle = col(s, jit(6), .035); circ(P, b.x + jit(w * .3), b.y + jit(w * .3), w * (.5 + rnd() * .5)); } }
});
B('tiza', 'Tiza', '🖍️', {
  seg(P, a, b, w, s) { P.fillStyle = col(s, 0, .55); for (let i = 0, n = w * .9; i < n; i++) { const r = Math.sqrt(rnd()) * w / 2, t = rnd() * TAU, k = rnd(); P.fillRect(lerp(a.x, b.x, k) + Math.cos(t) * r, lerp(a.y, b.y, k) + Math.sin(t) * r, 1.7, 1.7); } }
});
B('spray', 'Spray', '💨', {
  seg(P, a, b, w, s) { P.fillStyle = col(s, 0, .5); for (let i = 0, n = w * .9; i < n; i++) { const r = (rnd() + rnd() + rnd()) / 3 * w * 2.2 - w * 1.1, t = rnd() * TAU; circ(P, b.x + Math.cos(t) * r, b.y + Math.sin(t) * r, .6 + rnd() * 1.3); } }
});
B('neon', 'Neón', '💡', {
  snd: 'sawtooth', seg(P, a, b, w, s) {
    P.shadowColor = col(s); P.shadowBlur = w * 1.1; P.strokeStyle = col(s, 8); P.lineWidth = Math.max(2, w * .42); ln(P, a, b);
    P.shadowBlur = 0; P.strokeStyle = 'rgba(255,255,255,.9)'; P.lineWidth = Math.max(1, w * .14); ln(P, a, b);
  }
});
B('arco', 'Cinta arcoíris', '🌈', {
  seg(P, a, b, w, s, L) {
    const nx = -(b.y - a.y) / (L || 1), ny = (b.x - a.x) / (L || 1), k = w * 1.5 / 7; P.lineWidth = k + 1;
    for (let i = 0; i < 7; i++) { const o = (i - 3) * k; P.strokeStyle = `hsl(${i * 45 + (W.color.mode === 'rainbow' ? s.d * .3 : 0)},95%,58%)`; ln(P, { x: a.x + nx * o, y: a.y + ny * o }, { x: b.x + nx * o, y: b.y + ny * o }); }
  }
});
B('tubo', 'Tubo 3D', '🧪', {
  sp: 2, seg(P, a, b, w, s) {
    const r = w * .55, g = P.createRadialGradient(b.x - r * .35, b.y - r * .35, r * .05, b.x, b.y, r);
    g.addColorStop(0, col(s, 32)); g.addColorStop(.5, col(s)); g.addColorStop(1, col(s, -26)); P.fillStyle = g; circ(P, b.x, b.y, r);
  }
});
B('tela', 'Telaraña', '🕸️', {
  snd: 'triangle', seg(P, a, b, w, s) {
    const pts = s.pts || (s.pts = []); P.strokeStyle = col(s, 0, .9); P.lineWidth = 1.6; ln(P, a, b);
    P.strokeStyle = col(s, 0, .22); P.lineWidth = 1; const R2 = (w * 3.5) ** 2;
    for (let i = Math.max(0, pts.length - 500); i < pts.length; i++) { const p = pts[i], dx = p.x - b.x, dy = p.y - b.y; if (dx * dx + dy * dy < R2 && rnd() < .3) ln(P, { x: b.x - dx * .1, y: b.y - dy * .1 }, { x: p.x + dx * .1, y: p.y + dy * .1 }); }
    if ((s.n = (s.n || 0) + 1) % 3 === 0) pts.push(b);
  }
});
B('pelo', 'Pelo loco', '🦁', {
  seg(P, a, b, w, s) {
    P.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) { const t = rnd() * TAU, l = w * (.5 + rnd()), x = b.x + jit(w * .2), y = b.y + jit(w * .2); P.strokeStyle = col(s, jit(16), .75); P.beginPath(); P.moveTo(x, y); P.quadraticCurveTo(x + Math.cos(t) * l * .5 + jit(6), y + Math.sin(t) * l * .5 + jit(6), x + Math.cos(t) * l, y + Math.sin(t) * l); P.stroke(); }
  }
});
B('vid', 'Enredadera', '🌿', {
  snd: 'triangle', seg(P, a, b, w, s, L) {
    const green = `hsl(${128 + jit(14)},55%,${30 + rnd() * 12}%)`; P.strokeStyle = 'hsl(128,55%,32%)'; P.lineWidth = Math.max(3, w * .16); ln(P, a, b);
    if (every(s, L, w * 1.1 + 14)) { const ang = Math.atan2(b.y - a.y, b.x - a.x) + (rnd() < .5 ? 1 : -1) * (1 + rnd()); curl(b.x, b.y, ang, w, green, col(s, jit(8)), col(s, 28, 1, 40)); }
  }
});
B('flores', 'Lluvia de flores', '🌸', {
  seg(P, a, b, w, s, L) { if (every(s, L, w * 1.2 + 8)) bloom(b.x + jit(w * .5), b.y + jit(w * .5), w * (.6 + rnd() * .7), col(s, jit(10), 1, jit(18)), col(s, 30, 1, 180), 5 + (rnd() * 3 | 0)); }
});
B('fuego', 'Fuego', '🔥', {
  snd: 'sawtooth', seg(P, a, b, w, s) {
    const h = hueOf(s), sat = W.color.mode === 'rainbow' || W.color.s > 20 ? 100 : 0;
    for (let i = 0; i < 2; i++) {
      let x = b.x + jit(w * .3), y = b.y + jit(w * .2), vx = jit(.9), vy = -(1.2 + rnd() * 3), r = w * (.25 + rnd() * .35); const n = 16 + rnd() * 22 | 0; let life = n;
      W.agents.push(() => {
        const P = W.P, t = life / n; P.fillStyle = `hsla(${h + 40 * t},${sat}%,${42 + 28 * t}%,.22)`; circ(P, x, y, r * t + .5);
        x += vx + Math.sin(life * .5) * .6; y += vy; return --life > 0;
      });
    }
  }
});
B('rayo', 'Rayo', '⚡', {
  snd: 'square', seg(P, a, b, w, s, L) {
    P.strokeStyle = col(s, 20); P.lineWidth = 2; ln(P, a, b);
    if (!every(s, L, w * .9 + 10)) return;
    const t = rnd() * TAU, l = w * (2 + rnd() * 5), e = { x: b.x + Math.cos(t) * l, y: b.y + Math.sin(t) * l };
    P.shadowColor = col(s); P.shadowBlur = 14; P.strokeStyle = col(s, 30); P.lineWidth = 2.4; P.lineJoin = 'miter';
    P.beginPath(); P.moveTo(b.x, b.y); bolt(P, b, e, l * .22, 4); P.stroke();
    P.shadowBlur = 0; P.strokeStyle = 'rgba(255,255,255,.9)'; P.lineWidth = 1; P.stroke();
  }
});
B('gota', 'Pintura que gotea', '🫠', {
  seg(P, a, b, w, s, L) {
    const c = col(s); P.strokeStyle = c; P.lineWidth = w * .55; ln(P, a, b);
    if (!every(s, L, w * .7 + 10) || rnd() < .35) return;
    let x = b.x + jit(w * .15), y = b.y, vy = 1.5 + rnd() * 3.5, r = w * (.1 + rnd() * .12) + 1.2, life = 30 + rnd() * 90 | 0;
    W.agents.push(() => { const P = W.P; P.strokeStyle = P.fillStyle = c; P.lineCap = 'round'; P.lineWidth = r * 2; ln(P, { x, y }, { x, y: y + vy }); y += vy; vy *= .982; r *= .997; if (--life > 0) return true; circ(P, x, y + 1, r * 1.5); return false; });
  }
});
B('cohetes', 'Fuegos artificiales', '🎆', {
  snd: 'square', seg(P, a, b, w, s, L) {
    if (!every(s, L, w * 4 + 60)) return;
    const n = 26 + rnd() * 16 | 0, ps = [], hh = hueOf(s), sat = W.color.mode === 'rainbow' || W.color.s > 20 ? 100 : 0, multi = rnd() < .35;
    for (let i = 0; i < n; i++) { const t = i * TAU / n + jit(.1), v = (2.5 + rnd() * 5) * (.6 + w / 60); ps.push({ x: b.x, y: b.y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, h: hh + (multi ? rnd() * 360 : jit(18)) }); }
    const N = 34; let f = 0;
    W.agents.push(() => {
      const P = W.P, t = f / N; P.lineCap = 'round'; P.lineWidth = 3 * (1 - t) + .5;
      for (const p of ps) { P.strokeStyle = `hsla(${p.h},${sat}%,${88 - 38 * t}%,${1 - t * .5})`; const nx = p.x + p.vx, ny = p.y + p.vy; ln(P, p, { x: nx, y: ny }); p.x = nx; p.y = ny; p.vx *= .94; p.vy = p.vy * .94 + .09; }
      return ++f < N;
    });
    if (window.Snd) Snd.pop();
  }
});
B('burb', 'Burbujas', '🫧', {
  seg(P, a, b, w, s, L) {
    if (!every(s, L, w * .5 + 6)) return;
    const r = w * (.25 + rnd() * .8), x = b.x + jit(w * .7), y = b.y + jit(w * .7);
    P.fillStyle = col(s, 10, .13); circ(P, x, y, r); P.strokeStyle = col(s, 0, .85); P.lineWidth = 1.6; P.beginPath(); P.arc(x, y, r, 0, TAU); P.stroke();
    P.strokeStyle = 'rgba(255,255,255,.8)'; P.lineWidth = Math.max(1, r * .12); P.lineCap = 'round'; P.beginPath(); P.arc(x, y, r * .68, -2.3, -1.5); P.stroke();
  }
});
B('estrellas', 'Estrellas', '⭐', {
  seg(P, a, b, w, s, L) { if (!every(s, L, w * .6 + 6)) return; P.fillStyle = col(s, jit(12), 1, jit(15)); starPath(P, b.x + jit(w * .6), b.y + jit(w * .6), w * (.3 + rnd() * .6), w * (.13 + rnd() * .12), 5, rnd() * TAU); P.fill(); }
});
B('cora', 'Corazones', '💖', {
  seg(P, a, b, w, s, L) { if (!every(s, L, w * .7 + 6)) return; const x = b.x + jit(w * .6), y = b.y + jit(w * .6); P.save(); P.translate(x, y); P.rotate(jit(.5)); P.fillStyle = col(s, jit(12), 1, jit(12)); heartPath(P, 0, 0, w * (.3 + rnd() * .5)); P.fill(); P.restore(); }
});
const EMOJI = ['🦄', '🌈', '⭐', '🍕', '🐸', '🔥', '💖', '🌸', '👾', '🍄', '🦋', '🍩', '🚀', '🐙', '🌵', '🍉', '👑', '🎈', '🐝', '🌙'];
B('emoji', 'Pegatinas', '🦄', {
  begin(s) { s.e0 = rnd() * EMOJI.length | 0; },
  seg(P, a, b, w, s, L) { if (!every(s, L, w * 1.5 + 14)) return; s.k = (s.k || 0) + 1; P.save(); P.translate(b.x, b.y); P.rotate(jit(.45)); P.font = `${Math.max(18, w * 1.5)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; P.textAlign = 'center'; P.textBaseline = 'middle'; P.fillStyle = '#000'; P.fillText(EMOJI[(s.e0 + s.k) % EMOJI.length], 0, 0); P.restore(); }
});
B('purpu', 'Purpurina', '✨', {
  seg(P, a, b, w, s) {
    for (let i = 0, n = 1 + w * .22; i < n; i++) { const x = b.x + jit(w * .7), y = b.y + jit(w * .7), k = 1.5 + rnd() * 3.5; P.fillStyle = col(s, 8 + rnd() * 34, 1, jit(28)); P.beginPath(); P.moveTo(x, y - k); P.lineTo(x + k * .7, y); P.lineTo(x, y + k); P.lineTo(x - k * .7, y); P.fill(); }
    if (rnd() < .1) { const x = b.x + jit(w * .7), y = b.y + jit(w * .7), k = 5 + rnd() * 9; P.fillStyle = '#fff'; starPath(P, x, y, k, k * .16, 4, 0); P.fill(); }
  }
});
B('galaxia', 'Galaxia', '🌌', {
  sp: 5, seg(P, a, b, w, s) {
    const r = w * 1.5;
    for (const [dh, o] of [[0, 0], [70, .5]]) { const x = b.x + jit(r * o), y = b.y + jit(r * o), g = P.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col(s, 0, .09, dh)); g.addColorStop(1, col(s, -10, 0, dh)); P.fillStyle = g; circ(P, x, y, r); }
    for (let i = 0; i < 2; i++) { P.fillStyle = `rgba(255,255,255,${.4 + rnd() * .6})`; circ(P, b.x + jit(r), b.y + jit(r), .5 + rnd() * 1.6); }
    if (rnd() < .05) { P.fillStyle = '#fff'; const k = 5 + rnd() * 8; starPath(P, b.x + jit(r), b.y + jit(r), k, k * .15, 4, 0); P.fill(); }
  }
});
B('pixel', 'Píxeles', '👾', {
  snd: 'square', seg(P, a, b, w, s) { const g = Math.max(8, Math.round(w * .7)); P.fillStyle = col(s, jit(7)); P.fillRect(Math.floor(b.x / g) * g, Math.floor(b.y / g) * g, g, g); }
});
B('confeti', 'Confeti', '🎉', {
  seg(P, a, b, w, s, L) { if (!every(s, L, 7)) return; for (let i = 0; i < 2; i++) { P.save(); P.translate(b.x + jit(w), b.y + jit(w)); P.rotate(rnd() * TAU); P.fillStyle = col(s, jit(12), 1, jit(60)); P.fillRect(-5, -3, 6 + rnd() * 9, 4 + rnd() * 4); P.restore(); } }
});
B('ojos', 'Ojos saltones', '👀', {
  live: true, seg(P, a, b, w, s, L) { if (every(s, L, w * 2.6 + 30)) W.eyes.push({ x: b.x, y: b.y, r: Math.max(12, w * .8), b: Math.random() * 4000 }); }
});

/* ───── Telas: tejidos alineados con el lienzo, como si destaparas una tela debajo ───── */
const patCache = new Map();
function fabric(P, id, s, size, draw) {
  const c = W.color, hq = Math.round(hueOf(s) / 15) * 15, key = id + '|' + (c.mode === 'rainbow' ? 'r' + hq : c.h + ',' + c.s + ',' + c.l);
  let p = patCache.get(key);
  if (!p) { if (patCache.size > 80) patCache.clear(); const t = mk(size), x = t.getContext('2d'); draw(x, { h0: hq, d: 0 }, size); p = P.createPattern(t, 'repeat'); patCache.set(key, p); }
  return p;
}
const clothSeg = (id, size, draw, extra) => function (P, a, b, w, s, L) { P.strokeStyle = fabric(P, id, s, size, draw); P.lineWidth = w; ln(P, a, b); if (extra) extra(P, a, b, w, s, L); };
B('punto', 'Punto de lana', '', {
  seg: clothSeg('punto', 24, (x, cs) => {
    x.fillStyle = col(cs, -16); x.fillRect(0, 0, 24, 24); x.lineWidth = 1;
    for (const cy of [-6, 6, 18, 30]) for (const [cx, r] of [[6, .5], [18, -.5]]) { x.beginPath(); x.ellipse(cx, cy, 4.8, 8.5, r, 0, TAU); x.fillStyle = col(cs, 2); x.fill(); x.strokeStyle = col(cs, -26); x.stroke(); x.beginPath(); x.ellipse(cx - r * 2, cy - 2, 1.2, 4, r, 0, TAU); x.fillStyle = col(cs, 16, .7); x.fill(); }
  })
});
B('escoces', 'Tela escocesa', '', {
  seg: clothSeg('escoces', 80, (x, cs) => {
    x.fillStyle = col(cs); x.fillRect(0, 0, 80, 80);
    const bands = [[0, 18, col(cs, -24, .55)], [30, 5, 'rgba(255,255,255,.55)'], [46, 12, col(cs, 8, .55, 160)], [66, 3, 'rgba(0,0,0,.5)']];
    for (const [p, w, c] of bands) { x.fillStyle = c; x.fillRect(p, 0, w, 80); x.fillRect(0, p, 80, w); }
    x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 1; x.beginPath(); for (let k = -80; k < 80; k += 4) { x.moveTo(k, 0); x.lineTo(k + 80, 80); } x.stroke();
  })
});
B('vaquero', 'Tela vaquera', '', {
  seg: clothSeg('vaquero', 32, (x, cs) => {
    x.fillStyle = col(cs, -6); x.fillRect(0, 0, 32, 32);
    x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1.2; x.beginPath(); for (let k = -32; k < 32; k += 4) { x.moveTo(k, 32); x.lineTo(k + 32, 0); } x.stroke();
    for (let i = 0; i < 90; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,30,.16)'; x.fillRect(Math.random() * 32, Math.random() * 32, 1.5, 1.5); }
  }, (P, a, b, w, s, L) => {
    if (w < 26 || (s.d / 15 | 0) % 2) return; const nx = -(b.y - a.y) / (L || 1), ny = (b.x - a.x) / (L || 1), o = w / 2 - 6;
    P.strokeStyle = '#f4a53a'; P.lineWidth = 2.2; for (const k of [o, -o]) ln(P, { x: a.x + nx * k, y: a.y + ny * k }, { x: b.x + nx * k, y: b.y + ny * k });
  })
});
B('estampado', 'Tela de flores', '', {
  seg: clothSeg('estampado', 72, (x, cs) => {
    x.fillStyle = col(cs, 26); x.fillRect(0, 0, 72, 72);
    [[18, 18, 0], [54, 32, 1], [28, 56, 2]].forEach(([fx, fy, k]) => {
      x.fillStyle = 'hsl(135,45%,42%)'; x.beginPath(); x.ellipse(fx + 9, fy + 8, 6, 2.6, .7, 0, TAU); x.fill();
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + k; x.fillStyle = k === 1 ? '#fff' : col(cs, -10, 1, k * 25); x.beginPath(); x.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4.6, 0, TAU); x.fill(); }
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(fx, fy, 3.4, 0, TAU); x.fill();
    });
    x.fillStyle = col(cs, -4, .7); for (const [dx, dy] of [[4, 44], [44, 8], [62, 62], [8, 68]]) { x.beginPath(); x.arc(dx, dy, 1.8, 0, TAU); x.fill(); }
  })
});
B('seda', 'Cinta de seda', '', {
  seg(P, a, b, w, s, L) {
    if (L < .6) return; const tx = -(b.y - a.y) / L, ty = (b.x - a.x) / L; if (s.nx === undefined) { s.nx = tx; s.ny = ty; }
    s.nx = lerp(s.nx, tx, .25); s.ny = lerp(s.ny, ty, .25); const nl = Math.hypot(s.nx, s.ny) || 1, nx = s.nx / nl, ny = s.ny / nl, h = w * .55;
    const g = P.createLinearGradient(b.x - nx * h, b.y - ny * h, b.x + nx * h, b.y + ny * h);
    g.addColorStop(0, col(s, -24)); g.addColorStop(.3, col(s, 26)); g.addColorStop(.55, col(s)); g.addColorStop(.8, col(s, 12)); g.addColorStop(1, col(s, -30));
    P.fillStyle = P.strokeStyle = g; P.lineWidth = 1; P.beginPath(); P.moveTo(a.x - nx * h, a.y - ny * h); P.lineTo(b.x - nx * h, b.y - ny * h); P.lineTo(b.x + nx * h, b.y + ny * h); P.lineTo(a.x + nx * h, a.y + ny * h); P.closePath(); P.fill(); P.stroke();
  }
});
B('encaje', 'Encaje', '', {
  seg(P, a, b, w, s, L) {
    if (!every(s, L, w * .55 + 4)) return; const r = w * .45;
    P.fillStyle = col(s, 0, .14); circ(P, b.x, b.y, r); P.strokeStyle = col(s); P.lineWidth = Math.max(1.5, w * .07);
    for (const k of [1, .55]) { P.beginPath(); P.arc(b.x, b.y, r * k, 0, TAU); P.stroke(); }
    P.fillStyle = col(s); for (let i = 0; i < 6; i++) circ(P, b.x + Math.cos(i * TAU / 6) * r * .78, b.y + Math.sin(i * TAU / 6) * r * .78, Math.max(1, r * .09)); circ(P, b.x, b.y, r * .14);
  }
});
B('bordado', 'Punto de cruz', '', {
  seg(P, a, b, w, s) {
    const g = Math.max(12, Math.round(w * .6)), cx = Math.floor(b.x / g) * g, cy = Math.floor(b.y / g) * g, key = cx + ',' + cy, set = s.cells || (s.cells = new Set());
    if (set.has(key)) return; set.add(key); const p = g * .18;
    for (const [w2, c, o] of [[g * .26, col(s, jit(8)), 0], [g * .07, col(s, 26, .8), -g * .04]]) { P.strokeStyle = c; P.lineWidth = w2; ln(P, { x: cx + p + o, y: cy + p }, { x: cx + g - p + o, y: cy + g - p }); ln(P, { x: cx + g - p + o, y: cy + p }, { x: cx + p + o, y: cy + g - p }); }
  }
});
B('costura', 'Costura', '', {
  seg(P, a, b, w, s) {
    const per = w * .9 + 12; if (s.d % per > per * .6) return; const lw = Math.max(3, w * .2);
    P.lineWidth = lw; P.strokeStyle = 'rgba(0,0,0,.28)'; ln(P, { x: a.x + lw * .3, y: a.y + lw * .4 }, { x: b.x + lw * .3, y: b.y + lw * .4 });
    P.strokeStyle = col(s); ln(P, a, b); P.strokeStyle = col(s, 24, .7); P.lineWidth = lw * .3; ln(P, a, b);
  }
});

/* ───── Pinturas animadas: se guardan como trazos y se redibujan en cada fotograma ───── */
function animBrush(id, n, kind) {
  B(id, n, '', {
    live: true, anim: kind, sp: 6,
    begin(s) { s.o = { k: kind, c: { ...W.color }, h0: s.h0, w: 20, p: [], seed: Math.random() * 100 }; W.live.push(s.o); },
    seg(P, a, b, w, s) { const p = s.o.p; s.o.w = w; if (!p.length) p.push(a.x, a.y); p.push(b.x, b.y); },
  });
}
animBrush('rio', 'Río de color', 'rio'); animBrush('luces', 'Luces que parpadean', 'luces'); animBrush('desfile', 'Desfile', 'desfile');
animBrush('serpiente', 'Serpiente', 'serpiente'); animBrush('latido', 'Latido de neón', 'latido'); animBrush('llama', 'Llamas', 'llama');
animBrush('chispas', 'Chispas', 'chispas'); animBrush('electricidad', 'Electricidad', 'electricidad');
animBrush('agua', 'Agua', 'agua'); animBrush('hierba', 'Hierba al viento', 'hierba'); animBrush('viento', 'Viento', 'viento'); animBrush('lluvia', 'Nube de lluvia', 'lluvia');
animBrush('humo', 'Humo', 'humo'); animBrush('lava', 'Lava', 'lava'); animBrush('hojas', 'Hojas de otoño', 'hojas'); animBrush('mariposas', 'Mariposas', 'mariposas'); animBrush('olas', 'Olas', 'olas');
animBrush('aurora', 'Aurora boreal', 'aurora'); animBrush('hormigas', 'Hormigas', 'hormigas'); animBrush('cometas', 'Cometas', 'cometas'); animBrush('corazonesv', 'Corazones que laten', 'corazonesv'); animBrush('telaviva', 'Telaraña viva', 'telaviva');
animBrush('nieve', 'Nieve', 'nieve'); animBrush('burbujas2', 'Burbujas que suben', 'burbujas2'); animBrush('luciernagas', 'Luciérnagas', 'luciernagas'); animBrush('peces', 'Peces', 'peces');

function drawLive(c, t) {
  c.lineCap = c.lineJoin = 'round';
  for (const o of W.live) {
    const p = o.p, n = p.length / 2, w = o.w, rb = o.c.mode === 'rainbow'; if (n < 2) continue;
    const lc = (d, dl = 0, a = 1, dh = 0) => `hsla(${((rb ? o.h0 + d * .35 : o.c.h) + dh) % 360},${rb ? 95 : o.c.s}%,${clamp((rb ? 58 : o.c.l) + dl, 0, 100)}%,${a})`;
    const path = () => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 1; i < n; i++) c.lineTo(p[i * 2], p[i * 2 + 1]); };
    const H = (i, k = 0) => { const v = Math.sin(i * 127.1 + o.seed * 31.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    const N = i => { const j = Math.min(n - 1, i + 1), k = Math.max(0, i - 1), dx = p[j * 2] - p[k * 2], dy = p[j * 2 + 1] - p[k * 2 + 1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    if (o.k === 'rio') {
      c.lineWidth = w;
      for (let i = 1; i < n; i++) { const d = i * 6, ph = d * .045 - t * .006; c.strokeStyle = rb ? `hsl(${(d * .9 - t * .12) % 360 + 360},95%,58%)` : lc(0, 16 * Math.sin(ph), 1, 22 * Math.sin(ph * .7)); c.beginPath(); c.moveTo(p[i * 2 - 2], p[i * 2 - 1]); c.lineTo(p[i * 2], p[i * 2 + 1]); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1.5, w * .1); c.setLineDash([w * .5, w * 2]); c.lineDashOffset = -t * .09; path(); c.stroke(); c.setLineDash([]);
    } else if (o.k === 'luces') {
      c.strokeStyle = 'rgba(30,25,60,.85)'; c.lineWidth = 2.5; path(); c.stroke();
      const step = Math.max(3, Math.round((w * 1.3 + 16) / 6)), r = Math.max(4, w * .36);
      for (let i = 0, k = 0; i < n; i += step, k++) {
        const tw = .5 + .5 * Math.sin(t * .006 + k * 2.1 + o.seed), x = p[i * 2], y = p[i * 2 + 1] + r * .7, hue = rb ? k * 47 : o.c.h + (k % 3 - 1) * 28, sat = rb ? 95 : o.c.s;
        c.fillStyle = `hsla(${hue},${sat}%,60%,${.28 * tw})`; c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill();
        c.fillStyle = `hsl(${hue},${sat}%,${38 + 42 * tw}%)`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.fillStyle = `rgba(255,255,255,${.25 + .6 * tw})`; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .3, 0, TAU); c.fill();
      }
    } else if (o.k === 'desfile') {
      c.lineWidth = w * .55; c.strokeStyle = lc(0, -22, .5); path(); c.stroke();
      c.strokeStyle = lc(0, 6); c.setLineDash([w * .7, w * .9]); c.lineDashOffset = -t * .07; path(); c.stroke(); c.setLineDash([]);
    } else if (o.k === 'serpiente') {
      const q = []; for (let i = 0; i < n; i++) { const j = Math.min(n - 1, i + 1), k = Math.max(0, i - 1), dx = p[j * 2] - p[k * 2], dy = p[j * 2 + 1] - p[k * 2 + 1], l = Math.hypot(dx, dy) || 1, a = Math.sin(i * .22 - t * .008) * w * .55 * Math.min(1, i / 6); q.push(p[i * 2] - dy / l * a, p[i * 2 + 1] + dx / l * a); }
      for (const [lw, st] of [[w * .75, lc(0, -18)], [w * .5, lc(0, 6)]]) { c.lineWidth = lw; c.strokeStyle = st; c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 1; i < n; i++) c.lineTo(q[i * 2], q[i * 2 + 1]); c.stroke(); }
      c.strokeStyle = lc(0, 26, .8); c.lineWidth = w * .12; c.setLineDash([w * .3, w * .5]); c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 1; i < n; i++) c.lineTo(q[i * 2], q[i * 2 + 1]); c.stroke(); c.setLineDash([]);
      const hx = q[n * 2 - 2], hy = q[n * 2 - 1], m = Math.max(0, n - 3), an = Math.atan2(hy - q[m * 2 + 1], hx - q[m * 2]);
      c.fillStyle = lc(0, 6); c.beginPath(); c.arc(hx, hy, w * .5, 0, TAU); c.fill();
      for (const sg of [-1, 1]) { const ex = hx + Math.cos(an + sg * .9) * w * .3, ey = hy + Math.sin(an + sg * .9) * w * .3; c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, w * .16, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + Math.cos(an) * w * .05, ey + Math.sin(an) * w * .05, w * .08, 0, TAU); c.fill(); }
    } else if (o.k === 'latido') {
      const pu = Math.pow(.5 + .5 * Math.sin(t * .0055 + o.seed), 3);
      for (const [lw, st] of [[w * (1.3 + pu * 1.3), lc(0, 0, .13 + pu * .1)], [w * (.8 + pu * .5), lc(0, 0, .3)], [w * .36, lc(0, 12)], [w * .12, `rgba(255,255,255,${.6 + .4 * pu})`]]) { c.lineWidth = lw; c.strokeStyle = st; path(); c.stroke(); }
    } else if (o.k === 'agua') {
      c.lineWidth = w; c.strokeStyle = lc(0, -4, .9); path(); c.stroke(); c.lineWidth = w * .66; c.strokeStyle = lc(0, 12, .55); path(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1.5, w * .07);
      for (let k = 0; k < 3; k++) { c.setLineDash([w * .6, w * (.8 + k * .3)]); c.lineDashOffset = -t * .05 * (1 + k * .35); c.beginPath(); for (let i = 0; i < n; i++) { const [nx, ny] = N(i), f = (k - 1) * w * .27 + Math.sin(i * .4 - t * .006 + k * 2.1) * w * .11; c.lineTo(p[i * 2] + nx * f, p[i * 2 + 1] + ny * f); } c.stroke(); }
      c.setLineDash([]);
    } else if (o.k === 'hierba') {
      c.lineWidth = Math.max(2, w * .12);
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
        const x = p[i * 2] + (H(i, k) - .5) * 9, y = p[i * 2 + 1], h = w * (.8 + H(i, k + 2) * 1.1), sw = (Math.sin(t * .0022 + x * .009) + .45 * Math.sin(t * .0051 + i * 1.3)) * h * .24;
        c.strokeStyle = lc(0, (H(i, k + 4) - .5) * 26, 1, (H(i, k + 6) - .5) * 30); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw * .25, y - h * .6, x + sw, y - h); c.stroke();
        if (H(i, k + 8) < .07) { c.fillStyle = ['#fff', '#ffd23f', '#ff99c8'][i % 3]; c.beginPath(); c.arc(x + sw, y - h, Math.max(2.5, w * .13), 0, TAU); c.fill(); }
      }
    } else if (o.k === 'viento') {
      c.lineWidth = Math.max(2, w * .1);
      for (let k = 0; k < 4; k++) { c.strokeStyle = lc(0, 10 + k * 5, .75 - k * .1); c.setLineDash([w * (1 + k * .3), w * 2 + k * 9]); c.lineDashOffset = -t * (.13 + .045 * k); c.beginPath(); for (let i = 0; i < n; i++) { const [nx, ny] = N(i), f = (k - 1.5) * w * .34 + Math.sin(i * .25 - t * .004 + k * 1.7) * w * .24; c.lineTo(p[i * 2] + nx * f, p[i * 2 + 1] + ny * f); } c.stroke(); }
      c.setLineDash([]);
      for (let j = 0; j < 3; j++) { const f = (t * .03 + j * n / 3 + H(j) * 9) % (n - 1), i = f | 0, [nx, ny] = N(i), q = Math.sin(t * .006 + j * 2) * w * .5; c.save(); c.translate(p[i * 2] + nx * q, p[i * 2 + 1] + ny * q); c.rotate(t * .006 + j); c.fillStyle = lc(0, -6, 1, 70 + j * 25); c.beginPath(); c.ellipse(0, 0, w * .3, w * .13, 0, 0, TAU); c.fill(); c.restore(); }
    } else if (o.k === 'lluvia') {
      const HH = w * 7; c.lineWidth = Math.max(1.5, w * .07);
      for (let i = 0; i < n; i++) { const ph = (t * .38 * (.7 + H(i, 3) * .6) + H(i, 1) * HH) % HH, x = p[i * 2] + (H(i, 2) - .5) * w * 1.2 + ph * .14, y = p[i * 2 + 1] + w * .3 + ph; c.strokeStyle = `hsla(205,90%,62%,${1 - ph / HH})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .05, y + w * .36); c.stroke(); }
      for (let i = 0; i < n; i += 2) { c.fillStyle = lc(0, (H(i) - .5) * 10); c.beginPath(); c.arc(p[i * 2], p[i * 2 + 1] + Math.sin(t * .002 + i) * 2, w * (.42 + .28 * H(i, 5)), 0, TAU); c.fill(); }
    } else if (o.k === 'nieve') {
      const HH = w * 7;
      for (let i = 0; i < n; i++) { const ph = (t * .05 * (.6 + H(i, 3) * .8) + H(i, 1) * HH) % HH, x = p[i * 2] + (H(i, 2) - .5) * w * 1.6 + Math.sin(ph * .03 + i) * w * .5, y = p[i * 2 + 1] + ph, r = Math.max(1.5, w * (.06 + .1 * H(i, 4))); c.fillStyle = lc(0, 30, Math.min(1, 2 * (1 - ph / HH))); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      c.lineWidth = w * .5; c.strokeStyle = lc(0, 30, .9); path(); c.stroke(); c.lineWidth = w * .2; c.strokeStyle = 'rgba(255,255,255,.8)'; path(); c.stroke();
    } else if (o.k === 'burbujas2') {
      const HH = w * 6; c.lineWidth = Math.max(1.2, w * .05);
      for (let i = 0; i < n; i += 2) { const ph = (t * .06 * (.6 + H(i, 3)) + H(i, 1) * HH) % HH, r = w * (.12 + .3 * H(i, 2)), x = p[i * 2] + Math.sin(ph * .05 + i) * w * .35, y = p[i * 2 + 1] - ph, al = Math.min(1, 3 * (1 - ph / HH)); c.fillStyle = lc(0, 10, .16 * al); c.strokeStyle = lc(0, 6, al); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = `rgba(255,255,255,${.8 * al})`; c.beginPath(); c.arc(x, y, r * .62, -2.3, -1.5); c.stroke(); }
    } else if (o.k === 'chispas') {
      c.lineWidth = Math.max(1.5, w * .08); c.strokeStyle = lc(0, 0, .45); path(); c.stroke();
      for (let i = 0; i < n; i++) { const sz = w * .5 * Math.pow(Math.max(0, Math.sin(t * .004 * (.6 + H(i, 3)) + H(i) * 6.28)), 3); if (sz < 1) continue; const x = p[i * 2] + (H(i, 1) - .5) * w * 1.3, y = p[i * 2 + 1] + (H(i, 2) - .5) * w * 1.3; c.fillStyle = lc(i * 6, 22); starPath(c, x, y, sz, sz * .18, 4, H(i, 4)); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, sz * .16, 0, TAU); c.fill(); }
    } else if (o.k === 'luciernagas') {
      for (let i = 0; i < n; i += 3) { const R1 = w * (.5 + H(i, 1)), x = p[i * 2] + Math.cos(t * .0015 * (1 + H(i)) + H(i, 2) * 6.28) * R1, y = p[i * 2 + 1] + Math.sin(t * .002 * (1 + H(i, 3)) + i) * R1, g = .5 + .5 * Math.sin(t * .005 + H(i, 4) * 9); c.fillStyle = lc(0, 10, .2 * g); c.beginPath(); c.arc(x, y, w * .5, 0, TAU); c.fill(); c.fillStyle = lc(0, 34, .45 + .55 * g); c.beginPath(); c.arc(x, y, Math.max(2, w * .13), 0, TAU); c.fill(); }
    } else if (o.k === 'peces') {
      const cnt = Math.max(1, Math.floor(n * 6 / (w * 3 + 40)));
      for (let j = 0; j < cnt; j++) {
        const f = (t * .022 * (.8 + H(j) * .4) + j * (n - 1) / cnt) % (n - 1), i = f | 0, fr = f - i, x = lerp(p[i * 2], p[i * 2 + 2], fr), y = lerp(p[i * 2 + 1], p[i * 2 + 3], fr), [nx, ny] = N(i), rx = w * .5, ry = w * .27, wag = Math.sin(t * .02 + j * 2) * ry * .7;
        c.save(); c.translate(x + nx * Math.sin(t * .004 + j) * w * .2, y + ny * Math.sin(t * .004 + j) * w * .2); c.rotate(Math.atan2(-nx, ny) + Math.PI);
        c.fillStyle = lc(0, -8, 1, (j % 3 - 1) * 28 + 40); c.beginPath(); c.moveTo(-rx * .7, 0); c.lineTo(-rx * 1.6, -ry + wag); c.lineTo(-rx * 1.6, ry + wag); c.fill();
        c.fillStyle = lc(0, (j % 3 - 1) * 9, 1, (j % 3 - 1) * 28); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(rx * .5, -ry * .25, ry * .3, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(rx * .56, -ry * .25, ry * .15, 0, TAU); c.fill(); c.restore();
      }
    } else if (o.k === 'electricidad') {
      const fr = Math.floor(t / 70), q = []; for (let i = 0; i < n; i++) { const [nx, ny] = N(i), f = i === 0 || i === n - 1 ? 0 : (H(i + fr * 13.7) - .5) * w * .9; q.push(p[i * 2] + nx * f, p[i * 2 + 1] + ny * f); }
      const jag = () => { c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 1; i < n; i++) c.lineTo(q[i * 2], q[i * 2 + 1]); };
      c.lineJoin = 'miter'; for (const [lw, st] of [[w * .55, lc(0, 0, .18)], [w * .2, lc(0, 14)], [Math.max(1.2, w * .06), '#fff']]) { c.lineWidth = lw; c.strokeStyle = st; jag(); c.stroke(); }
      c.lineWidth = Math.max(1, w * .05); c.strokeStyle = lc(0, 25, .9);
      for (let b = 0; b < 2; b++) { const i = 1 + Math.floor(H(fr + b * 7.3) * (n - 2)), [nx, ny] = N(i), sg = H(fr, b) < .5 ? -1 : 1; c.beginPath(); c.moveTo(q[i * 2], q[i * 2 + 1]); for (let k = 1; k <= 3; k++) c.lineTo(q[i * 2] + nx * sg * k * w * .4 + (H(fr + k, b) - .5) * w * .5, q[i * 2 + 1] + ny * sg * k * w * .4 + (H(fr + k, b + 3) - .5) * w * .5); c.stroke(); }
      c.lineJoin = 'round';
    } else if (o.k === 'humo') {
      const HH = w * 7; c.lineWidth = w * .25; c.strokeStyle = lc(0, -22, .6); path(); c.stroke();
      for (let i = 0; i < n; i += 2) { const ph = (t * .05 * (.6 + H(i, 3) * .8) + H(i, 1) * HH) % HH, k = ph / HH; c.fillStyle = lc(0, 10, .24 * (1 - k)); c.beginPath(); c.arc(p[i * 2] + Math.sin(ph * .02 + i) * w * k + k * w * .8, p[i * 2 + 1] - ph, w * (.3 + k * .9), 0, TAU); c.fill(); }
    } else if (o.k === 'lava') {
      c.lineWidth = w * 1.15; c.strokeStyle = lc(0, -26); path(); c.stroke();
      for (let i = 0; i < n; i++) { c.fillStyle = lc(0, 9 * Math.sin(i * .2 - t * .003), 1, 22 * Math.sin(i * .13 + t * .002)); c.beginPath(); c.arc(p[i * 2], p[i * 2 + 1], w * (.42 + .16 * Math.sin(i * .35 - t * .004)), 0, TAU); c.fill(); }
      c.lineWidth = w * .26; c.strokeStyle = lc(0, 28, .8, 32); c.setLineDash([w * 1.4, w * .8]); c.lineDashOffset = -t * .03; path(); c.stroke(); c.setLineDash([]);
      c.lineWidth = Math.max(1.5, w * .07);
      for (let i = 2; i < n; i += 5) { const k = (t * .0016 * (.6 + H(i, 2)) + H(i)) % 1; c.strokeStyle = lc(0, 32, 1 - k, 30); c.beginPath(); c.arc(p[i * 2] + (H(i, 1) - .5) * w * .5, p[i * 2 + 1] + (H(i, 3) - .5) * w * .5, w * .3 * k, 0, TAU); c.stroke(); }
    } else if (o.k === 'hojas') {
      const HH = w * 8; c.lineWidth = Math.max(3, w * .2); c.strokeStyle = 'hsl(25,45%,28%)'; path(); c.stroke();
      for (let i = 0; i < n; i++) {
        const fall = i % 2 === 0, ph = fall ? (t * .045 * (.6 + H(i, 3) * .8) + H(i, 1) * HH) % HH : 0, x = p[i * 2] + (fall ? Math.sin(ph * .025 + i * 2) * w * .9 : (H(i, 6) - .5) * w * .9), y = p[i * 2 + 1] + ph + (fall ? 0 : (H(i, 7) - .5) * w * .7);
        c.save(); c.translate(x, y); c.rotate(fall ? Math.sin(ph * .03 + i) * 1.3 + i : H(i, 4) * 6.28 + Math.sin(t * .003 + i) * .15); c.fillStyle = lc(0, (H(i, 2) - .5) * 18, fall ? Math.min(1, 2.5 * (1 - ph / HH)) : 1, (H(i, 5) - .5) * 55); c.beginPath(); c.ellipse(0, 0, w * .3, w * .14, 0, 0, TAU); c.fill(); c.restore();
      }
    } else if (o.k === 'mariposas') {
      const cnt = Math.max(1, Math.floor(n * 6 / (w * 4 + 60)));
      for (let j = 0; j < cnt; j++) {
        const f = (t * .006 * (.5 + H(j)) + j * (n - 1) / cnt) % (n - 1), i = f | 0, x = p[i * 2] + Math.cos(t * .0021 + j * 2.4) * w * .9, y = p[i * 2 + 1] + Math.sin(t * .0033 + j * 1.7) * w * .9, fl = .25 + .75 * Math.abs(Math.sin(t * .018 + j * 2));
        c.save(); c.translate(x, y); c.rotate(Math.sin(t * .0012 + j * 3) * .7);
        for (const sx of [-1, 1]) { c.fillStyle = lc(0, 0, .95, (j % 4) * 35); c.beginPath(); c.ellipse(sx * w * .26 * fl, -w * .12, w * .27 * fl, w * .3, sx * .35, 0, TAU); c.fill(); c.fillStyle = lc(0, 18, .95, (j % 4) * 35 + 40); c.beginPath(); c.ellipse(sx * w * .2 * fl, w * .2, w * .19 * fl, w * .2, -sx * .4, 0, TAU); c.fill(); }
        c.strokeStyle = '#2a1b3d'; c.lineWidth = Math.max(1.5, w * .07); c.beginPath(); c.moveTo(0, -w * .28); c.lineTo(0, w * .3); c.stroke(); c.restore();
      }
    } else if (o.k === 'olas') {
      const HH = w * 2.6; c.lineWidth = HH; c.strokeStyle = lc(0, -4, .5); path(); c.stroke(); c.lineWidth = HH * .55; c.strokeStyle = lc(0, 10, .4); path(); c.stroke();
      for (let k = 0; k < 3; k++) { const d = (t * .03 + k * HH / 3) % HH, al = Math.sin(Math.PI * d / HH); c.strokeStyle = `rgba(255,255,255,${.85 * al})`; c.lineWidth = Math.max(1.5, w * .2 * al); c.beginPath(); for (let i = 0; i < n; i++) { const [nx, ny] = N(i), f = d - HH / 2 + Math.sin(i * .3 + k * 2 + t * .002) * w * .14; c.lineTo(p[i * 2] + nx * f, p[i * 2 + 1] + ny * f); } c.stroke(); }
    } else if (o.k === 'aurora') {
      let x0 = 1e9, x1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, p[i * 2]); x1 = Math.max(x1, p[i * 2]); }
      const g = c.createLinearGradient(x0 - 1, 0, x1 + 1, 0); for (let k = 0; k <= 4; k++) g.addColorStop(k / 4, lc(0, 6, 1, 55 * Math.sin(k * 1.3 + t * .0007)));
      c.fillStyle = g; const hh = i => w * (2.6 + 1.2 * Math.sin(i * .15 + t * .0015) + .6 * Math.sin(i * .4 - t * .003));
      for (const [k, al] of [[1, .13], [.7, .16], [.42, .2], [.18, .28]]) { c.globalAlpha = al; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 1; i < n; i++) c.lineTo(p[i * 2], p[i * 2 + 1]); for (let i = n - 1; i >= 0; i--) c.lineTo(p[i * 2] + Math.sin(i * .2 + t * .001) * w * .3 * k, p[i * 2 + 1] - hh(i) * k); c.fill(); }
      c.globalAlpha = 1;
    } else if (o.k === 'hormigas') {
      const z = Math.max(3, w * .16), cnt = Math.max(1, Math.floor(n * 6 / (z * 7))); c.lineWidth = 1.2; c.strokeStyle = lc(0, 0, .22); c.setLineDash([2, 7]); path(); c.stroke(); c.setLineDash([]);
      for (let j = 0; j < cnt; j++) {
        const f = (t * .012 + j * (n - 1) / cnt + H(j) * 2) % (n - 1), i = f | 0, fr = f - i, [nx, ny] = N(i);
        c.save(); c.translate(lerp(p[i * 2], p[i * 2 + 2], fr), lerp(p[i * 2 + 1], p[i * 2 + 3], fr)); c.rotate(Math.atan2(-nx, ny) + Math.PI);
        c.strokeStyle = c.fillStyle = lc(0, -8); c.lineWidth = Math.max(1, z * .22);
        for (let k = -1; k <= 1; k++) { const sg = Math.sin(t * .03 + j + k * 2) * z * .5; c.beginPath(); c.moveTo(k * z * .7 + sg, -z * 1.5); c.lineTo(k * z * .6, 0); c.lineTo(k * z * .7 - sg, z * 1.5); c.stroke(); }
        for (const [bx, br] of [[-z * 1.6, z * .85], [0, z * .6], [z * 1.4, z * .7]]) { c.beginPath(); c.arc(bx, 0, br, 0, TAU); c.fill(); }
        c.restore();
      }
    } else if (o.k === 'cometas') {
      const cnt = Math.max(1, Math.floor(n * 6 / (w * 10 + 220)) + 1);
      for (let j = 0; j < cnt; j++) {
        const i = Math.floor((t * .05 * (.8 + H(j) * .4) + j * (n - 1) / cnt) % (n - 1)), L = 16;
        for (let k = L; k >= 0; k--) { const q = i - k; if (q < 0) continue; const a = 1 - k / (L + 1); c.fillStyle = lc(q * 6, 10 + a * 22, a * .6); c.beginPath(); c.arc(p[q * 2], p[q * 2 + 1], w * .32 * a, 0, TAU); c.fill(); }
        c.fillStyle = lc(i * 6, 10, .3); c.beginPath(); c.arc(p[i * 2], p[i * 2 + 1], w * .7, 0, TAU); c.fill(); c.fillStyle = '#fff'; starPath(c, p[i * 2], p[i * 2 + 1], w * .42, w * .14, 4, t * .004); c.fill();
      }
    } else if (o.k === 'corazonesv') {
      const step = Math.max(2, Math.round((w * 1.5 + 10) / 6));
      for (let i = 0, k = 0; i < n; i += step, k++) { const be = Math.pow(Math.max(0, Math.sin(t * .007 - k * .55)), 6), z = w * .42 * (1 + .35 * be), x = p[i * 2], y = p[i * 2 + 1]; c.fillStyle = lc(i * 6, (k % 2) * 8 + be * 8, 1, (k % 3 - 1) * 12); heartPath(c, x, y, z); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - z * .42, y - z * .32, z * .16, 0, TAU); c.fill(); }
    } else if (o.k === 'telaviva') {
      c.lineWidth = 2; c.strokeStyle = lc(0, 6, .9); path(); c.stroke(); c.lineWidth = 1.1; c.strokeStyle = lc(0, 10, .5);
      for (const K of [5, 9, 15]) for (let i = 0; i + K < n; i += 2) { const mx = (p[i * 2] + p[(i + K) * 2]) / 2, my = (p[i * 2 + 1] + p[(i + K) * 2 + 1]) / 2, v = Math.sin(t * .012 + i * .7 + K) * w * .16 + K * 1.2; c.beginPath(); c.moveTo(p[i * 2], p[i * 2 + 1]); c.quadraticCurveTo(mx, my + v, p[(i + K) * 2], p[(i + K) * 2 + 1]); c.stroke(); }
      const m = n >> 1, sx = p[m * 2], sy = p[m * 2 + 1], L = w * (2.2 + .9 * Math.sin(t * .0018 + o.seed)), z = Math.max(4, w * .26), ex = sx + Math.sin(t * .003) * w * .2, ey = sy + L;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = c.fillStyle = '#1b1430'; c.lineWidth = Math.max(1.2, z * .2);
      for (let k = 0; k < 4; k++) for (const sg of [-1, 1]) { const a = -.9 + k * .6 + Math.sin(t * .01 + k) * .12; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + sg * Math.cos(a) * z * 1.5, ey + Math.sin(a) * z * 1.5); c.lineTo(ex + sg * Math.cos(a) * z * 2.1, ey + Math.sin(a) * z * 1.5 + z * .7); c.stroke(); }
      c.beginPath(); c.arc(ex, ey, z, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (const sg of [-1, 1]) { c.beginPath(); c.arc(ex + sg * z * .35, ey - z * .2, z * .22, 0, TAU); c.fill(); }
    } else if (o.k === 'llama') {
      const base = rb ? null : (o.c.s > 20 ? o.c.h : 14);
      for (let i = 0; i < n; i += 2) {
        const x = p[i * 2], y = p[i * 2 + 1], nz = Math.sin(t * .012 + i * 1.7) + Math.sin(t * .019 + i * .63), h = w * (1.1 + .45 * nz), sw = Math.sin(t * .008 + i) * w * .25, hue = base === null ? o.h0 + i * 4 : base;
        for (const [k, st] of [[1, `hsla(${hue},100%,52%,.42)`], [.55, `hsla(${hue + 34},100%,66%,.6)`]]) { c.fillStyle = st; c.beginPath(); c.moveTo(x - w * .34 * k, y); c.quadraticCurveTo(x - w * .3 * k, y - h * .5 * k, x + sw * k, y - h * k); c.quadraticCurveTo(x + w * .3 * k, y - h * .5 * k, x + w * .34 * k, y); c.quadraticCurveTo(x, y + w * .25 * k, x - w * .34 * k, y); c.fill(); }
      }
    }
  }
}
