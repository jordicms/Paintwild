'use strict';
/* Paintwild · codificador de GIF animado: paleta por corte mediano, píxeles repetidos transparentes y LZW */
async function gifEncode(frames, w, h, delays, onProgress) {
  // 1) paleta global de 255 colores (el 255 queda para «igual que el fotograma anterior»)
  const hist = new Uint32Array(32768), step = Math.max(1, Math.floor(frames.length / 12));
  for (let f = 0; f < frames.length; f += step) { const d = frames[f]; for (let i = 0; i < d.length; i += 12) hist[(d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3]++; }
  const all = []; for (let i = 0; i < 32768; i++) if (hist[i]) all.push(i);
  const ch = [c => c >> 10, c => c >> 5 & 31, c => c & 31];
  const mkBox = cols => { let n = 0; const lo = [31, 31, 31], hi = [0, 0, 0]; for (const c of cols) { n += hist[c]; for (let k = 0; k < 3; k++) { const v = ch[k](c); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } } const r = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], ax = r[0] >= r[1] && r[0] >= r[2] ? 0 : r[1] >= r[2] ? 1 : 2; return { cols, n, ax, range: r[ax] }; };
  let boxes = [mkBox(all)];
  while (boxes.length < 255) {
    let bi = -1, best = 0; boxes.forEach((b, i) => { const sc = b.cols.length > 1 ? b.n * (b.range + 1) : 0; if (sc > best) { best = sc; bi = i; } });
    if (bi < 0) break; const b = boxes[bi], g = ch[b.ax]; b.cols.sort((x, y) => g(x) - g(y));
    let acc = 0, cut = 1; for (let i = 0; i < b.cols.length - 1; i++) { acc += hist[b.cols[i]]; cut = i + 1; if (acc >= b.n / 2) break; }
    boxes.splice(bi, 1, mkBox(b.cols.slice(0, cut)), mkBox(b.cols.slice(cut)));
  }
  const pal = new Uint8Array(768), map = new Int16Array(32768).fill(-1);
  boxes.forEach((b, bi) => { let r = 0, g = 0, bl = 0; for (const c of b.cols) { const k = hist[c]; r += (c >> 10) * k; g += (c >> 5 & 31) * k; bl += (c & 31) * k; map[c] = bi; } const n = b.n || 1; pal[bi * 3] = r / n * 8.226; pal[bi * 3 + 1] = g / n * 8.226; pal[bi * 3 + 2] = bl / n * 8.226; });
  const nb = boxes.length, near = c => { const r = (c >> 10) * 8.226, g = (c >> 5 & 31) * 8.226, b = (c & 31) * 8.226; let bi = 0, bd = 1e9; for (let i = 0; i < nb; i++) { const d = (pal[i * 3] - r) ** 2 + (pal[i * 3 + 1] - g) ** 2 + (pal[i * 3 + 2] - b) ** 2; if (d < bd) { bd = d; bi = i; } } return map[c] = bi; };
  // 2) fichero
  const out = [], u16 = v => out.push(v & 255, v >> 8 & 255), str = s => { for (const c of s) out.push(c.charCodeAt(0)); };
  str('GIF89a'); u16(w); u16(h); out.push(0xF7, 0, 0); for (let i = 0; i < 768; i++) out.push(pal[i]);
  out.push(0x21, 0xFF, 11); str('NETSCAPE2.0'); out.push(3, 1, 0, 0, 0);
  const N = w * h, prev = new Uint8Array(N), idx = new Uint8Array(N);
  for (let f = 0; f < frames.length; f++) {
    const d = frames[f];
    for (let i = 0, j = 0; i < N; i++, j += 4) { const c = (d[j] >> 3) << 10 | (d[j + 1] >> 3) << 5 | d[j + 2] >> 3; let k = map[c]; if (k < 0) k = near(c); idx[i] = f && prev[i] === k ? 255 : k; prev[i] = k; }
    out.push(0x21, 0xF9, 4, f ? 5 : 4); u16(delays[f]); out.push(255, 0);
    out.push(0x2C); u16(0); u16(0); u16(w); u16(h); out.push(0, 8);
    // LZW
    let bits = 0, nbits = 0, size = 9, next = 258, blk = []; const dict = new Map();
    const emit = code => { bits |= code << nbits; nbits += size; while (nbits >= 8) { blk.push(bits & 255); bits >>>= 8; nbits -= 8; if (blk.length === 255) { out.push(255); for (const v of blk) out.push(v); blk = []; } } };
    emit(256); let cur = idx[0];
    for (let i = 1; i < N; i++) {
      const k = idx[i], key = cur * 256 + k, hit = dict.get(key);
      if (hit !== undefined) { cur = hit; continue; }
      emit(cur); cur = k;
      if (next < 4096) { dict.set(key, next++); if (next > (1 << size) && size < 12) size++; }
      else { emit(256); dict.clear(); next = 258; size = 9; }
    }
    emit(cur); emit(257); if (nbits > 0) blk.push(bits & 255); if (blk.length) { out.push(blk.length); for (const v of blk) out.push(v); } out.push(0);
    if (onProgress) onProgress((f + 1) / frames.length); await new Promise(r => setTimeout(r, 0));
  }
  out.push(0x3B);
  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}
