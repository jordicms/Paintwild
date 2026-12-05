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
