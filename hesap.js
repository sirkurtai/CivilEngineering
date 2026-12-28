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
    p.forEach((q, i) => { s += i ? q.l : 0; q.s = s; q.z = q.nk.z; q.tah = 0; q.gps = !isNaN(q.z) && q.nk.zk === 'gps'; if (isNaN(q.z) && tali && q.tip === 'catal') { const a = anaBul(q.x, q.y); if (a?.m < .3) { q.z = ara(a, 'z'); q.tah = 1; q.gps = a.p0.gps || a.p1.gps; } } });
    const b = p.filter(q => !isNaN(q.z)); p.forEach(q => { if (!isNaN(q.z)) return; const l = b.filter(k => k.s < q.s).at(-1), r = b.find(k => k.s > q.s); if (l && r) { q.z = l.z + (r.z - l.z) * (q.s - l.s) / (r.s - l.s); q.tah = 1; q.gps = l.gps || r.gps; } });
    if (tali && !isNaN(eg)) {
      const a1 = anaBul(p.at(-1).x, p.at(-1).y), a0 = anaBul(p[0].x, p[0].y), son = a1?.m < .3, a = son ? a1 : a0?.m < .3 ? a0 : null, k = a ? ara(a, 'ak') : NaN, sb = son ? p.at(-1).s : 0;
      p.forEach(q => { q.ak = k + eg * Math.abs(q.s - sb); }); if (a && (a.p0.gps || a.p1.gps)) p.gps = 1;
    } else if (!isNaN(eg)) { const b0 = ki === 0 && !isNaN(N(t.bak)) ? N(t.bak) : p[0].z - der + ya; p.forEach(q => { q.ak = b0 - eg * q.s; }); }
    else p.forEach(q => { q.ak = q.z - der + ya; });
    p.forEach((q, i) => { q.h = q.z - q.ak + ya; if (i) { q.zeg = (p[i - 1].z - q.z) / q.l * 100; q.beg = (p[i - 1].ak - q.ak) / q.l * 100; } });
    p.kesin = !p.gps && p.every(q => q.h > 0 && !q.gps);
  });
}
// Güzergâh: noktalar satır sırasıyla hatlara bağlıdır; aynı yerdeki noktalar (ortak menhol) bir kez sayılır
function guzHesap(d) {
  const nok = new Map(), say = {}, L = new Map(), k0 = koor(d.k0);
  const ekle = (grup, ad, mik, bir) => { if (!(mik > 1e-9)) return; const k = ad + '|' + bir, o = L.get(k) || { k, grup, ad, bir, mik: 0 }; o.mik += mik; L.set(k, o); };
  const BK = 'Boru ve kablo', MN = 'Menhol ve parçalar', KZ = 'Kazı ve dolgu', UY = 'Üst yapı', uyari = []; let kazi = 0, geri = 0, bant = 0;
  for (const r of d.rows) { const k = r.x + '|' + r.y, p = nok.get(k); if (!p) nok.set(k, { x: N(r.x), y: N(r.y), n: r.n, tip: r.tip, id: r.id, z: N(r.z), zk: r.zk, ze: r.ze }); else { if (p.tip === 'nokta') p.tip = r.tip; if (isNaN(p.z) && !isNaN(N(r.z))) Object.assign(p, { z: N(r.z), zk: r.zk, ze: r.ze }); } }
  const parca = new Map(), ozet = { ana: 0, tali: 0, kol: 0 }; // aynı cins, çap ve boydaki borular birlikte kesilir
  const hatlar = d.hatlar.map(t => {
    const kol = []; let sonKl; d.rows.filter(r => r.h === t.id).forEach(r => { const q = { x: N(r.x), y: N(r.y), n: r.n, id: r.id, tip: nok.get(r.x + '|' + r.y).tip, nk: nok.get(r.x + '|' + r.y) }; if (!kol.length || (t.tur !== 'alan' && (r.kl || '') !== sonKl)) kol.push([]); sonKl = r.kl || ''; kol.at(-1).push(q); });
    const p = kol.flat(), o = { t, p, kol, L: 0, A: NaN };
    kol.forEach(p => p.forEach((q, i) => { if (i) { q.l = Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y); o.L += q.l; } }));
    return o;
  });
  const boru = hatlar.filter(o => o.t.tur === 'boru'), analar = boru.filter(o => o.t.sinif !== 'tali'), catal = [...nok.values()].filter(q => q.tip === 'catal');
  // çatalın oturduğu ana hat
  const anaBul = (x, y) => { let e = null; for (const o of analar) for (const p of o.kol) for (let i = 1; i < p.length; i++) { const z = izdusum(x, y, p[i - 1], p[i]); if (!e || z.m < e.m) e = { ...z, o, p0: p[i - 1], p1: p[i] }; } return e; };
  kotEgim(boru, anaBul); const gpsN = [...nok.values()].filter(q => q.zk === 'gps' && !isNaN(q.z)); if (gpsN.length) uyari.push(`${gpsN.length} noktanın kotu GPS'ten, hata ±${F(Math.max(...gpsN.map(q => N0(q.ze) || 5)), 0)} m olabilir. Bu kotlar eğim ve kazı hesabı için yeterli değil, yalnız fikir verir. Kesin hesap için nivo kotunu yaz.`);
  hatlar.forEach(o => {
    const { t, p, kol } = o;
    if (t.tur === 'alan') {
      if (p.length > 2) { o.A = Math.abs(p.reduce((s, q, i) => { const w = p[(i + 1) % p.length]; return s + q.x * w.y - w.x * q.y; }, 0)) / 2; const v = o.A * N0(t.kal) / 100;
        if (t.mal === 'asfalt') ekle(UY, `Asfalt (${t.kal} cm)`, v * N0(t.yog), 'ton'); else if (t.mal === 'kazi') kazi += v; else ekle(t.mal === 'dolgu' ? KZ : UY, HTIP[t.mal] + (t.mal === 'dolgu' ? ' malzemesi' : ` (${t.kal} cm)`), v, 'm³'); }
      return o;
    }
    if (!(o.L > 0)) return o;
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
          const c = tali || d.sistem === 'temiz' ? [] : catal.map(q => izdusum(q.x, q.y, p[i - 1], p[i])).filter(z => z.m < .3 && z.t * p[i].l > .02 && (1 - z.t) * p[i].l > .02).map(z => z.t).sort((a, b) => a - b); let t0 = 0; for (const z of c) { l += (z - t0) * p[i].l; kes(); t0 = z; } l += (1 - t0) * p[i].l;
          if (i === p.length - 1) { kes(); break; }
          let f = 0; { const a = Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x), b = Math.atan2(p[i + 1].y - p[i].y, p[i + 1].x - p[i].x); f = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) * 180 / Math.PI; }
          if (['nokta', 'catal', 'bina'].includes(p[i].tip) && f > 8) { ekle(MN, `Dirsek Ø${t.cap}`, 1, 'adet'); kes(); } else if (p[i].tip !== 'nokta' && !(d.sistem === 'temiz' && p[i].tip === 'catal')) kes();
        }
        if (tali) for (const q of [p[0], p.at(-1)]) if (q.tip === 'catal') { const a = anaBul(q.x, q.y); const ca = d.sistem === 'temiz' ? 'Priz kolye' : 'Çatal (Y)'; if (a?.m < .3) ekle(MN, `${ca} Ø${a.o.t.cap}/${t.cap}`, 1, 'adet'); else { ekle(MN, `${ca} Ø?/${t.cap}`, 1, 'adet'); uyari.push(`${q.n}: ana hattın üstünde değil, yerini kontrol et.`); } }
      }
      P.l.push(...o.parca);
    } else {
      const ad = t.adet === '' ? 1 : N0(t.adet), m = (o.L + 2 * N0(t.pay) * kollar.length) * ad * (1 + N0(t.fire) / 100), hv = o.L * N0(t.en) * N0(t.der), kv = Math.min(hv, o.L * N0(t.en) * N0(t.kum) / 100);
      ekle(BK, 'Kablo ' + (t.tip || 'tipi yazılmamış'), m, 'm'); if (N0(t.makara)) o.adet = Math.ceil(m / N0(t.makara) - 1e-9);
      ekle(BK, `Koruma borusu Ø${t.kcap || '110'}`, o.L * N0(t.koruma) * (1 + N0(t.fire) / 100), 'm'); ekle(KZ, 'Kablo kumu', kv, 'm³'); kazi += hv; geri += hv - kv;
    }
  });
  for (const P of parca.values()) {
    if (!P.boylar.length) { ekle(BK, P.ad + ' boru', P.l.reduce((a, b) => a + b, 0), 'm'); continue; }
    const c = boruKesim(P.l, P.boylar, d.artik !== 'hayir'); let ilk = 1; P.kesim = c;
    [...c.say].sort((a, b) => b[0] - a[0]).forEach(([b, n]) => { const ad = `${P.ad} boru, ${String(b).replace('.', ',')} m boy`; ekle(BK, ad, Math.ceil(n * (1 + N0(d.yedek) / 100) - 1e-9), 'adet'); const q = L.get(ad + '|adet'); if (ilk) { q.m = (q.m || 0) + c.net; q.artan = (q.artan || 0) + c.artan; } ilk = 0; });
  }
  for (const p of nok.values()) say[p.tip] = (say[p.tip] || 0) + 1;
  const m = say.menhol || 0, c = N0(d.men), md = N0(d.mder), tb = N0(d.mtab) / 100;
  if (m) { const pit = c * c * md, be = c * c * Math.min(tb, md); ekle(MN, 'Menhol', m, 'adet'); ekle(MN, 'Menhol kapağı ve çerçevesi', m, 'adet'); ekle(MN, 'Menhol taban betonu', m * be, 'm³'); kazi += m * pit; geri += m * Math.max(0, pit - be - Math.PI * N0(d.mdis) ** 2 / 4 * Math.max(0, md - tb)); }
  for (const [k, a] of [['toplama', 'Toplama noktası'], ['ek', 'Ek odası'], ['direk', 'Direk'], ['vana', 'Vana'], ['pano', 'Pano']]) ekle(MN, a, say[k] || 0, 'adet');
  ekle(BK, 'İkaz bandı', bant * 1.05, 'm'); ekle(KZ, 'Kazı', kazi, 'm³'); ekle(KZ, 'Geri dolgu (kazıdan)', geri, 'm³'); ekle(KZ, 'Taşınacak fazla (kabarmış)', (kazi - geri) * (1 + N0(d.kabar) / 100), 'm³');
  const sira = [BK, MN, KZ, UY], kesif = [...L.values()].sort((a, b) => sira.indexOf(a.grup) - sira.indexOf(b.grup) || !a.m - !b.m);
  let tutar = 0, fiyatsiz = 0; kesif.forEach(q => { const f = N(d.fiyat?.[q.k]); if (isNaN(f)) fiyatsiz++; else tutar += q.tut = f * q.mik; });
  return { hatlar, ozet, anaBul, nok: [...nok.values()], say, kesif, tutar, fiyatsiz, uyari: [...new Set(uyari)], k0 };
}
if (typeof module !== 'undefined') module.exports = { N, F, boyOku, boruKesim, boruHesap, kabloHesap, hacimHesap, kotHesap, planHesap, egri, bakis, yerNokta, utm, utmTers, fotoOturt, koor, farkM, yerKoor, guzHesap };
