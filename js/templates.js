'use strict';
/* Paintwild · plantillas. Cada dibujo se pinta con formas rellenas de blanco y
   contorno negro (así unas tapan a otras) y después el blanco se vuelve transparente. */

function mkG(ctx) {
  const fs = p => { ctx.fill(p); ctx.stroke(p); };
  const G = {
    ctx,
    f(fn) { const p = new Path2D(); fn(p); fs(p); },
    p: d => fs(new Path2D(d)),
    l: d => ctx.stroke(new Path2D(d)),
    b: d => { ctx.save(); ctx.fillStyle = '#000'; fs(new Path2D(d)); ctx.restore(); },
    c: (x, y, r) => G.f(p => p.arc(x, y, r, 0, TAU)),
    e: (x, y, rx, ry, rot = 0) => G.f(p => p.ellipse(x, y, rx, ry, rot, 0, TAU)),
    r: (x, y, w, h, rad = 0) => G.f(p => p.roundRect(x, y, w, h, rad)),
    d: (x, y, r = 3) => { ctx.save(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); },
    eye: (x, y, r) => { G.c(x, y, r); G.d(x + r * .15, y + r * .1, r * .5); },
    star: (x, y, R1, R2, n = 5) => { starPath(ctx, x, y, R1, R2, n); ctx.fill(); ctx.stroke(); },
    heart: (x, y, s) => { heartPath(ctx, x, y, s); ctx.fill(); ctx.stroke(); },
    cloud: (x, y, s = 1) => G.p(`M${x - 30 * s} ${y} a${14 * s} ${14 * s} 0 0 1 ${12 * s} ${-20 * s} a${18 * s} ${18 * s} 0 0 1 ${34 * s} ${-4 * s} a${13 * s} ${13 * s} 0 0 1 ${16 * s} ${24 * s} Z`),
    flower: (x, y, pr, n, dd) => { for (let i = 0; i < n; i++) G.c(x + Math.cos(i * TAU / n) * dd, y + Math.sin(i * TAU / n) * dd, pr); G.c(x, y, pr * .95); },
    sun: (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; d += `M${x + Math.cos(a) * r * 1.25} ${y + Math.sin(a) * r * 1.25}L${x + Math.cos(a) * r * 1.6} ${y + Math.sin(a) * r * 1.6}`; } G.l(d); G.c(x, y, r); },
    m: fn => { fn(); ctx.save(); ctx.transform(-1, 0, 0, 1, 400, 0); fn(); ctx.restore(); },
    wave: y => { let d = `M0 ${y} Q25 ${y - 15} 50 ${y}`; for (let x = 100; x <= 400; x += 50) d += ` T${x} ${y}`; G.p(d + ' V400 H0Z'); },
    hill: (y, h = 22) => G.p(`M0 ${y} Q200 ${y - h} 400 ${y} V400 H0Z`),
  };
  return G;
}

const DRAWINGS = [
  ['gato', 'Gato', G => {
    G.hill(335); G.sun(60, 60, 26); G.cloud(320, 80, 1.1);
    G.p('M262 300 C330 300 345 230 312 208 C300 200 290 212 300 222 C318 240 310 272 258 278Z');
    G.e(200, 275, 70, 78);
    G.m(() => G.p('M140 140 L132 78 L186 114Z'));
    G.c(200, 160, 65);
    G.m(() => { G.e(175, 150, 10, 14); G.d(176, 152, 5); });
    G.b('M193 172 L207 172 L200 181Z');
    G.l('M200 181 Q190 195 180 186 M200 181 Q210 195 220 186 M150 170 L108 162 M150 178 L108 184 M250 170 L292 162 M250 178 L292 184');
    G.e(200, 295, 38, 46);
    G.m(() => G.e(170, 348, 22, 12));
    G.l('M165 118 L172 100 M200 112 V94 M235 118 L228 100');
  }],
  ['perro', 'Perro', G => {
    G.hill(338); G.cloud(80, 70, 1); G.sun(335, 60, 24);
    G.p('M255 310 C300 300 312 260 300 238 C296 230 286 238 290 246 C296 264 284 284 250 290Z');
    G.e(200, 290, 62, 70);
    G.m(() => G.r(160, 322, 26, 46, 12));
    G.m(() => G.p('M135 120 C100 120 95 190 115 210 C130 220 148 190 150 150Z'));
    G.c(200, 160, 62); G.e(228, 140, 20, 22);
    G.e(200, 186, 30, 24); G.b('M190 170 Q200 164 210 170 Q200 184 190 170Z');
    G.l('M200 180 V193 M200 193 Q190 203 182 195 M200 193 Q210 203 218 195');
    G.m(() => G.eye(178, 148, 8));
    G.p('M150 205 Q200 232 250 205 L252 220 Q200 248 148 220Z'); G.c(200, 240, 9);
    G.p('M300 350 a8 8 0 1 1 10 -10 h40 a8 8 0 1 1 10 10 a8 8 0 1 1 -10 10 h-40 a8 8 0 1 1 -10 -10Z');
  }],
  ['pez', 'Pez tropical', G => {
    G.hill(355, 30);
    G.p('M60 350 C40 310 80 290 60 250 C50 230 70 215 66 200 C90 230 70 260 85 290 C95 315 75 330 80 350Z');
    G.p('M345 352 C330 320 360 300 345 270 C365 290 355 320 362 352Z');
    G.p('M290 200 L362 148 Q345 200 362 252Z');
    G.p('M170 137 Q210 82 252 142Z'); G.p('M190 262 Q215 302 240 258Z');
    G.e(200, 200, 100, 65);
    G.l('M200 135 Q180 200 200 265 M245 142 Q228 200 245 258 M160 160 Q175 200 160 240');
    G.p('M175 205 Q205 195 215 220 Q190 232 175 205Z');
    G.c(135, 185, 16); G.d(131, 187, 7);
    G.l('M103 215 Q115 222 124 214');
    G.c(80, 130, 10); G.c(62, 95, 7); G.c(88, 66, 5); G.c(330, 80, 9); G.c(350, 50, 6);
    G.star(300, 368, 18, 8);
  }],
  ['mariposa', 'Mariposa', G => {
    G.cloud(70, 70, 1); G.cloud(330, 60, .9);
    G.m(() => {
      G.p('M195 190 C150 90 50 80 50 150 C50 200 120 215 195 205Z');
      G.p('M195 210 C130 210 70 240 90 290 C110 335 180 300 197 230Z');
      G.c(110, 145, 24); G.c(110, 145, 11); G.c(152, 176, 10); G.c(128, 268, 17); G.c(160, 240, 8);
    });
    G.e(200, 215, 10, 48); G.c(200, 160, 13);
    G.l('M196 150 Q180 110 160 105 M204 150 Q220 110 240 105 M191 200 H209 M191 220 H209 M192 240 H208');
    G.c(158, 104, 4); G.c(242, 104, 4);
    G.l('M70 400 V355 M330 400 V362');
    G.flower(70, 340, 9, 6, 13); G.flower(330, 347, 9, 6, 13);
  }],
  ['cohete', 'Cohete', G => {
    G.star(60, 80, 13, 5.5); G.star(340, 130, 11, 4.5); G.star(325, 320, 9, 4); G.star(75, 290, 10, 4.5); G.star(120, 40, 7, 3);
    G.c(70, 180, 22); G.c(62, 175, 5); G.c(79, 188, 4);
    G.c(320, 230, 22); G.l('M288 238 Q320 256 352 222');
    G.p('M172 295 Q165 345 200 388 Q235 345 228 295Z'); G.p('M186 298 Q185 330 200 354 Q215 330 214 298Z');
    G.m(() => G.p('M160 240 L118 302 L166 292Z'));
    G.p('M200 50 C150 110 150 220 165 295 L235 295 C250 220 250 110 200 50Z');
    G.l('M167 128 Q200 116 233 128 M160 252 Q200 264 240 252');
    G.c(200, 175, 25); G.c(200, 175, 15);
    G.p('M200 258 L191 302 L209 302Z');
  }],
  ['dino', 'Dinosaurio', G => {
    G.hill(345); G.sun(210, 52, 20); G.cloud(300, 120, .9);
    G.p('M290 338 L330 222 L356 222 L396 338Z'); G.p('M330 222 Q336 204 343 214 Q350 200 356 222 Q343 240 330 222Z');
    G.p('M270 268 C330 280 370 300 386 332 C340 326 300 320 262 310Z');
    G.r(150, 292, 28, 52, 10); G.r(232, 292, 28, 52, 10);
    G.e(210, 265, 80, 50);
    G.p('M150 250 C140 200 120 150 110 120 C100 95 60 95 55 120 C52 140 75 148 95 142 C105 180 110 220 135 285Z');
    G.d(76, 115, 4); G.l('M60 130 Q70 137 82 131');
    G.c(190, 250, 9); G.c(226, 272, 12); G.c(252, 246, 7);
    G.p('M30 345 C25 320 40 315 38 300 C52 315 46 330 50 345Z');
  }],
  ['flores', 'Jarrón con flores', G => {
    G.p('M0 352 H400 V400 H0Z'); G.sun(340, 70, 24); G.cloud(80, 80, 1);
    G.l('M200 290 V180 M180 290 Q160 230 130 205 M220 290 Q240 230 270 205');
    G.p('M200 240 Q170 220 165 245 Q185 255 200 240Z'); G.p('M200 220 Q230 200 235 225 Q215 235 200 220Z');
    G.flower(200, 150, 16, 7, 24); G.flower(125, 185, 13, 6, 19); G.flower(275, 185, 13, 6, 19);
    G.p('M150 290 H250 L238 356 H162Z'); G.r(142, 278, 116, 18, 5); G.l('M156 322 H244');
    G.heart(200, 338, 8);
  }],
  ['casa', 'Casita', G => {
    G.hill(322, 30); G.sun(60, 60, 26); G.cloud(310, 70, 1.1);
    G.p('M185 330 Q180 370 150 400 H250 Q220 370 215 330Z');
    G.r(245, 122, 22, 50); G.c(258, 104, 7); G.c(267, 86, 9);
    G.r(120, 190, 160, 142); G.p('M104 196 L200 108 L296 196Z');
    G.r(183, 266, 34, 66, [17, 17, 0, 0]); G.d(209, 302, 2.5);
    G.m(() => { G.r(135, 215, 36, 36, 4); G.l('M153 215 V251 M135 233 H171'); });
    G.c(200, 162, 12);
    G.r(324, 268, 16, 60); G.c(332, 236, 38); G.c(318, 228, 7); G.c(345, 248, 7); G.c(338, 215, 7);
    G.l('M40 345 V330 M40 330 '); G.flower(50, 350, 6, 6, 9); G.flower(95, 362, 6, 6, 9);
  }],
  ['robot', 'Robot', G => {
    G.p('M0 368 H400 V400 H0Z'); G.c(60, 100, 22); G.c(60, 100, 9); G.c(340, 110, 16); G.c(340, 110, 6);
    G.star(330, 250, 12, 5); G.star(65, 240, 10, 4);
    G.l('M200 70 V96'); G.c(200, 62, 8);
    G.m(() => G.r(138, 118, 14, 28, 4));
    G.r(150, 95, 100, 76, 14);
    G.m(() => { G.c(178, 126, 13); G.d(178, 126, 5); });
    G.r(175, 148, 50, 12, 3); G.l('M187 148 V160 M200 148 V160 M213 148 V160');
    G.r(188, 170, 24, 16);
    G.m(() => { G.r(105, 190, 32, 92, 14); G.c(121, 292, 15); });
    G.r(140, 184, 120, 122, 16); G.r(160, 204, 80, 46, 6);
    G.l('M168 236 L186 218 L202 236 L232 214');
    G.c(172, 277, 8); G.c(200, 277, 8); G.c(228, 277, 8);
    G.m(() => { G.r(160, 304, 30, 55, 6); G.r(148, 350, 52, 20, 10); });
  }],
  ['buho', 'Búho', G => {
    G.c(330, 70, 30); G.c(322, 62, 6); G.c(340, 82, 4); G.star(70, 60, 10, 4); G.star(120, 110, 7, 3); G.star(60, 180, 8, 3.5); G.star(350, 200, 8, 3.5);
    G.p('M20 322 Q200 300 380 326 L380 342 Q200 318 20 340Z');
    G.p('M40 322 Q20 300 45 292 Q62 305 40 322Z'); G.p('M352 322 Q372 296 348 290 Q332 306 352 322Z');
    G.m(() => G.p('M135 150 L123 102 L172 130Z'));
    G.e(200, 220, 85, 105);
    G.m(() => G.e(126, 242, 26, 62, .15));
    G.e(200, 252, 50, 62);
    G.l('M172 240 q9 9 18 0 q9 9 18 0 q9 9 18 0 M181 262 q9 9 18 0 q9 9 18 0 M190 284 q9 9 18 0');
    G.m(() => { G.c(168, 170, 32); G.c(168, 170, 16); G.d(168, 170, 8); });
    G.p('M190 190 L210 190 L200 212Z');
    G.m(() => G.e(180, 322, 16, 8));
  }],
  ['seta', 'Casa seta', G => {
    G.hill(345); G.sun(340, 60, 22); G.cloud(70, 70, 1);
    G.p('M165 230 C160 290 150 330 145 348 H255 C250 330 240 290 235 230Z');
    G.p('M70 235 C70 120 330 120 330 235 C290 256 110 256 70 235Z');
    G.c(140, 172, 20); G.c(210, 152, 26); G.c(275, 196, 17); G.c(108, 216, 10); G.c(232, 216, 9);
    G.r(183, 292, 34, 56, [17, 17, 0, 0]); G.d(209, 322, 2.5); G.c(200, 268, 10); G.l('M200 258 V278 M190 268 H210');
    G.r(300, 322, 16, 30, 6); G.p('M280 324 C280 286 336 286 336 324Z'); G.c(308, 306, 6);
    G.l('M70 372 V345'); G.flower(70, 332, 7, 6, 10);
    G.l('M30 350 l4 -14 l4 14 l5 -12 l4 12 M350 362 l4 -14 l4 14 l5 -12 l4 12');
  }],
  ['ballena', 'Ballena', G => {
    G.sun(340, 60, 26); G.cloud(90, 60, 1); G.l('M250 80 q8 -10 16 0 q8 -10 16 0 M40 130 q7 -9 14 0 q7 -9 14 0');
    G.wave(255);
    G.l('M170 128 V100 M170 100 C160 72 135 76 135 92 M170 100 C180 72 205 76 205 92');
    G.c(128, 104, 5); G.c(212, 104, 5);
    G.p('M300 200 C330 190 345 160 340 135 C355 150 365 150 380 135 C380 170 360 210 310 226Z');
    G.p('M70 215 C70 140 200 120 300 195 C320 215 310 240 280 262 C200 300 70 290 70 215Z');
    G.l('M76 238 C140 264 220 264 292 238 M110 256 Q112 268 108 280 M145 262 Q147 274 143 286 M180 264 Q182 276 180 288 M215 262 Q217 273 216 284');
    G.d(110, 205, 5); G.l('M78 224 Q95 240 120 232');
    G.p('M180 250 Q200 292 236 280 Q215 262 210 245Z');
    G.wave(305); G.wave(352);
  }],
  ['cactus', 'Cactus', G => {
    G.sun(320, 90, 36); G.cloud(90, 80, .9);
    G.p('M0 322 Q100 282 220 322 T400 302 V400 H0Z');
    G.p('M152 250 H130 C110 250 110 230 110 215 V180 C110 165 135 165 135 180 V215 C135 222 140 225 152 225Z');
    G.p('M248 220 H270 C290 220 290 200 290 185 V160 C290 145 265 145 265 160 V185 C265 192 260 195 248 195Z');
    G.r(150, 110, 100, 236, 48);
    G.l('M183 122 V342 M217 122 V342');
    G.flower(200, 104, 9, 6, 13); G.flower(122, 166, 5, 5, 7); G.flower(278, 146, 5, 5, 7);
    G.d(183, 200, 4); G.d(217, 200, 4); G.l('M188 215 Q200 227 212 215');
    G.e(75, 348, 28, 14); G.e(335, 352, 22, 11); G.e(310, 362, 12, 7);
  }],
  ['globo', 'Globo aerostático', G => {
    G.cloud(70, 130, 1.1); G.cloud(330, 90, 1); G.cloud(335, 300, 1.2); G.cloud(60, 290, .8);
    G.p('M0 372 Q100 342 200 372 T400 362 V400 H0Z');
    G.l('M150 60 q8 -10 16 0 q8 -10 16 0');
    G.p('M200 50 C110 50 90 150 130 210 C150 240 175 262 182 280 H218 C225 262 250 240 270 210 C310 150 290 50 200 50Z');
    G.l('M200 50 C150 90 150 210 187 280 M200 50 C250 90 250 210 213 280 M200 50 C112 78 106 180 152 240 M200 50 C288 78 294 180 248 240');
    G.l('M184 280 L188 316 M216 280 L212 316');
    G.r(182, 316, 36, 28, 5); G.l('M182 327 H218');
  }],
  ['pulpo', 'Pulpo', G => {
    G.hill(365, 18); G.star(55, 372, 15, 6.5); G.c(60, 100, 10); G.c(45, 70, 6); G.c(345, 130, 9); G.c(355, 95, 5); G.c(330, 60, 7);
    G.p('M340 368 C325 335 355 315 340 285 C362 305 350 335 358 368Z');
    G.m(() => {
      G.p('M140 215 C90 230 60 270 75 310 C82 328 108 322 102 305 C92 280 120 255 160 245Z');
      G.p('M160 235 C130 270 110 310 130 345 C140 360 162 350 154 334 C142 310 160 280 185 255Z');
      G.p('M185 245 C175 290 170 320 185 355 C192 368 212 360 206 345 C198 320 205 290 212 250Z');
    });
    G.p('M200 70 C120 70 105 150 125 200 C135 235 265 235 275 200 C295 150 280 70 200 70Z');
    G.m(() => { G.c(172, 165, 16); G.d(174, 167, 7); G.e(148, 188, 8, 5); });
    G.l('M185 195 Q200 209 215 195');
    G.c(165, 105, 8); G.c(235, 110, 6); G.c(200, 93, 5);
  }],
  ['castillo', 'Castillo', G => {
    G.hill(338); G.sun(55, 55, 22); G.cloud(330, 60, 1); G.cloud(200, 40, .7);
    G.p('M180 342 Q175 372 150 400 H250 Q225 372 220 342Z');
    G.r(175, 120, 50, 95); G.p('M168 122 L200 58 L232 122Z'); G.l('M200 58 V34'); G.p('M200 34 L224 41 L200 49Z');
    G.r(191, 140, 18, 30, [9, 9, 0, 0]);
    G.m(() => {
      G.r(90, 150, 60, 192); G.p('M82 152 L120 80 L158 152Z'); G.l('M120 80 V56'); G.p('M120 56 L144 63 L120 71Z');
      G.r(110, 182, 20, 34, [10, 10, 0, 0]); G.l('M90 250 H150');
    });
    G.r(150, 212, 100, 130);
    G.p('M146 214 V190 H164 V201 H182 V190 H200 V201 H218 V190 H236 V201 H254 V214Z');
    G.r(178, 276, 44, 66, [22, 22, 0, 0]); G.l('M200 276 V342');
    G.l('M150 245 H172 M228 245 H250 M160 262 H178');
  }],
  ['helado', 'Helado triple', G => {
    G.heart(70, 100, 14); G.heart(330, 150, 12); G.star(80, 290, 14, 6); G.star(325, 300, 12, 5); G.c(60, 200, 6); G.c(340, 60, 8); G.c(110, 50, 5);
    G.p('M150 220 L200 372 L250 220Z');
    G.l('M165 225 L215 325 M190 225 L228 300 M215 225 L240 262 M235 225 L185 325 M210 225 L172 300 M185 225 L160 262');
    G.p('M148 195 C148 130 252 130 252 195 Q252 215 240 212 Q232 232 218 214 Q205 236 192 214 Q178 232 166 212 Q150 216 148 195Z');
    G.c(200, 128, 40); G.c(200, 76, 29);
    G.c(200, 40, 12); G.l('M200 28 Q205 15 218 12');
    G.l('M180 172 l7 4 M216 166 l5 -6 M200 184 l0 8 M184 118 l7 3 M213 122 l4 -7 M196 72 l6 4');
  }],
  ['saturno', 'Planeta con anillos', G => {
    G.star(50, 60, 12, 5); G.star(350, 50, 10, 4.5); G.star(60, 330, 11, 5); G.star(345, 340, 13, 5.5); G.star(200, 40, 7, 3); G.star(30, 200, 7, 3);
    G.c(80, 130, 18); G.c(74, 126, 4); G.c(330, 270, 20); G.l('M312 262 Q330 272 349 262');
    G.e(320, 110, 30, 10); G.p('M302 106 Q320 78 338 106Z');
    G.e(200, 200, 150, 36, -.3); G.e(200, 200, 116, 22, -.3);
    G.c(200, 200, 78);
    G.l('M126 176 Q200 200 274 176 M124 216 Q200 246 276 216 M146 144 Q200 160 254 144');
    G.f(p => { p.ellipse(200, 200, 150, 36, -.3, 0, Math.PI); p.ellipse(200, 200, 116, 22, -.3, Math.PI, 0, true); p.closePath(); });
  }],
  ['caracol', 'Caracol', G => {
    G.hill(338, 14); G.sun(60, 60, 24); G.cloud(310, 70, 1.1);
    G.l('M340 372 V348'); G.flower(340, 335, 7, 6, 10);
    G.p('M70 320 C60 300 70 270 95 265 C105 262 112 270 112 282 C112 300 130 305 160 305 H300 C330 305 345 320 340 336 H90 C80 336 74 330 70 320Z');
    G.l('M85 268 L75 236 M100 265 L105 233 M78 300 Q88 308 98 300');
    G.c(74, 230, 7); G.d(74, 230, 3); G.c(106, 227, 7); G.d(106, 227, 3);
    G.c(220, 250, 72); G.c(226, 256, 50); G.c(232, 262, 28); G.c(236, 266, 10);
    G.r(30, 352, 12, 22, 5); G.p('M18 354 C18 328 54 328 54 354Z');
  }],
  ['tortuga', 'Tortuga', G => {
    G.hill(338, 14); G.sun(330, 60, 24); G.cloud(80, 70, 1);
    G.r(130, 292, 30, 46, 12); G.r(245, 292, 30, 46, 12);
    G.p('M300 288 L338 306 L300 306Z');
    G.p('M120 270 C95 270 70 262 65 240 C60 215 85 200 105 210 C120 218 125 240 140 255Z');
    G.d(85, 228, 4); G.l('M70 246 Q80 252 90 247');
    G.p('M105 295 C105 180 305 180 305 295Z');
    G.p('M98 290 H312 Q316 306 300 308 H110 Q94 306 98 290Z');
    G.p('M185 215 H225 L240 245 L225 275 H185 L170 245Z');
    G.l('M170 245 H116 M240 245 H294 M185 275 L178 291 M225 275 L232 291 M185 215 L172 196 M225 215 L238 196');
    G.l('M355 372 V350'); G.flower(355, 338, 6, 6, 9); G.flower(40, 355, 6, 6, 9);
  }],
  ['velero', 'Velero', G => {
    G.sun(325, 80, 30); G.cloud(80, 70, 1.1); G.l('M250 130 q8 -10 16 0 q8 -10 16 0 M60 150 q7 -9 14 0 q7 -9 14 0');
    G.wave(275);
    G.r(197, 78, 6, 194); G.p('M203 80 V58 L230 68Z');
    G.p('M190 95 L190 255 L100 255Z'); G.p('M212 85 L212 255 L310 255Z');
    G.l('M145 175 H190 M212 170 H261');
    G.p('M90 270 H310 L280 322 H125Z'); G.l('M99 286 H301'); G.c(150, 303, 6); G.c(200, 303, 6); G.c(250, 303, 6);
    G.wave(312); G.wave(355);
  }],
  ['arbol', 'Árbol de manzanas', G => {
    G.hill(342, 16); G.sun(55, 55, 22); G.cloud(330, 60, 1);
    G.p('M175 345 C185 300 185 260 180 220 H220 C215 260 215 300 225 345Z');
    G.c(140, 170, 55); G.c(260, 170, 55); G.c(200, 120, 62); G.c(200, 200, 55);
    G.c(150, 160, 9); G.c(235, 130, 9); G.c(212, 200, 9); G.c(265, 190, 9); G.c(180, 105, 9); G.c(125, 195, 9);
    G.e(200, 285, 9, 13);
    G.c(90, 350, 9); G.c(310, 358, 9);
    G.l('M50 372 V350 M350 372 V352'); G.flower(50, 338, 6, 6, 9); G.flower(350, 340, 6, 6, 9);
  }],
  ['cupcake', 'Cupcake', G => {
    G.p('M0 352 H400 V400 H0Z'); G.heart(70, 90, 14); G.heart(335, 110, 12); G.star(70, 240, 13, 5.5); G.star(335, 250, 13, 5.5); G.c(120, 150, 5); G.c(290, 180, 6);
    G.p('M135 250 H265 L248 352 H152Z');
    G.l('M160 250 L168 352 M185 250 L188 352 M215 250 L212 352 M240 250 L232 352');
    G.e(200, 228, 86, 32); G.e(200, 188, 62, 28); G.e(200, 152, 38, 22);
    G.c(200, 122, 14); G.l('M200 108 Q206 92 220 90');
    G.l('M150 224 l8 4 M180 236 l7 -5 M225 232 l8 3 M252 220 l-7 5 M170 186 l7 3 M228 190 l6 -5 M196 152 l8 2');
  }],
  ['monstruo', 'Monstruo amable', G => {
    G.p('M0 345 H400 V400 H0Z'); G.star(55, 70, 12, 5); G.star(345, 90, 10, 4.5); G.star(350, 250, 8, 3.5); G.star(45, 230, 9, 4);
    G.m(() => { G.p('M140 150 C120 120 120 95 135 78 C140 105 155 120 168 135Z'); G.p('M108 240 C70 240 58 200 68 183 C80 195 85 215 115 215Z'); G.e(160, 338, 30, 14); });
    G.p('M110 332 C80 250 100 130 200 120 C300 130 320 250 290 332Z');
    G.c(200, 185, 38); G.c(200, 185, 20); G.d(200, 185, 10);
    G.p('M140 255 Q200 322 260 255Z'); G.p('M160 257 L170 276 L180 258Z'); G.p('M220 258 L230 276 L240 257Z'); G.e(200, 288, 15, 8);
    G.c(140, 302, 8); G.c(266, 292, 10); G.c(252, 216, 6); G.c(135, 200, 7);
  }],
  ['ovni', 'Ovni', G => {
    G.star(50, 60, 11, 5); G.star(350, 70, 12, 5); G.star(80, 150, 7, 3); G.star(335, 170, 8, 3.5); G.c(60, 250, 16); G.c(55, 246, 4);
    G.p('M0 362 Q200 340 400 362 V400 H0Z');
    G.p('M160 215 L110 360 H290 L240 215Z');
    G.star(200, 318, 22, 10);
    G.e(200, 200, 122, 32);
    G.p('M140 195 C140 110 260 110 260 195Z');
    G.e(200, 166, 22, 26); G.d(191, 165, 5); G.d(209, 165, 5); G.l('M194 180 Q200 184 206 180 M200 140 V124'); G.c(200, 120, 4);
    G.c(110, 203, 8); G.c(155, 214, 8); G.c(200, 218, 8); G.c(245, 214, 8); G.c(290, 203, 8);
  }],
  ['medusa', 'Medusa', G => {
    G.c(60, 80, 9); G.c(45, 50, 5); G.c(340, 120, 8); G.c(355, 85, 5); G.c(70, 300, 6);
    G.e(320, 300, 24, 13); G.p('M342 300 L362 286 V314Z'); G.d(308, 297, 2.5);
    G.m(() => G.p('M140 190 C120 240 160 270 140 330 C135 346 150 350 155 336 C175 275 135 245 162 190Z'));
    G.p('M188 190 C175 250 215 280 195 346 C192 360 208 360 210 346 C228 280 190 250 212 190Z');
    G.l('M170 195 C160 250 185 290 172 350 M230 195 C240 250 215 290 228 350');
    G.p('M110 190 C110 80 290 80 290 190 Q275 206 260 190 Q245 206 230 190 Q215 206 200 190 Q185 206 170 190 Q155 206 140 190 Q125 206 110 190Z');
    G.d(175, 150, 5); G.d(225, 150, 5); G.l('M188 165 Q200 176 212 165');
    G.m(() => G.e(155, 165, 8, 5));
    G.c(200, 110, 8); G.c(160, 120, 6); G.c(240, 120, 6);
  }],
  ['pizza', 'Pizza', G => {
    G.c(200, 200, 160); G.c(200, 200, 138);
    G.l('M200 62 V338 M62 200 H338 M102 102 L298 298 M298 102 L102 298');
    [[200, 115], [262, 160], [278, 238], [218, 280], [140, 268], [118, 190], [158, 138]].forEach(([x, y]) => G.c(x, y, 16));
    [[230, 200], [170, 215], [200, 165], [245, 115], [120, 240], [280, 195], [165, 300], [150, 100]].forEach(([x, y]) => { G.c(x, y, 8); G.c(x, y, 3); });
    G.p('M186 232 q14 -16 28 0 h-9 v10 h-10 v-10Z'); G.p('M88 150 q10 -12 20 0 h-6 v8 h-8 v-8Z'); G.p('M290 270 q10 -12 20 0 h-6 v8 h-8 v-8Z');
    G.star(36, 40, 12, 5); G.star(364, 40, 12, 5); G.star(36, 364, 12, 5); G.star(364, 364, 12, 5);
  }],
  ['arcoiris', 'Arcoíris', G => {
    G.sun(335, 65, 26); G.l('M60 80 q8 -10 16 0 q8 -10 16 0 M120 50 q7 -9 14 0 q7 -9 14 0');
    G.hill(345, 12);
    for (const r of [150, 130, 110, 90, 70, 50]) G.f(p => { p.arc(200, 295, r, Math.PI, 0); p.closePath(); });
    G.cloud(72, 300, 1.7); G.cloud(322, 300, 1.7);
    G.heart(200, 262, 12);
    G.l('M40 372 V352 M360 372 V355 M200 380 V362'); G.flower(40, 340, 6, 6, 9); G.flower(360, 343, 6, 6, 9); G.flower(200, 350, 6, 6, 9);
  }],
  ['zorro', 'Zorro', G => {
    G.hill(350, 10);
    G.p('M30 350 L60 250 L90 350Z'); G.p('M330 350 L358 260 L386 350Z'); G.p('M44 300 H76 M344 310 H372');
    G.c(60, 60, 20); G.star(340, 60, 9, 4); G.star(300, 110, 6, 2.5);
    G.m(() => { G.p('M105 150 L95 55 L175 110Z'); G.p('M116 130 L109 82 L154 112Z'); });
    G.p('M200 300 C150 290 80 220 90 160 C100 110 160 95 200 95 C240 95 300 110 310 160 C320 220 250 290 200 300Z');
    G.m(() => { G.p('M200 300 C150 290 95 230 92 180 C135 185 175 215 200 258Z'); G.e(160, 185, 10, 13); G.d(161, 187, 5); });
    G.b('M186 262 Q200 255 214 262 Q200 285 186 262Z');
    G.l('M200 120 V150 M185 125 L190 148 M215 125 L210 148');
  }],
  ['leon', 'León', G => {
    G.hill(352, 10); G.sun(50, 50, 18);
    for (let i = 0; i < 12; i++) G.c(200 + Math.cos(i * TAU / 12) * 96, 190 + Math.sin(i * TAU / 12) * 96, 34);
    G.m(() => { G.c(140, 125, 22); G.c(140, 125, 11); });
    G.c(200, 190, 82);
    G.m(() => { G.e(170, 172, 9, 12); G.d(171, 174, 5); });
    G.e(200, 226, 38, 27);
    G.b('M188 208 H212 L200 222Z');
    G.l('M200 222 V234 M200 234 Q190 244 180 236 M200 234 Q210 244 220 236');
    G.d(176, 222, 2); G.d(170, 232, 2); G.d(224, 222, 2); G.d(230, 232, 2);
    G.l('M30 372 l4 -14 l4 14 l5 -12 l4 12 M350 372 l4 -14 l4 14 l5 -12 l4 12');
  }],
  ['pinguino', 'Pingüino', G => {
    G.p('M0 300 L90 190 L160 300Z'); G.p('M240 300 L320 170 L400 300Z'); G.p('M66 220 L90 190 L112 224 L98 216 L88 228 L78 214Z'); G.p('M296 208 L320 170 L346 212 L330 204 L320 218 L308 202Z');
    G.p('M0 300 H400 V400 H0Z');
    G.p('M40 345 Q200 320 360 345 L340 385 H60Z');
    G.star(60, 80, 9, 4, 6); G.star(200, 50, 8, 3.5, 6); G.star(350, 90, 7, 3, 6);
    G.m(() => G.p('M128 190 C95 230 95 270 110 292 C125 270 132 240 136 215Z'));
    G.e(200, 225, 75, 105); G.e(200, 248, 50, 78);
    G.m(() => { G.eye(178, 168, 11); G.e(175, 332, 22, 10); });
    G.p('M186 186 H214 L200 204Z');
    G.r(235, 222, 18, 52, 4); G.p('M140 205 Q200 232 260 205 L262 223 Q200 251 138 223Z');
    G.p('M150 140 C150 82 250 82 250 140Z'); G.r(142, 130, 116, 18, 8); G.c(200, 90, 12);
  }],
  ['abeja', 'Abeja', G => {
    G.hill(355, 12); G.sun(340, 55, 22); G.cloud(70, 60, 1);
    G.l('M80 372 V345 M320 372 V340'); G.flower(80, 330, 10, 6, 14); G.flower(320, 322, 12, 7, 17);
    G.e(170, 125, 34, 50, -.4); G.e(238, 120, 34, 50, .3);
    G.p('M283 188 L312 200 L283 212Z');
    G.e(200, 200, 85, 62);
    G.l('M170 142 Q155 200 170 258 M215 139 Q200 200 215 261 M255 152 Q243 200 255 248');
    G.c(110, 200, 42);
    G.eye(94, 192, 9); G.eye(122, 190, 9);
    G.l('M95 215 Q108 226 122 214 M95 162 Q85 135 70 130 M118 160 Q120 132 135 122');
    G.c(68, 128, 5); G.c(138, 119, 5);
  }],
  ['coche', 'Coche', G => {
    G.sun(60, 60, 24); G.cloud(300, 70, 1.1);
    G.p('M0 322 Q100 250 200 322Z'); G.p('M180 322 Q300 240 400 322Z');
    G.p('M0 320 H400 V400 H0Z'); G.r(30, 356, 50, 8, 3); G.r(130, 356, 50, 8, 3); G.r(230, 356, 50, 8, 3); G.r(330, 356, 50, 8, 3);
    G.p('M60 292 V250 C60 235 75 232 95 230 L130 180 C135 172 145 170 155 170 H245 C258 170 265 175 272 185 L300 230 C330 232 345 240 345 260 V292Z');
    G.p('M140 185 H195 V228 H110Z'); G.p('M207 185 H250 L282 228 H207Z');
    G.l('M200 232 V288 M215 245 H232 M60 268 H345');
    G.e(338, 254, 6, 9);
    G.c(120, 294, 30); G.c(120, 294, 13); G.c(285, 294, 30); G.c(285, 294, 13);
  }],
];

/* ───── Generadores infinitos (cada semilla da un dibujo distinto) ───── */
function fsC(c) { c.fill(); c.stroke(); }
function smoothClosed(c, pts) {
  const n = pts.length; c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = pts[i % n], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(a[0], a[1], mx, my);
  }
  c.closePath();
}
const pick = (R, a) => a[R() * a.length | 0];

const GENERATORS = [
  ['mandala', 'Mandala', (c, R) => {
    const n = pick(R, [6, 8, 10, 12, 16]); c.translate(C, C);
    let r = 610; c.beginPath(); c.arc(0, 0, r, 0, TAU); fsC(c);
    const rings = 4 + (R() * 3 | 0);
    for (let k = 0; k < rings; k++) {
      const r0 = r * (.6 + R() * .14), a = r0 * .9, b = r * .97, kind = R() * 4 | 0, off = (k % 2) * Math.PI / n;
      const w = Math.sin(Math.PI / n) * (a + b) / 2 * .98, deco = R() < .6, mid = (a + b) / 2;
      for (let i = 0; i < n; i++) {
        c.save(); c.rotate(i * TAU / n + off); c.beginPath();
        if (kind === 0) { c.moveTo(a, 0); c.bezierCurveTo(lerp(a, b, .35), w * 1.25, lerp(a, b, .8), w * .7, b, 0); c.bezierCurveTo(lerp(a, b, .8), -w * .7, lerp(a, b, .35), -w * 1.25, a, 0); }
        else if (kind === 1) { c.moveTo(a, w); c.lineTo(b, 0); c.lineTo(a, -w); c.closePath(); }
        else if (kind === 2) { c.arc(mid, 0, Math.min((b - a) / 2, w), 0, TAU); }
        else { c.moveTo(a, w); c.quadraticCurveTo(b * 1.02, w * .9, b, 0); c.quadraticCurveTo(b * 1.02, -w * .9, a, -w); c.closePath(); }
        fsC(c);
        if (deco && b - a > 90) { c.beginPath(); c.arc(mid, 0, Math.min((b - a) * .18, w * .4), 0, TAU); fsC(c); }
        c.restore();
      }
      c.beginPath(); c.arc(0, 0, r0, 0, TAU); fsC(c);
      r = r0; if (r < 110) break;
    }
    for (let i = 0; i < n; i++) { c.save(); c.rotate(i * TAU / n); c.beginPath(); c.ellipse(r * .55, 0, r * .36, r * .16, 0, 0, TAU); fsC(c); c.restore(); }
    c.beginPath(); c.arc(0, 0, r * .22, 0, TAU); fsC(c);
  }],
  ['vidriera', 'Vidriera', (c, R) => {
    const edge = () => { const s = R() * 4 | 0, t = R() * S; return s === 0 ? [t, 0] : s === 1 ? [S, t] : s === 2 ? [t, S] : [0, t]; };
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(200 + R() * 880, 200 + R() * 880, 110 + R() * 220, 0, TAU); c.stroke(); }
    for (let i = 0; i < 13; i++) { const a = edge(), b = edge(); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.strokeRect(4, 4, S - 8, S - 8);
  }],
  ['garabato', 'Garabato', (c, R) => {
    const pts = []; for (let i = 0; i < 13; i++) pts.push([90 + R() * 1100, 90 + R() * 1100]);
    smoothClosed(c, pts); c.stroke();
    const p2 = []; for (let i = 0; i < 6; i++) p2.push([150 + R() * 980, 150 + R() * 980]);
    smoothClosed(c, p2); c.stroke();
  }],
  ['burbujas', 'Burbujas', (c, R) => {
    const bs = []; for (let i = 0; i < 38; i++) bs.push([R() * S, R() * S, 45 + R() * R() * 190]);
    bs.sort((a, b) => b[2] - a[2]);
    for (const [x, y, r] of bs) {
      c.beginPath(); c.arc(x, y, r, 0, TAU); fsC(c);
      if (R() < .45) { c.beginPath(); c.arc(x + r * .1, y + r * .1, r * .55, 0, TAU); fsC(c); }
      c.beginPath(); c.arc(x, y, r * .78, -2.4, -1.5); c.stroke();
    }
  }],
  ['ciudad', 'Ciudad de noche', (c, R) => {
    c.beginPath(); c.arc(180 + R() * 900, 190, 95, 0, TAU); fsC(c);
    for (let i = 0; i < 12; i++) { starPath(c, R() * S, R() * 480, 22, 9, pick(R, [4, 5])); fsC(c); }
    const row = (base, hmin, hmax, wmin, wmax) => {
      for (let x = -20; x < S;) {
        const w = wmin + R() * (wmax - wmin), h = hmin + R() * (hmax - hmin), y = base - h;
        const top = R();
        if (top < .25) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w / 2, y - 70); c.lineTo(x + w, y); c.closePath(); fsC(c); }
        else if (top < .45) { c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y - 90); c.stroke(); c.beginPath(); c.arc(x + w / 2, y - 98, 10, 0, TAU); fsC(c); }
        else if (top < .6) { c.beginPath(); c.arc(x + w / 2, y, w * .32, Math.PI, 0); c.closePath(); fsC(c); }
        c.beginPath(); c.rect(x, y, w, h + 10); fsC(c);
        const cols = Math.max(1, Math.floor((w - 24) / 62)), rows = Math.min(6, Math.floor((h - 40) / 92));
        const gx = (w - cols * 40) / (cols + 1);
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { c.beginPath(); c.roundRect(x + gx + i * (40 + gx), y + 34 + j * 92, 40, 54, R() < .3 ? [20, 20, 0, 0] : 4); fsC(c); }
        x += w;
      }
    };
    row(1180, 420, 820, 130, 220); row(1190, 170, 400, 110, 200);
    c.beginPath(); c.rect(-10, 1185, S + 20, 120); fsC(c);
    for (let x = 30; x < S; x += 160) { c.beginPath(); c.roundRect(x, 1222, 90, 16, 6); fsC(c); }
  }],
  ['jardin', 'Jardín', (c, R) => {
    c.beginPath(); c.arc(1080, 190, 90, 0, TAU); fsC(c);
    c.beginPath(); c.moveTo(-10, 1010); c.quadraticCurveTo(C, 930, S + 10, 1010); c.lineTo(S + 10, S + 10); c.lineTo(-10, S + 10); c.closePath(); fsC(c);
    const n = 6 + (R() * 2 | 0);
    for (let i = 0; i < n; i++) {
      const x = 110 + i * (1060 / (n - 1)) + (R() - .5) * 50, h = 330 + R() * 380, y = 1060 - h, lean = (R() - .5) * 90, kind = R() * 3 | 0, r = 62 + R() * 34;
      c.beginPath(); c.moveTo(x, 1060); c.quadraticCurveTo(x + lean, 1060 - h / 2, x, y); c.stroke();
      for (const sgn of [-1, 1]) { const ly = 1060 - h * (.3 + R() * .3), lx = x + lean * .4; c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + sgn * 80, ly - 90, lx + sgn * 120, ly - 20); c.quadraticCurveTo(lx + sgn * 60, ly + 20, lx, ly); fsC(c); }
      if (kind === 0) { const pn = 6 + (R() * 3 | 0); for (let k = 0; k < pn; k++) { c.beginPath(); c.arc(x + Math.cos(k * TAU / pn) * r, y + Math.sin(k * TAU / pn) * r, r * .62, 0, TAU); fsC(c); } c.beginPath(); c.arc(x, y, r * .6, 0, TAU); fsC(c); }
      else if (kind === 1) { c.beginPath(); c.moveTo(x - r, y - r * .6); c.quadraticCurveTo(x - r * .5, y - r * .2, x - r * .35, y - r * 1.2); c.quadraticCurveTo(x, y - r * .3, x + r * .35, y - r * 1.2); c.quadraticCurveTo(x + r * .5, y - r * .2, x + r, y - r * .6); c.quadraticCurveTo(x + r, y + r * .9, x, y + r * .9); c.quadraticCurveTo(x - r, y + r * .9, x - r, y - r * .6); fsC(c); }
      else { for (let k = 0; k < 12; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * TAU / 12) * r * 1.05, y + Math.sin(k * TAU / 12) * r * 1.05, r * .55, r * .24, k * TAU / 12, 0, TAU); fsC(c); } c.beginPath(); c.arc(x, y, r * .72, 0, TAU); fsC(c); c.beginPath(); c.arc(x, y, r * .36, 0, TAU); c.stroke(); }
    }
    for (let i = 0; i < 2; i++) {
      const x = 200 + R() * 700, y = 130 + R() * 160;
      for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(x + sx * 34, y - 16, 34, 26, sx * .5, 0, TAU); fsC(c); c.beginPath(); c.ellipse(x + sx * 26, y + 24, 24, 18, -sx * .5, 0, TAU); fsC(c); }
      c.beginPath(); c.ellipse(x, y, 9, 40, 0, 0, TAU); fsC(c);
    }
  }],
  ['teselado', 'Teselado', (c, R) => {
    const kind = R() * 5 | 0;
    if (kind === 0) { const r = 78 + R() * 40; for (let j = Math.ceil(S / (r * .8)) + 1, row = 0; j >= -1; j--, row++) for (let i = -1; i < S / (r * 1.8) + 1; i++) { const x = i * r * 1.8 + (j % 2 ? r * .9 : 0), y = j * r * .8; c.beginPath(); c.arc(x, y, r, 0, TAU); fsC(c); c.beginPath(); c.arc(x, y, r * .55, 0, TAU); c.stroke(); } }
    else if (kind === 1) { const r = 95 + R() * 40, h = r * Math.sqrt(3) / 2; for (let j = -1; j < S / h + 1; j++) for (let i = -1; i < S / (r * 3) + 1; i++) { const x = i * r * 3 + (j % 2 ? r * 1.5 : 0), y = j * h; for (const rr of [r, r * .5]) { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * TAU / 6) * rr, y + Math.sin(k * TAU / 6) * rr); c.closePath(); c.stroke(); } } }
    else if (kind === 2) { const g = 150 + R() * 60; c.beginPath(); for (let k = -S; k < S * 2; k += g) { c.moveTo(k, 0); c.lineTo(k + S * .577, S); c.moveTo(k, 0); c.lineTo(k - S * .577, S); } for (let y = 0; y < S; y += g * .866) { c.moveTo(0, y); c.lineTo(S, y); } c.stroke(); }
    else if (kind === 3) { const r = 150 + R() * 50; for (let j = 0; j < S / r + 1; j++) for (let i = 0; i < S / r + 1; i++) { c.beginPath(); c.arc(i * r, j * r, r, 0, TAU); c.stroke(); } }
    else { const g = 213.33; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * g, y = j * g, m = R() * 4 | 0; c.strokeRect(x, y, g, g); c.beginPath(); if (m === 0) { c.moveTo(x, y); c.lineTo(x + g, y + g); c.moveTo(x + g, y); c.lineTo(x, y + g); } else if (m === 1) { c.arc(x + g / 2, y + g / 2, g * .36, 0, TAU); } else if (m === 2) { c.moveTo(x + g / 2, y); c.lineTo(x + g, y + g / 2); c.lineTo(x + g / 2, y + g); c.lineTo(x, y + g / 2); c.closePath(); } else { c.arc(x, y, g * .6, 0, Math.PI / 2); c.moveTo(x + g * .4, y + g); c.arc(x + g, y + g, g * .6, Math.PI, Math.PI * 1.5); } c.stroke(); } }
    c.strokeRect(4, 4, S - 8, S - 8);
  }],
  ['laberinto', 'Laberinto', (c, R) => {
    const N = 9 + (R() * 3 | 0), g = 1100 / N, o = 90, seen = new Uint8Array(N * N), wallR = new Uint8Array(N * N).fill(1), wallD = new Uint8Array(N * N).fill(1);
    const st = [0]; seen[0] = 1;
    while (st.length) {
      const cur = st[st.length - 1], x = cur % N, y = cur / N | 0, opts = [];
      if (x > 0 && !seen[cur - 1]) opts.push(cur - 1); if (x < N - 1 && !seen[cur + 1]) opts.push(cur + 1);
      if (y > 0 && !seen[cur - N]) opts.push(cur - N); if (y < N - 1 && !seen[cur + N]) opts.push(cur + N);
      if (!opts.length) { st.pop(); continue; }
      const nx = pick(R, opts); seen[nx] = 1; st.push(nx);
      if (nx === cur + 1) wallR[cur] = 0; else if (nx === cur - 1) wallR[nx] = 0; else if (nx === cur + N) wallD[cur] = 0; else wallD[nx] = 0;
    }
    c.lineWidth *= 1.5; c.beginPath();
    c.moveTo(o + g, o); c.lineTo(o + 1100, o); c.lineTo(o + 1100, o + 1100 - g); c.moveTo(o + 1100 - g, o + 1100); c.lineTo(o, o + 1100); c.lineTo(o, o);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (wallR[i] && x < N - 1) { c.moveTo(o + (x + 1) * g, o + y * g); c.lineTo(o + (x + 1) * g, o + (y + 1) * g); }
      if (wallD[i] && y < N - 1) { c.moveTo(o + x * g, o + (y + 1) * g); c.lineTo(o + (x + 1) * g, o + (y + 1) * g); }
    }
    c.stroke(); c.lineWidth /= 1.5;
    c.beginPath(); c.arc(o + g / 2, o - 42, 26, 0, TAU); fsC(c);
    starPath(c, o + 1100 - g / 2, o + 1100 + 44, 36, 15); fsC(c);
  }],
  ['espiral', 'Remolino', (c, R) => {
    const n = 10 + (R() * 10 | 0), rings = 5 + (R() * 4 | 0), tw = (R() - .5) * 3.5, RM = 620;
    c.translate(C, C);
    for (let k = 1; k <= rings; k++) { c.beginPath(); c.arc(0, 0, RM * k / rings, 0, TAU); c.stroke(); }
    for (let i = 0; i < n; i++) { c.beginPath(); for (let r = RM / rings * .5; r <= RM; r += 12) { const a = i * TAU / n + tw * r / RM; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); }
    c.beginPath(); c.arc(0, 0, RM / rings * .5, 0, TAU); c.stroke();
  }],
  ['olas', 'Paisaje de olas', (c, R) => {
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(R() * S, R() * S * .6, 60 + R() * 110, 0, TAU); fsC(c); }
    for (let i = 1; i < 10; i++) {
      const y0 = i * S / 10 + 40, A = 20 + R() * 55, f = .004 + R() * .012, ph = R() * 9, A2 = R() * 25, f2 = .02 + R() * .02;
      c.beginPath(); c.moveTo(-10, S + 10); for (let x = -10; x <= S + 10; x += 10) c.lineTo(x, y0 + Math.sin(x * f + ph) * A + Math.sin(x * f2) * A2); c.lineTo(S + 10, S + 10); c.closePath(); fsC(c);
    }
  }],
  ['bicho', 'Monstruo sorpresa', (c, R) => {
    c.beginPath(); c.rect(-10, 1120, S + 20, 200); fsC(c);
    for (let i = 0; i < 6; i++) { starPath(c, 60 + R() * 1160, 60 + R() * 300, 26, 11); fsC(c); }
    const cx = C, cy = 720, rx = 300 + R() * 120, ry = 300 + R() * 110;
    const legs = 2 + (R() * 2 | 0);
    for (let i = 0; i < legs; i++) { const x = cx + (i - (legs - 1) / 2) * (rx * 1.3 / legs); c.beginPath(); c.roundRect(x - 38, cy + ry * .6, 76, ry * .55 + 60, 30); fsC(c); c.beginPath(); c.ellipse(x, cy + ry * 1.15 + 60, 70, 30, 0, 0, TAU); fsC(c); }
    for (const sx of [-1, 1]) {
      c.beginPath(); c.ellipse(cx + sx * (rx + 40), cy + 20 - R() * 120, 130, 42, sx * (.5 + R() * .9), 0, TAU); fsC(c);
      const hk = R();
      if (hk < .4) { c.beginPath(); c.moveTo(cx + sx * rx * .3, cy - ry * .8); c.quadraticCurveTo(cx + sx * rx * .9, cy - ry * 1.4, cx + sx * rx * .55, cy - ry * 1.6); c.quadraticCurveTo(cx + sx * rx * .7, cy - ry * 1.1, cx + sx * rx * .62, cy - ry * .6); c.closePath(); fsC(c); }
      else if (hk < .75) { c.beginPath(); c.arc(cx + sx * rx * .6, cy - ry * .85, 90, 0, TAU); fsC(c); c.beginPath(); c.arc(cx + sx * rx * .6, cy - ry * .85, 45, 0, TAU); fsC(c); }
      else { c.beginPath(); c.moveTo(cx + sx * rx * .3, cy - ry * .8); c.lineTo(cx + sx * rx * .5, cy - ry * 1.5); c.stroke(); c.beginPath(); c.arc(cx + sx * rx * .5, cy - ry * 1.5, 30, 0, TAU); fsC(c); }
    }
    const pts = [], m = 12; for (let i = 0; i < m; i++) { const a = i * TAU / m, k = .88 + R() * .22; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    smoothClosed(c, pts); fsC(c);
    const ne = 1 + (R() * 4 | 0), er = ne === 1 ? 120 : ne === 2 ? 85 : 60;
    for (let i = 0; i < ne; i++) { const x = cx + (i - (ne - 1) / 2) * er * 2.3, y = cy - ry * .28 + (i % 2) * 30; c.beginPath(); c.arc(x, y, er, 0, TAU); fsC(c); c.beginPath(); c.arc(x, y, er * .55, 0, TAU); fsC(c); c.save(); c.fillStyle = '#000'; c.beginPath(); c.arc(x + er * .1, y + er * .08, er * .26, 0, TAU); c.fill(); c.restore(); }
    const mk2 = R(), my = cy + ry * .3;
    if (mk2 < .5) { c.beginPath(); c.moveTo(cx - 170, my); c.quadraticCurveTo(cx, my + 220, cx + 170, my); c.closePath(); fsC(c); for (const tx of [-100, -30, 40]) { c.beginPath(); c.moveTo(cx + tx, my + 2); c.lineTo(cx + tx + 30, my + 62); c.lineTo(cx + tx + 60, my + 2); c.closePath(); fsC(c); } }
    else if (mk2 < .8) { c.beginPath(); c.roundRect(cx - 150, my, 300, 90, 40); fsC(c); c.beginPath(); for (let x = -100; x <= 100; x += 50) { c.moveTo(cx + x, my); c.lineTo(cx + x, my + 90); } c.moveTo(cx - 150, my + 45); c.lineTo(cx + 150, my + 45); c.stroke(); }
    else { c.beginPath(); c.ellipse(cx, my + 50, 70, 55, 0, 0, TAU); fsC(c); c.beginPath(); c.ellipse(cx, my + 72, 38, 24, 0, 0, TAU); fsC(c); }
    for (let i = 0; i < 5; i++) { const a = R() * TAU, k = .55 + R() * .25; c.beginPath(); c.arc(cx + Math.cos(a) * rx * k, cy + Math.abs(Math.sin(a)) * ry * k * .9 + 40, 18 + R() * 22, 0, TAU); fsC(c); }
  }],
];

const TEMPLATES = {};
DRAWINGS.forEach(([id, n, fn]) => TEMPLATES[id] = { id, n, fn, gen: false });
GENERATORS.forEach(([id, n, fn]) => TEMPLATES[id] = { id, n, fn, gen: true });

/* Pinta la plantilla (negro sobre blanco) en un contexto de `size` píxeles */
function renderTemplate(ctx, size, tpl, seed) {
  ctx.save();
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#000'; ctx.lineJoin = ctx.lineCap = 'round';
  if (tpl.gen) { ctx.scale(size / S, size / S); ctx.lineWidth = 7.5; tpl.fn(ctx, mulberry(seed)); }
  else { ctx.scale(size / 400, size / 400); ctx.lineWidth = 2.5; tpl.fn(mkG(ctx)); }
  ctx.restore();
}

/* ───── Papeles (lienzos en blanco) ───── */
function grain(c, n, col) { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 2, 1 + Math.random() * 2); }
const PAPERS = [
  { id: 'blanco', n: 'Blanco', draw: c => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, S, S); } },
  { id: 'crema', n: 'Papel crema', draw: c => { c.fillStyle = '#f6ead0'; c.fillRect(0, 0, S, S); grain(c, 5000, 'rgba(140,100,40,.08)'); } },
  { id: 'cuaderno', n: 'Cuaderno', draw: c => { c.fillStyle = '#fbfbff'; c.fillRect(0, 0, S, S); c.strokeStyle = 'rgba(70,120,220,.35)'; c.lineWidth = 2; c.beginPath(); for (let y = 100; y < S; y += 58) { c.moveTo(0, y); c.lineTo(S, y); } c.stroke(); c.strokeStyle = 'rgba(230,60,80,.5)'; c.beginPath(); c.moveTo(130, 0); c.lineTo(130, S); c.stroke(); } },
  { id: 'kraft', n: 'Cartón', draw: c => { c.fillStyle = '#c9a26b'; c.fillRect(0, 0, S, S); grain(c, 9000, 'rgba(90,55,20,.12)'); grain(c, 4000, 'rgba(255,240,210,.12)'); } },
  { id: 'negro', n: 'Negro', dark: true, draw: c => { c.fillStyle = '#0c0a14'; c.fillRect(0, 0, S, S); } },
  { id: 'noche', n: 'Cielo nocturno', dark: true, draw: c => { const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#070b24'); g.addColorStop(.7, '#2a1a5e'); g.addColorStop(1, '#5a2a7a'); c.fillStyle = g; c.fillRect(0, 0, S, S); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${.2 + Math.random() * .8})`; c.beginPath(); c.arc(Math.random() * S, Math.random() * S, Math.random() * 2.2, 0, TAU); c.fill(); } } },
  { id: 'atardecer', n: 'Atardecer', draw: c => { const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#ffd27a'); g.addColorStop(.45, '#ff7e6b'); g.addColorStop(1, '#7a3fc0'); c.fillStyle = g; c.fillRect(0, 0, S, S); } },
  { id: 'pizarra', n: 'Pizarra', dark: true, draw: c => { c.fillStyle = '#1f4438'; c.fillRect(0, 0, S, S); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.018)'; c.beginPath(); c.ellipse(Math.random() * S, Math.random() * S, 200 + Math.random() * 300, 40 + Math.random() * 80, Math.random() * 3, 0, TAU); c.fill(); } } },
  { id: 'plano', n: 'Plano azul', dark: true, draw: c => { c.fillStyle = '#1b4a9c'; c.fillRect(0, 0, S, S); c.lineWidth = 1; for (let k = 0; k <= S; k += 40) { c.strokeStyle = k % 200 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.34)'; c.beginPath(); c.moveTo(k, 0); c.lineTo(k, S); c.moveTo(0, k); c.lineTo(S, k); c.stroke(); } } },
  { id: 'rasca', n: 'Rasca y descubre', dark: true, scratch: true, draw: c => { const g = c.createLinearGradient(0, 0, S, S); ['#ff3d81', '#ff9f1c', '#ffd23f', '#a6f04b', '#2de2e6', '#3a86ff', '#9d4edd', '#ff3d81'].forEach((k, i) => g.addColorStop(i / 7, k)); c.fillStyle = g; c.fillRect(0, 0, S, S); const r = c.createRadialGradient(C, C, 0, C, C, S * .7); r.addColorStop(0, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, S, S); } },
];
const PAPER = {}; PAPERS.forEach(p => PAPER[p.id] = p);
