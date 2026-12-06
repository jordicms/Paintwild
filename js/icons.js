'use strict';
/* Paintwild · iconos vectoriales propios (24×24). Clases de color:
   relleno h s a l v b w k · trazo sh ss sa sl sv sb sw sk · grosor t (fino) T (gordo) X (muy gordo) */
const f1 = v => +v.toFixed(1);
function icRays(n, cols, r0 = 3.5, r1 = 10) { let s = ''; for (let i = 0; i < n; i++) { const a = i * TAU / n - Math.PI / 2; s += `<path class="s${cols[i % cols.length]}" d="M${f1(12 + Math.cos(a) * r0)} ${f1(12 + Math.sin(a) * r0)}L${f1(12 + Math.cos(a) * r1)} ${f1(12 + Math.sin(a) * r1)}"/>`; } return s; }
function icPetals(n, cls, cx, cy, d, r) { let s = ''; for (let i = 0; i < n; i++) { const a = i * TAU / n - Math.PI / 2; s += `<circle class="${cls}" cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d)}" r="${r}"/>`; } return s; }
const icStar = (cls, x, y, R, r, n = 5) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * q) + ' ' + f1(y + Math.sin(a) * q); } return `<path class="${cls}" d="${d}z"/>`; };
const SPIRAL = 'M12 12c0-1.5 2.2-1.5 2.2 0 0 3-5 3-5 0 0-5.200 8.200-5.200 8.200 0 0 7.500-11.400 7.500-11.400 0 0-9.600 14.600-9.600 14.600 0'.replace(/(\.\d)00/g, '$1');
const DRIP = 'M3 3h18v6c0 2-3 2-3 0V8c0-1.500-2-1.500-2 0v8c0 2.500-3.500 2.500-3.500 0V9c0-1.500-2-1.500-2 0v4c0 2-3 2-3 0V8C7.500 6.500 5 7 5 8c0 1.500-2 1.500-2 0z'.replace(/(\.\d)00/g, '$1');
const MIRROR = '<path class="a" d="M10 5v14l-8-7z"/><path class="h" d="M14 5v14l8-7z"/><path class="sw t" stroke-dasharray="2 3" d="M12 2v20"/>';
const IC = {
  dot: '<circle class="w" cx="12" cy="12" r="4"/>',
  home: '<path class="h" d="M2 12.500L12 3l10 9.500z"/><path class="w" d="M5 12h14v9H5z"/><path class="v" d="M10 15h4v6h-4z"/>',
  undo: '<path class="sa" d="M8 9h7a5 5 0 010 10h-4"/><path class="a" d="M9 4L3 9l6 5z"/>',
  redo: '<g transform="matrix(-1 0 0 1 24 0)"><path class="sa" d="M8 9h7a5 5 0 010 10h-4"/><path class="a" d="M9 4L3 9l6 5z"/></g>',
  trash: '<path class="h" d="M6 8h12l-1 13H7z"/><rect class="w" x="4" y="5" width="16" height="3" rx="1.5"/><rect class="w" x="9.5" y="2.500" width="5" height="3" rx="1"/><path class="sw t" d="M10 11.500v6M14 11.500v6"/>',
  sound: '<path class="sl" d="M9.500 18V5.500L20 3.500V16"/><circle class="l" cx="6.500" cy="18" r="3.500"/><circle class="l" cx="17" cy="16" r="3.500"/>',
  save: '<path class="a" d="M4 4h13l3 3v13H4z"/><rect class="w" x="7" y="4" width="8" height="5"/><rect class="k" x="12" y="5" width="2" height="3"/><rect class="w" x="7" y="13" width="10" height="7" rx="1"/>',
  down: '<path class="sw" d="M12 3v11M6.500 9.500L12 15l5.500-5.500M4 20.500h16"/>',
  inside: '<circle class="h" cx="12" cy="12" r="10"/><circle class="w" cx="12" cy="12" r="6.500"/><circle class="h" cx="12" cy="12" r="3"/>',
  sym: MIRROR,
  paper: '<path class="w" d="M5 2h10l5 5v15H5z"/><path class="a" d="M15 2v5h5z"/><path class="sv t" d="M8 12h8M8 16h8"/>',
  paperDark: '<path class="v" d="M5 2h10l5 5v15H5z"/><path class="a" d="M15 2v5h5z"/><path class="s" d="M13 11a4 4 0 104 5 3.500 3.500 0 01-4-5z"/>',
  wand: '<path class="sw T" d="M4 20l9-9"/>' + icStar('s', 17, 7, 5.5, 1.8, 4) + '<circle class="h" cx="8" cy="6" r="1.300"/><circle class="a" cx="20" cy="15" r="1.300"/>',
  fx: `<path class="sh" d="${SPIRAL}"/>`,
  watch: '<rect class="s" x="10" y="1.500" width="4" height="3.500" rx="1"/><circle class="w" cx="12" cy="14" r="8.500"/><path class="sh" d="M12 14V9"/><path class="sk t" d="M12 14l3.500 2"/>',
  chaos: '<rect class="a" x="3" y="3" width="18" height="4" rx="2"/><rect class="h" x="6" y="8.500" width="13" height="4" rx="2"/><rect class="s" x="8" y="14" width="8" height="3.500" rx="1.700"/><rect class="l" x="11" y="19" width="4" height="3" rx="1.500"/>',
  replay: '<rect class="v" x="2" y="5" width="20" height="14" rx="3"/><path class="w" d="M10 8.500v7l6-3.500z"/>',
  play: '<circle class="l" cx="12" cy="12" r="10"/><path class="k" d="M9.500 7v10l8-5z"/>',
  rec: '<rect class="w" x="2" y="5" width="20" height="14" rx="3"/><circle class="h" cx="12" cy="12" r="4.500"/>',
  pick: '<path class="w" d="M12 3a9 9 0 100 18c2 0 2-2 1-3s0-3 2-3h3a3 3 0 003-3c0-5-4-9-9-9z"/><circle class="h" cx="7.500" cy="11.500" r="1.700"/><circle class="s" cx="10.500" cy="7.500" r="1.700"/><circle class="a" cx="15.500" cy="8" r="1.700"/>',
  dice: '<rect class="w" x="3" y="3" width="18" height="18" rx="4"/><circle class="k" cx="8" cy="8" r="1.700"/><circle class="k" cx="16" cy="8" r="1.700"/><circle class="h" cx="12" cy="12" r="1.700"/><circle class="k" cx="8" cy="16" r="1.700"/><circle class="k" cx="16" cy="16" r="1.700"/>',
  install: '<rect class="w" x="6" y="2" width="12" height="20" rx="3"/><rect class="v" x="8" y="5" width="8" height="11"/><path class="ss t" d="M12 7v6M9.500 10.500L12 13l2.500-2.500"/><circle class="v" cx="12" cy="19" r="1.200"/>',
  /* simetrías */
  sym_none: '<path class="sw T" d="M5 17c4-10 9 2 14-9"/>',
  sym_v: MIRROR,
  sym_h: `<g transform="rotate(90 12 12)">${MIRROR}</g>`,
  sym_4: '<rect class="a" x="3" y="3" width="8" height="8" rx="2"/><rect class="h" x="13" y="3" width="8" height="8" rx="2"/><rect class="s" x="3" y="13" width="8" height="8" rx="2"/><rect class="l" x="13" y="13" width="8" height="8" rx="2"/>',
  sym_r5: [0, 1, 2, 3, 4].map(i => `<path class="${'hsalv'[i]}" transform="rotate(${i * 72} 12 12)" d="M12 12c-1-5 2-9 6-9-1 4-2 7-6 9z"/>`).join(''),
  sym_k6: icRays(6, 'has'), sym_k8: icRays(8, 'hsal'), sym_k12: icRays(12, 'hsalvb', 3, 10.5).replace(/class="s(\w)"/g, 'class="s$1 t"'),
  /* locuras */
  fx_derretir: `<path class="h" d="${DRIP}"/>`,
  fx_remolino: `<path class="sa" d="${SPIRAL}"/>`,
  fx_caleido: icStar('s', 12, 12, 10.5, 4.5, 6) + icStar('h', 12, 12, 5, 2.2, 6),
  fx_explotar: icStar('s', 12, 12, 11, 5.5, 9) + icStar('h', 12, 12, 6, 3, 9),
  fx_psico: '<circle class="h" cx="12" cy="12" r="10.500"/><circle class="s" cx="12" cy="12" r="7.800"/><circle class="a" cx="12" cy="12" r="5.200"/><circle class="v" cx="12" cy="12" r="2.600"/>',
  fx_glitch: '<rect class="a" x="2" y="4" width="15" height="4"/><rect class="h" x="7" y="10" width="15" height="4"/><rect class="w" x="3" y="16" width="13" height="4"/><rect class="s" x="18" y="16" width="3" height="4"/>',
  fx_espejo: MIRROR,
  fx_mosaico: [0, 1, 2].map(j => [0, 1, 2].map(i => `<rect class="${'hsalvbwah'[j * 3 + i]}" x="${3 + i * 6.3}" y="${3 + j * 6.3}" width="5.400" height="5.400" rx="1"/>`).join('')).join(''),
  fx_ondas: '<path class="sa" d="M2 7c3.300-4 6.700 4 10 0s6.700 4 10 0"/><path class="sw" d="M2 12.500c3.300-4 6.700 4 10 0s6.700 4 10 0"/><path class="sb" d="M2 18c3.300-4 6.700 4 10 0s6.700 4 10 0"/>',
  /* pinceles */
  tinta: '<path class="ss T" d="M20 4l-7.500 7.500"/><path class="h" d="M10.500 10.500l3 3c-1 4.500-5 6.500-10.500 6.500 2-2 1.500-6.500 7.500-9.500z"/>',
  cubo: '<path class="a" d="M4 9h14l-2 12H6z"/><path class="sw" d="M5 9c0-7.500 12-7.500 12 0"/><path class="h" d="M20.500 12c1.500 2.200 2 3.200 2 4.200a2 2 0 01-4 0c0-1 .5-2 2-4.200z"/>',
  goma: '<g transform="rotate(-40 12 12)"><rect class="h" x="2.500" y="7.500" width="10.500" height="9" rx="2"/><rect class="w" x="11" y="7.500" width="10.500" height="9" rx="2"/></g>',
  dedo: '<rect class="s" x="9.500" y="2" width="5" height="13" rx="2.500"/><path class="s" d="M6 12h12a2 2 0 012 2v3a5 5 0 01-5 5h-4a5 5 0 01-5-5z"/><path class="sa t" d="M2 5h4.500M3 8.500h3"/>',
  cali: '<path class="w" d="M12 2l5 9-3 6h-4l-3-6z"/><path class="sk t" d="M12 9v7"/><circle class="k" cx="12" cy="8.500" r="1.400"/><rect class="h" x="9" y="18" width="6" height="4" rx="1"/>',
  acuarela: '<path class="a" d="M12 2c4 5 7 8.500 7 12a7 7 0 01-14 0c0-3.500 3-7 7-12z"/><path class="sw t" d="M9 15a3 3 0 003 3"/>',
  tiza: '<g transform="rotate(45 12 12)"><rect class="w" x="9" y="2" width="6" height="16" rx="1"/><rect class="h" x="9" y="7" width="6" height="7"/><path class="w" d="M9 18h6l-3 4.500z"/></g>',
  spray: '<rect class="l" x="4" y="9" width="9" height="13" rx="2"/><rect class="w" x="6.500" y="5" width="4" height="4" rx="1"/><circle class="a" cx="16" cy="5" r="1.200"/><circle class="a" cx="20" cy="3.500" r="1.200"/><circle class="a" cx="19" cy="7.500" r="1.200"/><circle class="a" cx="16.500" cy="9.500" r="1.200"/><circle class="a" cx="21.500" cy="11" r="1.200"/>',
  neon: '<path class="s" d="M12 2a7 7 0 00-4 12.700V17h8v-2.300A7 7 0 0012 2z"/><rect class="w" x="9" y="18" width="6" height="2" rx="1"/><rect class="w" x="10" y="21" width="4" height="1.500" rx=".7"/>',
  arco: '<path class="sh" d="M3 18a9 9 0 0118 0"/><path class="ss" d="M6.500 18a5.500 5.500 0 0111 0"/><path class="sa" d="M10 18a2 2 0 014 0"/>',
  tubo: '<path class="sa X" d="M5.500 18c0-9 13-3 13-12"/><path class="sw t" d="M4.500 15.500c1.500-7 12-4 12.500-10"/>',
  purpu: icStar('s', 10, 13, 8, 2.2, 4) + icStar('w', 18.5, 5.5, 4, 1.2, 4) + icStar('a', 19, 18.5, 3, 1, 4),
  galaxia: '<circle class="h" cx="12" cy="12" r="4.500"/><ellipse class="sv" cx="12" cy="12" rx="10.500" ry="3.800" transform="rotate(-25 12 12)"/><circle class="w" cx="4" cy="5" r="1"/><circle class="w" cx="20" cy="19" r="1"/><circle class="s" cx="19" cy="4" r="1.200"/>',
  rayo: '<path class="s" d="M14 2L5 13h5l-2 9 10-12h-5z"/>',
  vid: '<path class="sl" d="M5 21c0-8 8-6 8-13"/><path class="l" d="M13 8c0-4 3-5 6-5 0 4-2 6-6 5z"/><path class="l" d="M8 14c-4 0-5-2-5-5 3 0 5 1 5 5z"/>' + icPetals(5, 'h', 17, 17, 2.6, 2) + '<circle class="s" cx="17" cy="17" r="1.600"/>',
  flores: icPetals(5, 'h', 12, 12, 5.5, 4.2) + '<circle class="s" cx="12" cy="12" r="3.500"/>',
  fuego: '<path class="h" d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 3 1-3 0-5 1-8z"/><path class="s" d="M12 13c2 2 3 3 3 5a3 3 0 01-6 0c0-2 2-3 3-5z"/>',
  gota: `<path class="a" d="${DRIP}"/>`,
  cohetes: icRays(10, 'hsalv', 4, 10.5) + '<circle class="w" cx="12" cy="12" r="1.800"/>',
  burb: '<circle class="sa" cx="9" cy="14" r="6.500"/><circle class="sa t" cx="18" cy="6" r="3.500"/><circle class="a" cx="19" cy="18" r="2"/><path class="sw t" d="M6 12a3.500 3.500 0 012.500-2.500"/>',
  estrellas: icStar('s', 12, 12.5, 10.5, 4.3, 5),
  cora: '<path class="h" d="M12 21C5 15 2 12 2 8a5 5 0 0110-1 5 5 0 0110 1c0 4-3 7-10 13z"/><path class="sw t" d="M5.500 7.500A2.500 2.500 0 018 5.500"/>',
  emoji: '<path class="s" d="M4 4h16v10l-6 6H4z"/><path class="w" d="M20 14h-6v6z"/><circle class="k" cx="9" cy="9.500" r="1.400"/><circle class="k" cx="15" cy="9.500" r="1.400"/><path class="sk t" d="M8.500 13c1.500 1.800 4.500 1.800 6 0"/>',
  ojos: '<circle class="w" cx="7" cy="12" r="5.500"/><circle class="w" cx="17" cy="12" r="5.500"/><circle class="k" cx="8.500" cy="13" r="2.500"/><circle class="k" cx="18.500" cy="13" r="2.500"/>',
  tela: '<path class="sw t" d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19M12 6l4.200 1.800L18 12l-1.800 4.200L12 18l-4.200-1.800L6 12l1.800-4.200z"/>',
  pelo: '<path class="ss" d="M12 21c0-8-6-10-8-16M12 21V3M12 21c0-8 6-10 8-16M12 21c-1-6-5-7-9-8M12 21c1-6 5-7 9-8"/>',
  pixel: '<rect class="l" x="3" y="3" width="6" height="6"/><rect class="a" x="9" y="9" width="6" height="6"/><rect class="l" x="15" y="3" width="6" height="6"/><rect class="h" x="3" y="15" width="6" height="6"/><rect class="s" x="15" y="15" width="6" height="6"/>',
  confeti: '<rect class="h" x="3" y="4" width="6" height="3.500" rx="1" transform="rotate(25 6 6)"/><rect class="s" x="14" y="3" width="6" height="3.500" rx="1" transform="rotate(-30 17 5)"/><rect class="a" x="9" y="10" width="6" height="3.500" rx="1" transform="rotate(60 12 12)"/><rect class="l" x="3" y="16" width="6" height="3.500" rx="1" transform="rotate(-20 6 18)"/><rect class="v" x="15" y="15" width="6" height="3.500" rx="1" transform="rotate(40 18 17)"/>',
  /* telas */
  punto: '<circle class="h" cx="11" cy="13.500" r="8"/><path class="sw t" d="M5 9.500c5 1 9 5 11 10.500M3.500 14c4 0 7 3 8 7M9 6c5 1 8 5 9.500 10"/><path class="ss" d="M15.500 9L22 2.500"/>',
  escoces: '<rect class="h" x="3" y="3" width="18" height="18" rx="3"/><path class="sk X" opacity=".4" d="M9 3.500v17M3.500 15h17"/><path class="ss t" d="M16 3.500v17M3.500 8h17"/>',
  vaquero: '<path class="b" d="M4 3h16v12l-8 7-8-7z"/><path class="ss t" stroke-dasharray="2 2.200" d="M6.500 5.500h11v8.500L12 19l-5.500-5z"/>',
  estampado: '<rect class="w" x="3" y="3" width="18" height="18" rx="3"/>' + icPetals(5, 'h', 9, 9, 2.4, 1.8) + '<circle class="s" cx="9" cy="9" r="1.400"/>' + icPetals(5, 'a', 16, 16, 2.2, 1.6) + '<circle class="s" cx="16" cy="16" r="1.300"/><circle class="l" cx="17" cy="7" r="1.300"/><circle class="l" cx="7" cy="17" r="1.300"/>',
  seda: '<path class="h" d="M2 8c5-5 8 5 13 0l7-3v8c-7 5-10-4-15 1l-5 3z"/><path class="sw t" opacity=".75" d="M4 9.500c4-3 7 4 11 1"/>',
  encaje: '<path class="w" d="M2 5h20v6a3.300 3.300 0 01-6.600 0 3.300 3.300 0 01-6.700 0A3.300 3.300 0 012 11z"/><circle class="v" cx="5.300" cy="10.500" r="1.400"/><circle class="v" cx="12" cy="10.500" r="1.400"/><circle class="v" cx="18.700" cy="10.500" r="1.400"/><path class="sw t" stroke-dasharray=".1 3" d="M3 18.500h18"/>',
  bordado: '<path class="sh" d="M3 3l6 6M9 3L3 9"/><path class="sa" d="M15 3l6 6M21 3l-6 6"/><path class="ss" d="M9 15l6 6M15 15l-6 6"/>',
  costura: '<path class="sw" stroke-dasharray="4 3.500" d="M2 18c5-6 9 4 14-3"/><path class="sa" d="M13 11l8-8"/><circle class="k" cx="19.300" cy="4.700" r=".8"/>',
  /* animadas */
  rio: '<path class="sh" d="M2 7c3.300-4 6.700 4 10 0s6.700 4 10 0"/><path class="ss" d="M2 12.500c3.300-4 6.700 4 10 0s6.700 4 10 0"/><path class="sa" d="M2 18c3.300-4 6.700 4 10 0s6.700 4 10 0"/>',
  luces: '<path class="sw t" d="M2 5c6 6 14 6 20 0"/><circle class="h" cx="6" cy="12" r="3"/><circle class="s" cx="12" cy="14" r="3"/><circle class="a" cx="18" cy="12" r="3"/>',
  desfile: '<circle class="sl" stroke-dasharray="5 4.400" cx="12" cy="12" r="8.500"/><path class="l" d="M10 8.500v7l6-3.500z"/>',
  serpiente: '<path class="sl T" d="M3 18c3-9 6 4 9-3s5-6.500 7.500-7"/><circle class="k" cx="19" cy="7.500" r="1"/><path class="sh t" d="M21 8.500l2 1"/>',
  latido: '<path class="sh" d="M2 12h5l2-6 4 13 3-9 1.500 2H22"/>',
  llama: '<rect class="w" x="9" y="13" width="6" height="9" rx="1"/><path class="s" d="M12 2.500c2 3 3.500 4.500 3.500 6.500a3.500 3.500 0 01-7 0c0-2 1.500-3.500 3.500-6.500z"/><path class="h" d="M12 7c1 1.300 1.500 2 1.500 2.800a1.500 1.500 0 01-3 0c0-.8.500-1.500 1.500-2.800z"/>',
};
for (const k in IC) IC[k] = IC[k].replace(/(\d\.\d)00\b/g, '$1');
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.dot}</svg>`;
