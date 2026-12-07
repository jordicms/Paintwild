'use strict';
/* Paintwild · Aprende a dibujar: lecciones con voz y guías animadas sobre el lienzo.
   Las coordenadas van en una cuadrícula de 400 (como las plantillas) y se pasan a píxeles al empezar cada paso. */
(function () {
  const U = S / 400, rad = d => d * Math.PI / 180;
  /* trazos guía */
  const L = (...n) => { const p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); return p; };
  const O = (cx, cy, rx, ry = rx, a0 = -90, a1 = 270) => { const p = [], n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 6)); for (let i = 0; i <= n; i++) { const a = rad(a0 + (a1 - a0) * i / n); p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
  const Wv = (x0, x1, y, amp, n) => { const p = []; for (let i = 0; i <= 80; i++) { const t = i / 80; p.push([x0 + (x1 - x0) * t, y - Math.sin(t * n * TAU) * amp]); } return p; };
  const Lp = (x0, x1, y, r, n) => { const p = []; for (let i = 0; i <= 40 * n; i++) { const t = i / (40 * n), a = t * n * TAU; p.push([x0 + r + (x1 - x0 - 2 * r) * t - Math.sin(a) * r, y + r - Math.cos(a) * r]); } return p; };
  const Sp = (cx, cy, r, turns) => { const p = [], n = Math.ceil(turns * 48); for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * TAU; p.push([cx + Math.cos(a) * r * t, cy + Math.sin(a) * r * t]); } return p; };
  const Q = (x0, y0, cx, cy, x1, y1) => { const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t; p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]); } return p; };
  const Cb = (x0, y0, ax, ay, bx, by, x1, y1) => { const p = []; for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t; p.push([u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x1, u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y1]); } return p; };
  const J = (...a) => [].concat(...a);
  const D = (...n) => { const s = []; for (let i = 0; i < n.length; i += 2) s.push([[n[i], n[i + 1]]]); return s; };   // puntos para tocar
  const st = (say, c, segs, z) => ({ say, c, segs: Array.isArray(segs[0][0]) ? segs : [segs], z });
  const star5 = (cx, cy, r) => { const p = []; for (const k of [0, 2, 4, 1, 3, 0]) { const a = rad(-90 + k * 72); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
  const ring = (n, cx, cy, d, fn) => { const s = []; for (let i = 0; i < n; i++) { const a = i * TAU / n - Math.PI / 2; s.push(fn(cx + Math.cos(a) * d, cy + Math.sin(a) * d, a)); } return s; };

  const K = '#221a44', R = '#ff3d5a', OR = '#ff8c1a', Y = '#ffb703', G = '#2fbf71', B = '#3a86ff', A = '#12b5cb', V = '#9d4edd', P = '#ff5fa2', N = '#8b5a2b';

  const LEVELS = [
    ['Primeros trazos', 'desde 3 años'], ['Las formas', 'desde 4 años'], ['Dibujos con formas', 'desde 5 años'], ['Paso a paso', 'de 6 a 8 años'],
  ];
  const LESSONS = [
    /* ── Nivel 1 ── */
    { id: 'caminos', n: 'Caminos', lv: 0, intro: 'Vamos a dibujar caminos. Pon el dedo en el punto verde y sigue los puntitos hasta la estrella.', steps: [
      st('Un camino recto, de lado a lado.', R, L(60, 110, 340, 110)),
      st('Otro camino, despacito.', B, L(60, 200, 340, 200)),
      st('Y el último. ¡Tú puedes!', G, L(60, 290, 340, 290))] },
    { id: 'lluvia', n: 'Lluvia', lv: 0, intro: 'Hoy llueve. Las gotas caen de arriba abajo.', steps: [
      st('Dibuja una gota que cae, de arriba abajo.', B, L(90, 70, 90, 330)),
      st('Otra gota.', A, L(165, 70, 165, 330)),
      st('Y dos gotas más.', B, [L(240, 70, 240, 330), L(315, 70, 315, 330)])] },
    { id: 'toboganes', n: 'Toboganes', lv: 0, intro: 'Vamos a hacer toboganes. Son líneas inclinadas.', steps: [
      st('Baja por el tobogán.', OR, L(70, 80, 330, 320)),
      st('Ahora sube la cuesta.', V, L(70, 320, 330, 80)),
      st('Dos cuestas pequeñas.', G, [L(40, 180, 130, 90), L(270, 310, 360, 220)])] },
    { id: 'montanas', n: 'Montañas', lv: 0, intro: 'Las montañas suben y bajan, y tienen picos.', steps: [
      st('Sube y baja, sube y baja, sin levantar el dedo.', N, L(40, 280, 120, 110, 200, 280, 280, 110, 360, 280)),
      st('Ahora unas montañas pequeñitas.', G, L(40, 360, 80, 320, 120, 360, 160, 320, 200, 360, 240, 320, 280, 360, 320, 320, 360, 360))] },
    { id: 'olas', n: 'Olas', lv: 0, intro: 'El mar tiene olas. Suben y bajan, pero redonditas.', steps: [
      st('Dibuja una ola suave.', A, Wv(40, 360, 120, 35, 2)),
      st('Otra ola, con más curvas.', B, Wv(40, 360, 215, 35, 3)),
      st('Y unas olitas pequeñas.', A, Wv(40, 360, 310, 25, 4))] },
    { id: 'rizos', n: 'Rizos', lv: 0, intro: 'Vamos a hacer rizos, como el humo de un tren.', steps: [
      st('Da vueltas y avanza, como un muelle.', V, Lp(50, 350, 80, 42, 3)),
      st('Otra vez, con más rizos.', P, Lp(50, 350, 230, 34, 4))] },
    { id: 'lunares', n: 'Lunares', lv: 0, intro: 'Vamos a hacer lunares. Solo hay que tocar.', steps: [
      st('Toca cada puntito.', R, D(100, 110, 200, 110, 300, 110), 60),
      st('Más lunares, de otro color.', B, D(150, 200, 250, 200), 60),
      st('Y los últimos.', G, D(100, 290, 200, 290, 300, 290), 60)] },
    /* ── Nivel 2 ── */
    { id: 'circulo', n: 'El círculo', lv: 1, intro: 'El círculo es redondo, como una pelota. Empieza arriba y da la vuelta entera.', steps: [
      st('Dibuja un círculo grande.', R, O(200, 200, 125)),
      st('Ahora uno pequeño, dentro.', B, O(200, 200, 55))] },
    { id: 'cuadrado', n: 'El cuadrado', lv: 1, intro: 'El cuadrado tiene cuatro lados iguales y cuatro esquinas.', steps: [
      st('Un lado, una esquina, otro lado. Así los cuatro.', G, L(90, 90, 310, 90, 310, 310, 90, 310, 90, 90)),
      st('Ahora un cuadrado pequeño dentro.', V, L(155, 155, 245, 155, 245, 245, 155, 245, 155, 155))] },
    { id: 'triangulo', n: 'El triángulo', lv: 1, intro: 'El triángulo tiene tres lados y tres puntas.', steps: [
      st('Baja por un lado, cruza por abajo y sube otra vez.', OR, L(200, 70, 330, 310, 70, 310, 200, 70)),
      st('Otro triángulo pequeñito dentro.', R, L(200, 180, 250, 275, 150, 275, 200, 180))] },
    { id: 'rectangulo', n: 'El rectángulo', lv: 1, intro: 'El rectángulo es como una puerta: dos lados largos y dos cortos.', steps: [
      st('Un rectángulo tumbado, como una cama.', B, L(50, 60, 350, 60, 350, 160, 50, 160, 50, 60)),
      st('Y uno de pie, como una puerta.', N, L(150, 200, 250, 200, 250, 370, 150, 370, 150, 200))] },
    { id: 'espiral', n: 'La espiral', lv: 1, intro: 'La espiral da vueltas y vueltas, cada vez más grande.', steps: [
      st('Empieza en el centro y gira hacia fuera.', V, Sp(200, 200, 140, 3))] },
    { id: 'corazon', n: 'El corazón', lv: 1, intro: 'Vamos a dibujar un corazón. Tiene dos mitades iguales.', steps: [
      st('Sube, haz una curva y baja hasta la punta.', R, Cb(200, 135, 109, 37, 18, 167, 200, 320)),
      st('Ahora la otra mitad, igual.', R, Cb(200, 135, 291, 37, 382, 167, 200, 320))] },
    { id: 'estrella', n: 'La estrella', lv: 1, intro: 'La estrella se hace con cinco líneas rectas, sin levantar el dedo.', steps: [
      st('Sigue las líneas de punta a punta.', Y, star5(200, 210, 150))] },
    /* ── Nivel 3 ── */
    { id: 'sol', n: 'Un sol', lv: 2, intro: 'Vamos a dibujar un sol con un círculo y rayitas.', steps: [
      st('Primero un círculo.', Y, O(200, 200, 70)),
      st('Ahora los rayos: rayitas todo alrededor.', OR, ring(8, 200, 200, 0, (x, y, a) => L(200 + Math.cos(a) * 95, 200 + Math.sin(a) * 95, 200 + Math.cos(a) * 150, 200 + Math.sin(a) * 150))),
      st('Toca para ponerle dos ojos.', K, D(175, 185, 225, 185), 20),
      st('Y una sonrisa.', K, O(200, 200, 38, 38, 30, 150), 12)] },
    { id: 'globo', n: 'Un globo', lv: 2, intro: 'Un globo es un óvalo con una cuerda.', steps: [
      st('Dibuja un óvalo, como un huevo.', R, O(200, 140, 85, 105)),
      st('Un triángulo pequeñito para el nudo.', R, L(200, 245, 186, 268, 214, 268, 200, 245)),
      st('Y la cuerda, con curvitas.', K, J(Q(200, 268, 165, 295, 200, 322), Q(200, 322, 235, 350, 200, 378)), 10)] },
    { id: 'casa', n: 'Una casa', lv: 2, intro: 'Una casa se hace con formas que ya conoces.', steps: [
      st('Un cuadrado grande para las paredes.', OR, L(100, 170, 300, 170, 300, 345, 100, 345, 100, 170)),
      st('Un triángulo encima para el tejado.', R, L(80, 170, 200, 60, 320, 170)),
      st('Una puerta: sube, cruza y baja.', N, L(178, 345, 178, 262, 228, 262, 228, 345)),
      st('Y dos ventanas cuadradas.', B, [L(122, 200, 162, 200, 162, 240, 122, 240, 122, 200), L(242, 200, 282, 200, 282, 240, 242, 240, 242, 200)], 14)] },
    { id: 'flor', n: 'Una flor', lv: 2, intro: 'Una flor: un círculo en el centro y pétalos alrededor.', steps: [
      st('El centro: un círculo pequeño.', Y, O(200, 135, 28)),
      st('Los pétalos: circulitos todo alrededor.', P, ring(6, 200, 135, 56, (x, y) => O(x, y, 26))),
      st('El tallo: una línea hacia abajo.', G, L(200, 222, 200, 375)),
      st('Y una hoja.', G, J(Q(200, 315, 250, 270, 295, 290), Q(295, 290, 250, 335, 200, 315)))] },
    { id: 'pez', n: 'Un pez', lv: 2, intro: 'Un pez nadando. Es un óvalo con una cola de triángulo.', steps: [
      st('Un óvalo tumbado para el cuerpo.', OR, O(175, 205, 110, 70)),
      st('Un triángulo para la cola.', R, L(285, 205, 360, 145, 360, 265, 285, 205)),
      st('Una aleta arriba.', OR, L(145, 138, 190, 88, 225, 143)),
      st('Toca para ponerle el ojo.', K, D(115, 185), 22),
      st('Una sonrisa.', K, Q(80, 222, 100, 245, 128, 232), 10),
      st('Y burbujas: circulitos pequeños.', B, [O(55, 120, 14), O(38, 78, 10), O(66, 46, 8)], 8)] },
    { id: 'helado', n: 'Un helado', lv: 2, intro: 'Un helado de cucurucho. ¡Qué rico!', steps: [
      st('Un triángulo con la punta hacia abajo.', N, L(140, 225, 260, 225, 200, 375, 140, 225)),
      st('Una bola de helado encima.', P, O(200, 175, 62)),
      st('Otra bola más pequeña.', V, O(200, 88, 45)),
      st('Toca para poner la cereza.', R, D(200, 40), 34)] },
    { id: 'caracol', n: 'Un caracol', lv: 2, intro: 'El caracol lleva su casa en espiral.', steps: [
      st('La concha: una espiral desde el centro.', OR, Sp(225, 180, 90, 2.5)),
      st('El cuerpo: una línea por debajo que sube para la cabeza.', G, J(Q(330, 278, 200, 292, 95, 278), Q(95, 278, 45, 265, 62, 195))),
      st('Dos antenas.', G, [L(56, 195, 40, 140), L(70, 195, 92, 142)], 12),
      st('Toca las puntas para los ojos.', K, D(40, 136, 92, 138), 18)] },
    { id: 'arbol', n: 'Un árbol', lv: 2, intro: 'Un árbol tiene tronco y copa.', steps: [
      st('Dos líneas para el tronco.', N, [L(175, 372, 175, 240), L(225, 240, 225, 372)]),
      st('Una copa grande y redonda.', G, O(200, 150, 110, 98)),
      st('Toca para poner manzanas.', R, D(150, 125, 235, 105, 215, 190, 150, 200), 34)] },
    { id: 'barco', n: 'Un barco', lv: 2, intro: 'Un barco de vela en el mar.', steps: [
      st('El casco: ancho arriba y estrecho abajo.', R, L(70, 240, 330, 240, 280, 312, 120, 312, 70, 240)),
      st('El palo: una línea hacia arriba.', N, L(200, 240, 200, 55)),
      st('La vela: un triángulo.', B, L(212, 72, 320, 220, 212, 220, 212, 72)),
      st('Y las olas del mar.', A, Wv(30, 370, 350, 14, 4))] },
    /* ── Nivel 4 ── */
    { id: 'gato', n: 'Un gato', lv: 3, intro: 'Vamos a dibujar un gato, paso a paso.', steps: [
      st('La cabeza: un círculo.', OR, O(200, 150, 80)),
      st('Dos orejas puntiagudas.', OR, [L(135, 105, 128, 38, 185, 74), L(215, 74, 272, 38, 265, 105)]),
      st('Toca para ponerle los ojos.', G, D(170, 140, 230, 140), 24),
      st('La nariz: un triángulo chiquitín.', P, L(189, 163, 211, 163, 200, 178, 189, 163), 10),
      st('La boca: dos curvitas.', K, [Q(200, 178, 190, 202, 168, 190), Q(200, 178, 210, 202, 232, 190)], 9),
      st('Los bigotes: rayitas a los lados.', K, [L(150, 168, 92, 158), L(150, 180, 92, 192), L(250, 168, 308, 158), L(250, 180, 308, 192)], 7),
      st('El cuerpo: un óvalo debajo.', OR, O(200, 300, 65, 70, -90, 270)),
      st('Y la cola, con una curva.', OR, Cb(262, 325, 340, 335, 352, 255, 312, 232))] },
    { id: 'cohete', n: 'Un cohete', lv: 3, intro: 'Un cohete para ir a la luna.', steps: [
      st('El cuerpo: un rectángulo de pie.', B, L(150, 130, 250, 130, 250, 290, 150, 290, 150, 130)),
      st('La punta: un triángulo.', R, L(150, 130, 200, 45, 250, 130)),
      st('Una ventana redonda.', A, O(200, 190, 30), 14),
      st('Las aletas, una a cada lado.', R, [L(150, 228, 98, 302, 150, 290), L(250, 228, 302, 302, 250, 290)]),
      st('El fuego: un zigzag.', Y, L(165, 292, 180, 355, 200, 318, 220, 355, 235, 292)),
      st('Toca para poner estrellas.', Y, D(70, 80, 330, 110, 318, 40, 60, 205), 20)] },
    { id: 'mariposa', n: 'Una mariposa', lv: 3, intro: 'La mariposa tiene las dos alas iguales. A eso se le llama simetría.', steps: [
      st('El cuerpo: un óvalo delgado.', K, O(200, 205, 14, 80), 12),
      st('Las alas de arriba, una a cada lado.', V, [O(120, 150, 65, 60), O(280, 150, 65, 60)]),
      st('Las alas de abajo, más pequeñas.', P, [O(135, 262, 50, 45), O(265, 262, 50, 45)]),
      st('Las antenas.', K, [Q(195, 130, 172, 80, 150, 74), Q(205, 130, 228, 80, 250, 74)], 8),
      st('Toca para decorar. ¡Lo mismo en las dos alas!', Y, D(120, 150, 280, 150, 135, 262, 265, 262), 36)] },
    { id: 'coche', n: 'Un coche', lv: 3, intro: 'Un coche con ruedas redondas.', steps: [
      st('Un rectángulo largo.', R, L(50, 210, 350, 210, 350, 290, 50, 290, 50, 210)),
      st('El techo: sube, cruza y baja.', R, L(110, 210, 145, 140, 265, 140, 300, 210)),
      st('Dos ruedas: dos círculos.', K, [O(120, 295, 38), O(280, 295, 38)]),
      st('Una raya para separar las ventanas.', B, L(205, 145, 205, 208), 12),
      st('La carretera.', K, L(20, 338, 380, 338), 10),
      st('Toca para encender el faro.', Y, D(335, 235), 28)] },
    { id: 'caras', n: 'Contento y triste', lv: 3, fin: 'una cara contenta y una cara triste', intro: 'Con la boca podemos dibujar cómo nos sentimos.', steps: [
      st('Una cara: un círculo.', Y, O(110, 195, 82)),
      st('Toca para ponerle los ojos.', K, D(85, 172, 135, 172), 20),
      st('La boca hacia arriba: está contento.', R, O(110, 198, 42, 42, 30, 150), 12),
      st('Otra cara.', B, O(290, 195, 82)),
      st('Sus ojos.', K, D(265, 172, 315, 172), 20),
      st('La boca hacia abajo: está triste.', K, O(290, 252, 42, 42, 210, 330), 12)] },
    { id: 'cerca', n: 'Cerca y lejos', lv: 3, fin: 'un paisaje con cosas cerca y cosas lejos', intro: 'Un truco de artista: lo que está cerca se dibuja grande. Lo que está lejos, pequeño.', steps: [
      st('La raya del horizonte: donde se juntan el suelo y el cielo.', G, L(20, 170, 380, 170), 12),
      st('Un camino que se hace estrecho a lo lejos.', K, [L(130, 380, 192, 172), L(290, 380, 212, 172)], 12),
      st('Un árbol que está cerca: grande.', G, [O(62, 225, 46, 58), L(62, 283, 62, 375)]),
      st('Y un árbol que está lejos: pequeñito.', G, [O(305, 138, 14, 18), L(305, 156, 305, 172)], 9),
      st('El sol, en el cielo.', Y, O(320, 62, 30))] },
  ];
  const BY = {}; LESSONS.forEach((l, i) => { BY[l.id] = l; l.i = i; });
  const PRAISE = ['¡Muy bien!', '¡Genial!', '¡Así se hace!', '¡Perfecto!', '¡Qué bien te sale!', '¡Estupendo!'];

  /* ── Voz ── */
  const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const SS = window.speechSynthesis || null, ANDROID = /android/i.test(navigator.userAgent);
  const Voz = {
    on: store.get('pw-voz', '1') === '1', u: null, t: 0, warned: false, open: false,
    voice() {
      if (!SS || ANDROID) return null;                 // en Android basta el idioma: elegir voz a mano falla en algunos móviles
      const vs = SS.getVoices().filter(v => /^es/i.test(v.lang));
      return vs.find(v => /es[-_]ES/i.test(v.lang) && v.localService) || vs.find(v => /es[-_]ES/i.test(v.lang)) || vs[0] || null;
    },
    warn(m) { if (this.warned) return; this.warned = true; if (window.toast) toast(m, 7000); },
    busy() { return !!SS && (SS.speaking || SS.pending); },
    /* los móviles solo dejan hablar si la primera frase sale dentro de un toque: se «abre» la voz con el primer toque */
    unlock() {
      if (!SS || this.open) return; this.open = true;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'es-ES'; SS.speak(u); } catch (e) { }
    },
    say(t) {
      clearTimeout(this.t); clearTimeout(this.chk);
      if (!SS) { if (this.on && t) this.warn('Este navegador no tiene voz. Las instrucciones salen escritas arriba'); return; }
      if (!this.on || !t) { this.stop(); return; }
      const go = () => {
        const u = this.u = new SpeechSynthesisUtterance(t), v = this.voice(); u.lang = v ? v.lang : 'es-ES'; if (v) u.voice = v; u.rate = .92; u.pitch = 1.1; u.volume = 1;
        let started = false; u.onstart = () => { started = true; };
        u.onerror = e => { if (!/interrupt|cancel/.test(e.error || '')) this.warn(e.error === 'not-allowed' ? 'Toca el botón Escuchar para activar la voz' : 'No se pudo usar la voz del dispositivo. Comprueba que tiene una voz en español instalada'); };
        try { SS.resume(); SS.speak(u); } catch (e) { }
        this.chk = setTimeout(() => { if (!started && this.u === u) this.warn('¿No se oye la voz? Sube el volumen multimedia, quita el modo silencio y toca Escuchar'); }, 4000);
      };
      if (this.busy()) { SS.cancel(); this.t = setTimeout(go, 120); } else go();   // cancelar y hablar seguido se traga la frase en móviles
    },
    stop() { clearTimeout(this.t); clearTimeout(this.chk); if (this.busy()) SS.cancel(); },
  };
  if (SS) { SS.getVoices(); for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, () => Voz.unlock(), { capture: true, passive: true }); }

  /* ── Dibujo de trazos guía (vista previa, ayuda) ── */
  function drawSeg(c, seg, color, size) {
    c.strokeStyle = c.fillStyle = color; c.lineCap = c.lineJoin = 'round';
    if (seg.length === 1) { c.beginPath(); c.arc(seg[0][0], seg[0][1], size / 2, 0, TAU); c.fill(); return; }
    c.lineWidth = size; c.beginPath(); seg.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  }
  function preview(c, l, px) {
    c.fillStyle = '#fff'; c.fillRect(0, 0, px, px); c.save(); c.scale(px / 400, px / 400);
    for (const s of l.steps) for (const g of s.segs) drawSeg(c, g, s.c, (s.z || 24) / U * 1.25);
    c.restore();
  }
  /* muestrea un trazo a distancia fija (en píxeles del lienzo) */
  function sample(seg, gap) {
    const pts = seg.map(p => ({ x: p[0] * U, y: p[1] * U })); if (pts.length === 1) return [{ ...pts[0], hit: false }];
    const out = [{ ...pts[0], hit: false }]; let need = gap;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1]; const b = pts[i]; let d = dist(a, b);
      while (d >= need) { const t = need / d; a = { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }; out.push({ x: a.x, y: a.y, hit: false }); d -= need; need = gap; }
      need -= d;
    }
    const e = pts[pts.length - 1]; if (dist(out[out.length - 1], e) > gap * .4) out.push({ ...e, hit: false });
    return out;
  }

  const done = () => { try { return JSON.parse(store.get('pw-lecciones', '{}')) || {}; } catch (e) { return {}; } };
  const el = id => document.getElementById(id);

  const Lesson = window.Lesson = {
    cur: null, LESSONS, LEVELS, preview, done, Voz,
    async start(id) {
      const l = BY[id]; if (!l) return;
      await openStudio({ paper: 'blanco' });
      $('#studio').classList.add('lesson'); el('lesson').hidden = false; el('lsEnd').hidden = true;
      W.brush = BRUSH.tinta; W.sym = 'none'; W.inside = false; W.name = l.n;
      this.cur = { l, i: 0, fails: 0 }; selectUI(); fitStage();
      this.step(0, l.intro);
    },
    stop() {
      if (!this.cur && !$('#studio').classList.contains('lesson')) return;
      this.cur = null; Voz.stop(); $('#studio').classList.remove('lesson'); el('lesson').hidden = true; el('lsEnd').hidden = true; fitStage();
    },
    step(i, before) {
      const q = this.cur, s = q.l.steps[i], tol = (q.l.lv ? 20 : 25) * U;
      Object.assign(q, { i, s, tol, fails: 0, base: copyPaint(), t0: performance.now(), fin: false, nagged: false, last: null });
      q.segs = s.segs.map(g => sample(g, 14)); q.all = [].concat(...q.segs);
      setColor(s.c); W.size = s.z || 24; selectUI();
      el('lsText').textContent = s.say;
      el('lsDots').innerHTML = q.l.steps.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'now' : ''}"></i>`).join('');
      this.speak((before ? before + ' ' : '') + s.say);
    },
    speak(t) { if (this.cur) { this.cur.said = t; this.cur.tSay = performance.now(); } Voz.say(t); },
    frac(pts) { let h = 0; for (const p of pts) if (p.hit) h++; return h / pts.length; },
    active() { const q = this.cur; return q.segs.find(g => this.frac(g) < (g.length === 1 ? 1 : .8)) || null; },
    /* cada punto del dedo marca los puntitos de la guía que tiene cerca */
    pt(x, y, first) {
      const q = this.cur; if (!q || q.fin) return;
      const a = first || !q.last ? { x, y } : q.last, n = Math.max(1, Math.ceil(Math.hypot(x - a.x, y - a.y) / (q.tol * .6)));
      for (let k = 1; k <= n; k++) {
        const px = lerp(a.x, x, k / n), py = lerp(a.y, y, k / n);
        for (const p of q.all) if (!p.hit && Math.hypot(p.x - px, p.y - py) < q.tol) { p.hit = true; q.got = true; }
      }
      q.last = { x, y }; q.tSay = performance.now();
    },
    up() {
      const q = this.cur; if (!q || q.fin) return; q.last = null; q.t0 = performance.now();
      const dots = q.all.length === q.segs.length;
      if (this.frac(q.all) >= (dots ? 1 : .8)) return this.next();
      if (++q.fails % 3 === 0) this.speak(q.got ? 'Sigue los puntitos hasta el final.' : 'Empieza en el punto verde.');
      q.got = false;
    },
    next() {
      const q = this.cur; Snd.pop(); sparkle(q.all);
      if (q.i + 1 < q.l.steps.length) this.step(q.i + 1, PRAISE[Math.random() * PRAISE.length | 0]);
      else this.finish();
    },
    finish() {
      const q = this.cur, l = q.l; q.fin = true;
      const d = done(); d[l.id] = 1; store.set('pw-lecciones', JSON.stringify(d)); buildLearn();
      confetti(); Snd.fanfare();
      el('lsDots').innerHTML = l.steps.map(() => '<i class="ok"></i>').join('');
      el('lsEndText').textContent = 'Has dibujado ' + (l.fin || l.n.toLowerCase()) + '.';
      el('lsNext').hidden = !LESSONS[l.i + 1]; el('lsText').textContent = '¡Lo has conseguido!';
      setTimeout(() => { if (this.cur === q) el('lsEnd').hidden = false; }, 900);
      this.speak('¡Bravo! Has dibujado ' + (l.fin || l.n.toLowerCase()) + '. ¿Quieres colorearlo?');
    },
    retry() { const q = this.cur; if (!q || q.fin) return; finishStroke(); restorePaint(q.base); this.step(q.i); },
    help() {
      const q = this.cur; if (!q || q.fin) return; finishStroke(); pushUndo();
      paintX.save(); paintX.scale(U, U); for (const g of q.s.segs) drawSeg(paintX, g, q.s.c, W.size / U); paintX.restore(); resetCtx(paintX);
      this.next();
    },
    /* guía animada sobre el lienzo */
    draw(c, now) {
      const q = this.cur; if (!q || q.fin) return;
      if (!q.nagged && now - q.tSay > 15000) { q.nagged = true; Voz.say(q.s.say); }
      c.save(); c.fillStyle = 'rgba(70,50,140,.42)';
      for (const p of q.all) if (!p.hit) { c.beginPath(); c.arc(p.x, p.y, q.all.length === q.segs.length ? 0 : 8, 0, TAU); c.fill(); }
      const g = this.active();
      if (g) {
        const a = g[0], e = g[g.length - 1], pulse = .5 + .5 * Math.sin(now / 220);
        if (g.length > 1 && dist(a, e) > 40) { c.fillStyle = '#ffd23f'; c.strokeStyle = '#221a44'; c.lineWidth = 4; starPath(c, e.x, e.y, 26, 11); c.fill(); c.stroke(); }
        for (const o of q.segs) if (o.length === 1 && !o[0].hit && o !== g) { c.strokeStyle = 'rgba(70,50,140,.5)'; c.lineWidth = 5; c.setLineDash([8, 9]); c.beginPath(); c.arc(o[0].x, o[0].y, 26, 0, TAU); c.stroke(); c.setLineDash([]); }
        c.fillStyle = '#2fbf71'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(a.x, a.y, 20 + pulse * 6, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(47,191,113,.45)'; c.lineWidth = 6; c.beginPath(); c.arc(a.x, a.y, 30 + pulse * 16, 0, TAU); c.stroke();
        if (!stroke && g.length > 1) {                     // el «dedo» enseña el recorrido
          const dur = 500 + g.length * 55, t = ((now - q.t0) % (dur + 900)) / dur;
          if (t > 0 && t < 1.15) {
            const k = Math.min(g.length - 1, t * (g.length - 1)), i0 = Math.floor(k), f = k - i0, b = g[Math.min(g.length - 1, i0 + 1)];
            const fx = lerp(g[i0].x, b.x, f), fy = lerp(g[i0].y, b.y, f);
            c.globalAlpha = .55; c.strokeStyle = q.s.c; c.lineWidth = W.size; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(a.x, a.y);
            for (let i = 1; i <= i0; i++) c.lineTo(g[i].x, g[i].y); c.lineTo(fx, fy); c.stroke(); c.globalAlpha = 1;
            hand(c, fx, fy);
          }
        } else if (!stroke) hand(c, a.x, a.y + pulse * 14);
      }
      c.restore();
    },
  };
  function hand(c, x, y) {             // manita que señala: la punta del dedo está en (x, y)
    c.save(); c.translate(x, y); c.rotate(-.35); c.fillStyle = '#fff'; c.strokeStyle = '#221a44'; c.lineWidth = 5; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(-13, 0, 26, 74, 13); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-16, 44, 62, 58, 20); c.fill(); c.stroke();
    c.fillRect(-10.5, 30, 21, 30); c.restore();
  }
  function sparkle(pts) { for (let i = 0; i < pts.length; i += 3) { const p = pts[i]; W.over.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 12, r: Math.random() * TAU, h: 40 + Math.random() * 60, l: 26 + Math.random() * 16 }); } }

  /* ── Lista de lecciones en el inicio ── */
  function buildLearn() {
    const sec = el('secLearn'); if (!sec) return; const d = done(); sec.innerHTML = '';
    LEVELS.forEach(([name, age], lv) => {
      const h = document.createElement('h2'); h.innerHTML = `${lv + 1}. ${name} <small>${age}</small>`; const g = document.createElement('div'); g.className = 'grid'; sec.append(h, g);
      LESSONS.filter(l => l.lv === lv).forEach(l => {
        const c = card(g, l.n, x => preview(x, l, 220), () => Lesson.start(l.id));
        if (d[l.id]) { const b = document.createElement('i'); b.className = 'medal'; b.innerHTML = ic('star'); b.title = 'Lección terminada'; c.appendChild(b); }
      });
    });
  }
  Lesson.buildLearn = buildLearn;
  Lesson.init = function () {
    buildLearn();
    const mute = el('lsMute'), syncMute = () => { mute.innerHTML = '<i>' + ic(Voz.on ? 'voice' : 'mute') + '</i>'; mute.title = mute.ariaLabel = Voz.on ? 'Quitar la voz' : 'Poner la voz'; };
    syncMute();
    mute.onclick = () => { Voz.on = !Voz.on; store.set('pw-voz', Voz.on ? '1' : '0'); syncMute(); if (Voz.on && Lesson.cur) Voz.say(Lesson.cur.s.say); else Voz.stop(); };
    el('lsSay').onclick = () => { if (!Lesson.cur) return; if (!Voz.on) { Voz.on = true; store.set('pw-voz', '1'); syncMute(); } Voz.say(Lesson.cur.fin ? Lesson.cur.said : Lesson.cur.s.say); };
    el('lsRetry').onclick = () => Lesson.retry();
    el('lsHelp').onclick = () => Lesson.help();
    el('lsColor').onclick = () => { Lesson.stop(); toast('Ahora tienes todos los pinceles y colores', 3000); };
    el('lsNext').onclick = () => { const q = Lesson.cur; if (q && LESSONS[q.l.i + 1]) { saveWork(true); Lesson.start(LESSONS[q.l.i + 1].id); } };
    el('lsAgain').onclick = () => { const q = Lesson.cur; if (q) Lesson.start(q.l.id); };
  };
})();
