'use strict';
/* Paintwild · núcleo: constantes, utilidades y estado compartido */
const S = 1280, C = S / 2, TAU = Math.PI * 2;
const $ = (q, e = document) => e.querySelector(q);
const $$ = (q, e = document) => [...e.querySelectorAll(q)];
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
function mulberry(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const newSeed = () => (Math.random() * 2 ** 31) | 0;
function hex2hsl(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

const W = {
  size: 26,
  color: { mode: 'solid', h: 338, s: 100, l: 62, hex: '#ff3d81' },
  brush: null, sym: 'none', fill: 'liso', inside: true,
  agents: [], eyes: [], live: [], over: [],
  log: [], undo: [], redo: [], redoLog: [],
  busy: false, R: Math.random, P: null,
  ptr: { x: C, y: C, on: false, mouse: false },
  sound: true,
};
const rnd = () => W.R();

/* Color del trazo: sólido o arcoíris que avanza con la distancia recorrida */
function hueOf(s) { return W.color.mode === 'rainbow' ? (s.h0 + s.d * 0.35) % 360 : W.color.h; }
function col(s, dl = 0, a = 1, dh = 0) {
  const c = W.color, rb = c.mode === 'rainbow';
  return `hsla(${((hueOf(s) + dh) % 360 + 360) % 360},${rb ? 95 : c.s}%,${clamp((rb ? 58 : c.l) + dl, 0, 100)}%,${a})`;
}

function starPath(P, x, y, R1, R2, n = 5, rot = -Math.PI / 2) {
  P.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? R2 : R1, a = rot + i * Math.PI / n;
    P.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  P.closePath();
}
function heartPath(P, x, y, s) {
  P.beginPath();
  P.moveTo(x, y + s * .9);
  P.bezierCurveTo(x - s * 1.4, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .35);
  P.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.4, y - s * .1, x, y + s * .9);
  P.closePath();
}
