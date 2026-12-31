// Hesaplar: ekrandan bağımsız, saf fonksiyonlar. Girdiler metin olarak saklanır ("12,35").
function N(s) {
  if (typeof s === 'number') return s;
  s = String(s ?? '').trim().replace(/\s/g, '').replace('−', '-');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
}
const N0 = s => { const n = N(s); return isNaN(n) ? 0 : n; };
const F = (n, d = 2) => isFinite(n) ? (Math.abs(n) < 0.5 * 10 ** -d ? 0 : n).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';

// "6" · "6; 3; 1" · "6, 3, 1" (virgül + boşluk) · "5,8" -> metre listesi
const boyOku = t => [...new Set(String(t ?? '').replace(/,(?=\s)/g, ';').split(/[;\/\s]+/).map(N).filter(n => n > 0))].sort((a, b) => a - b);
// Kesim: her parça (iki menhol/dirsek/çatal arası) kendi içinde döşenir. Tam boylar ayrılır; kalan parça tek bir artığa
// sığıyorsa ondan, sığmıyorsa sığdığı en kısa yeni boydan kesilir. Artıklar birbirine eklenmez. 2 cm altı yok sayılır.
function boruKesim(parca, boylar, artik = true) {
  const say = new Map(), kal = [], kutu = [], big = boylar.at(-1); if (!(big > 0)) return { say, adet: NaN, artan: NaN };
  const al = b => say.set(b, (say.get(b) || 0) + 1); let net = 0;
  for (const l of parca) { if (!(l > .02)) continue; net += l; const t = Math.floor((l + .02) / big); for (let i = 0; i < t; i++) al(big); const r = l - t * big; if (r > .02) kal.push(r); }
  for (const r of kal.sort((a, b) => b - a)) {
    const k = artik ? kutu.filter(k => k.a + 1e-6 >= r).sort((a, b) => a.a - b.a)[0] : null; if (k) { k.a -= r; continue; }
    const b = boylar.find(b => b + .02 >= r); al(b); kutu.push({ a: b - r });
  }
  const adet = [...say.values()].reduce((a, b) => a + b, 0), top = [...say].reduce((a, [b, n]) => a + b * n, 0);
  return { say, adet, net, artan: Math.max(0, top - net) };
}
// noktanın çizgi parçasına en yakın yeri
function izdusum(x, y, a, b) { const dx = b.x - a.x, dy = b.y - a.y, D = dx * dx + dy * dy, t = D ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / D)) : 0, X = a.x + t * dx, Y = a.y + t * dy; return { x: X, y: Y, t, m: Math.hypot(x - X, y - Y) }; }
// Boru hattı: noktadan noktaya, ortalama kesit yöntemi
function boruHesap(d) {
  const od = N0(d.cap) / 1000, et = N0(d.et) / 1000, B = N0(d.en), ya = N0(d.yatak) / 100, go = N0(d.gomlek) / 100, s = N0(d.sev);
  const alan = h => B * h + s * h * h, pa = Math.PI * od * od / 4, hb0 = ya + od + go, uyari = [];
  if (B && od && B < od) uyari.push('Hendek genişliği boru çapından küçük.');
  const t = { L: 0, kazi: 0, gomlek: 0, geri: 0, minOrtu: Infinity }, out = [];
  let x = 0;
  const pts = d.rows.map((r, i) => {
    const z = N(r.z), a = N(r.a), l = i ? N(r.l) : 0;
    const h = d.mod === 'derinlik' ? N(r.h) : z - a + et + ya;
    x += isNaN(l) ? 0 : l;
    const p = { n: r.n, z, a, l, h, x, ortu: d.mod === 'derinlik' ? h - ya - od : z - a - (od - et) };
    if (h > 0 && h < ya + od) uyari.push(`${r.n || i + 1}: hendek, borudan sığ kalıyor.`);
    if (h <= 0) uyari.push(`${r.n || i + 1}: derinlik sıfır veya eksi, kotları kontrol et.`);
    if (!isNaN(h)) t.minOrtu = Math.min(t.minOrtu, p.ortu);
    return p;
  });
  let eksik = 0;
  pts.forEach((p, i) => {
    if (!i) return out.push({ h: p.h });
    const q = pts[i - 1];
    if (!(p.l > 0) || !(p.h > 0) || !(q.h > 0)) { eksik++; return out.push({ h: p.h, eksik: 1 }); }
    const kes = h => { const hb = Math.min(h, hb0), zon = alan(hb); return [alan(h), Math.max(0, zon - pa), alan(h) - zon]; };
    const [k1, g1, r1] = kes(q.h), [k2, g2, r2] = kes(p.h), m = (a, b) => (a + b) / 2 * p.l;
    const o = { h: p.h, kazi: m(k1, k2), gom: m(g1, g2), geri: m(r1, r2), eg: d.mod === 'derinlik' ? NaN : (q.a - p.a) / p.l * 100 };
    if (o.eg < 0) uyari.push(`${q.n || i} → ${p.n || i + 1}: ters eğim.`);
    t.L += p.l; t.kazi += o.kazi; t.gomlek += o.gom; t.geri += o.geri; out.push(o);
  });
  t.adet = Math.ceil(boruKesim(pts.slice(1).filter((p, i) => !out[i + 1].eksik).map(p => p.l), boyOku(d.boy)).adet * (1 + N0(d.yedek) / 100) - 1e-9);
  t.fazla = (t.kazi - t.geri) * (1 + N0(d.kabar) / 100);
  return { t, out, pts, uyari: [...new Set(uyari)], eksik };
}

function kabloHesap(d) {
  const f = 1 + N0(d.fire) / 100, tip = {}; let L = 0, eksik = 0;
  const out = d.rows.map(r => {
    const l = N(r.l), ad = r.adet === '' ? 1 : N(r.adet);
    if (!(l > 0) || !(ad > 0)) { eksik++; return { eksik: 1 }; }
    const m = (l + N0(r.dik) + 2 * N0(r.pay)) * ad * f, k = (r.tip || '').trim() || 'Tipi yazılmamış';
    tip[k] = (tip[k] || 0) + m; L += m; return { m };
  });
  const mk = N0(d.makara);
  return { out, tip, L, eksik, makara: k => mk > 0 ? Math.ceil(tip[k] / mk - 1e-9) : NaN };
}

const HTIP = { kazi: 'Kazı', dolgu: 'Dolgu', temel: 'Temel / alttemel', asfalt: 'Asfalt', beton: 'Beton' };
function hacimHesap(d) {
  const top = {}; let eksik = 0;
  const out = d.rows.map(r => {
    const l = N(r.l), b = N(r.b), h = N(r.h);
    if (!(l > 0) || !(b > 0) || !(h > 0)) { eksik++; return { eksik: 1 }; }
    const a = l * b, v = a * h / 100, yo = r.tip === 'asfalt' ? N0(d.yogA) : r.tip === 'temel' ? N0(d.yogT) : 0;
    const t = top[r.tip] ||= { a: 0, v: 0, ton: 0 };
    t.a += a; t.v += v; t.ton += v * yo; return { a, v, ton: v * yo };
  });
  return { out, top, eksik };
}

// Nivelman: G geri, O orta, I ileri
function kotHesap(d) {
  const rs = N(d.rs), out = [], uyari = []; let cur = rs, hi = NaN, onceki = 'I', st = 0, G = 0, I = 0, eksik = 0;
  d.rows.forEach((r, i) => {
    const v = N(r.v), o = { st };
    if (isNaN(v)) { eksik++; out.push({ st, eksik: 1 }); return; }
    if (r.t === 'G') {
      if (onceki !== 'I') { o.hata = 'Önce ileri okuma gerekli'; uyari.push(`${i + 1}. satır: alet yer değiştirmeden önce ileri okuma yok.`); }
      hi = cur + v; st++; o.st = st; o.kot = cur; G += v;
    } else {
      if (onceki === 'I') { o.hata = 'Önce geri okuma gerekli'; uyari.push(`${i + 1}. satır: yeni alet kurulumu geri okumayla başlamalı.`); }
      o.kot = hi - v; if (r.t === 'I') { cur = o.kot; I += v; }
    }
    o.hi = hi; onceki = r.t; out.push(o);
  });
  const son = N(d.son), bitti = onceki === 'I' && st > 0, hata = bitti && !isNaN(son) ? cur - son : NaN;
  const dag = d.dagit === 'evet' && !isNaN(hata);
  out.forEach((o, i) => {
    if (o.kot === undefined) return;
    const k = d.rows[i].t === 'G' ? o.st - 1 : o.st;
    if (dag) o.kot -= hata * k / st;
    const pk = N(d.rows[i].pk);
    if (!isNaN(pk)) { o.fark = o.kot - pk; if (d.rows[i].t !== 'G') o.oku = o.hi - pk - (dag ? hata * k / st : 0); }
  });
  return { out, uyari, G, I, st, bitti, son: cur, hata, dag, eksik };
}

// Plankote: kare ağ, dört nokta yöntemi
const nokAd = (r, c) => String.fromCharCode(65 + c) + (r + 1);
function planHesap(d) {
  const R = +d.R, C = +d.C, dx = N0(d.dx), dy = N0(d.dy), pk = N(d.pk), ex = d.mod === 'egim' ? N0(d.ex) / 100 : 0, ey = d.mod === 'egim' ? N0(d.ey) / 100 : 0;
  const z = (r, c) => N(d.z[r + '_' + c]), p = (r, c) => pk + c * dx * ex + r * dy * ey, hucre = [];
  let kazi = 0, dolgu = 0, n = 0, girilen = 0, min = Infinity, max = -Infinity;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const v = z(r, c); if (!isNaN(v)) { girilen++; min = Math.min(min, v); max = Math.max(max, v); } }
  for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) {
    const q = [[r, c], [r, c + 1], [r + 1, c + 1], [r + 1, c]];
    if (q.some(([a, b]) => isNaN(z(a, b)))) continue;
    n++;
    if (isNaN(pk)) { hucre.push({ r, c }); continue; }
    let k = 0, f = 0; q.forEach(([a, b]) => { const h = z(a, b) - p(a, b); h > 0 ? k += h : f -= h; });
    const A = dx * dy / 4, t = k + f, vk = t ? A * k * k / t : 0, vf = t ? A * f * f / t : 0;
    kazi += vk; dolgu += vf; hucre.push({ r, c, m: (k - f) / 4, vk, vf });
  }
  let denge = NaN;
  if (n) { // eğimler sabitken kazı = dolgu yapan başlangıç kotu
    let s = 0; hucre.forEach(({ r, c }) => [[r, c], [r, c + 1], [r + 1, c + 1], [r + 1, c]].forEach(([a, b]) => s += (z(a, b) - b * dx * ex - a * dy * ey) / 4));
    denge = s / n;
  }
  return { z, p, hucre, kazi, dolgu, girilen, top: R * C, hs: n, hTop: (R - 1) * (C - 1), alan: n * dx * dy, min, max, denge };
}
// Eşyükselti: her hücre merkezden 4 üçgene bölünür
function egri(d, ar) {
  const h = planHesap(d), seg = []; if (!(ar > 0) || !h.hs || (h.max - h.min) / ar > 60) return seg;
  for (const { r, c } of h.hucre) {
    const q = [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]].map(([x, y]) => [x, y, h.z(y, x)]), m = [c + .5, r + .5, (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4];
    for (let i = 0; i < 4; i++) {
      const T = [q[i], q[(i + 1) % 4], m], lo = Math.min(T[0][2], T[1][2], T[2][2]), up = Math.max(T[0][2], T[1][2], T[2][2]);
      for (let k = Math.ceil(lo / ar); k * ar <= up; k++) {
        const L = k * ar + 1e-7, P = [];
        for (let j = 0; j < 3; j++) { const a = T[j], b = T[(j + 1) % 3]; if ((a[2] < L) !== (b[2] < L)) { const t = (L - a[2]) / (b[2] - a[2]); P.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } }
        if (P.length === 2) seg.push([...P[0], ...P[1], k * ar]);
      }
    }
  }
  return seg;
}

// ---- kamerayla nokta: telefonun duruşundan artının yerdeki yeri ----
// Yön açıları W3C sırasıyla (Z-X'-Y''). Dönen birim vektör: arka kameranın baktığı yön; d: doğu, k: kuzey, a: aşağı
function bakis(al, be, ga) {
  const r = Math.PI / 180, ca = Math.cos(al * r), sa = Math.sin(al * r), cb = Math.cos(be * r), sb = Math.sin(be * r), cg = Math.cos(ga * r), sg = Math.sin(ga * r);
  return { d: -(ca * sg + cg * sa * sb), k: -(sa * sg - ca * cg * sb), a: cb * cg };
}
// Düz zemin varsayımı: h kamera yüksekliği, don pusula düzeltmesi (derece, saat yönü). bel: yarım derece eğim hatasının etkisi
function yerNokta(v, h, don = 0) {
  const y = Math.hypot(v.d, v.k); if (!(v.a > .05) || !(h > 0)) return null;
  const m = h * y / v.a, az = Math.atan2(v.d, v.k) + don * Math.PI / 180;
  return { m, az: (az * 180 / Math.PI + 360) % 360, x: m * Math.sin(az), y: m * Math.cos(az), bel: (h * h + m * m) / h * .0087 };
}
function utm(la, lo, zz) {
  const r = Math.PI / 180, z = zz || Math.floor((lo + 180) / 6) + 1, a = 6378137, f = 1 / 298.257223563, e = f * (2 - f), e1 = e / (1 - e), p = la * r, A = (lo - (z * 6 - 183)) * r * Math.cos(p);
  const n = a / Math.sqrt(1 - e * Math.sin(p) ** 2), t = Math.tan(p) ** 2, c = e1 * Math.cos(p) ** 2;
  const M = a * ((1 - e / 4 - 3 * e ** 2 / 64 - 5 * e ** 3 / 256) * p - (3 * e / 8 + 3 * e ** 2 / 32 + 45 * e ** 3 / 1024) * Math.sin(2 * p) + (15 * e ** 2 / 256 + 45 * e ** 3 / 1024) * Math.sin(4 * p) - 35 * e ** 3 / 3072 * Math.sin(6 * p));
  return { z: z + (la < 0 ? 'S' : 'N'), E: 5e5 + .9996 * n * (A + (1 - t + c) * A ** 3 / 6 + (5 - 18 * t + t * t + 72 * c - 58 * e1) * A ** 5 / 120), N: (la < 0 ? 1e7 : 0) + .9996 * (M + n * Math.tan(p) * (A * A / 2 + (5 - t + 9 * c + 4 * c * c) * A ** 4 / 24 + (61 - 58 * t + t * t + 600 * c - 330 * e1) * A ** 6 / 720)) };
}
// "32.8872, 13.1913" · "32,8872 13,1913" · 32°53'14" N 13°11'29" E · UTM "330812,49 3640232,34"
function koor(s) {
  s = String(s || '').trim(); if (!s) return null;
  const dm = [...s.matchAll(/(\d+(?:[.,]\d+)?)\s*°\s*(?:(\d+(?:[.,]\d+)?)\s*['′’]\s*)?(?:(\d+(?:[.,]\d+)?)\s*(?:["″”]|''))?\s*([NSEWKGDB])?/gi)];
  if (dm.length === 2) { const g = dm.map(m => { const n = x => +(x || '0').replace(',', '.'); return (n(m[1]) + n(m[2]) / 60 + n(m[3]) / 3600) * (/[SWGB]/i.test(m[4] || '') ? -1 : 1); }); return { ll: 1, a: g[0], b: g[1] }; }
  const q = (/\d\.\d/.test(s) ? s.match(/-?\d+(?:\.\d+)?/g) : s.match(/-?\d+(?:,\d+)?/g)) || [];
  let [a, b] = q.map(x => +x.replace(',', '.')); if (q.length === 1 || q.length === 0) return null;
  return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? { ll: 1, a, b } : { a, b };
}
// UTM -> enlem-boylam: utm() üzerinde Newton adımları; dilim, yakındaki bir boylamdan alınır
function utmTers(E, N0_, lo0, guney) {
  const z = Math.floor((lo0 + 180) / 6) + 1, m = z * 6 - 183; let a = (N0_ - (guney ? 1e7 : 0)) / 110900, b = m + (E - 5e5) / (111320 * Math.cos(a * Math.PI / 180));
  for (let i = 0; i < 8; i++) { const u = utm(a, b, z), [n, e] = mBoy(a), dN = N0_ - u.N, dE = E - u.E; a += dN / n; b += dE / e; }
  return { ll: 1, a, b };
}
// fotoğrafı iki noktadan oturtur: p = [{x,y (piksel), a,b (enlem, boylam)}]; sonuç: doğu = sr·x + si·y + tx, kuzey = si·x − sr·y + ty
function fotoOturt(k0, p) {
  const [f, g] = p.map(q => farkM(k0, { ll: 1, a: q.a, b: q.b })), dx = p[1].x - p[0].x, dy = -(p[1].y - p[0].y), D = dx * dx + dy * dy, X = g.x - f.x, Y = g.y - f.y; if (!(D > 100) || Math.hypot(X, Y) < .5) return null;
  const sr = (X * dx + Y * dy) / D, si = (Y * dx - X * dy) / D; return { sr, si, tx: f.x - sr * p[0].x - si * p[0].y, ty: f.y - si * p[0].x + sr * p[0].y, m: Math.hypot(sr, si) };
}
const mBoy = la => { const p = la * Math.PI / 180, w = 1 - .00669438 * Math.sin(p) ** 2; return [6335439 / w ** 1.5 * Math.PI / 180, 6378137 / Math.sqrt(w) * Math.cos(p) * Math.PI / 180]; };
// bir noktanın başlangıca göre metre farkı ve tersi
function farkM(k0, k) { if (!k0 || !k || !k0.ll !== !k.ll) return null; if (!k.ll) return { x: k.a - k0.a, y: k.b - k0.b }; const [n, e] = mBoy((k0.a + k.a) / 2); return { x: (k.b - k0.b) * e, y: (k.a - k0.a) * n }; }
function yerKoor(k0, x, y) { if (!k0) return null; if (!k0.ll) return { a: k0.a + x, b: k0.b + y }; const n = mBoy(k0.a)[0], a = k0.a + y / n; return { ll: 1, a, b: k0.b + x / mBoy((k0.a + a) / 2)[1] }; }
const koorYaz = k => !k ? '' : k.ll ? k.a.toFixed(6) + ', ' + k.b.toFixed(6) : F(k.a) + ' / ' + F(k.b);
// Kot ve eğim. z: zemin, ak: akar kot, h: hendek derinliği. Ana hat çizildiği yönde akar; tali hat ana hatta doğru akar.
// Eğim yazılıysa akar kot ondan, boşsa sabit hendek derinliğinden bulunur. Aradaki eksik zemin kotu komşulardan tahmin edilir.
function kotEgim(boru, anaBul) {
  const ara = (a, k) => a.p0[k] + (a.p1[k] - a.p0[k]) * a.t, sirali = [...boru.filter(o => o.t.sinif !== 'tali'), ...boru.filter(o => o.t.sinif === 'tali')];
  for (const { t, kol } of sirali) kol.forEach((p, ki) => {
    const ya = N0(t.yatak) / 100, der = N0(t.der), eg = N(t.egim) / 100, tali = t.sinif === 'tali'; let s = 0;
    p.forEach((q, i) => { s += i ? q.l : 0; q.s = s; q.z = q.nk.z; q.tah = 0; q.gps = !isNaN(q.z) && q.nk.zk === 'gps'; if (isNaN(q.z) && tali && q.tip === 'catal') { const a = anaBul(q.x, q.y, t.sis); if (a?.m < .3) { q.z = ara(a, 'z'); q.tah = 1; q.gps = a.p0.gps || a.p1.gps; } } });
    const b = p.filter(q => !isNaN(q.z)); p.forEach(q => { if (!isNaN(q.z)) return; const l = b.filter(k => k.s < q.s).at(-1), r = b.find(k => k.s > q.s); if (l && r) { q.z = l.z + (r.z - l.z) * (q.s - l.s) / (r.s - l.s); q.tah = 1; q.gps = l.gps || r.gps; } });
    if (tali && !isNaN(eg)) {
      const a1 = anaBul(p.at(-1).x, p.at(-1).y, t.sis), a0 = anaBul(p[0].x, p[0].y, t.sis), son = a1?.m < .3, a = son ? a1 : a0?.m < .3 ? a0 : null, k = a ? ara(a, 'ak') : NaN, sb = son ? p.at(-1).s : 0;
      p.forEach(q => { q.ak = k + eg * Math.abs(q.s - sb); }); if (a && (a.p0.gps || a.p1.gps)) p.gps = 1;
    } else if (!isNaN(eg)) { const b0 = ki === 0 && !isNaN(N(t.bak)) ? N(t.bak) : p[0].z - der + ya; p.forEach(q => { q.ak = b0 - eg * q.s; }); }
    else p.forEach(q => { q.ak = q.z - der + ya; });
    p.forEach((q, i) => { q.h = q.z - q.ak + ya; if (i) { q.zeg = (p[i - 1].z - q.z) / q.l * 100; q.beg = (p[i - 1].ak - q.ak) / q.l * 100; } });
    p.kesin = !p.gps && p.every(q => q.h > 0 && !q.gps);
  });
}
// ---- yerleşim: alana dikdörtgen nesne dizme ----
// nesne {x, y, a}: merkez ve açı (derece); en: açı yönündeki kenar, boy: ona dik kenar
const kose = (n, en, boy) => { const r = n.a * Math.PI / 180, c = Math.cos(r), q = Math.sin(r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ({ x: n.x + i * en / 2 * c - j * boy / 2 * q, y: n.y + i * en / 2 * q + j * boy / 2 * c })); };
// bir alan birden çok parçadan oluşabilir: pr aynı olan noktalar bir halkadır. Kenarın öbür ucu, halkanın içinde aranır
const sonra = (P, i) => { const j = i + 1; if (j < P.length && P[j].pr === P[i].pr) return P[j]; while (i > 0 && P[i - 1].pr === P[i].pr) i--; return P[i]; };
const alanHes = P => P.length > 2 ? Math.abs(P.reduce((s, q, i) => { const w = sonra(P, i); return s + q.x * w.y - w.x * q.y; }, 0)) / 2 : 0;
// nesnenin kendi ölçüsü yoksa alanınki geçerlidir
const nesOl = (t, n) => ({ ad: n.ad || t.nesne || 'Nesne', en: n.en || N0(t.en), boy: n.boy || N0(t.boy) });
const icinde = (p, P) => { let i = false; P.forEach((a, k) => { const b = sonra(P, k); if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) i = !i; }); return i; };
const kes2 = (a, b, c, d) => { const f = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x), e = 1e-9, x = f(a, b, c), y = f(a, b, d), z = f(c, d, a), w = f(c, d, b); return ((x > e && y < -e) || (x < -e && y > e)) && ((z > e && w < -e) || (z < -e && w > e)); };
function cokMesafe(A, B) { // iki dışbükey dörtgenin arası; üst üsteyse 0
  if (icinde(A[0], B) || icinde(B[0], A)) return 0; let m = Infinity;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { const a = A[i], b = A[(i + 1) % A.length], c = B[j], d = B[(j + 1) % B.length]; if (kes2(a, b, c, d)) return 0; m = Math.min(m, izdusum(a.x, a.y, c, d).m, izdusum(c.x, c.y, a, b).m); }
  return m;
}
// kuralı bozan nesnelerin sıra numaraları: alan dışına taşan, kenara yakın duran, komşusuna ne değen ne de yeterince uzak olan
function yerBozuk(nes, en, boy, ara, kenar, P) {
  const E1 = n => n.en || en, B1 = n => n.boy || boy, K = nes.map(n => kose(n, E1(n), B1(n))), kotu = new Set(), yc = nes.map(n => Math.hypot(E1(n), B1(n)) / 2);
  nes.forEach((n, i) => {
    if (P.length > 2) { const ic = K[i].every(k => { let m = Infinity; P.forEach((a, j) => { m = Math.min(m, izdusum(k.x, k.y, a, sonra(P, j)).m); }); return icinde(k, P) ? m > kenar - .02 : m < .02 && kenar < .02; }) && P.every(p => { const r = -n.a * Math.PI / 180, dx = p.x - n.x, dy = p.y - n.y, u = dx * Math.cos(r) - dy * Math.sin(r), v = dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(u) > E1(n) / 2 + kenar - .02 || Math.abs(v) > B1(n) / 2 + kenar - .02; }); if (!ic && biner(kose(n, E1(n) - .04, B1(n) - .04), P)) kotu.add(i); }
    for (let j = 0; j < i; j++) if ((n.kat || 0) === (nes[j].kat || 0) && Math.hypot(n.x - nes[j].x, n.y - nes[j].y) < yc[i] + yc[j] + ara && (() => { const m = cokMesafe(K[i], K[j]); return m < .02 ? kotuUst(n, nes[j], en, boy) : m < ara - .02; })()) { kotu.add(i); kotu.add(j); }
  });
  return kotu;
}
// nesne alan sınırının üstünde mi (bir kısmı içeride, bir kısmı dışarıda)
const biner = (K, P) => { const a = K.filter(k => icinde(k, P)).length; return (a > 0 && a < 4) || P.some(p => icinde(p, K)) || K.some((k, i) => P.some((p, j) => kes2(k, K[(i + 1) % 4], p, sonra(P, j)))); };
// sıfıra sıfır değme her zaman serbest, üst üste binme değil
const kotuUst = (a, b, en, boy) => cokMesafe(kose(a, (a.en || en) - .04, (a.boy || boy) - .04), kose(b, (b.en || en) - .04, (b.boy || boy) - .04)) === 0;
// Otomatik dizme. Her açıda alan sıralara bölünür, sıralar iki yönden biriyle doldurulur; en çok adet veren düzen seçilir.
function yerDoldur(P, en, boy, ara, kenar, aci) {
  if (P.length < 3 || !(en > 0) || !(boy > 0) || !(ara >= 0) || !(kenar >= 0)) return [];
  const acilar = isNaN(aci) ? [...new Set(P.map((a, i) => { const b = sonra(P, i); return { l: Math.hypot(b.x - a.x, b.y - a.y), a: Math.round((((Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI) % 90) + 90) % 90 * 100) / 100 }; }).sort((a, b) => b.l - a.l).slice(0, 8).map(q => q.a).concat(0))] : [aci];
  let iyi = [];
  for (const A of acilar) {
    const r = A * Math.PI / 180, c = Math.cos(r), q = Math.sin(r), T = P.map(p => ({ x: p.x * c + p.y * q, y: -p.x * q + p.y * c, pr: p.pr })), y0 = Math.min(...T.map(p => p.y)), y1 = Math.max(...T.map(p => p.y));
    // bir sırada boş kalan x aralıkları: sırayı kesen kenarların gölgesi çıkarılır
    const bosluk = (a, b) => { const e = 1e-4, L = []; T.forEach((p, i) => { const s = sonra(T, i), lo = Math.min(p.y, s.y), hi = Math.max(p.y, s.y); if (hi <= a + e || lo >= b - e) return; const X = y => hi - lo < 1e-9 ? p.x : p.x + (s.x - p.x) * (y - p.y) / (s.y - p.y), u = hi - lo < 1e-9 ? [p.x, s.x] : [X(Math.max(lo, a + e)), X(Math.min(hi, b - e))]; L.push([Math.min(...u), Math.max(...u)]); }); L.sort((m, n) => m[0] - n[0]); const G = []; let son = L[0]?.[1]; for (let i = 1; i < L.length; i++) { if (L[i][0] > son + 1e-6 && icinde({ x: (son + L[i][0]) / 2, y: (a + b) / 2 + 1.3e-5 }, T)) G.push([son, L[i][0]]); son = Math.max(son, L[i][1]); } return G; };
    const TOL = .008, sira = (y, w, h, d) => { const N1 = []; if (y - kenar < y0 - TOL || y + h + kenar > y1 + TOL) return N1; for (const [a, b] of bosluk(y - kenar + TOL, y + h + kenar - TOL)) { const n = Math.floor((b - a - 2 * kenar + ara + 2 * TOL) / (w + ara)); for (let i = 0; i < n; i++) N1.push([a + kenar + w / 2 + i * (w + ara), y + h / 2, d]); } return N1; };
    const tur = Math.abs(en - boy) < 1e-6 ? [[en, boy, 0]] : [[en, boy, 0], [boy, en, 90]], dene = l => { if (l.length > iyi.length) iyi = l.map(([x, y, d]) => ({ x: x * c - y * q, y: x * q + y * c, a: A + d })); };
    // tam oturan düzenler: önce m sıra bir yön, kalanı öbür yön
    const t0 = y0 + kenar; for (const [a, b] of tur.length > 1 ? [[0, 1], [1, 0]] : [[0, 0]]) for (let m = 0; m < 60; m++) { let y = t0, l = []; for (let i = 0; i < m; i++) { l.push(...sira(y, ...tur[a])); y += tur[a][1] + ara; } if (y > y1) break; while (y < y1) { l.push(...sira(y, ...tur[b])); y += tur[b][1] + ara; } dene(l); }
    // eğri ve girintili alan: sıranın başlayacağı yer serbest
    const H = y1 - y0, st = Math.max(.1, H / 300), n = Math.floor(H / st), en1 = new Array(n + 2).fill(0), ne = new Array(n + 2), S1 = [];
    for (let i = n; i >= 0; i--) { en1[i] = en1[i + 1]; ne[i] = null; for (const t of tur) { const l = sira(y0 + i * st, ...t); if (!l.length) continue; const j = Math.min(n + 1, i + Math.ceil((t[1] + ara) / st - 1e-6)), v = l.length + en1[j]; if (v > en1[i]) { en1[i] = v; ne[i] = [l, j]; } } }
    for (let i = 0; i <= n;) if (ne[i]) { S1.push(...ne[i][0]); i = ne[i][1]; } else i++; dene(S1);
  }
  return iyi;
}
// parmakla sürüklenen nesneyi komşuya tam aralıkla ve alan kenarına hizalar
function yerYapis(n, digerleri, en, boy, ara, kenar, P, esik) {
  const r = n.a * Math.PI / 180, c = Math.cos(r), q = Math.sin(r), U = p => p.x * c + p.y * q, W = p => -p.x * q + p.y * c, u = U(n), w = W(n); let du = esik, dw = esik, U1 = u, W1 = w; const du1 = v => { if (Math.abs(v - u) < du) { du = Math.abs(v - u); U1 = v; } }, dw1 = v => { if (Math.abs(v - w) < dw) { dw = Math.abs(v - w); W1 = v; } };
  for (const o of digerleri) { const f = (((o.a - n.a) % 180) + 180) % 180, dik = Math.abs(f - 90) < 1; if (!dik && f > 1 && f < 179) continue; const oe = o.en || en, ob = o.boy || boy, hu = (dik ? ob : oe) / 2, hw = (dik ? oe : ob) / 2, ou = U(o), ow = W(o); if (Math.abs(ow - w) < hw + boy / 2 + ara + esik) { du1(ou + hu + en / 2 + ara); du1(ou - hu - en / 2 - ara); du1(ou + hu - en / 2); du1(ou - hu + en / 2); } if (Math.abs(ou - u) < hu + en / 2 + ara + esik) { dw1(ow + hw + boy / 2 + ara); dw1(ow - hw - boy / 2 - ara); dw1(ow + hw - boy / 2); dw1(ow - hw + boy / 2); } }
  P.forEach((a, i) => { const b = sonra(P, i), ua = U(a), ub = U(b), wa = W(a), wb = W(b), l = Math.hypot(ub - ua, wb - wa); if (l < 1) return; if (Math.abs(ub - ua) / l < .02) { const m = (ua + ub) / 2; du1(m + (u > m ? 1 : -1) * (en / 2 + kenar)); } if (Math.abs(wb - wa) / l < .02) { const m = (wa + wb) / 2; dw1(m + (w > m ? 1 : -1) * (boy / 2 + kenar)); } });
  return { ...n, x: U1 * c - W1 * q, y: U1 * q + W1 * c };
}
// alanların dış çizgisini birleştirir. Birbirine değen kenarlar arasındaki santimlik farklar önce kapatılır.
// Sonuç: halkalar [{x, y, pr}]; tek halka kalırsa pr yazılmaz
function alanBirlestir(PL, birles) {
  const TOL = .03, L = PL.map(P => P.map(p => ({ ...p }))); // her P: {x, y, pr} listesi
  for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) if (i !== j) for (const p of L[i]) { // köşe öbür alanın köşesine
    const q = L[j].find(q => Math.hypot(q.x - p.x, q.y - p.y) < TOL); if (q && j < i) { p.x = q.x; p.y = q.y; } }
  for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) if (i !== j) for (const p of L[i]) { // köşe öbür alanın kenarına: kenara aynı nokta eklenir
    if (L[j].some(q => q.x === p.x && q.y === p.y)) continue; for (let k = 0; k < L[j].length; k++) { const a = L[j][k], b = sonra(L[j], k), z = izdusum(p.x, p.y, a, b); if (z.m < TOL && z.t > 0 && z.t < 1) { L[j].splice(k + 1, 0, { x: p.x, y: p.y, pr: a.pr }); break; } } }
  const halka = P => { const M = []; P.forEach((p, i) => { if (!i || P[i - 1].pr !== p.pr) M.push([]); M.at(-1).push([p.x, p.y]); }); return M; };
  const isr = h => h.reduce((s, a, i) => { const b = h[(i + 1) % h.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  const cok = P => { const M = halka(P); return M.length < 2 ? [M] : birles.xor(...M.map(h => [h])); }; // parçalı alan: çift-tek kuralıyla
  let R = birles.union(...L.map(cok)).flatMap(p => p.map((h, i) => ({ h: h.slice(0, -1), dis: !i }))).filter(q => Math.abs(isr(q.h)) > .05);
  R = R.map(({ h, dis }) => { let d = true; while (d && h.length > 3) { d = false; for (let i = 0; i < h.length; i++) { const a = h[(i + h.length - 1) % h.length], b = h[(i + 1) % h.length], p = h[i]; if (izdusum(p[0], p[1], { x: a[0], y: a[1] }, { x: b[0], y: b[1] }).m < .02) { h = h.filter((_, k) => k !== i); d = true; break; } } } return isr(h) > 0 === dis ? h : h.reverse(); });
  return R.flatMap((h, i) => h.map(([x, y]) => R.length > 1 ? { x, y, pr: i + 1 } : { x, y }));
}
// parmak çizgisini sadeleştirir (Douglas-Peucker)
function sade(p, t) { if (p.length < 3) return p; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = izdusum(p[i].x, p[i].y, p[0], p.at(-1)).m; if (d > m) { m = d; k = i; } } return m > t ? [...sade(p.slice(0, k + 1), t).slice(0, -1), ...sade(p.slice(k), t)] : [p[0], p.at(-1)]; }
// Güzergâh: noktalar satır sırasıyla hatlara bağlıdır; aynı yerdeki noktalar (ortak menhol) bir kez sayılır
function guzHesap(d) {
  const nok = new Map(), say = {}, L = new Map(), k0 = koor(d.k0);
  const ekle = (grup, ad, mik, bir) => { if (!(mik > 1e-9)) return; const k = ad + '|' + bir, o = L.get(k) || { k, grup, ad, bir, mik: 0 }; o.mik += mik; L.set(k, o); };
  const BK = 'Boru ve kablo', MN = 'Menhol ve parçalar', KZ = 'Kazı ve dolgu', UY = 'Üst yapı', YR = 'Yerleşim', uyari = []; let kazi = 0, geri = 0, bant = 0;
  for (const r of d.rows) { const k = r.x + '|' + r.y, p = nok.get(k); if (!p) nok.set(k, { x: N(r.x), y: N(r.y), n: r.n, tip: r.tip, id: r.id, h: r.h, z: N(r.z), zk: r.zk, ze: r.ze, ...(r.nesne ? { nesne: r.nesne, en: r.en, boy: r.boy, a: r.a || 0 } : {}) }); else { if (p.tip === 'nokta') { p.tip = r.tip; if (r.nesne) Object.assign(p, { nesne: r.nesne, en: r.en, boy: r.boy, a: r.a || 0, n: r.n }); } if (isNaN(p.z) && !isNaN(N(r.z))) Object.assign(p, { z: N(r.z), zk: r.zk, ze: r.ze }); } }
  const parca = new Map(), ozet = { ana: 0, tali: 0, kol: 0 }; // aynı cins, çap ve boydaki borular birlikte kesilir
  const hatlar = d.hatlar.map(t => {
    const kol = []; let sonKl; d.rows.filter(r => r.h === t.id).forEach(r => { const q = { x: N(r.x), y: N(r.y), n: r.n, id: r.id, pr: r.pr, tip: nok.get(r.x + '|' + r.y).tip, nk: nok.get(r.x + '|' + r.y) }; if (!kol.length || (t.tur !== 'alan' && t.tur !== 'yer' && (r.kl || '') !== sonKl)) kol.push([]); sonKl = r.kl || ''; kol.at(-1).push(q); });
    const p = kol.flat(), o = { t, p, kol, L: 0, A: NaN };
    kol.forEach(p => p.forEach((q, i) => { if (i) { q.l = Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y); o.L += q.l; } }));
    return o;
  });
  const boru = hatlar.filter(o => o.t.tur === 'boru'), analar = boru.filter(o => o.t.sinif !== 'tali'), catal = [...nok.values()].filter(q => q.tip === 'catal');
  // çatalın oturduğu ana hat
  const anaBul = (x, y, s) => { let e = null; for (const o of analar) if (!s || !o.t.sis || o.t.sis === s) for (const p of o.kol) for (let i = 1; i < p.length; i++) { const z = izdusum(x, y, p[i - 1], p[i]); if (!e || z.m < e.m) e = { ...z, o, p0: p[i - 1], p1: p[i] }; } return e; };
  kotEgim(boru, anaBul); const gpsN = [...nok.values()].filter(q => q.zk === 'gps' && !isNaN(q.z)); if (gpsN.length) uyari.push(`${gpsN.length} noktanın kotu GPS'ten, hata ±${F(Math.max(...gpsN.map(q => N0(q.ze) || 5)), 0)} m olabilir. Bu kotlar eğim ve kazı hesabı için yeterli değil, yalnız fikir verir. Kesin hesap için nivo kotunu yaz.`);
  hatlar.forEach(o => {
    const { t, p, kol } = o;
    if (t.tur === 'yer') {
      o.A = alanHes(p); o.nes = t.nes || [];
      o.bozuk = yerBozuk(o.nes, N0(t.en), N0(t.boy), 0, 0, p); o.tur = new Map(); // tür tür adet
      for (const n of o.nes) { const q = nesOl(t, n), ad = n.en ? `${q.ad} ${String(q.en).replace('.', ',')}×${String(q.boy).replace('.', ',')} m` : `${q.ad} ${t.en}×${t.boy} m`; o.tur.set(ad, (o.tur.get(ad) || 0) + 1); }
      for (const [ad, n] of o.tur) ekle(YR, ad, n, 'adet');
      return o;
    }
    if (t.tur === 'alan') {
      if (p.length > 2) { o.A = Math.abs(p.reduce((s, q, i) => { const w = p[(i + 1) % p.length]; return s + q.x * w.y - w.x * q.y; }, 0)) / 2; const v = o.A * N0(t.kal) / 100;
        if (t.mal === 'asfalt') ekle(UY, `Asfalt (${t.kal} cm)`, v * N0(t.yog), 'ton'); else if (t.mal === 'kazi') kazi += v; else ekle(t.mal === 'dolgu' ? KZ : UY, HTIP[t.mal] + (t.mal === 'dolgu' ? ' malzemesi' : ` (${t.kal} cm)`), v, 'm³'); }
      return o;
    }
    if (!(o.L > 0)) return o; if (t.kanal) ekle(BK, `Kablo kanalı ${t.en}×${t.der} m`, o.L, 'm');
    bant += o.L; const kollar = kol.filter(p => p.length > 1);
    if (t.tur === 'boru') {
      const tali = t.sinif === 'tali', boylar = boyOku(t.boy), ad = `${t.cins || 'Boru'} Ø${t.cap}`, pk = ad + '|' + boylar.join(';'), P = parca.get(pk) || { ad, boylar, l: [], hat: new Map() }; parca.set(pk, P);
      ozet[tali ? 'tali' : 'ana'] += o.L; if (tali) ozet.kol += kollar.length; if (!boylar.length) uyari.push(`${t.ad}: boru boyunu yaz.`); o.parca = [];
      for (const p of kollar) {
        const r = boruHesap({ mod: 'derinlik', ...t, sev: t.sev || '0', kabar: '0', rows: p.map((q, i) => ({ n: q.n, h: p.kesin ? q.h : t.der, l: i ? q.l : '' })) });
        ekle(KZ, 'Yatak ve gömlek kumu', r.t.gomlek, 'm³'); kazi += r.t.kazi; geri += r.t.geri; uyari.push(...r.uyari.map(u => t.ad + ': ' + u.replace(/^.*?: /, '')));
        let l = 0; const kes = () => { if (l > 0) o.parca.push(l); l = 0; };
        for (let i = 1; i < p.length; i++) {
          // ana hat, üstündeki çatallarda kesilir
          const c = tali || (t.sis || d.sistem) === 'temiz' ? [] : catal.map(q => izdusum(q.x, q.y, p[i - 1], p[i])).filter(z => z.m < .3 && z.t * p[i].l > .02 && (1 - z.t) * p[i].l > .02).map(z => z.t).sort((a, b) => a - b); let t0 = 0; for (const z of c) { l += (z - t0) * p[i].l; kes(); t0 = z; } l += (1 - t0) * p[i].l;
          if (i === p.length - 1) { kes(); break; }
          let f = 0; { const a = Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x), b = Math.atan2(p[i + 1].y - p[i].y, p[i + 1].x - p[i].x); f = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) * 180 / Math.PI; }
          if (['nokta', 'catal', 'bina'].includes(p[i].tip) && f > 8) { ekle(MN, `Dirsek Ø${t.cap}`, 1, 'adet'); kes(); } else if (p[i].tip !== 'nokta' && !((t.sis || d.sistem) === 'temiz' && p[i].tip === 'catal')) kes();
        }
        if (tali) for (const q of [p[0], p.at(-1)]) if (q.tip === 'catal') { const a = anaBul(q.x, q.y, t.sis); const ca = (t.sis || d.sistem) === 'temiz' ? 'Priz kolye' : 'Çatal (Y)'; if (a?.m < .3) ekle(MN, `${ca} Ø${a.o.t.cap}/${t.cap}`, 1, 'adet'); else { ekle(MN, `${ca} Ø?/${t.cap}`, 1, 'adet'); uyari.push(`${q.n}: ana hattın üstünde değil, yerini kontrol et.`); } }
      }
      P.l.push(...o.parca);
    } else {
      const ad = t.adet === '' ? 1 : N0(t.adet), m = (o.L + 2 * N0(t.pay) * kollar.length) * ad * (1 + N0(t.fire) / 100), hv = o.L * N0(t.en) * N0(t.der), kv = Math.min(hv, o.L * N0(t.en) * N0(t.kum) / 100);
      ekle(BK, 'Kablo ' + (t.tip || 'tipi yazılmamış'), m, 'm'); if (N0(t.makara)) o.adet = Math.ceil(m / N0(t.makara) - 1e-9);
      ekle(BK, `Koruma borusu Ø${t.kcap || '110'}`, o.L * N0(t.koruma) * (1 + N0(t.fire) / 100), 'm'); ekle(KZ, 'Kablo kumu', kv, 'm³'); kazi += hv; geri += hv - kv;
    }
  });
  { // farklı alanlardaki nesneler de üst üste binmemeli
    const T = hatlar.filter(o => o.nes?.length).map(o => ({ o, l: o.nes.map(n => { const q = nesOl(o.t, n); return { n, q, c: Math.hypot(q.en, q.boy) / 2 }; }) })), K1 = a => a.k ||= kose(a.n, a.q.en - .04, a.q.boy - .04);
    for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) { const A = T[i], B = T[j]; A.l.forEach((a, k) => B.l.forEach((b, l) => { const cap = a.c + b.c; if ((a.n.kat || 0) === (b.n.kat || 0) && Math.abs(a.n.x - b.n.x) < cap && Math.abs(a.n.y - b.n.y) < cap && cokMesafe(K1(a), K1(b)) === 0) { A.o.bozuk.add(k); B.o.bozuk.add(l); } })); }
    for (const { o } of T) if (o.bozuk.size) uyari.push(`${o.t.ad}: ${o.bozuk.size} nesne aynı katta çakışıyor veya alandan taşıyor, haritada kırmızı görünür.`);
  }
  for (const P of parca.values()) {
    if (!P.boylar.length) { ekle(BK, P.ad + ' boru', P.l.reduce((a, b) => a + b, 0), 'm'); continue; }
    const c = boruKesim(P.l, P.boylar, d.artik !== 'hayir'); let ilk = 1; P.kesim = c;
    [...c.say].sort((a, b) => b[0] - a[0]).forEach(([b, n]) => { const ad = `${P.ad} boru, ${String(b).replace('.', ',')} m boy`; ekle(BK, ad, Math.ceil(n * (1 + N0(d.yedek) / 100) - 1e-9), 'adet'); const q = L.get(ad + '|adet'); if (ilk) { q.m = (q.m || 0) + c.net; q.artan = (q.artan || 0) + c.artan; } ilk = 0; });
  }
  for (const p of nok.values()) { say[p.tip] = (say[p.tip] || 0) + 1; if (p.nesne) ekle(YR, `${p.nesne} ${String(p.en).replace('.', ',')}×${String(p.boy).replace('.', ',')} m`, 1, 'adet'); }
  const m = say.menhol || 0, c = N0(d.men), md = N0(d.mder), tb = N0(d.mtab) / 100;
  if (m) { const pit = c * c * md, be = c * c * Math.min(tb, md); ekle(MN, 'Menhol', m, 'adet'); ekle(MN, 'Menhol kapağı ve çerçevesi', m, 'adet'); ekle(MN, 'Menhol taban betonu', m * be, 'm³'); kazi += m * pit; geri += m * Math.max(0, pit - be - Math.PI * N0(d.mdis) ** 2 / 4 * Math.max(0, md - tb)); }
  for (const [k, a] of [['toplama', 'Toplama noktası'], ['ek', 'Ek odası'], ['handhole', 'Handhole'], ['direk', 'Direk'], ['vana', 'Vana'], ['pano', 'Pano']]) ekle(MN, a, say[k] || 0, 'adet');
  ekle(BK, 'İkaz bandı', bant * 1.05, 'm'); ekle(KZ, 'Kazı', kazi, 'm³'); ekle(KZ, 'Geri dolgu (kazıdan)', geri, 'm³'); ekle(KZ, 'Taşınacak fazla (kabarmış)', (kazi - geri) * (1 + N0(d.kabar) / 100), 'm³');
  const sira = [YR, BK, MN, KZ, UY], kesif = [...L.values()].sort((a, b) => sira.indexOf(a.grup) - sira.indexOf(b.grup) || !a.m - !b.m);
  let tutar = 0, fiyatsiz = 0; kesif.forEach(q => { const f = N(d.fiyat?.[q.k]); if (isNaN(f)) fiyatsiz++; else tutar += q.tut = f * q.mik; });
  return { hatlar, ozet, anaBul, nok: [...nok.values()], say, kesif, tutar, fiyatsiz, uyari: [...new Set(uyari)], k0 };
}
// ---- kablo kesiti: akım taşıma IEC 60364-5-52 B.52.4 ve B.52.5 (yüklü 3 iletken; toprak: D1, 20 °C, hava: E, 30 °C), sıcaklık çarpanı B.52.14 ve B.52.15 ----
const KSIT = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
const KCINS = {
  NYY: { ad: 'NYY, bakır', ro: .0225, toprak: [24, 30, 38, 50, 64, 82, 98, 116, 143, 169, 192, 217, 243, 280], hava: [25, 34, 43, 60, 80, 101, 126, 153, 196, 238, 276, 319, 364, 430], kt: .89, kh: .79 },
  YXV: { ad: 'YXV (XLPE), bakır', ro: .0225, toprak: [28, 36, 44, 58, 75, 96, 115, 135, 167, 197, 223, 251, 281, 324], hava: [32, 42, 54, 75, 100, 127, 158, 192, 246, 298, 346, 399, 456, 538], kt: .93, kh: .87 },
  NAYY: { ad: 'NAYY, alüminyum', ro: .036, enaz: 16, toprak: [18.5, 24, 30, 39, 50, 64, 77, 91, 112, 132, 150, 169, 190, 218], hava: [19.5, 26, 33, 46, 61, 78, 96, 117, 150, 183, 212, 245, 280, 330], kt: .89, kh: .79 }
}, KSALTER = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600], KPAR = [1, 1, .75, .65, .6];
// seçilebilecek kesitler, küçükten büyüğe; 240 yetmezse 2-4 kablo yan yana
const kesitler = (cins, dos) => { const c = KCINS[cins] || KCINS.NYY, k = dos === 'hava' ? c.kh : c.kt, T = dos === 'hava' ? c.hava : c.toprak, L = []; KSIT.forEach((S, i) => { if (S >= (c.enaz || 0)) for (let n = 1; n < 5; n++) if (n === 1 || S >= 95) L.push({ n, S, Iz: T[i] * k * n * KPAR[n] }); }); return L.sort((a, b) => a.n * a.S - b.n * b.S || a.n - b.n); };
const kesitAd = (q, faz) => `${q.n > 1 ? q.n + ' adet ' : ''}${faz === 1 ? 3 : 4}×${String(q.S).replace('.', ',')}`;
// kablolar kaynaktan yüke doğru yönlüdür (ilk nokta besler). Her kablonun akımı, ucundaki yük ile oradan çıkan kabloların toplamıdır; gerilim düşümü kaynaktan başlayıp toplanır
function elkHes(d) {
  const ln = r => r.x + '|' + r.y, K = new Map(), giren = new Map(), cikan = new Map(), lim = N(d.gd) > 0 ? N(d.gd) : 5;
  for (const t of d.hatlar) if (t.el) { const P = d.rows.filter(r => r.h === t.id); if (P.length < 2) continue; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(N(P[i].x) - N(P[i - 1].x), N(P[i].y) - N(P[i - 1].y)); const q = { t, a: P[0], b: P.at(-1), L, el: t.el }; K.set(t.id, q); if (!giren.has(ln(q.b))) giren.set(ln(q.b), q); if (!cikan.has(ln(q.a))) cikan.set(ln(q.a), []); cikan.get(ln(q.a)).push(q); }
  const ust = q => { const u = giren.get(ln(q.a)); return u === q ? null : u; }, yol = q => { const l = []; for (let u = q; u && !l.includes(u); u = ust(u)) l.push(u); return l; };
  const yuk = (q, g = new Set()) => { if (q.P !== undefined) return q.P; if (g.has(q)) return 0; g.add(q); q.Po = N0(q.el.kon) * N0(q.el.kw) * (N(q.el.es) >= 0 ? N(q.el.es) : 100) / 100; return q.P = q.Po + (cikan.get(ln(q.b)) || []).reduce((s, w) => s + yuk(w, g), 0); };
  for (const q of K.values()) {
    yuk(q); const e = q.el, faz = +e.faz === 1 ? 1 : 3, cos = N(e.cos) > 0 && N(e.cos) <= 1 ? N(e.cos) : .9; Object.assign(q, { faz, cos, ro: (KCINS[e.cins] || KCINS.NYY).ro, Ib: q.P * 1000 / (faz === 1 ? 230 * cos : Math.sqrt(3) * 400 * cos) });
    q.In = KSALTER.find(v => v >= q.Ib) || Math.ceil(q.Ib); q.C = kesitler(e.cins, e.dos); const m = /^(\d)x([\d.]+)$/.exec(e.elle || ''); q.elle = m ? q.C.find(c => c.n === +m[1] && c.S === +m[2]) : null; q.i = q.elle ? q.C.indexOf(q.elle) : q.C.findIndex(c => c.Iz >= q.In); if (q.i < 0) { q.i = q.C.length - 1; q.yet = 1; }
  }
  const du = (q, c = q.C[q.i]) => (q.faz === 1 ? 2 / 230 : Math.sqrt(3) / 400) * q.Ib * q.L * (q.ro * q.cos / c.S + .00008 * Math.sqrt(1 - q.cos ** 2)) / c.n * 100, top = q => yol(q).reduce((s, w) => s + du(w), 0);
  // sınırı en çok aşan uçtan başla; o yolda, eklenen kesite göre en çok kazandıran kabloyu bir boy büyüt
  for (let g = 0; g < 4000; g++) { let k = null, m = lim + 1e-9; for (const q of K.values()) if (!q.dur) { const u = top(q); if (u > m) { m = u; k = q; } } if (!k) break; let en = null; for (const w of yol(k)) if (!w.elle) { const j = w.C.findIndex((c, i) => i > w.i && c.Iz >= w.In && c.n * c.S > w.C[w.i].n * w.C[w.i].S && du(w, c) < du(w) - 1e-9); if (j < 0) continue; const c = w.C[j], s = w.C[w.i], kz = (du(w) - du(w, c)) / ((c.n * c.S - s.n * s.S) * Math.max(w.L, .1)); if (!en || kz > en.kz) en = { w, j, kz }; } if (en) en.w.i = en.j; else k.dur = 1; }
  for (const q of K.values()) { const c = q.C[q.i]; Object.assign(q, { n: c.n, S: c.S, Iz: c.Iz, du: du(q), duT: top(q), ad: `${q.a.n} → ${q.b.n}`, tip: kesitAd({ n: 1, S: c.S }, q.faz) + ' ' + (KCINS[q.el.cins] ? q.el.cins : 'NYY'), uy: [] }); if (c.Iz < q.In - 1e-9) q.uy.push(q.elle ? 'seçtiğin kesit bu akıma küçük' : 'bu akıma yeten kablo yok, yükü böl'); if (q.duT > lim + 1e-9) q.uy.push(`gerilim düşümü %${String(lim).replace('.', ',')} sınırını aşıyor`); if (!q.P) q.uy.push('ucunda henüz yük yok'); }
  for (const q of K.values()) delete q.C;
  return { K, lim, giren, cikan };
}
// ---- kapı ve pencere: yüzler 0 güney, 1 doğu, 2 kuzey, 3 batı (nesne dönmemişken); n.kp ön yüzün hangi yanda durduğu ----
const KAPI0 = [{ y: 0, t: 'k', o: .164, g: .9, h: 2.05, b: 0 }, { y: 0, t: 'p', o: .436, g: 1.1, h: .95, b: 1 }, { y: 0, t: 'p', o: .75, g: 1.1, h: .95, b: 1 }];
// yönü seçilmemiş nesnede ön yüz, uzun kenarlardan güneye bakanı
const kapiOto = (en, boy, a) => { const r = a * Math.PI / 180; return boy >= en ? (Math.sin(r) < -1e-9 ? 1 : 3) : (Math.cos(r) > 0 ? 0 : 2); };
const kapiYan = (n, en, boy) => n.kp ?? kapiOto(en, boy, n.a);
// istenen pusula açısına (yüzün baktığı yön, derece) en yakın yan
const kapiYon = (aci, a, f = 0) => (((Math.round((aci - a + 90) / 90) - f) % 4) + 4) % 4;
// her yanda ne var: { t, u0, u1 (dışarıdan bakınca soldan m), z0, z1 }. Kısa yüze sığmayan parça çizilmez, önce kapılar yerleşir
function kapiYerles(duz, en, boy, h, kp) {
  const Y = [[], [], [], []];
  for (const q of [...duz].sort((a, b) => (a.t === 'k' ? 0 : 1) - (b.t === 'k' ? 0 : 1))) { const i = (q.y + kp) % 4, L = i % 2 ? boy : en, u0 = Math.max(0, Math.min(L - q.g, q.o * L - q.g / 2)), z0 = q.b, z1 = Math.min(q.b + q.h, h - .02), k = { t: q.t, u0, u1: u0 + q.g, z0, z1 }; if (q.g > L + .001 || z1 - z0 < .15 || Y[i].some(m => m.u0 < k.u1 - .01 && m.u1 > k.u0 + .01 && m.z0 < z1 - .01 && m.z1 > z0 + .01)) continue; Y[i].push(k); }
  return Y;
}
if (typeof module !== 'undefined') module.exports = { elkHes, kesitler, KAPI0, kapiOto, kapiYan, kapiYon, kapiYerles, alanBirlestir, alanHes, nesOl, sonra, icinde, kose, yerBozuk, yerDoldur, yerYapis, sade, N, F, boyOku, boruKesim, boruHesap, kabloHesap, hacimHesap, kotHesap, planHesap, egri, bakis, yerNokta, utm, utmTers, fotoOturt, koor, farkM, yerKoor, guzHesap };
