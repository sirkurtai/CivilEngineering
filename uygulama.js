{
const SURUM = '1.20';
const BAG = EKH.linkOku(location.hash), BR = BAG?.b || '', ON = BAG ? `sd-${BR}-${EKH.oz(BAG.o + '/' + BAG.r)}-` : 'sd-'; // birim linkiyle açılınca kayıtlar ayrı yerde durur
const $ = s => document.querySelector(s), ana = $('#ana');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ls = { get(k, y) { try { return JSON.parse(localStorage.getItem(ON + k)) ?? y; } catch { return y; } }, set(k, v) { try { localStorage.setItem(ON + k, JSON.stringify(v)); } catch {} } };
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const kopya = o => JSON.parse(JSON.stringify(o));
const gun = (t = new Date()) => { t = new Date(t); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const gunYaz = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? s.split('-').reverse().join('.') : '';
const zaman = t => { const d = new Date(t); return gun(d) === gun() ? 'bugün ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : gunYaz(gun(d)); };

// ---- veri: sunucu kopyası + gönderilmeyi bekleyenler (outbox) ----
let S = { tab: 'takip', pj: ls.get('pj', ''), d: null, kisi: '', nok: '0_0', giris: 'kot', alet: '' };
let sunucu = new Map(), bekle = ls.get('bekle', {}), db = null, down = null, sahip = false, ben = ls.get('ben', ''), adim = ls.get('ad', ''), yuklendi = false, yetkisiz = false, demo = null;
if (BAG) { S.tab = 'cizim'; if (BAG.ad && !adim) { adim = BAG.ad; ls.set('ad', adim); } document.querySelector('link[rel=manifest]')?.remove(); document.title = BIRIMLER[BR].ad; document.body.classList.add('birim'); $('h1').textContent = BIRIMLER[BR].ad; }
addEventListener('hashchange', () => { if (/ekip=/.test(location.hash) || BAG) location.reload(); });
if (!ben) { ben = 'c-' + yeniId(); ls.set('ben', ben); }
function hepsi() {
  if (demo) return [...demo.values()];
  const m = new Map(sunucu);
  for (const [id, v] of Object.entries(bekle)) v ? m.set(id, v) : m.delete(id);
  return [...m.values()];
}
const bul = id => hepsi().find(x => x.id === id);
function yaz(doc, sil) {
  if (demo) { sil ? demo.delete(doc.id) : demo.set(doc.id, doc); return ciz(); }
  bekle[doc.id] = sil ? null : doc; if (ortakMi(doc)) Es.it(); if (sil) delete bekle[doc.id]; dolu = !depola(); ciz(); if (dolu) bildir('Telefonda yer kalmadı, kaydedilemedi. Kayıtları dosyaya al.');
}
const depola = () => { try { localStorage.setItem(ON + 'bekle', JSON.stringify(bekle)); return true; } catch { return false; } };
let dolu = false, esYazi = '';
function durum() {
  $('#durum').textContent = demo ? 'Örnek' : dolu ? 'Kaydedilemedi' : esYazi || 'Telefonda kayıtlı';
}

// ---- otomatik yedek: sayfa bir şey yazmadan önce, her gün ve her yeni sürümde kayıtların kopyası ayrı yere alınır (son 10) ----
const ydb = () => new Promise((ok, no) => { const q = indexedDB.open(ON + 'yedek', 1); q.onupgradeneeded = () => q.result.createObjectStore('y', { keyPath: 'ad' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const yDepo = async (m, f) => { const b = await ydb(); return new Promise((ok, no) => { const t = b.transaction('y', m), q = f(t.objectStore('y')); t.oncomplete = () => { b.close(); ok(q?.result); }; t.onerror = t.onabort = () => { b.close(); no(t.error); }; }); };
(async () => { const metin = localStorage.getItem(ON + 'bekle'), ad = gun() + ' ' + SURUM; if (!metin || metin === '{}' || ls.get('yedekS', '') === ad) return; try { await yDepo('readwrite', s => s.put({ ad, t: Date.now(), metin })); ls.set('yedekS', ad); const l = (await yDepo('readonly', s => s.getAll())).sort((x, y) => y.t - x.t); if (l.length > 10) await yDepo('readwrite', s => { l.slice(10).forEach(o => s.delete(o.ad)); }); } catch {} })();
// ---- kayıt türleri ----
const TUR = { isaret: 'Güzergâh ve keşif', boru: 'Boru hattı', kablo: 'Kablo', hacim: 'Kazı, dolgu, asfalt', kot: 'Kot defteri', plan: 'Plankote', mal: 'Malzeme', is: 'İş', iler: 'İlerleme', proje: 'Proje' };
const kisiler = () => hepsi().filter(x => x.k === 'kisi');
const BIRIM = ['m', 'm²', 'm³', 'ton', 'kg', 'adet', 'torba', 'litre', 'gün', 'saat'].map(x => [x, x]);
const sec = (k, l, o, w) => ({ k, l, o, w }), sayi = (k, l, p) => ({ k, l, num: 1, p }), isr = (k, l) => ({ k, l, num: 1, isr: 1 }), yazi = (k, l, p, w) => ({ k, l, p, w });
const alanlar = {
  boru: d => [yazi('ad', 'Hat adı', 'Örn. K1 kanalizasyon', 1), sec('mod', 'Derinlik nasıl girilecek?', [['kot', 'Zemin ve akar kotuyla'], ['derinlik', 'Hendek derinliğiyle']], 1), sayi('cap', 'Boru dış çapı (mm)'), sayi('et', 'Et kalınlığı (mm)'), sayi('en', 'Hendek genişliği (m)'), sayi('yatak', 'Yatak kalınlığı (cm)'), sayi('gomlek', 'Boru üstü gömlek (cm)'), sayi('sev', 'Şev (1 düşeye kaç yatay)'), yazi('boy', 'Boru boyları (m)', '6 veya 6; 3; 1'), sayi('yedek', 'Yedek boru (%)'), sayi('kabar', 'Kabarma (%)')],
  kablo: () => [yazi('ad', 'Hat / iş adı', 'Örn. Pano 2 besleme', 1), sayi('fire', 'Fire (%)'), sayi('makara', 'Makara boyu (m)')],
  hacim: () => [yazi('ad', 'İş adı', 'Örn. Yan yol', 1), sayi('yogA', 'Asfalt yoğunluğu (t/m³)'), sayi('yogT', 'Temel yoğunluğu (t/m³)')],
  kot: () => [yazi('ad', 'Defter adı', 'Örn. Yol ekseni', 1), isr('rs', 'Başlangıç RS kotu (m)'), isr('son', 'Bitiş noktasının bilinen kotu'), sec('dagit', 'Kapanma hatasını dağıt', [['hayir', 'Hayır'], ['evet', 'Evet']])],
  plan: d => [yazi('ad', 'Alan adı', 'Örn. Depo sahası', 1), sayi('dx', 'Yatay aralık (m)'), sayi('dy', 'Düşey aralık (m)'), sec('C', 'Sütun sayısı', say(2, 20)), sec('R', 'Satır sayısı', say(2, 20)), sec('mod', 'Proje yüzeyi', [['duz', 'Düz'], ['egim', 'Eğimli']]), isr('pk', d.mod === 'egim' ? 'A1 proje kotu (m)' : 'Proje kotu (m)'), ...(d.mod === 'egim' ? [isr('ex', 'Sağa eğim (%)'), isr('ey', 'Aşağı eğim (%)')] : []), sayi('ar', 'Eşyükselti aralığı (m)')],
  mal: d => [sec('yon', 'Kayıt türü', [['gelen', 'Gelen malzeme'], ['kul', 'Kullanılan malzeme'], ['gider', 'Diğer gider (işçilik, makine, yakıt)']], 1), { ...yazi('ad', d.yon === 'gider' ? 'Gider adı' : 'Malzeme', d.yon === 'gider' ? 'Örn. Ekskavatör' : 'Örn. HDPE Ø315', 1), dl: 1 }, sayi('mik', 'Miktar'), sec('bir', 'Birim', BIRIM), ...(d.yon === 'kul' ? [] : [sayi('fiyat', 'Birim fiyat (' + para() + ')')]), { k: 'tar', l: 'Tarih', date: 1 }, yazi('not', 'Not', 'İrsaliye no, firma', 1)],
  is: () => [yazi('ad', 'İş kalemi', 'Örn. Ø315 boru döşeme', 1), sayi('top', 'Toplam miktar'), sec('bir', 'Birim', BIRIM), { k: 'bas', l: 'Başlangıç', date: 1 }, { k: 'bit', l: 'Bitiş', date: 1 }, sec('sor', 'Sorumlu', [['', 'Seçilmedi'], ...kisiler().map(k => [k.by, k.ad])], 1)],
  proje: () => [yazi('ad', 'Proje adı', 'Örn. Sahil yolu altyapı', 1), yazi('yer', 'Yer', '', 1), yazi('para', 'Para birimi', 'LYD')]
};
const say = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [String(a + i), String(a + i)]);
const satir = {
  boru: (d, i) => [yazi('n', 'Baca / nokta'), ...(i ? [sayi('l', 'Önceki noktaya (m)')] : []), ...(d.mod === 'derinlik' ? [sayi('h', 'Hendek derinliği (m)')] : [isr('z', 'Zemin kotu'), isr('a', 'Boru akar kotu')])],
  kablo: () => [yazi('n', 'Nereden → nereye'), { ...yazi('tip', 'Kablo tipi', 'Örn. 4x16 NYY'), dl: 2 }, sayi('l', 'Güzergâh (m)'), sayi('adet', 'Kaç kablo'), sayi('dik', 'İniş çıkış toplamı (m)'), sayi('pay', 'Her uçta pay (m)')],
  hacim: () => [yazi('n', 'Yer / kesim'), sec('tip', 'Tür', Object.entries(HTIP)), sayi('l', 'Boy (m)'), sayi('b', 'En (m)'), sayi('h', 'Kalınlık / derinlik (cm)')],
  kot: () => [yazi('n', 'Nokta'), sec('t', 'Okuma', [['G', 'Geri'], ['O', 'Orta'], ['I', 'İleri']]), sayi('v', 'Mira okuması (m)', '1,525'), isr('pk', 'Proje kotu')]
};
const bos = {
  boru: () => ({ n: '', l: '', z: '', a: '', h: '' }), kablo: () => ({ n: '', tip: '', l: '', adet: '1', dik: '', pay: '1' }),
  hacim: () => ({ n: '', tip: 'kazi', l: '', b: '', h: '' }), kot: () => ({ n: '', t: 'O', v: '', pk: '' })
};
const yeni = {
  isaret: s => G.yeni(s),
  boru: () => ({ ad: '', mod: 'kot', cap: '315', et: '7,7', en: '0,90', yatak: '10', gomlek: '30', sev: '0', boy: '6', yedek: '', kabar: '25', rows: [{ ...bos.boru(), n: 'B1' }, { ...bos.boru(), n: 'B2' }] }),
  kablo: () => ({ ad: '', fire: '3', makara: '500', rows: [bos.kablo()] }), hacim: () => ({ ad: '', yogA: '2,40', yogT: '2,20', rows: [bos.hacim()] }),
  kot: () => ({ ad: '', rs: '', son: '', dagit: 'hayir', rows: [{ n: 'RS1', t: 'G', v: '', pk: '' }, bos.kot()] }),
  plan: () => ({ ad: '', dx: '10', dy: '10', C: '5', R: '4', mod: 'duz', pk: '', ex: '0', ey: '0', ar: '0,25', z: {} }),
  mal: () => ({ yon: 'gelen', ad: '', mik: '', bir: 'adet', fiyat: '', tar: gun(), not: '' }), is: () => ({ ad: '', top: '', bir: 'm', bas: gun(), bit: '', sor: '' }), proje: () => ({ ad: '', yer: '', para: 'LYD' })
};
const proje = () => bul(S.pj), para = () => proje()?.para || 'LYD';
const benim = x => sahip || demo || x.by === ben || (x.k === 'is' && x.sor === ben);
const kay = k => BR ? hepsi().filter(x => x.bm === BR && x.k === 'isaret' && (!k || [].concat(k).includes('isaret')) && bul(x.ana)).sort((a, b) => b.t - a.t) : hepsi().filter(x => x.p === S.pj && !x.bm && (!k || [].concat(k).includes(x.k)) && benim(x) && (!S.kisi || x.by === S.kisi || x.sor === S.kisi)).sort((a, b) => b.t - a.t);

// ---- sonuç: özet satırı, kutu, satır çıktıları, tablo ----
const dl = a => '<dl>' + a.map(([k, v]) => `<dt>${h(k)}</dt><dd>${h(v)}</dd>`).join('') + '</dl>';
const uyar = a => a.length ? `<p class="cut" style="margin-top:12px">${a.map(h).join('<br>')}</p>` : '';
const eksikYaz = n => n ? `<p class="dim" style="margin-top:10px">${n} satır eksik olduğu için hesaba katılmadı.</p>` : '';
const sonuc = {
  isaret: d => G.sonuc(d),
  boru(d) {
    const r = boruHesap(d), t = r.t, kot = d.mod !== 'derinlik';
    const liste = [['Boru metrajı', F(t.L) + ' m'], ['Boru adedi', isNaN(t.adet) ? '–' : F(t.adet, 0) + ' adet'], ['Kazı', F(t.kazi) + ' m³'], ['Yatak ve gömlek malzemesi', F(t.gomlek) + ' m³'], ['Geri dolgu', F(t.geri) + ' m³'], ['Taşınacak fazla (kabarmış)', F(t.fazla) + ' m³'], ['En az boru üstü örtü', F(t.minOrtu) + ' m']];
    return { oz: F(t.L, 1) + ' m', html: `<h2>${F(t.kazi)} m³ kazı</h2>` + dl(liste) + uyar(r.uyari) + eksikYaz(r.eksik),
      ek: kot ? kesit(r) : '', out: r.out.map((o, i) => isNaN(o.h) ? 'Kot bekliyor' : `Derinlik ${F(o.h)} m` + (i && !o.eksik ? ` · kazı ${F(o.kazi)} m³` + (kot ? ` · eğim %${F(o.eg)}` : '') : '')),
      tab: [['Nokta', 'Mesafe m', 'Zemin kotu', 'Akar kotu', 'Hendek derinliği m', 'Eğim %', 'Kazı m³', 'Yatak-gömlek m³', 'Geri dolgu m³'], ...r.pts.map((p, i) => [p.n, i ? p.l : '', p.z, p.a, p.h, r.out[i].eg, r.out[i].kazi, r.out[i].gom, r.out[i].geri]), [], ...liste] };
  },
  kablo(d) {
    const r = kabloHesap(d), l = Object.keys(r.tip).map(k => [k, F(r.tip[k], 1) + ' m' + (isNaN(r.makara(k)) ? '' : ` · ${r.makara(k)} makara`)]);
    return { oz: F(r.L, 1) + ' m', html: `<h2>${F(r.L, 1)} m kablo</h2>` + dl(l) + eksikYaz(r.eksik), out: r.out.map(o => o.eksik ? 'Güzergâh bekliyor' : F(o.m, 1) + ' m'),
      tab: [['Hat', 'Tip', 'Güzergâh m', 'Kablo', 'İniş çıkış m', 'Uç payı m', 'Toplam m'], ...d.rows.map((x, i) => [x.n, x.tip, N(x.l), N(x.adet), N(x.dik), N(x.pay), r.out[i].m]), [], ...l] };
  },
  hacim(d) {
    const r = hacimHesap(d), e = Object.entries(r.top), l = e.map(([k, t]) => [HTIP[k], (t.ton ? F(t.ton, 1) + ' ton · ' : '') + F(t.v) + ' m³ · ' + F(t.a, 1) + ' m²']);
    return { oz: e.map(([k, t]) => HTIP[k].split(' ')[0] + ' ' + F(t.v, 1) + ' m³').slice(0, 1).join('') || '–', html: '<h2>Toplam</h2>' + (l.length ? dl(l) : '<p class="dim">Boy, en ve kalınlık yazınca burada görünür.</p>') + eksikYaz(r.eksik), out: r.out.map(o => o.eksik ? 'Ölçü bekliyor' : F(o.v) + ' m³' + (o.ton ? ` · ${F(o.ton, 1)} ton` : '')),
      tab: [['Yer', 'Tür', 'Boy m', 'En m', 'Kalınlık cm', 'Alan m²', 'Hacim m³', 'Ton'], ...d.rows.map((x, i) => [x.n, HTIP[x.tip], N(x.l), N(x.b), N(x.h), r.out[i].a, r.out[i].v, r.out[i].ton || NaN]), [], ...l] };
  },
  kot(d) {
    const r = kotHesap(d), T = { G: 'Geri', O: 'Orta', I: 'İleri' };
    const l = [['Geri okumalar toplamı', F(r.G, 3)], ['İleri okumalar toplamı', F(r.I, 3)], ['Fark', F(r.G - r.I, 3) + ' m'], ['Alet kurulumu', String(r.st)], ...(isNaN(r.hata) ? [] : [['Kapanma hatası', F(r.hata * 1000, 0) + ' mm' + (r.dag ? ' (dağıtıldı)' : '')]])];
    const bas = r.bitti ? `Son nokta ${F(r.dag ? N(d.son) : r.son, 3)} m` : 'Hesap';
    return { oz: d.rows.length + ' okuma', html: `<h2>${bas}</h2>` + dl(l) + (r.st && !r.bitti ? '<p class="dim" style="margin-top:10px">Kapanma kontrolü için defteri ileri okumayla bitir.</p>' : '') + uyar(r.uyari),
      out: r.out.map(o => o.eksik ? 'Okuma bekliyor' : isNaN(o.kot) ? (isNaN(N(d.rs)) ? 'RS kotu bekliyor' : o.hata || '–') : `Kot ${F(o.kot, 3)}` + (o.fark === undefined ? '' : (Math.abs(o.fark) < .0005 ? ' · proje kotunda' : ` · ${o.fark > 0 ? 'kazı' : 'dolgu'} ${F(Math.abs(o.fark) * 100, 1)} cm`) + (o.oku === undefined ? '' : ` · mirada ${F(o.oku, 3)} okunmalı`))),
      tab: [['Nokta', 'Okuma', 'Mira', 'Gözleme düzlemi', 'Kot', 'Proje kotu', 'Fark m'], ...d.rows.map((x, i) => [x.n, T[x.t], N(x.v), r.out[i].hi, r.out[i].kot, N(x.pk), r.out[i].fark]), [], ...l] };
  },
  plan(d) {
    const r = planHesap(d), net = r.kazi - r.dolgu, var1 = !isNaN(N(d.pk));
    const l = [['Girilen nokta', `${r.girilen} / ${r.top}`], ['Hesaplanan alan', F(r.alan, 0) + ' m²'], ...(var1 ? [['Kazı', F(r.kazi) + ' m³'], ['Dolgu', F(r.dolgu) + ' m³']] : []), ['En düşük / en yüksek', r.girilen ? F(r.min) + ' / ' + F(r.max) : '–'], ['Kazı ve dolguyu eşitleyen kot', F(r.denge, 3)]];
    return { oz: var1 && r.hs ? `kazı ${F(r.kazi, 0)}, dolgu ${F(r.dolgu, 0)} m³` : r.girilen + ' nokta', html: `<h2>${!var1 ? 'Proje kotunu yaz' : !r.hs ? 'Köşe kotlarını gir' : Math.abs(net) < .5 ? 'Kazı ve dolgu dengede' : F(Math.abs(net)) + ' m³ ' + (net > 0 ? 'fazla toprak' : 'eksik toprak')}</h2>` + dl(l) + (r.hs < r.hTop && r.girilen ? `<p class="dim" style="margin-top:10px">Köşeleri eksik ${r.hTop - r.hs} kare hesaba katılmadı.</p>` : '') + (isNaN(r.denge) ? '' : '<button data-a="denge" style="margin-top:12px;background:var(--bg)">Bu kotu kullan</button>'), out: [],
      tab: [['Nokta', 'Zemin kotu', 'Proje kotu', 'Fark m'], ...Array.from({ length: d.R * d.C }, (_, i) => { const a = Math.floor(i / d.C), c = i % d.C; return [nokAd(a, c), r.z(a, c), r.p(a, c), r.z(a, c) - r.p(a, c)]; }), [], ...l] };
  }
};
// boru boy kesiti
function kesit(r) {
  const p = r.pts.filter(q => !isNaN(q.z) && !isNaN(q.a)); if (p.length < 2 || !(p.at(-1).x > p[0].x)) return '';
  const W = Math.max(340, p.length * 74), H = 200, x0 = 30, x1 = W - 34, y0 = 34, y1 = 150, lo = Math.min(...p.map(q => q.a)), up = Math.max(...p.map(q => q.z)), X = v => x0 + (v - p[0].x) / (p.at(-1).x - p[0].x) * (x1 - x0), Y = v => y1 - (v - lo) / ((up - lo) || 1) * (y1 - y0);
  const z = p.map(q => X(q.x).toFixed(1) + ',' + Y(q.z).toFixed(1)).join(' '), a = p.map(q => X(q.x).toFixed(1) + ',' + Y(q.a).toFixed(1)), her = Math.ceil(p.length * 56 / (x1 - x0));
  return `<div class="scroll" style="margin-top:20px"><svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:${W > 700 ? W : 0}px;display:block" role="img" aria-label="Boru hattı boy kesiti"><polygon points="${z} ${[...a].reverse().join(' ')}" fill="var(--sign)" opacity=".45"/><polyline points="${z}" fill="none" stroke="var(--ink)" stroke-width="2"/><polyline points="${a.join(' ')}" fill="none" stroke="var(--fill)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${p.map((q, i) => { const x = X(q.x); return `<line x1="${x}" x2="${x}" y1="${Y(q.z)}" y2="${Y(q.a)}" stroke="var(--ink)"/>` + (i % her && i < p.length - 1 ? '' : `<text x="${x}" y="${Y(q.z) - 8}" font-size="13" text-anchor="middle">${F(q.z)}</text><text x="${x}" y="${Y(q.a) + 19}" font-size="13" text-anchor="middle" style="fill:var(--fill)">${F(q.a)}</text><text x="${x}" y="194" font-size="13" font-weight="600" text-anchor="middle">${h(q.n)}</text>`); }).join('')}</svg></div>`;
}
function planCiz(d) {
  const r = planHesap(d), k = Math.max(56, Math.min(120, 302 / (d.C - 1))), oy = Math.max(.5, Math.min(1.6, N0(d.dy) / (N0(d.dx) || 1) || 1)), ky = Math.max(44, k * oy), W = (d.C - 1) * k + 56, H = (d.R - 1) * ky + 70, X = c => 28 + c * k, Y = q => 30 + q * ky;
  const mx = Math.max(.01, ...r.hucre.map(q => Math.abs(q.m || 0)));
  let s = r.hucre.map(q => q.m === undefined ? '' : `<rect x="${X(q.c)}" y="${Y(q.r)}" width="${k}" height="${ky}" fill="var(--${q.m > 0 ? 'cut' : 'fill'})" opacity="${(.1 + .45 * Math.abs(q.m) / mx).toFixed(2)}"/>`).join('');
  for (let c = 0; c < d.C; c++) s += `<line x1="${X(c)}" x2="${X(c)}" y1="${Y(0)}" y2="${Y(d.R - 1)}" stroke="var(--line)"/>`;
  for (let a = 0; a < d.R; a++) s += `<line y1="${Y(a)}" y2="${Y(a)}" x1="${X(0)}" x2="${X(d.C - 1)}" stroke="var(--line)"/>`;
  s += '<path fill="none" stroke="var(--ink)" stroke-width="1.6" d="' + egri(d, N(d.ar)).map(q => `M${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}L${X(q[2]).toFixed(1)} ${Y(q[3]).toFixed(1)}`).join('') + '"/>';
  for (let a = 0; a < d.R; a++) for (let c = 0; c < d.C; c++) { const id = a + '_' + c, z = r.z(a, c), on = S.nok === id; s += `<g data-n="${id}" style="cursor:pointer"><rect x="${X(c) - 22}" y="${Y(a) - 20}" width="44" height="44" fill="transparent"/><circle cx="${X(c)}" cy="${Y(a)}" r="${on ? 10 : 5}" fill="${on ? 'var(--sign)' : isNaN(z) ? 'var(--bg)' : 'var(--ink)'}" stroke="var(--ink)" stroke-width="2"/><text x="${X(c)}" y="${Y(a) + 24}" font-size="13" text-anchor="middle" font-weight="${on ? 600 : 400}" style="paint-order:stroke;stroke:var(--bg);stroke-width:3px">${isNaN(z) ? nokAd(a, c) : F(z)}</text></g>`; }
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin:auto" role="img" aria-label="Plankote haritası">${s}</svg>`;
}

// ---- form ----
function alan(f, v, i) {
  const id = 'f-' + (i ?? 'b') + '-' + f.k, at = `id="${id}" data-f="${f.k}"` + (i === undefined ? '' : ` data-r="${i}"`);
  let e;
  if (f.o) e = `<select ${at}>${f.o.map(([a, b]) => `<option value="${h(a)}"${String(v ?? '') === a ? ' selected' : ''}>${h(b)}</option>`).join('')}</select>`;
  else e = `<input ${at} value="${h(v)}" autocomplete="off" ${f.date ? 'type="date"' : f.num ? 'inputmode="decimal"' : 'maxlength="120"'} ${f.p ? `placeholder="${h(f.p)}"` : ''} ${f.dl ? 'list="dl' + f.dl + '"' : ''}>`;
  if (f.isr) return `<div class="pm"><label for="${id}">${h(f.l)}${e}</label><button type="button" data-isr="${id}" aria-label="${h(f.l)} artı eksi değiştir">±</button></div>`;
  return `<label class="${f.w ? 'w' : ''}" for="${id}">${h(f.l)}${e}</label>`;
}
const taslak = () => { if (!demo) { ls.set('taslak', S.d); otoKaydet(); } };
// çizimler her değişiklikte kendiliğinden kaydedilir; adı boşsa tür ve tarihten ad alır
const ozu = x => JSON.stringify({ ...x, goz: 0, ben: 0, benVar: 0, by: 0, who: 0, t: 0 });
function otoAd(d) { if (d.ad.trim()) return d.ad; const e = bul(d.id)?.ad; if (e) return e; const a = `${G.SIS[d.sistem]?.ad || 'Çizim'} ${gunYaz(gun())}`, v = new Set(kay('isaret').map(x => x.ad)); let i = 1, s = a; while (v.has(s)) s = `${a} (${++i})`; return s; }
function otoKaydet() {
  const d = S.d; if (d?.k !== 'isaret') return; const e = bul(d.id); if (!e && !d.rows.length && !d.hatlar.some(t => t.nes?.length)) return;
  const y = kopya({ ...d, ad: otoAd(d) }); if (e && ozu(e) === ozu(y)) return;
  bekle[d.id] = imza(y); if (ortakMi(d)) Es.it(); const o = dolu; dolu = !depola(); durum(); if (dolu && !o) bildir('Telefonda yer kalmadı, kaydedilemedi. Kayıtları dosyaya al.');
}
function duzenle() {
  if (S.d.k === 'isaret') return G.form();
  const d = S.d, k = d.k, sahibi = !d.by || d.by === ben || sahip || demo;
  const mals = [...new Set(hepsi().filter(x => x.k === 'mal').map(x => x.ad))], tips = [...new Set(hepsi().filter(x => x.k === 'kablo').flatMap(x => x.rows.map(r => r.tip)).filter(Boolean))];
  ana.innerHTML = demoSerit() + `<div class="head"><h2>${bul(d.id) ? '' : 'Yeni '}${h(bul(d.id) ? TUR[k] : TUR[k].toLocaleLowerCase('tr'))}</h2><button class="txt" data-a="vazgec">Vazgeç</button></div>
  <div class="form">${alanlar[k](d).map(f => alan(f, d[f.k])).join('')}</div>
  ${k === 'plan' ? `<div class="scroll" id="harita" style="margin-top:20px"></div><div class="form" style="align-items:end"><label for="p-g">Yazdığım sayı<select id="p-g"><option value="kot">Kot</option><option value="mira"${S.giris === 'mira' ? ' selected' : ''}>Mira okuması</option></select></label><label for="p-a" id="p-al">Gözleme düzlemi (alet) kotu<input id="p-a" inputmode="decimal" value="${h(S.alet)}"></label>
   <div class="pm w"><label for="p-v" id="p-l"></label><button type="button" data-isr="p-v" aria-label="Artı eksi değiştir">±</button></div></div><div class="acts" style="margin-top:10px"><button class="main" data-a="sonraki">Yaz ve sonraki nokta</button></div><p class="dim" style="margin-top:8px">Haritada bir noktaya dokunup kotunu yaz. Kırmızı kazı, mavi dolgu.</p>` : ''}
  ${satir[k] ? `<h3 style="margin-top:26px">${k === 'kot' ? 'Okumalar' : k === 'boru' ? 'Noktalar' : 'Satırlar'}</h3><div id="rows" style="margin-top:10px">${d.rows.map((r, i) => `<div class="row">${satir[k](d, i).map(f => alan(f, r[f.k], i)).join('')}<div class="out"><b data-o="${i}"></b><button class="txt red" data-sat="${i}" aria-label="${i + 1}. satırı sil">Sil</button></div></div>`).join('')}</div><button data-a="satir" style="width:100%">${k === 'kot' ? 'Okuma ekle' : k === 'boru' ? 'Elle nokta ekle' : 'Satır ekle'}</button>` : ''}
  <div id="ek"></div>${sonuc[k] ? '<section class="res" id="res" aria-live="polite"></section>' : ''}
  <datalist id="dl1">${mals.map(x => `<option value="${h(x)}">`).join('')}</datalist><datalist id="dl2">${tips.map(x => `<option value="${h(x)}">`).join('')}</datalist>
  <p class="cut" id="hata" role="alert" style="margin-top:12px"></p>
  <div class="acts">${sahibi ? '<button class="main" data-a="kaydet">Kaydet</button>' : ''}${sonuc[k] ? '<button data-a="tablo">Tabloyu kopyala</button>' + (down ? '<button data-a="excel">Excel için indir</button>' : '') : ''}${bul(d.id) && sahibi ? '<button class="red" data-a="sil">Sil</button>' : ''}</div>`;
  hesapla(); if (k === 'plan') nokta();
}
function hesapla() {
  if (S.d?.k === 'isaret') return G.tazele();
  const d = S.d; if (!d || !sonuc[d.k]) return; const r = sonuc[d.k](d);
  $('#res').innerHTML = r.html; $('#ek').innerHTML = r.ek || '';
  document.querySelectorAll('[data-o]').forEach(e => e.textContent = r.out[e.dataset.o] || '');
  if (d.k === 'plan') { const m = $('#harita'), x = m.scrollLeft; m.innerHTML = planCiz(d); m.scrollLeft = x; }
}
function nokta(odak) {
  const [r, c] = S.nok.split('_').map(Number), eski = $('#p-v'), v = S.giris === 'kot' ? S.d.z[S.nok] || '' : '';
  $('#p-al').hidden = S.giris !== 'mira';
  if (!eski) $('#p-l').innerHTML = '<span></span><input id="p-v" inputmode="decimal" autocomplete="off" enterkeyhint="next">';
  $('#p-l span').textContent = nokAd(r, c) + (S.giris === 'kot' ? ' noktasının kotu (m)' : ' noktasında mira okuması (m)' + (S.d.z[S.nok] ? ' · kot ' + S.d.z[S.nok] : ''));
  $('#p-v').value = v; if (odak) $('#p-v').focus({ preventScroll: true });
}
function noktaYaz() {
  const v = $('#p-v').value.trim(); if (!v) { if (S.giris === 'kot') delete S.d.z[S.nok]; return true; }
  let n = N(v); if (S.giris === 'mira') n = N(S.alet) - n;
  if (isNaN(n)) { $('#hata').textContent = S.giris === 'mira' && isNaN(N(S.alet)) ? 'Önce gözleme düzlemi kotunu yaz.' : 'Sayı anlaşılmadı. Örnek: 12,35'; return false; }
  $('#hata').textContent = ''; S.d.z[S.nok] = S.giris === 'mira' ? n.toFixed(3).replace('.', ',') : v; taslak(); return true;
}

// ---- listeler ----
const satirHtml = x => {
  let r = '', ac = 'data-ac', ad = x.ad;
  if (sonuc[x.k]) r = sonuc[x.k](x).oz;
  if (x.k === 'mal') r = (x.yon === 'kul' ? '− ' : x.yon === 'gelen' ? '+ ' : '') + (x.mik ? F(N0(x.mik), 1) + ' ' + x.bir : '');
  if (x.k === 'iler') { r = '+ ' + F(N0(x.mik), 1) + ' ' + (bul(x.is)?.bir || ''); ad = bul(x.is)?.ad || 'Silinmiş iş'; }
  if (x.k === 'is') r = F(x.top ? N0(x.top) : 0, 0) + ' ' + x.bir;
  return `<button class="it" ${ac}="${h(x.id)}"><b>${h(ad || 'Adsız')}</b><span class="r">${h(r)}</span><span class="dim">${h(G.SIS[x.sistem]?.ad || TUR[x.k])} · ${h(x.who || 'Adsız kişi')} · ${h(zaman(x.t))}</span></button>`;
};
const liste = (a, bosluk) => a.length ? `<div class="list">${a.map(satirHtml).join('')}</div>` : `<p class="dim" style="margin-top:12px">${bosluk}</p>`;
const demoSerit = () => demo ? '<div class="demo"><span>Örnek proje, sayılar uydurma. Kaydedilmez.</span><button data-a="demoKapat">Kapat</button></div>' : '';
function isDurum(x) {
  const y = hepsi().filter(q => q.k === 'iler' && q.is === x.id).reduce((s, q) => s + N0(q.mik), 0), top = N0(x.top), y0 = top > 0 ? y / top * 100 : 0;
  let bek = NaN; if (x.bas && x.bit) { const a = new Date(x.bas + 'T00:00'), b = new Date(x.bit + 'T23:59'), n = new Date(); bek = b > a ? Math.max(0, Math.min(100, (n - a) / (b - a) * 100)) : NaN; }
  return { y, top, yuz: y0, bek, gec: y0 < 100 && !isNaN(bek) && bek - y0 > 5 };
}
function malOzet(a) {
  const m = {}; let gelen = 0, gider = 0;
  a.forEach(x => { const q = N0(x.mik), t = q * N0(x.fiyat); if (x.yon === 'gider') { gider += t; return; } const k = x.ad.trim().toLocaleLowerCase('tr') + '|' + x.bir, o = m[k] ||= { ad: x.ad, bir: x.bir, g: 0, u: 0, t: 0 }; if (x.yon === 'gelen') { o.g += q; o.t += t; gelen += t; } else o.u += q; });
  return { m: Object.values(m).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')), gelen, gider };
}
const mira = y => `<svg viewBox="0 0 400 74" style="width:100%;display:block;margin-top:14px" role="img" aria-label="Genel ilerleme yüzde ${F(y, 0)}"><rect x="1" y="1" width="398" height="46" style="fill:#fff" stroke="#141414" stroke-width="2"/>${Array.from({ length: 10 }, (_, i) => { const x = 2 + i * 39.6, c = i < y / 10 ? (i % 2 ? '#141414' : '#c8201a') : '#d9d9d6'; return `<path d="M${x + 1} 5h8v37h-8zM${x + 9} 5h9v8h-9zM${x + 9} 19.500h9v8h-9zM${x + 9} 34h9v8h-9zM${x + 24} 12h6v8h-6zM${x + 30} 27h6v8h-6z" fill="${c}"/>`; }).join('')}<path d="M${2 + y * 3.96} 48l8 11h-16z" fill="var(--ink)"/>${[0, 50, 100].map(v => `<text x="${v === 0 ? 2 : v === 100 ? 398 : 200}" y="73" font-size="13" text-anchor="${v === 0 ? 'start' : v === 100 ? 'end' : 'middle'}">%${v}</text>`).join('')}</svg>`;
const EKRAN = {
  takip() {
    const is = kay('is').map(x => [x, isDurum(x)]), ort = is.length ? is.reduce((s, [, q]) => s + Math.min(100, q.yuz), 0) / is.length : 0, gec = is.filter(([, q]) => q.gec), m = malOzet(kay('mal')), son = kay().filter(x => TUR[x.k]).slice(0, 12);
    const eski = S.kisi; S.kisi = ''; const tum = kay(); S.kisi = eski;
    const kis = {}; tum.forEach(x => { const o = kis[x.by] ||= { ad: x.who, t: 0, n: 0 }; o.n++; if (x.t > o.t) { o.t = x.t; o.ad = x.who; } });
    return `<div class="head"><h2>${h(proje().ad)}</h2><button class="txt" data-ac="${h(S.pj)}">Projeyi düzenle</button></div>${proje().yer ? `<p class="dim">${h(proje().yer)}</p>` : ''}${demo ? '' : (n => `<button class="ekb" data-a="ekipAc"><b>Ekip</b><span>${!ekA() ? 'Su, elektrik ve güç birimlerine harita linki gönder' : n ? `${n} yeni değişiklik` : 'Yeni değişiklik yok'}</span></button>`)(yeniDeg().length)}
    <div style="margin-top:14px;display:flex;align-items:baseline;gap:10px"><span class="big">%${F(ort, 0)}</span><span class="dim">${is.length ? 'iş kalemlerinin ortalama ilerlemesi' : 'İşler sekmesinden iş ekleyince ilerleme burada görünür'}</span></div>${mira(ort)}
    <div class="figs"><div><div class="big ${gec.length ? 'cut' : ''}">${gec.length}</div><span class="dim">geciken iş</span></div><div><div class="big">${F((m.gelen + m.gider), 0)}</div><span class="dim">${h(para())} harcama</span></div><div><div class="big">${tum.filter(x => Date.now() - x.t < 6048e5).length}</div><span class="dim">kayıt, son 7 gün</span></div></div>
    ${sahip || demo ? `<section class="sec"><h2>Kim ne yaptı</h2>${Object.keys(kis).length ? `<div class="list">${Object.entries(kis).sort((a, b) => b[1].t - a[1].t).map(([id, o]) => `<button class="it" data-kisi="${h(id)}"><b>${h(o.ad || 'Adsız kişi')}</b><span class="r">${o.n} kayıt</span><span class="dim">Son kayıt: ${h(zaman(o.t))}${S.kisi === id ? ' · yalnız bu kişi gösteriliyor, kaldırmak için dokun' : ''}</span></button>`).join('')}</div>` : '<p class="dim" style="margin-top:12px">Ekibin kayıt girdikçe burada görünür.</p>'}</section>` : ''}
    ${gec.length ? `<section class="sec"><h2>Geciken işler</h2><div class="list">${gec.map(([x, q]) => `<button class="it" data-ac="${h(x.id)}"><b>${h(x.ad)}</b><span class="r cut">%${F(q.yuz, 0)}, olması gereken %${F(q.bek, 0)}</span></button>`).join('')}</div></section>` : ''}
    <section class="sec"><h2>Son kayıtlar</h2>${liste(son, 'Henüz kayıt yok. Metraj veya Kot sekmesinden başla.')}</section>` + (demo ? '' : altBilgi());
  },
  metraj: () => `<h2>Metraj</h2><div class="new">${[['isaret', 'Pis su', 'Bina gideri, menhol, eğim', 'pis'], ['isaret', 'Yağmur drenajı', 'Toplama noktaları, eğim', 'yagmur'], ['isaret', 'Temiz su', 'Şebeke ve bina bağlantısı', 'temiz'], ['isaret', 'Yerleşim', 'Alan çiz, adlandır, kaç konteyner sığar', 'yer'], ['boru', 'Boru hattı', 'Kazı, yatak, dolgu, boru adedi'], ['kablo', 'Kablo', 'Tipe göre metre ve makara'], ['hacim', 'Kazı, dolgu, asfalt', 'm², m³ ve ton']].map(yb).join('')}</div>${liste(kay(['isaret', 'boru', 'kablo', 'hacim']), 'Henüz metraj yok. Yukarıdan birini seç.')}`,
  kot: () => `<h2>Kot ve plankote</h2><div class="new">${[['kot', 'Kot defteri', 'Nivo okumalarından kot'], ['plan', 'Plankote', 'Kare ağ, eşyükselti, kazı ve dolgu']].map(yb).join('')}</div>${liste(kay(['kot', 'plan']), 'Henüz kot kaydı yok. Yukarıdan birini seç.')}`,
  nesne() {
    const y = G.yerListe(kay('isaret').flatMap(d => [BR ? { ...d, ad: anaAd(d) } : d, ...altlar(d).filter(q => !BR && q.bm).map(q => ({ ...q, ad: `${d.ad}, ${BIRIMLER[q.bm].ad}` }))])), har = (S.ns || (y ? 'harita' : 'liste')) === 'harita', b = (k, t) => `<button data-a="nesSekme" data-k2="${k}" aria-pressed="${har === (k === 'harita')}">${t}</button>`;
    return `<h2>Nesneler</h2><div class="ikili">${b('harita', 'Haritadakiler')}${b('liste', 'Ölçü listesi')}</div>` + (har ? `<p class="dim" style="margin-top:10px">Dokununca haritada oraya gider.</p>${y || `<p class="dim" style="margin-top:12px">Haritada henüz bir şey yok. ${BR ? 'Çizimler sekmesinden haritayı aç.' : 'Metraj sekmesinden Yerleşim’i aç.'}</p>`}` : `<p class="dim" style="margin-top:6px">Haritada Yerleştir’e basınca bu liste çıkar. Ölçüyü değiştirince kendiliğinden kaydedilir ve bundan sonra koyduklarında geçerli olur. Haritadakilerin eni boyu değişmez, yüksekliği hepsinde değişir. Ölçüler metre.</p><div class="nsl">${G.nesListe()}</div>
    <section class="sec"><h2>Yeni nesne</h2><div class="form"><label class="w" for="y-ad">Adı<input id="y-ad" maxlength="40" autocomplete="off" placeholder="Örn. Jeneratör"></label><label for="y-en">En (m)<input id="y-en" inputmode="decimal" autocomplete="off"></label><label for="y-boy">Boy (m)<input id="y-boy" inputmode="decimal" autocomplete="off"></label><label for="y-yuk">Yükseklik (m)<input id="y-yuk" inputmode="decimal" autocomplete="off" placeholder="2,5"></label></div><div class="acts"><button class="main" data-a="nesEkle">Listeye ekle</button></div></section>`);
  },
  malzeme() {
    const a = kay('mal'), m = malOzet(a);
    return `<div class="head"><h2>Malzeme ve maliyet</h2><button class="main" data-yeni="mal">Kayıt ekle</button></div><div class="figs"><div><div class="big">${F(m.gelen, 0)}</div><span class="dim">malzeme, ${h(para())}</span></div><div><div class="big">${F(m.gider, 0)}</div><span class="dim">diğer gider</span></div><div><div class="big">${F(m.gelen + m.gider, 0)}</div><span class="dim">toplam</span></div></div>
    ${m.m.length ? `<section class="sec"><h2>Eldeki malzeme</h2><div class="list">${m.m.map(o => { const y = o.g ? Math.min(100, o.u / o.g * 100) : 0; return `<div class="it"><b>${h(o.ad)}</b><span class="r ${o.g < o.u ? 'cut' : ''}">${F(o.g - o.u, 1)} ${h(o.bir)} kaldı</span><div class="bar"><i style="width:${y}%"></i></div><span class="dim">Gelen ${F(o.g, 1)}, kullanılan ${F(o.u, 1)}${o.g < o.u ? '. Gelenden çok kullanılmış, kayıt eksik olabilir' : ''}</span></div>`; }).join('')}</div></section>` : ''}
    <section class="sec"><h2>Kayıtlar</h2>${liste(a, 'Gelen veya kullanılan malzemeyi ekle.')}</section>`;
  },
  isler() {
    const a = kay('is');
    return `<div class="head"><h2>İşler</h2><button class="main" data-yeni="is">İş ekle</button></div>${a.length ? `<p class="dim" style="margin-top:8px">Dolu kısım yapılan, kırmızı çizgi bugün olması gereken yer.</p><div class="list">${a.map(x => { const q = isDurum(x), kim = kisiler().find(k => k.by === x.sor)?.ad; return `<div class="it"><b>${h(x.ad || 'Adsız')}</b><span class="r ${q.gec ? 'cut' : ''}">%${F(q.yuz, 0)}</span><div class="bar"><i style="width:${Math.min(100, q.yuz)}%"></i>${isNaN(q.bek) ? '' : `<u style="left:calc(${q.bek}% - 1px)"></u>`}</div><span class="dim">${F(q.y, 1)} / ${F(q.top, 1)} ${h(x.bir)}${x.bit ? ' · bitiş ' + gunYaz(x.bit) : ''}${kim ? ' · ' + h(kim) : ''}</span>
    <div style="grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px"><input id="i-${h(x.id)}" inputmode="decimal" placeholder="Bugün yapılan (${h(x.bir)})" aria-label="${h(x.ad)}, bugün yapılan miktar"><button class="main" data-iler="${h(x.id)}">Ekle</button><button data-ac="${h(x.id)}">Aç</button></div></div>`; }).join('')}</div>` : '<p class="dim" style="margin-top:12px">Toplam miktarı ve tarihleriyle bir iş ekle; ekip yaptıkça miktar girer.</p>'}`;
  }
};
const altBilgi = () => `<section class="sec"><h2>Kayıtları taşı</h2><p class="dim" style="margin-top:6px">Kayıtlar yalnız bu telefonda durur. Ekipten gelen dosyayı alınca kayıtları seninkilere eklenir. Arada bir dosya gönderip yedek tut.</p><div class="acts"><button class="main" data-a="gonderDosya">Kayıtları gönder</button><button data-a="alDosya">Gelen dosyayı al</button></div><details id="yd"><summary data-a="yedekler">Otomatik yedekler</summary><p class="dim">Kayıtların her gün ve her güncellemede telefonda ayrıca kopyalanır. Geri getirince şimdiki kayıtların değişmez; eksik olan eklenir, farklı olan “(yedek)” adıyla yanına gelir.</p><div id="yl"></div></details><details><summary>Harita anahtarı</summary><p class="dim">Google anahtarını yazarsan harita Google Maps olur. Anahtar yalnız bu telefonda durur.</p><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin:8px 0 14px"><label for="google">Google Maps anahtarı<input id="google" autocomplete="off" value="${h(ls.get('google', ''))}"></label><button data-a="google">Kaydet</button></div><p class="dim">Boş kalabilir. Esri hesabı açarsan anahtarını buraya yaz.</p><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-top:8px"><label for="esri">Esri anahtarı<input id="esri" autocomplete="off" value="${h(ls.get('esri', ''))}"></label><button data-a="esri">Kaydet</button></div></details><p class="dim" style="margin-top:14px">Sürüm ${SURUM}</p></section>`;
const yb = ([k, a, b, s]) => `<button data-yeni="${k}"${s ? ` data-sis="${s}"` : ''}><b>${a}</b><span>${b}</span></button>`;
const NAV = [['takip', 'Takip', 'M4 20V10M10 20V4M16 20v-7M22 20H2'], ['metraj', 'Metraj', 'M3 8h18v8H3zM7 8v3M11 8v5M15 8v3M19 8v5'], ['nesne', 'Nesneler', 'M3 5h8v14H3zM14 5h7v6h-7zM14 14h7v5h-7z'], ['kot', 'Kot', 'M12 9v3M7 5h10v4H7zM12 12l-6 9M12 12l6 9M12 12v9'], ['malzeme', 'Malzeme', 'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9'], ['isler', 'İşler', 'M4 6l2 2 3-4M4 15l2 2 3-4M13 6h8M13 15h8']];
// ---- ekip: müdürün paneli ve birimlerin ekranı ----
const ekA = () => BAG || ls.get('ekip', null), ortakMi = d => !!d && (BR ? d.bm === BR : !demo && ekA() && (d.ortak || (d.bm && bul(d.ana)?.ortak)));
const altSira = ['su', 'elk', 'guc'], altlar = d => { if (demo || !d || d.k && d.k !== 'isaret') return []; const id = d.ana || d.id, a = d.bm ? [bul(id)] : []; if (!d.bm && !hepsi().some(x => x.ana === id)) return []; return [...a, ...altSira.filter(b => b !== d.bm).map(b => bul(id + '-' + b))].filter(Boolean); };
const anaAd = d => bul(d.ana)?.ad || 'Çizim', katBul = (ana, b) => bul(ana.id + '-' + b) || G.bosKat(ana, b);
const katmanlar = d => { if (BR || demo) return []; const m = d.bm ? bul(d.ana) : bul(d.id) || d; return m?.ortak ? [{ id: m.id, ad: 'Benim' }, ...altSira.map(b => ({ id: m.id + '-' + b, ad: BIRIMLER[b].kisa }))] : []; };
function katmanAc(id) { const m = /^(.*)-(su|elk|guc)$/.exec(id), d = bul(id) || (m && bul(m[1]) ? G.bosKat(bul(m[1]), m[2]) : null); if (!d) return; S.d = kopya(d); ls.set('taslak', S.d); }
const yeniDeg = () => { if (BR || !ekA()) return []; const g = ls.get('gor', 0); return Es.gunluk().filter(q => q.b !== 'ana' && q.k !== ben && q.t > g); };
const birOz = (d, b) => { const k = bul(d.id + '-' + b), e = Es.dosya(`cizim/${d.id}/${b}.json`); return { oz: k ? sonuc.isaret(k).oz : 'Henüz çizim yok', son: e?.t && !e.sil ? `${e.who || 'Adsız'}, ${zaman(e.t)}` : '' }; };
function birimBolum(d) {
  if (BR || demo || d.bm || !d.rows.length && !d.hatlar.some(t => t.nes?.length) && !d.ortak) return '';
  if (!d.ortak) return `<section class="sec"><h2>Ekip</h2><p class="dim" style="margin-top:6px">Su, elektrik ve güç birimleri bu çizimin üstüne kendi hatlarını çizsin.</p><div class="acts"><button data-a="${ekA() ? 'paylas' : 'ekipAc'}" data-d="${h(d.id)}">${ekA() ? 'Bu çizimi ekibe aç' : 'Ekibi kur'}</button></div></section>`;
  return `<section class="sec"><h2>Ekip</h2><div class="list">${altSira.map(b => { const q = birOz(d, b), v = G.devirSay(d, b); return `<div class="brm"><i style="background:${BIRIMLER[b].rk}"></i><b>${BIRIMLER[b].ad}</b><button data-a="birAc" data-d="${h(d.id)}" data-b="${b}">Haritada aç</button><span class="dim">${h(q.oz)}${q.son ? '<br>Son: ' + h(q.son) : ''}</span>${v ? `<button class="dv" data-a="devret" data-d="${h(d.id)}" data-b="${b}">Çizdiğin ${v} bu birime geçsin</button>` : ''}</div>`; }).join('')}</div><div class="acts"><button data-a="ekipAc">Linkler ve değişiklikler</button><button data-a="paylas" data-d="${h(d.id)}">Ekipten kapat</button></div></section>`;
}
const HATAM = { anahtar: 'Anahtar geçmiyor', depo: 'Depo bulunamadı', izin: 'Yazma izni yok', yogun: 'Biraz sonra gidecek', sunucu: 'GitHub yanıt vermedi', internet: 'İnternet yok, sonra gidecek' };
const Es = Ekip({ ls, birim: BR, cihaz: ben, ayar: ekA, kim: () => adim, belgeler: () => Object.values(bekle).filter(d => d?.k === 'isaret' && ortakMi(d) && (!BR || bul(d.ana))), bul,
  al(x) { if (!uygun(x)) return false; bekle[x.id] = x; dolu = !depola(); if (S.d?.id === x.id) { S.d = kopya(x); ls.set('taslak', S.d); G.yeniden(); } return !dolu; },
  kapandi(id) { if (BR) { delete bekle[id]; depola(); if (S.d?.ana === id) { S.d = null; ls.set('taslak', null); G.kapat(); bildir('Müdür bu çizimi kapattı. Çizdiklerin duruyor.'); } } else { const d = bul(id); if (d?.ortak) { const y = { ...d }; delete y.ortak; bekle[id] = y; depola(); if (S.d?.id === id) delete S.d.ortak; } } },
  mesgul: () => !!(document.querySelector('#kam') && G.par?.size) || !!S.d && /^(INPUT|SELECT)$/.test(document.activeElement?.tagName),
  proje(p) { if (typeof p.id === 'string' && typeof p.ad === 'string' && !bul(p.id)) { bekle[p.id] = { id: p.id, k: 'proje', p: '', ad: p.ad, yer: String(p.yer || ''), para: String(p.para || 'LYD'), by: '', who: '', t: +p.t || Date.now() }; depola(); } }, projeAl: id => { const p = bul(id); return p ? { id: p.id, ad: p.ad, yer: p.yer, para: p.para, t: p.t } : undefined; },
  nesneler: () => ls.get('nesneler', []), nesAl(l, hep) { const v = ls.get('nesneler', []), K1 = s => s.trim().toLocaleLowerCase('tr'); let y = 0; for (const q of l) { if (!q || typeof q.ad !== 'string' || q.ad.length > 60 || !(q.en > 0) || !(q.boy > 0)) continue; const i = v.findIndex(o => K1(o.ad) === K1(q.ad)); if (i >= 0 && (!hep || v[i].bm === BR)) continue; const z = { ad: q.ad, en: +q.en, boy: +q.boy, yuk: q.yuk > 0 ? +q.yuk : 2.5, rk: /^#[0-9a-f]{6}$/.test(q.rk) ? q.rk : '#9be0d0', ...(Array.isArray(q.duz) ? { duz: q.duz } : {}), ...(BIRIMLER[q.bm] ? { bm: q.bm } : {}) }; i >= 0 ? v[i] = z : v.push(z); y = 1; } if (y) ls.set('nesneler', v); },
  oldu(p) { const y = scrollY; if (document.querySelector('#kam')) { G.arac(); G.ciz(); } else if (S.d) { if (S.d.k === 'isaret') { G.form(); scrollTo(0, y); } } else { ciz(); scrollTo(0, y); }
    if (BR) { if (esIlk && p.some(q => /ana\.json$/.test(q))) bildir('Müdürün çizimi güncellendi.'); } else { const l = yeniDeg().filter(q => q.t > esT); if (l.length && S.tab !== 'ekip') bildir(`${BIRIMLER[l[0].b].ad}: ${l[0].m[0][0]}${l.length > 1 || l[0].m.length > 1 ? ' ve başka değişiklikler' : ''}`); } esIlk = true; esT = Date.now(); },
  durum() { if (!ekA()) { esYazi = ''; return durum(); } const n = Es.kalan(); esYazi = Es.hata ? HATAM[Es.hata] : n ? 'Gönderilecek' : BR ? 'Müdüre gönderildi' : 'Ekiple eşit'; durum(); if (!S.d && (S.tab === 'ekip' || S.tab === 'cizim') && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && Es.hata !== esH) { esH = Es.hata; ciz(); } } });
let esIlk = false, esT = Date.now(), esH = '';
EKRAN.cizim = () => {
  const l = hepsi().filter(x => x.k === 'isaret' && !x.bm).sort((a, b) => b.t - a.t);
  return `<h2>Çizimler</h2>${Es.hata === 'anahtar' || Es.hata === 'depo' ? '<p class="cut" style="margin-top:8px">Bu link artık geçmiyor. Müdürden yeni link iste. Çizdiklerin telefonda duruyor.</p>' : ''}${l.map(d => { const q = birOz(d, BR); return `<div class="card" style="margin:14px 0 0"><h3>${h(d.ad || 'Adsız')}</h3><p class="dim">${h(bul(d.p)?.ad || '')}</p><p style="margin-top:6px">${h(q.oz)}</p><div class="acts" style="margin-top:12px"><button class="main" data-a="birAc" data-d="${h(d.id)}" data-b="${BR}">Haritada çiz</button><button data-a="birForm" data-d="${h(d.id)}">Malzeme listesi</button></div></div>`; }).join('') || `<p class="dim" style="margin-top:12px">${Es.son ? 'Müdür henüz çizim açmadı. Açınca burada görünür.' : Es.hata ? 'Çizimler alınamadı. İnterneti kontrol et.' : 'Çizimler alınıyor.'}</p>`}<p class="dim" style="margin-top:18px">Çizdiklerin kendiliğinden kaydedilir ve internet varken müdüre gider. Sürüm ${SURUM}</p>`;
};
EKRAN.ekip = () => {
  const a = ls.get('ekip', null), bas = '<div class="head"><h2>Ekip</h2><button class="txt" data-tab="takip">Geri</button></div>';
  if (!a) return bas + `<p style="margin-top:8px">Her birime kendi haritasının linkini gönderirsin. Yaptıkları senin çiziminde birleşir. Kayıtlar GitHub hesabındaki gizli bir depoda durur.</p>
  <ol class="adm"><li><b>Gizli depo aç</b><p class="dim">Açılan sayfada Private seçili olsun, en alttaki yeşil Create repository düğmesine bas.</p><a class="dg" target="_blank" rel="noopener" href="https://github.com/new?name=santiye-kayit&visibility=private&description=%C5%9Eantiye%20defteri%20kay%C4%B1tlar%C4%B1">GitHub’da depo aç</a></li>
  <li><b>Anahtar oluştur</b><p class="dim">Repository access bölümünde Only select repositories’i seç ve santiye-kayit deposunu işaretle. Alttaki Generate token’a bas, çıkan yazıyı kopyala. Anahtarı kimseye yazma, yalnız buraya yapıştır.</p><a class="dg" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=santiye-defteri&description=%C5%9Eantiye%20defteri%20ekip&expires_in=365&contents=write">GitHub’da anahtar oluştur</a></li>
  <li><b>Buraya yaz</b><div class="form" style="margin-top:8px"><label class="w" for="e-r">Depo<input id="e-r" autocomplete="off" autocapitalize="none" spellcheck="false" value="sirkurtai/santiye-kayit"></label><label class="w" for="e-a">Anahtar<input id="e-a" type="password" autocomplete="off" placeholder="github_pat_ ile başlar"></label></div><p class="cut" id="hata" role="alert"></p><div class="acts"><button class="main" data-a="ekipBagla">Bağla</button></div></li></ol>`;
  const c = hepsi().filter(x => x.k === 'isaret' && !x.bm && x.p === S.pj && (x.ortak || x.rows.length || x.hatlar.some(t => t.nes?.length))).sort((x, y) => y.t - x.t), g = ls.get('gor', 0), l = Es.gunluk().filter(q => q.b !== 'ana').slice(0, 60);
  return bas + `${Es.hata ? `<p class="cut" style="margin-top:8px">${h(HATAM[Es.hata])}.${Es.hata === 'anahtar' ? ' Aşağıdan bağlantıyı kesip yeni anahtarla bağla, linkleri yeniden gönder.' : ''}</p>` : ''}
  <section class="sec"><h2>Değişiklikler</h2>${l.length ? `<div class="list">${l.map(q => `<div class="dgs${q.k !== ben && q.t > g ? ' yn1' : ''}"><i style="background:${BIRIMLER[q.b].rk}"></i><b>${BIRIMLER[q.b].ad}</b><span class="dim">${h(q.w || 'Adsız')}, ${h(zaman(q.t))}<br>${h(bul(q.id)?.ad || 'Kapalı çizim')}</span><div>${q.m.map(([y, hat]) => `<button data-a="degGit" data-d="${h(q.id + '-' + q.b)}" data-h="${h(hat)}">${h(y)}</button>`).join('')}</div></div>`).join('')}</div>${yeniDeg().length ? '<div class="acts"><button data-a="gordum">Hepsini gördüm</button></div>' : ''}` : '<p class="dim" style="margin-top:8px">Birimler çizdikçe burada sırayla görünür.</p>'}</section>
  <section class="sec"><h2>Ekibin gördüğü çizimler</h2>${c.map(d => `<label class="tik"><input type="checkbox" data-pay="${h(d.id)}"${d.ortak ? ' checked' : ''}>${h(d.ad || 'Adsız')}</label>`).join('') || '<p class="dim" style="margin-top:8px">Bu projede henüz çizim yok.</p>'}</section>
  <section class="sec"><h2>Link gönder</h2><p class="dim" style="margin-top:6px">Kişinin adını yaz, linki WhatsApp’tan gönder. Linki alan o birimin haritasını açar; başkasına iletmemesini söyle.</p>${altSira.map(b => `<div class="lnk"><label for="k-${b}"><b>${BIRIMLER[b].ad}</b><input id="k-${b}" maxlength="60" autocomplete="off" placeholder="Kişinin adı" value="${h(ls.get('kisiler', {})[b] || '')}"></label><button class="main" data-a="linkVer" data-b="${b}">Gönder</button></div>`).join('')}</section>
  <section class="sec"><details><summary>Bağlantı</summary><p class="dim">Depo: ${h(a.o + '/' + a.r)}. Bir linki geçersiz kılmak için GitHub’da anahtarı sil, yenisini oluşturup buraya bağla ve linkleri yeniden gönder.</p><div class="acts"><button data-a="esitle">Şimdi eşitle</button><button class="red" data-a="ekipKes">Bağlantıyı kes</button></div></details></section>`;
};
function ust() {
  if (BR) { $('#pj').innerHTML = adim ? `<span class="dim" style="color:inherit">${h(adim)}</span>` : ''; $('#nav').innerHTML = [['cizim', 'Çizimler', NAV[1][2]], ['nesne', 'Nesneler', NAV[2][2]]].map(([k, a, i]) => `<button data-tab="${k}"${S.tab === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg>${a}</button>`).join(''); return durum(); }
  const p = hepsi().filter(x => x.k === 'proje').sort((a, b) => b.t - a.t);
  if (p.length && !p.some(x => x.id === S.pj)) S.pj = p[0].id;
  $('#pj').innerHTML = p.length ? `<select id="pjs" aria-label="Proje">${p.map(x => `<option value="${h(x.id)}"${x.id === S.pj ? ' selected' : ''}>${h(x.ad)}</option>`).join('')}</select><button data-yeni="proje">Yeni proje</button>` : '';
  $('#nav').innerHTML = NAV.map(([k, a, i]) => `<button data-tab="${k}"${S.tab === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg>${a}</button>`).join('');
  durum();
}
function ciz() {
  const odak = document.activeElement?.id, deg = odak?.startsWith('i-') ? document.activeElement.value : null;
  ust(); if (S.d) return;
  if (BR && adim) return ana.innerHTML = EKRAN[S.tab in EKRAN ? S.tab : 'cizim']();
  if (!adim && !demo) return ana.innerHTML = '<div class="card"><h2>Önce adını yaz</h2><p class="dim" style="margin:6px 0 12px">Girdiğin kayıtların yanında bu ad görünür.</p><label for="adim">Ad soyad<input id="adim" maxlength="60" autocomplete="name"></label><div class="acts"><button class="main" data-a="ad">Devam et</button>' + (BR ? '' : '<button data-a="demo">Önce örneğe bak</button>') + '</div></div>';
  if (!hepsi().some(x => x.k === 'proje')) return ana.innerHTML = !yuklendi ? '<p class="dim">Kayıtlar yükleniyor. İnternet yavaşsa biraz sürebilir.</p>' : '<h2>İlk projeni aç</h2><p style="margin-top:8px">Metraj, kot, malzeme ve iş kayıtları projenin içinde toplanır.</p><div class="acts"><button class="main" data-yeni="proje">Proje aç</button><button data-a="demo">Örnek projeye bak</button></div>' + altBilgi();
  ana.innerHTML = demoSerit() + EKRAN[S.tab]();
  if (deg !== null) { const e = document.getElementById(odak); if (e) { e.value = deg; e.focus({ preventScroll: true }); } }
}
let tz; function bildir(m, geri) { const t = $('#toast'); t.innerHTML = `<span>${h(m)}</span>` + (geri ? '<button>Geri al</button>' : ''); t.hidden = false; if (geri) t.lastChild.onclick = () => { t.hidden = true; geri(); }; clearTimeout(tz); tz = setTimeout(() => t.hidden = true, geri ? 8000 : 3500); }
function ac(d) { if (!demo) ls.set('ilk', d.k === 'isaret' && bul(d.id) ? d : null); S.d = kopya(d); S.nok = '0_0'; taslak(); ust(); duzenle(); scrollTo(0, 0); }
function kapat() { S.d = null; if (!demo) ls.set('taslak', null); ciz(); scrollTo(0, 0); }
const imza = x => ({ ...x, by: x.by || (demo ? 'o1' : ben), who: x.who || (demo ? 'Sen' : adim), t: Date.now() });
const hucreYaz = v => typeof v === 'number' ? !isFinite(v) ? '' : String(+v.toFixed(3)).replace('.', ',') : String(v ?? '');
const korun = v => /^[=+@\t]/.test(v) || /^-[^\d]/.test(v) ? "'" + v : v; // Excel formülü sanmasın

const G = Guzergah({ get S() { return S; }, on: ON, birim: BR, altlar, katmanlar, katmanAc, birimBolum, anaAd, bitti: () => { if (ortakMi(S.d)) Es.esitle(true); }, get para() { return para(); }, get down() { return down; }, get demo() { return demo; }, $, h, ls, yeniId, taslak, bildir, duzenle: () => duzenle(), dl, uyar, bul, benimMi: d => !d.by || d.by === ben || sahip || demo, serit: () => demoSerit(), defter: () => kay('kot'), dosyaVer: (...q) => dosyaVer(...q), projeAd: () => proje()?.ad || '', yenile: () => { const y = scrollY; ciz(); scrollTo(0, y); }, degisti: d => { const e = !demo && ls.get('ilk', null); return !!e && e.id === d.id && ozu(e) !== ozu(d); }, boruyaAc: y => { yaz(imza(S.d)); ac({ id: yeniId(), k: 'boru', p: S.pj, ...yeni.boru(), ...y }); bildir('Boru metrajı açıldı, güzergâh kaydedildi.'); } });
const IS = {
  ekipAc() { S.d = null; if (!demo) ls.set('taslak', null); S.tab = 'ekip'; ciz(); scrollTo(0, 0); Es.esitle(); },
  async ekipBagla(q, b) {
    const m = /^(?:https:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec($('#e-r').value.trim()), a = $('#e-a').value.trim(); if (!m) return $('#hata').textContent = 'Depoyu hesapadı/depoadı biçiminde yaz.'; if (!/^[\w]{20,}$/.test(a)) return $('#hata').textContent = 'Anahtarı eksiksiz yapıştır. github_pat_ ile başlar.';
    b.disabled = true; $('#hata').textContent = 'Deneniyor'; ls.set('ekip', { o: m[1], r: m[2], a }); const s = await Es.dene(); if (s) { ls.set('ekip', null); b.disabled = false; return $('#hata').textContent = s; } document.activeElement?.blur?.(); ciz(); bildir('Bağlandı. Şimdi ekibin göreceği çizimi işaretle.'); Es.esitle(true);
  },
  ekipKes() { const e = ls.get('ekip', null); ls.set('ekip', null); esYazi = ''; ciz(); bildir('Bağlantı kesildi. Çizimlerin duruyor.', () => { ls.set('ekip', e); ciz(); Es.esitle(); }); },
  paylas(q) {
    const d = bul(q.d) || (S.d?.id === q.d ? S.d : null); if (!d) return; const y = { ...kopya(d) }; if (y.ortak) delete y.ortak; else { if (!koor(y.k0)?.ll) { bildir('Önce haritada bir şey çiz, yeri belli olsun.'); return ciz(); } y.ortak = 1; if (!y.ad.trim()) y.ad = otoAd(y); }
    if (S.d?.id === d.id) { if (y.ortak) S.d.ortak = 1; else delete S.d.ortak; S.d.ad ||= y.ad; ls.set('taslak', S.d); } bekle[y.id] = y; depola(); if (y.ortak) Es.ac(y.id); else Es.kapat(y.id); Es.esitle(true); if (S.d) duzenle(); else ciz(); bildir(y.ortak ? `${y.ad} ekibe açıldı.` : `${y.ad} ekipten kapandı. Çizdikleri sende duruyor.`);
  },
  birAc(q) { const m = bul(q.d); if (!m) return; if (BR) ac(katBul(m, BR)); else { if (S.d?.id !== m.id) ac(m); G.anaD = m.id; katmanAc(m.id + '-' + q.b); } G.hat = ''; G.ac(); },
  birForm(q) { const m = bul(q.d); if (m) ac(katBul(m, BR)); },
  devret(q) { const m = bul(q.d); if (!m) return; const a = kopya(S.d?.id === m.id ? S.d : m), k = kopya(katBul(m, q.b)), eA = kopya(a), eK = kopya(k), koy = (x, y) => { bekle[x.id] = imza(x); bekle[y.id] = imza(y); depola(); if (S.d?.id === x.id) { S.d = kopya(x); ls.set('taslak', S.d); duzenle(); } Es.esitle(true); }; G.devret(a, k); koy(a, k); bildir(`${BIRIMLER[q.b].ad} artık bunları düzenleyebilir.`, () => koy(eA, eK)); },
  degGit(q) { const d = bul(q.d), m = d && bul(d.ana); if (!m) return bildir('Bu çizim artık yok.'); ac(m); G.anaD = m.id; katmanAc(d.id); if (q.h && d.hatlar.some(t => t.id === q.h)) G.bolge({ h: q.h }); else { G.hat = ''; G.ac(); } },
  gordum() { ls.set('gor', Date.now()); ciz(); },
  async linkVer(q) {
    const ad = $('#k-' + q.b).value.trim(); if (!ad) { bildir('Önce kişinin adını yaz.'); return $('#k-' + q.b).focus(); } const k = ls.get('kisiler', {}); k[q.b] = ad; ls.set('kisiler', k); const url = location.origin + location.pathname + '#' + EKH.link({ ...ls.get('ekip'), b: q.b, ad }), text = `${ad}, ${BIRIMLER[q.b].ad} haritan. Linki Safari veya Chrome’da aç, başkasına iletme.`;
    if (navigator.share) try { return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text + '\n' + url); bildir('Link kopyalandı. WhatsApp’a yapıştır.'); } catch { bildir('Link kopyalanamadı.'); }
  },
  async esitle() { bildir('Eşitleniyor'); const v = await Es.esitle(true); ciz(); bildir(v ? 'Eşitlendi.' : (HATAM[Es.hata] || 'Olmadı') + '.'); },
  nesSekme(q) { S.ns = q.k2; ciz(); },
  yerGit(q) { const d = S.d?.id === q.d ? S.d : bul(q.d); if (!d) return; if (d.bm && !BR && bul(d.ana)) { ac(bul(d.ana)); G.anaD = d.ana; katmanAc(d.id); } else if (S.d !== d) ac(d); G.bolge({ h: q.h, i: q.i, gr2: q.gr2 }); },
  yerAc(q, b) { const e = b.parentElement.querySelector('.yn'), d = bul(q.d); if (!d) return; const ac1 = e.hidden; if (ac1) e.innerHTML = G.yerNes(d, q.h); e.hidden = !ac1; b.setAttribute('aria-expanded', ac1); },
  kapiAc(q) { G.kapiAc(q.n2); },
  nesEkle() { const ad = $('#y-ad').value.trim(), s = G.nesEkle(ad, $('#y-en').value, $('#y-boy').value, $('#y-yuk').value); if (s) return bildir(s); ciz(); bildir(`${ad} listeye eklendi`); },
  nesSil(q) { const geri = G.nesSil(q.n2); ciz(); bildir(`${q.n2} listeden silindi. Haritadakiler duruyor.`, () => { geri(); if (S.tab === 'nesne') ciz(); }); },
  async yedekler() { let l = []; try { l = (await yDepo('readonly', s => s.getAll())).sort((x, y) => y.t - x.t); } catch {} if ($('#yl')) $('#yl').innerHTML = l.map(o => { let n = 0; try { n = Object.values(JSON.parse(o.metin)).filter(x => x && TUR[x.k] && x.k !== 'proje').length; } catch {} return `<div class="kes" style="grid-template-columns:minmax(0,1fr) auto"><span>${h(gunYaz(gun(o.t)))} ${h(new Date(o.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }))}, ${n} kayıt</span><button data-a="yedekAl" data-y="${h(o.ad)}">Geri getir</button></div>`; }).join('') || '<p class="dim" style="margin-top:8px">Henüz yedek yok.</p>'; },
  async yedekAl(q) {
    let v; try { const o = (await yDepo('readonly', s => s.getAll())).find(o => o.ad === q.y); v = { k: Object.values(JSON.parse(o.metin)), t: o.t }; } catch { return bildir('Bu yedek okunamadı.'); } let y = 0, f = 0;
    for (const x of v.k) { if (!x || !KAYIT[x.k] || !uygun(x)) continue; const e = bekle[x.id]; if (!e) { bekle[x.id] = x; y++; } else if (ozu(e) !== ozu(x) && !['proje', 'kisi', 'iler', 'is', 'mal'].includes(x.k)) { const ad = `${x.ad} (yedek ${gunYaz(gun(v.t))})`; if (Object.values(bekle).some(z => z?.ad === ad && z.p === x.p)) continue; const id = yeniId(); bekle[id] = { ...x, id, ad }; f++; } }
    dolu = !depola(); ciz(); bildir(dolu ? 'Telefonda yer kalmadı.' : y || f ? `${y} eksik kayıt geri geldi, ${f} eski hâl yanına eklendi.` : 'Yedekteki her şey zaten sende var.');
  },
  gonderDosya() { const k = Object.values(bekle).filter(Boolean); if (!k.length) return bildir('Gönderilecek kayıt yok.'); dosyaVer('santiye-' + (adim || 'kayit').replace(/[^\p{L}\d_-]+/gu, '-') + '-' + gun() + '.json', JSON.stringify({ tur: 'santiye-defteri', surum: 1, kayit: k, nesneler: ls.get('nesneler', []) }), 'application/json'); },
  alDosya() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files[0]; if (f) icerAl(await f.text()); }; i.click(); },
  google() { ls.set('google', $('#google').value.trim()); ls.set('gsoz', null); G.googleAc(); bildir($('#google').value.trim() ? 'Google anahtarı kaydedildi. Haritayı açınca Google gelecek.' : 'Google anahtarı silindi'); },
  esri() { ls.set('esri', $('#esri').value.trim()); bildir('Harita anahtarı kaydedildi'); },
  ad() { const v = $('#adim').value.trim(); if (!v) return $('#adim').focus(); adim = v; ls.set('ad', v); kisiYaz(); ciz(); },
  demo() { demo = ornek(); S.pjE = S.pj; S.pj = 'ornek'; S.tab = 'takip'; S.kisi = ''; ciz(); scrollTo(0, 0); },
  demoKapat() { demo = null; S.d = null; S.kisi = ''; S.pj = S.pjE || ''; S.tab = 'takip'; ciz(); },
  vazgec: kapat,
  ilkHal() { const e = ls.get('ilk', null), s = kopya(S.d); if (e?.id !== s.id) return; S.d = kopya(e); taslak(); duzenle(); bildir('Açtığın andaki hâline döndü', () => { bekle[s.id] = imza({ ...s, ad: otoAd(s) }); dolu = !depola(); if (S.d?.id === s.id) { S.d = s; taslak(); duzenle(); } else ciz(); }); },
  kaydet() {
    const d = S.d; if (d.k === 'plan' && !noktaYaz()) return;
    if (d.k === 'isaret') d.ad = otoAd(d);
    if (!d.ad.trim()) { $('#hata').textContent = 'Kaydetmek için ad yaz.'; return $('#f-b-ad').focus(); }
    if ((d.k === 'mal' || d.k === 'is') && !(N(d.k === 'mal' ? d.mik : d.top) > 0)) { $('#hata').textContent = 'Miktarı sayı olarak yaz. Örnek: 12,5'; return; }
    if (d.k === 'proje') { S.pj = d.id; ls.set('pj', S.pj); }
    S.d = null; if (!demo) ls.set('taslak', null); yaz(imza(d)); scrollTo(0, 0); bildir('Kaydedildi'); if (ortakMi(d)) Es.esitle(true);
  },
  sil() {
    const d = bul(S.d.id); if (d.k === 'proje' && hepsi().some(x => x.p === d.id)) return $('#hata').textContent = 'Bu projede kayıt var. Önce içindeki kayıtları sil.';
    S.d = null; if (!demo) ls.set('taslak', null); yaz(d, true); if (d.ortak && ekA()) Es.kapat(d.id); bildir('Silindi', () => { if (d.ortak && ekA()) Es.ac(d.id); yaz(d); });
  },
  satir() {
    const d = S.d, s = d.rows.at(-1), y = bos[d.k]();
    if (d.k === 'boru') { const m = /^(.*?)(\d+)$/.exec(s?.n || ''); y.n = m ? m[1] + (+m[2] + 1) : ''; }
    if (d.k === 'kablo' && s) Object.assign(y, { tip: s.tip, adet: s.adet, pay: s.pay }); if (d.k === 'hacim' && s) y.tip = s.tip;
    if (d.k === 'kot' && (!s || s.t === 'I')) { y.t = 'G'; y.n = s?.n || ''; }
    d.rows.push(y); taslak(); duzenle(); const r = document.querySelectorAll('.row'), e = r[r.length - 1]; e.scrollIntoView({ block: 'center' }); (d.k === 'kot' && y.t === 'G' ? e.querySelector('[data-f=v]') : e.querySelector('input')).focus({ preventScroll: true });
  },
  denge() { S.d.pk = planHesap(S.d).denge.toFixed(3).replace('.', ','); $('#f-b-pk').value = S.d.pk; taslak(); hesapla(); },
  sonraki() { if (!noktaYaz()) return; const [r, c] = S.nok.split('_').map(Number), i = (r * S.d.C + c + 1) % (S.d.R * S.d.C); S.nok = Math.floor(i / S.d.C) + '_' + i % S.d.C; hesapla(); nokta(true); const g = document.querySelector(`[data-n="${S.nok}"]`), m = $('#harita'); if (g) { const a = g.getBoundingClientRect(), b = m.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) m.scrollLeft += a.left - b.left - 40; } },
  async tablo() { const t = sonuc[S.d.k](S.d).tab.map(r => r.map(hucreYaz).map(korun).join('\t')).join('\n'); try { await navigator.clipboard.writeText(t); bildir('Kopyalandı. Excel’e yapıştırabilirsin.'); } catch { bildir('Kopyalanamadı.'); } },
  async excel() { const t = '\ufeff' + sonuc[S.d.k](S.d).tab.map(r => r.map(v => '"' + korun(hucreYaz(v)).replace(/"/g, '""') + '"').join(';')).join('\r\n'); try { await down.save({ filename: (S.d.ad || TUR[S.d.k]).replace(/[^\p{L}\d ._-]/gu, '').slice(0, 60) + '.csv', data: t }); } catch { bildir('Dosya indirilmedi. Tabloyu kopyalayabilirsin.'); } }
};
document.addEventListener('click', e => {
  const n = e.target.closest('[data-n]'); if (n && S.d) { if ($('#p-v').value.trim() !== (S.d.z[S.nok] || '') && !noktaYaz()) return; S.nok = n.dataset.n; hesapla(); return nokta(true); }
  const b = e.target.closest('button,summary[data-a]'); if (!b) return; const D = b.dataset;
  if (D.isr) { const i = document.getElementById(D.isr), v = i.value.trim(); i.value = v.startsWith('-') ? v.slice(1) : '-' + v; i.dispatchEvent(new Event('input', { bubbles: true })); return i.focus(); }
  if (D.g) return G.is(D.g, D);
  if (D.a) return IS[D.a](D, b);
  if (D.tab) { G.anaD = ''; S.d = null; S.tab = D.tab; if (!demo) ls.set('taslak', null); ciz(); return scrollTo(0, 0); }
  if (D.yeni) return ac({ id: yeniId(), k: D.yeni, p: D.yeni === 'proje' ? '' : S.pj, ...yeni[D.yeni](D.sis) });
  if (D.kisi) { S.kisi = S.kisi === D.kisi ? '' : D.kisi; return ciz(); }
  if (D.ac) { const d = bul(D.ac); if (!d) return; if (d.k === 'iler') { S.tab = 'isler'; ciz(); return scrollTo(0, 0); } return ac(d); }
  if (D.sat) { const d = S.d, i = +D.sat, r = d.rows.splice(i, 1)[0]; taslak(); duzenle(); return bildir('Satır silindi', () => { if (S.d === d) { d.rows.splice(i, 0, r); taslak(); duzenle(); } }); }
  if (D.iler) { const i = document.getElementById('i-' + D.iler), v = N(i.value); if (isNaN(v) || !v) { bildir('Yapılan miktarı sayı olarak yaz.'); return i.focus(); } i.value = ''; i.blur(); const x = imza({ id: yeniId(), k: 'iler', p: S.pj, is: D.iler, mik: String(v).replace('.', ','), tar: gun() }); yaz(x); bildir('Eklendi', () => yaz(x, true)); }
});
document.addEventListener('input', e => {
  if (e.target.dataset.nb) return G.nesOlcu(e.target);
  if (S.d?.k === 'isaret' && G.girdi(e.target)) return;
  const t = e.target, f = t.dataset.f; if (t.id === 'p-a') return S.alet = t.value; if (!f || !S.d) return;
  (t.dataset.r === undefined ? S.d : S.d.rows[t.dataset.r])[f] = t.value; taslak(); hesapla();
});
document.addEventListener('change', e => {
  if (e.target.dataset.nb) return G.nesBit(e.target); if (e.target.dataset.pay) { e.target.blur(); return IS.paylas({ d: e.target.dataset.pay }); }
  const t = e.target; if (t.id === 'pjs') { S.pj = t.value; S.d = null; S.kisi = ''; if (!demo) { ls.set('pj', S.pj); ls.set('taslak', null); } return ciz(); }
  if (t.id === 'p-g') { S.giris = t.value; return nokta(); }
  if (S.d && t.tagName === 'SELECT' && ['mod', 'yon', 'C', 'R'].includes(t.dataset.f)) { S.nok = '0_0'; const id = t.id; duzenle(); document.getElementById(id)?.focus({ preventScroll: true }); }
});
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'p-v') { e.preventDefault(); IS.sonraki(); } if (e.target.id === 'adim') IS.ad(); if (e.target.id === 'h-g') G.is('git'); if (e.target.id === 'h-ad') { e.target.blur(); G.is('adtamam'); } });

// sayfanın kendisi büyümesin: iki parmak yalnız haritayı büyütür, çift dokunma bir şey yapmaz
for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

function ornek() {
  const GUN = 864e5, t = Date.now(), g = n => gun(t + n * GUN), m = new Map(), ek = (id, k, by, once, o) => m.set(id, { id, k, p: k === 'proje' || k === 'kisi' ? '' : 'ornek', by, who: { o1: 'Mühendis', o2: 'Boru ekibi', o3: 'Kablo ekibi', o4: 'Topoğraf' }[by], t: t - once * 36e5, ...o });
  ek('ornek', 'proje', 'o1', 900, { ad: 'Örnek: sahil yolu altyapı', yer: '', para: 'LYD' });
  ['Mühendis', 'Boru ekibi', 'Kablo ekibi', 'Topoğraf'].forEach((ad, i) => ek('ok' + i, 'kisi', 'o' + (i + 1), 900, { ad }));
  ek('b', 'boru', 'o2', 3, { ...yeni.boru(), ad: 'K1 kanalizasyon hattı', rows: [['B1', '', '4,80', '3,10'], ['B2', '45', '4,72', '2,87'], ['B3', '50', '4,95', '2,62'], ['B4', '48', '4,60', '2,38'], ['B5', '42', '4,35', '2,17']].map(([n, l, z, a]) => ({ n, l, z, a, h: '' })) });
  ek('c', 'kablo', 'o3', 6, { ...yeni.kablo(), ad: 'Aydınlatma besleme', rows: [['Pano → D1', '4x16 NYY', '85', '1', '4', '1,5'], ['D1 → D8', '4x10 NYY', '245', '1', '14', '1'], ['Pano → Pompa', '1x95 NYY', '60', '4', '3', '2']].map(([n, tip, l, adet, dik, pay]) => ({ n, tip, l, adet, dik, pay })) });
  ek('a', 'hacim', 'o1', 27, { ...yeni.hacim(), ad: 'Yan yol 0+000 – 0+320', rows: [['kazi', '45'], ['temel', '20'], ['asfalt', '6']].map(([tip, x]) => ({ n: '0+000 – 0+320', tip, l: '320', b: '7', h: x })) });
  ek('k', 'kot', 'o4', 1, { ...yeni.kot(), ad: 'Yol ekseni kotları', rs: '4,250', son: '4,612', rows: [['RS1', 'G', '1,525', ''], ['0+000', 'O', '1,310', '4,400'], ['0+020', 'O', '1,245', '4,460'], ['T1', 'I', '1,118', ''], ['T1', 'G', '1,406', ''], ['0+040', 'O', '1,532', '4,600'], ['RS2', 'I', '1,454', '']].map(([n, t, v, pk]) => ({ n, t, v, pk })) });
  const zz = [[4.10, 4.32, 4.55, 4.70, 4.78], [4.02, 4.28, 4.60, 4.88, 4.90], [3.85, 4.05, 4.38, 4.62, 4.71], [3.70, 3.88, 4.12, 4.30, 4.45]], z = {}; zz.forEach((r, a) => r.forEach((v, c) => z[a + '_' + c] = v.toFixed(2).replace('.', ',')));
  ek('p', 'plan', 'o4', 5, { ...yeni.plan(), ad: 'Pompa istasyonu sahası', pk: '4,35', z });
  [['m1', 'gelen', 'HDPE Ø315 boru', '40', 'adet', '310', 90], ['m2', 'kul', 'HDPE Ø315 boru', '23', 'adet', '', 8], ['m3', 'gelen', 'Yatak kumu', '120', 'm³', '35', 70], ['m4', 'kul', 'Yatak kumu', '74', 'm³', '', 9], ['m5', 'gider', 'Ekskavatör', '6', 'gün', '900', 30]].forEach(([id, yon, ad, mik, bir, fiyat, o]) => ek(id, 'mal', 'o2', o, { yon, ad, mik, bir, fiyat, tar: gun(), not: '' }));
  ek('n', 'isaret', 'o3', 2, G.ornek());
  ek('i1', 'is', 'o1', 500, { ad: 'Ø315 boru döşeme', top: '185', bir: 'm', bas: g(-10), bit: g(6), sor: 'o2' }); ek('i2', 'is', 'o1', 499, { ad: 'Kablo çekimi', top: '640', bir: 'm', bas: g(-8), bit: g(4), sor: 'o3' });
  ek('j1', 'iler', 'o2', 30, { is: 'i1', mik: '70' }); ek('j2', 'iler', 'o2', 4, { is: 'i1', mik: '52' }); ek('j3', 'iler', 'o3', 7, { is: 'i2', mik: '210' });
  return m;
}

// ---- açılış ----
function kisiYaz() { if (!adim || demo) return; const id = 'kisi-' + ben.replace(/[^A-Za-z0-9_.~:@+-]/g, '_'); const v = bul(id); if (v?.ad !== adim) yaz({ id, k: 'kisi', p: '', by: ben, who: adim, ad: adim, t: Date.now() }); }
// ---- dosyayla kayıt gönderme ve alma ----
async function dosyaVer(ad, metin, tur) {
  const f = new File([metin], ad, { type: tur });
  if (navigator.canShare?.({ files: [f] }) && /iPhone|iPad|Android|Macintosh.*Mobile/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
const KAYIT = { boru: 1, kablo: 1, hacim: 1, kot: 1, plan: 1, mal: 1, is: 1, iler: 1, proje: 1, kisi: 1, isaret: 1 };
function icerAl(metin) {
  let v; try { v = JSON.parse(metin); } catch { return bildir('Bu dosya Şantiye defteri kaydı değil.'); }
  if (v?.tur !== 'santiye-defteri' || !Array.isArray(v.kayit)) return bildir('Bu dosya Şantiye defteri kaydı değil.');
  let y = 0, g = 0; for (const x of v.kayit) { if (!x || typeof x.id !== 'string' || !KAYIT[x.k] || typeof x.t !== 'number') continue; if (!uygun(x)) continue; const e = bekle[x.id]; if (!e) y++; else if (e.t < x.t) g++; else continue; bekle[x.id] = x; }
  if (Array.isArray(v.nesneler)) { const l = ls.get('nesneler', []), K1 = s => String(s).trim().toLocaleLowerCase('tr'); for (const q of v.nesneler) if (q && typeof q.ad === 'string' && q.ad.length < 61 && q.en > 0 && q.boy > 0 && !l.some(o => K1(o.ad) === K1(q.ad))) l.push({ ad: q.ad, en: +q.en, boy: +q.boy, yuk: q.yuk > 0 ? +q.yuk : 2.5, rk: /^#[0-9a-f]{6}$/.test(q.rk) ? q.rk : '#9be0d0' }); ls.set('nesneler', l); }
  dolu = !depola(); ciz(); bildir(dolu ? 'Telefonda yer kalmadı.' : y || g ? `${y} yeni, ${g} güncellenen kayıt alındı.` : 'Dosyadaki kayıtlar zaten sende var.');
}
// bozuk dosya ekranı kilitlemesin: kayıt hesaplanamıyorsa alınmaz
function uygun(x) { try { if (typeof (x.ad ?? '') !== 'string') return false; if (sonuc[x.k]) sonuc[x.k](x); return true; } catch { return false; } }
function baglan() { yuklendi = true; sahip = true; down = { save: ({ filename, data }) => dosyaVer(filename, data, 'text/csv') }; navigator.storage?.persist?.().catch(() => {}); kisiYaz(); if (!S.d) ciz(); if (ekA()) Es.esitle(); }
function basla(x) {
  if (x?.S) { S = x.S; if (x.demo) demo = new Map(x.demo); } else { const d = ls.get('taslak', null); if (d?.k && yeni[d.k]) { S.d = d; if (d.p) S.pj = d.p; S.geldi = 1; } }
  ust(); if (S.d) { duzenle(); if (S.d.k === 'isaret' && ls.get('acik', 0)) G.ac(); if (S.geldi) { delete S.geldi; bildir('Yarım kalan kaydın açıldı.'); } } else ciz(); baglan();
}
basla();
}
