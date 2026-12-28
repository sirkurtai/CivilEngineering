// Güzergâh ve keşif: harita + kamera çalışma ekranı, hat ayarları, malzeme listesi
function Guzergah(A) {
  const { $, h, ls, yeniId, bildir } = A, V = (v, n = 3) => (Math.abs(v) < .5 * 10 ** -n ? 0 : v).toFixed(n).replace('.', ','), D = () => A.S.d;
  const TIP = { nokta: 'Hat noktası', menhol: 'Menhol', toplama: 'Toplama noktası', bina: 'Bina çıkışı', catal: 'Hat bağlantısı', ek: 'Ek odası', direk: 'Direk', vana: 'Vana', pano: 'Pano' }, HAT = { ana: 'Ana boru hattı', tali: 'Tali boru hattı', kablo: 'Kablo hattı', alan: 'Alan' };
  const RENK = { boru: 'var(--fill)', kablo: 'var(--cut)', alan: 'var(--ink)' };
  const YER = { yatak: '10', gomlek: '30' };
  // ilk: tali kolun başladığı nokta. Çap ve eğimler başlangıç değeridir, hat ayarından değişir
  const SIS = {
    pis: { ad: 'Pis su', ilk: 'bina', bas: 'Binaya', ana: { cins: 'PVC', cap: '200', en: '0,80', der: '1,50', ...YER, boy: '6', egim: '0,5' }, tali: { cins: 'PVC', cap: '160', en: '0,60', der: '1,00', ...YER, boy: '6', egim: '1' } },
    yagmur: { ad: 'Yağmur drenajı', ilk: 'toplama', bas: 'Toplama noktasına', ana: { cins: 'Koruge', cap: '300', en: '0,90', der: '1,50', ...YER, boy: '6', egim: '0,5' }, tali: { cins: 'PVC', cap: '200', en: '0,60', der: '1,00', ...YER, boy: '6', egim: '1' } },
    temiz: { ad: 'Temiz su', ilk: 'bina', bas: 'Binaya', ana: { cins: 'PE100', cap: '110', en: '0,60', der: '1,00', ...YER, boy: '12', egim: '' }, tali: { cins: 'PE100', cap: '32', en: '0,40', der: '0,80', ...YER, boy: '100', egim: '' } }
  };
  const sis = () => SIS[D()?.sistem] || SIS.pis;
  const hatYeni = (c, no, S1 = sis()) => { const boru = c === 'ana' || c === 'tali', tur = boru ? 'boru' : c; return { id: yeniId(), tur, ad: (boru ? { ana: 'Ana hat', tali: 'Tali hat' }[c] : HAT[c]) + ' ' + no, ...(boru ? { sinif: c, bak: '', ...S1[c] } : { kablo: { tip: '4x16 NYY', adet: '1', koruma: '0', kcap: '110', en: '0,40', der: '0,80', kum: '20', pay: '1', fire: '5', makara: '500' }, alan: { mal: 'asfalt', kal: '6', yog: '2,40' } }[c]) }; };
  const sinif = t => t.tur !== 'boru' ? t.tur : t.sinif === 'tali' ? 'tali' : 'ana', aktif = () => D().hatlar.find(t => t.id === G.hat);
  const ALAN = {
    boru: [['ad', 'Hat adı'], ['sinif', 'Hat türü', 0, [['ana', 'Ana hat'], ['tali', 'Tali hat']]], ['cins', 'Boru cinsi'], ['cap', 'Dış çap (mm)', 1], ['en', 'Hendek genişliği (m)', 1], ['der', 'Hendek derinliği (m)', 1], ['egim', 'Boru eğimi (%)', 1], ['bak', 'İlk noktanın akar kotu', 1], ['yatak', 'Yatak (cm)', 1], ['gomlek', 'Boru üstü gömlek (cm)', 1], ['boy', 'Boru boyları (m), örn. 6 veya 6; 3; 1']],
    kablo: [['ad', 'Hat adı'], ['tip', 'Kablo tipi'], ['adet', 'Kaç kablo', 1], ['koruma', 'Kaç koruma borusu', 1], ['kcap', 'Koruma borusu çapı (mm)', 1], ['en', 'Hendek genişliği (m)', 1], ['der', 'Hendek derinliği (m)', 1], ['kum', 'Kum kalınlığı (cm)', 1], ['pay', 'Her uçta pay (m)', 1], ['makara', 'Makara boyu (m)', 1], ['fire', 'Fire (%)', 1]],
    alan: [['ad', 'Alan adı'], ['mal', 'Malzeme', 0, Object.entries(HTIP)], ['kal', 'Kalınlık (cm)', 1], ['yog', 'Asfalt yoğunluğu (t/m³)', 1]]
  };
  const G = { SIS, mod: 'ekle', tip: 'nokta', hat: '', kol: '', sec: '', bak: null };

  // ---- canlı uydu haritası: karolar k0'a göre metreyle yerleştirilir ----
  const enlem = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) * 180 / Math.PI, yokK = new Set();
  // Google anahtarı yazılmışsa Google haritası, yoksa Esri. Oturum anahtarı iki hafta geçerli
  const GM = { s: null, tel: '' }, google = () => !!GM.s;
  async function googleAc() {
    const k = ls.get('google', ''); if (!k) { if (GM.s) { GM.s = null; karoSil(); } return; } if (GM.s?.k === k && GM.s.son > Date.now()) return;
    let o = ls.get('gsoz', null); if (!(o?.k === k && o.son > Date.now() + 36e5)) { o = null; if (navigator.onLine !== false) try { const r = await fetch('https://tile.googleapis.com/v1/createSession?key=' + encodeURIComponent(k), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mapType: 'satellite', language: 'tr', region: 'LY', layerTypes: ['layerRoadmap'], overlay: false }) }), j = await r.json(); if (!r.ok || !j.session) throw 0; o = { k, s: j.session, son: +j.expiry * 1000 }; ls.set('gsoz', o); } catch { bildir('Google haritası açılamadı, anahtarı kontrol et. Şimdilik Esri uydusu gösteriliyor.'); } }
    GM.s = o; karoSil(); G.ciz(); G.onizle();
  }
  function karoSil() { yokK.clear(); kart.forEach(o => { o.i.onload = o.i.onerror = null; o.i.remove(); }); kart.clear(); karoSay = karoHata = 0; GM.tel = ''; }
  let telZ; function telif() { // Google, görünen alanın telif yazısını gösterilmesini ister
    const e = $('#h-c'); if (!e) return; if (!google()) { e.textContent = 'Uydu: Esri, Maxar, Earthstar Geographics'; return; } e.innerHTML = '<b>Google Maps</b> ' + h(GM.tel); clearTimeout(telZ);
    telZ = setTimeout(async () => { const b = G.bak, q = $('#h-s')?.getBoundingClientRect(), k0 = D() && koor(D().k0); if (!b || !q || !k0?.ll || !GM.s) return; const A1 = yerKoor(k0, b.x - q.width / 2 / b.k, b.y + q.height / 2 / b.k), B1 = yerKoor(k0, b.x + q.width / 2 / b.k, b.y - q.height / 2 / b.k), z = Math.max(1, Math.min(22, Math.round(Math.log2(156543.03 * Math.cos(k0.a * Math.PI / 180) * b.k)))); try { const j = await (await fetch(`https://tile.googleapis.com/tile/v1/viewport?session=${GM.s.s}&key=${encodeURIComponent(GM.s.k)}&zoom=${z}&north=${A1.a}&south=${B1.a}&east=${B1.b}&west=${A1.b}`)).json(); GM.tel = j.copyright || ''; if ($('#h-c')) $('#h-c').innerHTML = '<b>Google Maps</b> ' + h(GM.tel); } catch {} }, 900);
  }
  G.googleAc = googleAc;
  const karoUrl = (z, x, y) => { if (google()) return `https://tile.googleapis.com/v1/2dtiles/${z}/${x}/${y}?session=${GM.s.s}&key=${encodeURIComponent(GM.s.k)}`; const t = ls.get('esri', ''); return t ? `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?blankTile=false&token=${encodeURIComponent(t)}` : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?blankTile=false`; };
  function karolar(d, W, H, b, enZ = 21) {
    const k0 = koor(d.k0), l = new Map(); if (!k0?.ll || Math.abs(k0.a) > 84) return [];
    let z = Math.round(Math.log2(156543.03 * Math.cos(k0.a * Math.PI / 180) * b.k)); z = Math.max(2, Math.min(google() ? 21 : 19, enZ, z));
    const n = 2 ** z, kx = lo => (lo + 180) / 360 * n, ky = la => { const s = Math.sin(la * Math.PI / 180); return (.5 - Math.log((1 + s) / (1 - s)) / 4 / Math.PI) * n; };
    const A1 = yerKoor(k0, b.x - W / 2 / b.k, b.y + H / 2 / b.k), B1 = yerKoor(k0, b.x + W / 2 / b.k, b.y - H / 2 / b.k), x0 = Math.floor(kx(A1.b)), x1 = Math.floor(kx(B1.b)), y0 = Math.max(0, Math.floor(ky(A1.a))), y1 = Math.min(n - 1, Math.floor(ky(B1.a)));
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 80) return [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      let q = z, X = ((x % n) + n) % n, Y = y; while (q > 12 && yokK.has(q + '/' + X + '/' + Y)) { q--; X >>= 1; Y >>= 1; } // yakın görüntü yoksa bir üsttekini büyüt
      const id = q + '/' + X + '/' + Y; if (l.has(id) || yokK.has(id)) continue; const m = 2 ** q, p = farkM(k0, { ll: 1, a: enlem(Y, q), b: X / m * 360 - 180 }), r = farkM(k0, { ll: 1, a: enlem(Y + 1, q), b: (X + 1) / m * 360 - 180 });
      l.set(id, { id, z: q, url: karoUrl(q, X, Y), x: p.x, y: p.y, w: r.x - p.x, h: p.y - r.y });
    }
    return [...l.values()];
  }
  const kart = new Map(); let karoSay = 0, karoHata = 0;
  function karoCiz(d, W, H) {
    const e = $('#h-u'), b = G.bak; if (!e) return; const ist = new Set();
    for (const q of karolar(d, W, H, b)) { ist.add(q.id); if (kart.has(q.id)) { Object.assign(kart.get(q.id), { q }); continue; } const i = new Image(), o = { q, i, dolu: false }; i.alt = ''; i.draggable = false; i.style.zIndex = q.z; i.onload = () => { o.dolu = true; karoSay++; G.ciz(); }; i.onerror = () => { i.remove(); kart.delete(q.id); if (navigator.onLine === false) return; yokK.add(q.id); karoHata++; if (karoSay === 0 && karoHata === 12) bildir('Uydu haritası yüklenemiyor. İnternetini kontrol et; çizim yine çalışır.'); if (karoHata < 400) G.ciz(); }; i.src = q.url; kart.set(q.id, o); e.append(i); }
    const bitti = [...ist].every(k => kart.get(k)?.dolu);
    for (const [k, { q, i }] of kart) { const x = W / 2 + (q.x - b.x) * b.k, y = H / 2 - (q.y - b.y) * b.k; if (!ist.has(k) && (bitti || kart.size > 160 || x > W || y > H || x + q.w * b.k < 0 || y + q.h * b.k < 0)) { i.onload = i.onerror = null; i.src = ''; i.remove(); kart.delete(k); continue; } i.style.transform = `translate(${x}px,${y}px)`; i.style.width = q.w * b.k + .6 + 'px'; i.style.height = q.h * b.k + .6 + 'px'; }
  }
  // ---- kendi hava fotoğrafın: telefonda kalır, internetsiz açılır ----
  const idb = () => new Promise((ok, no) => { const q = indexedDB.open('sd-harita', 1); q.onupgradeneeded = () => q.result.createObjectStore('r'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const depo = async (m, f) => { const b = await idb(); return new Promise((ok, no) => { const t = b.transaction('r', m), q = f(t.objectStore('r')); t.oncomplete = () => { b.close(); ok(q.result); }; t.onerror = t.onabort = () => { b.close(); no(t.error); }; }); };
  G.foto = []; G.yf = null;
  const hazirla = o => { o.url ||= URL.createObjectURL(o.blob); return o; };
  depo('readonly', s => s.getAll()).then(a => { G.foto = a.filter(o => o?.p?.length === 2 && o.blob).map(hazirla); G.ciz(); G.onizle(); G.arac(); }).catch(() => {});
  // k0: enlem-boylam yoksa fotoğraf çizilmez
  const oturum = (o, k0) => o === G.yf && G.yf.gec ? G.yf.gec : k0?.ll ? fotoOturt(k0, o.p) : null;
  const matris = (t, b, W, H) => [t.sr * b.k, -t.si * b.k, t.si * b.k, t.sr * b.k, W / 2 + (t.tx - b.x) * b.k, H / 2 - (t.ty - b.y) * b.k];
  const fotolar = () => G.yf ? [...G.foto, G.yf] : G.foto;
  function fotoCiz(d, W, H) {
    const e = $('#h-u'), k0 = koor(d.k0); if (!e) return; const kal = new Set();
    for (const o of fotolar()) { const t = oturum(o, k0); if (!t) continue; kal.add(o.id); let i = e.querySelector(`[data-foto="${o.id}"]`); if (!i) { i = new Image(); i.dataset.foto = o.id; i.alt = ''; i.src = o.url; i.style.zIndex = 50; i.style.width = o.w + 'px'; i.style.height = o.h + 'px'; e.append(i); } i.style.transform = `matrix(${matris(t, G.bak, W, H).join()})`; i.style.opacity = o === G.yf ? (G.yf.adim % 2 ? .12 : .85) : 1; }
    e.querySelectorAll('[data-foto]').forEach(i => kal.has(i.dataset.foto) || i.remove());
  }
  async function fotoSec(f) {
    const d = D(); bildir('Fotoğraf hazırlanıyor');
    try {
      const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); let w = i.naturalWidth, h2 = i.naturalHeight, blob = f; const k = Math.min(1, Math.sqrt(16e6 / (w * h2)));
      if (k < 1 || !/^image\/(jpeg|png|webp)$/.test(f.type)) { w = Math.floor(w * k); h2 = Math.floor(h2 * k); const c = document.createElement('canvas'); c.width = w; c.height = h2; c.getContext('2d').drawImage(i, 0, 0, w, h2); blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); if (!blob) throw 0; }
      URL.revokeObjectURL(u); if (D() !== d || !$('#kam')) return; const { width: W, height: H } = $('#h-s').getBoundingClientRect(), m = Math.min(W * .9 / w, H * .9 / h2) / G.bak.k;
      G.yf = hazirla({ id: 'f-' + yeniId(), ad: (f.name || 'Fotoğraf').replace(/\.\w+$/, '').slice(0, 40), w, h: h2, blob, p: [], adim: 0, gec: { sr: m, si: 0, tx: G.bak.x - w * m / 2, ty: G.bak.y + h2 * m / 2 } }); G.mod = 'foto'; $('#toast').hidden = true; G.arac(); G.ciz(); if (k < 1) bildir('Fotoğraf çok büyük, 16 megapiksele küçültüldü. Daha keskin istersen parçalara bölüp ekle.');
    } catch { bildir('Bu dosya açılamadı. JPG veya PNG seç.'); }
  }
  async function fotoAdim(x, y, k) { // tek adım: fotoğraftaki nokta; çift adım: aynı noktanın gerçek yeri
    const o = G.yf, d = D(), k0 = koor(d.k0); if (!o) return;
    if (o.adim % 2 === 0) { const t = o.gec, m = t.sr ** 2 + t.si ** 2, X = x - t.tx, Y = y - t.ty, px = (t.sr * X + t.si * Y) / m, py = (t.si * X - t.sr * Y) / m; if (px < 0 || py < 0 || px > o.w || py > o.h) return bildir('Fotoğrafın üstüne dokun.'); if (o.p[0] && Math.hypot(o.p[0].x - px, o.p[0].y - py) < Math.max(o.w, o.h) * .1) return bildir('İkinci noktayı birincisinden uzakta seç.'); o.ara = { x: px, y: py, dx: x, dy: y }; }
    else { const q = k || yerKoor(k0, x, y); if (!q?.ll) return bildir('Koordinat anlaşılmadı.'); o.p.push({ x: o.ara.x, y: o.ara.y, a: q.a, b: q.b }); o.ara = null; }
    o.adim++;
    if (o.adim === 4) {
      const t = fotoOturt(k0, o.p); if (!t || t.m > 20) { o.p = []; o.adim = 0; G.arac(); G.ciz(); return bildir('Noktalar tutmadı. Baştan iki nokta seç.'); }
      delete o.gec; delete o.adim; delete o.ara; G.yf = null; G.foto.push(o); G.mod = 'ekle'; const f = farkM(k0, { ll: 1, a: o.p[0].a, b: o.p[0].b }); if (Math.hypot(f.x - G.bak.x, f.y - G.bak.y) * G.bak.k > 600) { G.bak.x = f.x; G.bak.y = f.y; }
      const { url, ...kayit } = o; try { await depo('readwrite', s => s.put(kayit, o.id)); bildir(`Fotoğraf oturdu, telefonda saklandı. Bir piksel ${F(t.m * 100, 1)} cm.`); } catch { bildir('Fotoğraf oturdu ama telefonda yer olmadığı için saklanamadı.'); }
    }
    G.arac(); G.ciz();
  }
  // UTM yazılırsa haritanın bulunduğu dilime göre enlem-boylama çevrilir
  const llYap = k => { const k0 = koor(D().k0); return !k || k.ll || !k0?.ll || k.a < 1e5 || k.a > 9e5 ? k : utmTers(k.a, k.b, k0.b, k0.a < 0); };
  // başlangıcı (k0) taşır: noktasız kayıtta harita uzağa gidince ölçü bozulmasın
  function basla(k) { const d = D(), f = farkM(koor(d.k0), k); d.k0 = k.a.toFixed(7) + ', ' + k.b.toFixed(7); if (f) { d.ben = { x: d.ben.x - f.x, y: d.ben.y - f.y }; if (G.bak) { G.bak.x -= f.x; G.bak.y -= f.y; } } ls.set('yer', d.k0); }
  const G0 = { irt: [], olc: null, iz: null, el: false, hata: 0 }; // GPS: ben işareti, elle düzeltilene veya kamera açılana kadar konumu izler
  function gpsAc() {
    if (!navigator.geolocation || A.demo) return; let ilk = true;
    G0.iz = navigator.geolocation.watchPosition(p => {
      const d = D(); if (!d || !$('#kam')) return; G0.k = { ll: 1, a: p.coords.latitude, b: p.coords.longitude }; G0.hata = p.coords.accuracy; if (typeof p.coords.altitude === 'number') { G0.irt.push({ z: p.coords.altitude, e: p.coords.altitudeAccuracy > 0 ? p.coords.altitudeAccuracy : 10, t: Date.now() }); if (G0.irt.length > 60) G0.irt.shift(); } if (G0.el) return;
      if (!koor(d.k0)?.ll) { if (d.k0.trim()) return; basla(G0.k); }
      if (!d.rows.length && ilk) { basla(G0.k); d.ben = { x: 0, y: 0 }; if (!G.gezdi) G.bak = { x: 0, y: 0, k: 2.5 }; } else { const f = farkM(koor(d.k0), G0.k); d.ben = f; }
      d.benVar = 1; ilk = false; A.taslak(); G.ciz();
    }, e => { if (ilk && e.code === 1) bildir('Konum izni yok. Yer bul ile gideceğin yeri yaz.'); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
  }
  // nokta kotu: 15 saniyelik GPS irtifasının ağırlıklı ortalaması. Hata payı ortalamayla küçülmüş sayılmaz
  const kotYaz = (id, z, zk, ze) => { const d = D(), p = d.rows.find(r => r.id === id); if (!p) return; const { x, y } = p; d.rows.forEach(r => { if (r.x === x && r.y === y) Object.assign(r, { z, zk, ze }); }); A.taslak(); };
  function kotOlc(id) {
    const d = D(), p = d.rows.find(r => r.id === id); if (!p) return; if (!G0.k) return bildir('GPS konumu henüz yok. Açık alanda biraz bekle.');
    const f = farkM(koor(d.k0), G0.k), u = f ? Math.hypot(f.x - N(p.x), f.y - N(p.y)) : 0; if (u > G0.hata + 15) return bildir(`${p.n} noktasına ${F(u, 0)} m uzaktasın. GPS kotu için yanında durman gerekir.`);
    clearTimeout(G0.olc); const t0 = Date.now() - 2000; bildir(p.n + ' kotu ölçülüyor. 15 saniye kımıldamadan dur.');
    G0.olc = setTimeout(() => { if (D() !== d || !$('#kam')) return; const a = G0.irt.filter(q => q.t >= t0); if (!a.length) return bildir('Telefon irtifa vermedi. Kotu elle yaz.'); const w = a.reduce((s, q) => s + 1 / q.e ** 2, 0), z = a.reduce((s, q) => s + q.z / q.e ** 2, 0) / w, e = Math.min(...a.map(q => q.e)); kotYaz(id, V(z, 1), 'gps', V(e, 1)); G.arac(); G.ciz(); bildir(`${p.n} kotu yaklaşık ${F(z, 1)} m, hata ±${F(e, 0)} m.`); }, 15000);
  }
  const gpsKapat = () => { clearTimeout(G0.olc); G0.irt = []; if (G0.iz !== null) navigator.geolocation?.clearWatch(G0.iz); G0.iz = null; };

  // ---- çizim ----
  function kutu(d, r) { const p = r.nok.length && !d.benVar ? r.nok : r.nok.length ? [...r.nok, d.ben].filter(q => q !== d.ben || Math.hypot(q.x - r.nok[0].x, q.y - r.nok[0].y) < 3000) : [d.ben]; const x = p.map(q => q.x), y = p.map(q => q.y); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; }
  function bakAyar(d, r, W, H) { const [a, b, c, e] = kutu(d, r); return { x: (a + b) / 2, y: (c + e) / 2, k: Math.min(r.nok.length < 2 ? 2.5 : 10, (W - 90) / Math.max(b - a, 6), (H - 100) / Math.max(e - c, 6)) }; }
  function cizim(d, r, W, H, b, bu) {
    const X = v => W / 2 + (v - b.x) * b.k, Y = v => H / 2 - (v - b.y) * b.k , g = v => v.toFixed(1); let s = '';
    if (!koor(d.k0)?.ll) { const a = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 5000].find(v => v * b.k > 34) || 20000; for (let x = Math.ceil((b.x - W / 2 / b.k) / a) * a; X(x) < W; x += a) s += `<path d="M${g(X(x))} 0V${H}" stroke="var(--line)"/>`; for (let y = Math.ceil((b.y - H / 2 / b.k) / a) * a; Y(y) > 0; y += a) s += `<path d="M0 ${g(Y(y))}H${W}" stroke="var(--line)"/>`; }
    for (const o of r.hatlar) {
      const on = o.t.id === G.hat, renk = { ana: '#1763a6', tali: '#0a8f6a', kablo: '#c8201a' }[sinif(o.t)], kal = sinif(o.t) === 'tali' ? 3 : 4; if (!o.p.length) continue;
      for (const kp of o.kol) {
        const P = kp.map(p => g(X(p.x)) + ',' + g(Y(p.y))).join(' ');
        s += o.t.tur === 'alan' ? `<polygon points="${P}" fill="var(--sign)" fill-opacity=".45" stroke="#141414" stroke-width="2"/>` : `<polyline points="${P}" fill="none" stroke="#fff" stroke-width="${kal + (on ? 5 : 3)}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${P}" fill="none" stroke="${renk}" stroke-width="${kal + (on ? 1.5 : 0)}" stroke-linejoin="round" ${o.t.tur === 'kablo' ? 'stroke-dasharray="9 5"' : 'stroke-linecap="round"'}/>`;
        kp.forEach((p, i) => { if (i && p.l * b.k > 48) s += yaz(X((p.x + kp[i - 1].x) / 2), Y((p.y + kp[i - 1].y) / 2) - 5, F(p.l, 1) + ' m'); });
      }
    }
    if (bu) { const q = sonNokta(), o = q && { x: N(q.x), y: N(q.y) }; if (o) s += `<path d="M${g(X(o.x))} ${g(Y(o.y))}L${g(X(bu.x))} ${g(Y(bu.y))}" stroke="#141414" stroke-width="2" stroke-dasharray="4 4"/>`; s += `<path d="M${g(X(bu.x))} ${g(Y(bu.y))}m-9 0h18m-9 -9v18" stroke="#fff" stroke-width="6"/><path d="M${g(X(bu.x))} ${g(Y(bu.y))}m-9 0h18m-9 -9v18" stroke="#141414" stroke-width="3"/>`; }
    for (const p of r.nok) {
      const x = +g(X(p.x)), y = +g(Y(p.y)), on = p.id === G.sec, st = `fill="${on ? '#ffc91f' : '#fff'}" stroke="#141414" stroke-width="2.500"`;
      s += p.tip === 'menhol' ? `<circle cx="${x}" cy="${y}" r="9" ${st}/><circle cx="${x}" cy="${y}" r="4" fill="#141414"/>` : p.tip === 'toplama' ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" ${st}/><path d="M${x - 4} ${y - 4}l8 8m0 -8l-8 8" stroke="#141414" stroke-width="2"/>` : p.tip === 'bina' ? `<path d="M${x - 8} ${y + 7}v-9l8 -7l8 7v9z" ${st}/>` : p.tip === 'ek' ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" ${st}/>` : p.tip === 'direk' ? `<path d="M${x} ${y - 10}l9 16h-18z" ${st}/>` : p.tip === 'vana' ? `<path d="M${x - 10} ${y - 7}l20 14v-14l-20 14z" ${st}/>` : p.tip === 'pano' ? `<rect x="${x - 6}" y="${y - 10}" width="12" height="20" ${st}/>` : `<circle cx="${x}" cy="${y}" r="${on ? 7 : 4.5}" ${st}/>`;
      if (!['nokta', 'catal'].includes(p.tip) || on) s += yaz(x + 12, y - 9, h(p.n), 'start');
    }
    const bx = X(d.ben.x), by = Y(d.ben.y); if (G0.iz !== null && !G0.el && G0.k) s += `<circle cx="${g(bx)}" cy="${g(by)}" r="${g(Math.min(G0.hata * b.k, 2000))}" fill="#4aa3ff" fill-opacity=".18" stroke="#fff" stroke-opacity=".7"/>`; if (d.benVar) s += `<circle cx="${g(bx)}" cy="${g(by)}" r="15" fill="#1763a6" opacity=".25"/><circle cx="${g(bx)}" cy="${g(by)}" r="6" fill="#1763a6" stroke="#fff" stroke-width="2"/>` + yaz(bx, by + 28, 'Ben');
    if (G.yf?.ara && W > 300) s += `<circle cx="${g(X(G.yf.ara.dx))}" cy="${g(Y(G.yf.ara.dy))}" r="9" fill="none" stroke="#c8201a" stroke-width="3"/>`;
    const ad = [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter(v => v * b.k <= W / 3).pop() || .5;
    return s + `<path d="M12 ${H - 12}v6h${g(ad * b.k)}v-6" stroke="#fff" stroke-width="5" fill="none"/><path d="M12 ${H - 12}v6h${g(ad * b.k)}v-6" stroke="#141414" stroke-width="2" fill="none"/>` + yaz(14, H - 16, F(ad, ad < 1 ? 1 : 0) + ' m', 'start') + yaz(W - 20, H - 26, 'K ↑');
  }
  const yaz = (x, y, t, a = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="13" font-weight="600" text-anchor="${a}" style="fill:#141414;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round">${t}</text>`;
  G.ciz = bu => { const e = $('#h-s'), d = D(); if (!e || !d) return; const { width: W, height: H } = e.getBoundingClientRect(), r = guzHesap(d); if (!W || !H) return; G.bak ||= bakAyar(d, r, W, H); if (bu !== undefined) G.bu = bu; e.setAttribute('viewBox', `0 0 ${W} ${H}`); karoCiz(d, W, H); telif(); fotoCiz(d, W, H); e.innerHTML = cizim(d, r, W, H, G.bak, G.bu); const o = r.hatlar.find(o => o.t.id === G.hat); if ($('#h-t')) $('#h-t').textContent = o ? (isNaN(o.A) ? F(o.L, 1) + ' m' : F(o.A, 1) + ' m²') + ', ' + (r.say.menhol || 0) + ' menhol' : 'Önce hat seç'; };
  G.onizle = () => { const e = $('#g-on'), d = D(); if (!e || !d) return; const W = e.clientWidth || 340, H = 250, r = guzHesap(d); e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;background:var(--soft)" role="img" aria-label="Güzergâh haritası">${(b => karolar(d, W, H, b, 18).map(q => `<image href="${h(q.url)}" x="${(W / 2 + (q.x - b.x) * b.k).toFixed(1)}" y="${(H / 2 - (q.y - b.y) * b.k).toFixed(1)}" width="${(q.w * b.k + .6).toFixed(1)}" height="${(q.h * b.k + .6).toFixed(1)}" preserveAspectRatio="none"/>`).join('') + G.foto.map(o => { const t = oturum(o, koor(d.k0)); return t ? `<image href="${o.url}" width="${o.w}" height="${o.h}" transform="matrix(${matris(t, b, W, H).join()})"/>` : ''; }).join('') + cizim(d, r, W, H, b))(bakAyar(d, r, W, H))}</svg>`; };

  // ---- çalışma ekranı ----
  G.ac = () => {
    if ($('#kam') || !D()) return; const d = D(); G.bak = null; G.bu = null; G.sec = ''; G.mod = 'ekle'; if (!d.hatlar.some(t => t.id === G.hat)) G.hat = d.hatlar.at(-1)?.id || ''; hatSec(); googleAc();
    ls.set('acik', A.demo ? 0 : 1); const e = document.createElement('div'); e.id = 'kam'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Harita ve kamera');
    e.innerHTML = `<div class="kp" hidden><video playsinline muted autoplay></video><svg class="arti" viewBox="-60 -60 120 120" aria-hidden="true"><path d="M-46 0H-8M8 0H46M0-46V-8M0 8V46" stroke="#000" stroke-width="6"/><path d="M-46 0H-8M8 0H46M0-46V-8M0 8V46" stroke="#ffc91f" stroke-width="3"/><circle r="2.500" fill="#ffc91f"/></svg><div class="oku"><b id="k-m">Sensör bekleniyor</b><span id="k-a"></span></div><div id="k-ay" hidden><label for="k-b">Artının gösterdiği yer benden kaç metre? Metreyle ölç.<input id="k-b" inputmode="decimal" placeholder="Örn. 5"></label><button data-g="ayar">Ayarla</button><button data-g="ayarAc">Kapat</button></div></div>
    <div class="hp"><div id="h-u" aria-hidden="true"></div><svg id="h-s" role="img" aria-label="Çizim haritası"></svg><div id="h-bil" role="status"></div><span id="h-c">Uydu: Esri, Maxar, Earthstar Geographics</span></div>
    <div class="alt"><div class="sr"><select id="h-h" aria-label="Hat"></select><select id="h-n" aria-label="Nokta türü"></select></div><div class="sr" id="h-m"></div><div class="sr" id="h-k"></div><div class="sr"><button data-g="geri">Geri al</button><button data-g="kol">Yeni kol</button><button data-g="mod" data-m="git">Yer bul</button><button class="main" data-g="bitti">Bitti</button></div><span id="h-t" class="dim" style="text-align:center"></span></div>`;
    document.body.append(e); dokun($('#h-s')); G.ro = new ResizeObserver(() => G.ciz()); G.ro.observe($('#h-s'));
    $('#h-h').onchange = q => { const v = q.target.value; if (v[0] === '+') { const t = v.slice(1), y = hatYeni(t, D().hatlar.filter(x => sinif(x) === t).length + 1); D().hatlar.push(y); G.hat = y.id; A.taslak(); bildir(t === 'tali' ? `Tali hat eklendi. ${sis().bas} dokun, sonra ana hatta dokun.` : HAT[t] + ' eklendi. Noktalarını koy.'); } else G.hat = v; hatSec(); G.sec = ''; G.arac(); G.ciz(); };
    $('#h-n').onchange = q => { const p = secili(); if (p) { const t = q.target.value, n = new RegExp('^' + HARF[p.tip] + '\\d+$').test(p.n) ? adVer(t) : p.n, { x, y } = p; D().rows.forEach(r => { if (r.x === x && r.y === y) { r.n = n; r.tip = t; } }); A.taslak(); G.ciz(); } else G.tip = q.target.value; };
    if (!d.k0.trim() && !d.rows.length) d.k0 = ls.get('yer', '32.8872000, 13.1913000'); G0.el = !!d.rows.length && !!d.benVar; G0.k = null; G.gezdi = false; gpsAc(); G.arac(); G.ciz();
  };
  // kol: tali hatta her bina bağlantısı ayrı kol; hat seçilince yarım kol varsa ona devam edilir
  const hatSon = () => D().rows.filter(r => r.h === G.hat).at(-1), sonNokta = () => { const r = hatSon(); return r && (r.kl || '') === G.kol ? r : null; };
  const yeniKol = () => { G.kol = hatSon() ? yeniId() : ''; };
  function hatSec() { const t = aktif(), r = hatSon(); G.kol = r?.kl || ''; if (!t) return; G.tip = sinif(t) === 'tali' ? sis().ilk : 'nokta'; if (sinif(t) === 'tali' && D().rows.filter(q => q.h === G.hat && (q.kl || '') === G.kol).length > 1) yeniKol(); }
  const secili = () => D().rows.find(r => r.id === G.sec);
  const HARF = { nokta: 'N', menhol: 'M', toplama: 'T', bina: 'B', catal: 'Ç', ek: 'E', direk: 'D', vana: 'V', pano: 'P' };
  function adVer(tip) { let i = 1; const s = new Set(D().rows.map(r => r.n)); while (s.has(HARF[tip] + i)) i++; return HARF[tip] + i; }
  G.arac = () => {
    if (G.mod === 'git') $('#toast').hidden = true;
    const d = D(), p = secili(); if (!$('#kam')) return;
    $('#h-h').innerHTML = (d.hatlar.length ? '' : '<option value="">Hat seç</option>') + d.hatlar.map(t => `<option value="${h(t.id)}"${t.id === G.hat ? ' selected' : ''}>${h(t.ad)}</option>`).join('') + Object.entries(HAT).map(([k, a]) => `<option value="+${k}">+ Yeni ${a.toLocaleLowerCase('tr')}</option>`).join('');
    $('#h-n').innerHTML = Object.entries(TIP).map(([k, a]) => `<option value="${k}"${k === (p ? p.tip : G.tip) ? ' selected' : ''}>${a}</option>`).join('');
    $('#h-m').innerHTML = [['ekle', 'Nokta koy'], ['sec', 'Nokta seç'], ['ben', 'Buradayım']].map(([k, a]) => `<button data-g="mod" data-m="${k}" aria-pressed="${G.mod === k}">${a}</button>`).join('');
    $('#h-k').innerHTML = p ? '<button data-g="tasi">Taşı</button><button class="red" data-g="nsil">Seçili noktayı sil</button>' : K.yayin ? '<button class="isaretle" data-g="isaret">Artıyı işaretle</button><button data-g="gec">Son noktadayım</button><button data-g="ayarAc">Ayar</button>' : '<button class="isaretle" data-g="kam">Kamerayı aç</button><button data-g="gpskoy">Durduğum yere koy</button>';
    const b = $('#h-bil'), m = G.mod; b.hidden = false;
    b.innerHTML = m === 'tasi' ? 'Noktanın yeni yerine dokun.' : m === 'foto' && G.yf ? (G.yf.adim % 2 ? 'Şimdi aynı yerin haritadaki gerçek noktasına dokun ya da koordinatını yaz.<div><input id="h-fk" autocomplete="off" placeholder="Koordinat"><button data-g="fkoor">Tamam</button></div>' : `Fotoğrafta belli bir yere dokun: bina köşesi, menhol gibi. ${G.yf.adim ? 'İkinci nokta, ilkinden uzakta olsun.' : 'Birinci nokta.'}`) + '<div style="grid-template-columns:1fr"><button data-g="fbirak">Vazgeç</button></div>' : m === 'git' ? 'Nereye gidelim?<div><input id="h-g" autocomplete="off" enterkeyhint="go" placeholder="Yer adı veya koordinat"><button data-g="git">Git</button></div>' + G.foto.map(o => `<div><button data-g="fgit" data-f2="${h(o.id)}" style="text-align:start">${h(o.ad)}</button><button class="red" data-g="fsil" data-f2="${h(o.id)}" aria-label="${h(o.ad)} fotoğrafını sil">Sil</button></div>`).join('') + '<div style="grid-template-columns:1fr"><button data-g="fekle">Hava fotoğrafı ekle</button></div>' : m === 'ben' ? (G0.k ? `GPS seni ${F(Math.max(1, G0.hata), 0)} metre hatayla gösteriyor. Daha doğrusu için durduğun yere dokun.` : 'GPS bekleniyor. İstersen durduğun yere dokun.') : m === 'sec' ? (p ? `${h(p.n)} seçildi. Zemin kotu (m)${p.zk === 'gps' ? `, GPS ±${h(p.ze)} m` : ''}<div style="grid-template-columns:minmax(0,1fr) 46px auto auto"><input id="h-z" inputmode="decimal" autocomplete="off" value="${h(p.z || '')}" placeholder="Örn. 4,25" aria-label="Zemin kotu"><button data-isr="h-z" aria-label="Artı eksi değiştir">±</button><button data-g="zyaz">Yaz</button><button data-g="zgps">GPS</button></div>` : 'Değiştireceğin noktaya dokun.') : !G.hat ? 'Aşağıdan hat seç, sonra noktalarını koy.' : sinif(aktif()) === 'tali' ? (sonNokta() ? 'Ana hatta dokununca kol bağlanır ve biter.' : `${sis().bas} dokun, sonra ana hatta dokun.`) : '';
    b.hidden = !b.innerHTML;
  };
  function noktaKoy(x, y) {
    const d = D(); if (G.hat && !d.rows.length && koor(d.k0)?.ll) { const k = yerKoor(koor(d.k0), x, y); basla(k); x = y = 0; }
    if (!G.hat) { bildir('Önce aşağıdan bir hat seç.'); return false; }
    const H = guzHesap(d), t = aktif(), tali = sinif(t) === 'tali', yk = H.nok.map(p => [Math.hypot(p.x - x, p.y - y), p]).sort((a, b) => a[0] - b[0])[0], son = sonNokta(), kol = d.rows.filter(r => r.h === G.hat && (r.kl || '') === G.kol), px = G.bak && !G.kamerayla ? 1 / G.bak.k : 0;
    let tip = G.tip; if (tali && tip === sis().ilk && kol.some(r => r.tip === sis().ilk)) tip = 'nokta';
    const r = { id: yeniId(), h: G.hat, kl: G.kol, tip, n: '', x: V(x), y: V(y) }; let bag = false;
    if (yk && yk[0] < Math.max(.3, 14 * px)) {
      const e = d.rows.find(q => q.id === yk[1].id), a = H.anaBul(yk[1].x, yk[1].y); if (son && son.x === e.x && son.y === e.y) { bildir(e.n + ' zaten hattın son noktası.'); return false; } let yt = yk[1].tip;
      if (tali && a?.m < .3) { bag = true; if (yt === 'nokta') { yt = 'catal'; d.rows.forEach(q => { if (q.x === e.x && q.y === e.y) q.tip = 'catal'; }); } }
      Object.assign(r, { x: e.x, y: e.y, n: e.n, tip: yt, z: e.z || '', zk: e.zk || '', ze: e.ze || '' }); bildir((tali ? 'Kol ' : 'Hat ') + e.n + ' noktasına bağlandı.');
    } else {
      const a = tali && H.anaBul(x, y); // tali hat ana hattın üstüne dokununca çatalla bağlanır
      if (a && a.m < Math.max(.3, 16 * px)) { bag = true; Object.assign(r, { x: V(a.x), y: V(a.y), tip: 'catal' }); }
      r.n = adVer(r.tip);
    }
    d.rows.push(r);
    if (tali && kol.length && (bag || (kol.length === 1 && H.anaBul(N(kol[0].x), N(kol[0].y))?.m < .3 && r.tip === sis().ilk))) { const L = guzHesap(d).hatlar.find(o => o.t.id === G.hat).kol.at(-1).reduce((s, q) => s + (q.l || 0), 0); yeniKol(); bildir(`Kol bitti, ${F(L, 1)} m. Sıradaki kola geç.`); }
    A.taslak(); G.ciz(); G.arac(); return true;
  }
  function tikla(x, y) {
    const d = D(), m = G.mod;
    if (m === 'foto') return fotoAdim(x, y);
    if (m === 'tasi') { const p = secili(), px = p.x, py = p.y, X = V(x), Y = V(y); d.rows.forEach(r => { if (r.x === px && r.y === py) { r.x = X; r.y = Y; } }); G.mod = 'sec'; A.taslak(); G.arac(); G.ciz(); return bildir(p.n + ' taşındı', () => { d.rows.forEach(r => { if (r.x === X && r.y === Y) { r.x = px; r.y = py; } }); A.taslak(); G.ciz(); }); }
    if (m === 'ben') { d.ben = { x, y }; d.benVar = 1; G0.el = true; A.taslak(); G.mod = 'ekle'; G.arac(); return G.ciz(); }
    if (m === 'sec') { const p = guzHesap(d).nok.map(p => [Math.hypot(p.x - x, p.y - y), p]).sort((a, b) => a[0] - b[0])[0]; G.sec = p && p[0] * G.bak.k < 26 ? p[1].id : ''; G.arac(); return G.ciz(); }
    G.kamerayla = false; noktaKoy(x, y);
  }
  function dokun(e) {
    const P = new Map(); let oyn = false, on = null;
    const olcu = () => e.getBoundingClientRect(), yer = q => { const r = e.getBoundingClientRect(); return [q.clientX - r.left, q.clientY - r.top]; }, dun = (x, y) => { const r = olcu(); return [G.bak.x + (x - r.width / 2) / G.bak.k, G.bak.y - (y - r.height / 2) / G.bak.k]; };
    const orta = () => { const a = [...P.values()]; return a.length > 1 ? [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])] : [a[0][0], a[0][1], 0]; };
    e.addEventListener('pointerdown', q => { try { e.setPointerCapture(q.pointerId); } catch {} P.set(q.pointerId, yer(q)); if (P.size === 1) oyn = false; else oyn = true; on = orta(); });
    e.addEventListener('pointermove', q => { if (!P.has(q.pointerId)) return; const y = yer(q); if (!oyn && Math.hypot(y[0] - on[0], y[1] - on[1]) < 9) return; oyn = true; G.gezdi = true; P.set(q.pointerId, y); const o = orta(), w = dun(on[0], on[1]); if (o[2] && on[2]) G.bak.k = Math.max(.02, Math.min(400, G.bak.k * o[2] / on[2])); const z = dun(o[0], o[1]); G.bak.x += w[0] - z[0]; G.bak.y += w[1] - z[1]; on = o; G.ciz(); });
    const bir = q => { const p = P.get(q.pointerId); if (!p) return; P.delete(q.pointerId); if (P.size) on = orta(); else if (!oyn && q.type === 'pointerup') tikla(...dun(...p)); };
    e.addEventListener('pointerup', bir); e.addEventListener('pointercancel', bir);
    e.addEventListener('wheel', q => { q.preventDefault(); const [x, y] = yer(q), w = dun(x, y); G.bak.k *= q.deltaY < 0 ? 1.15 : .87; const z = dun(x, y); G.bak.x += w[0] - z[0]; G.bak.y += w[1] - z[1]; G.ciz(); }, { passive: false });
  }

  // ---- kamera ve yön sensörü ----
  const K = {
    async ac() {
      if (!(N(D().goz) > 0)) D().goz = '1,50';
      const hata = () => { K.kapat(); G.arac(); const b = $('#h-bil'); if (b) { b.hidden = false; b.textContent = 'Kamera açılamadı. Kamera ve hareket izinlerinin ikisine de İzin Ver demen gerekiyor. Vermediysen sayfayı kapatıp yeniden aç, tekrar dene. Harita kamerasız da çalışır.'; } };
      K.son = []; K.of = []; K.don = null; K.mutlak = false; K.pus = NaN;
      try { // iPhone izin sorusu dokunuşun hemen ardından istenmeli, araya bekleme girmez
        const iz = window.DeviceOrientationEvent?.requestPermission ? DeviceOrientationEvent.requestPermission() : 'granted', vid = navigator.mediaDevices?.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        const [a, b] = await Promise.allSettled([iz, vid]); if (b.status === 'fulfilled') K.yayin = b.value; if (a.value !== 'granted' || !K.yayin) return hata();
      } catch { return hata(); }
      if (!$('#kam')) return K.kapat();
      $('.kp').hidden = false; const v = $('.kp video'); v.srcObject = K.yayin; v.play?.().catch(() => {});
      addEventListener('deviceorientationabsolute', K.olc); addEventListener('deviceorientation', K.olc); K.sayac = setInterval(K.goster, 140); G.bak = { ...D().ben, k: 12 }; G0.el = true; D().benVar = 1; G.arac();
      K.bek = setTimeout(() => { if (!K.son.length) hata(); }, 3500);
    },
    olc(q) {
      if (q.alpha === null || q.beta === null) return;
      if (q.type === 'deviceorientationabsolute') { if (!K.mutlak) { K.mutlak = true; K.son = []; } } else if (K.mutlak) return;
      const v = bakis(q.alpha, q.beta, q.gamma), t = performance.now(); K.son.push({ ...v, t }); while (K.son[0].t < t - 700) K.son.shift();
      // iPhone'da yönün başlangıcı rastgele: pusulayla farkı bulunur, ilk işaretten sonra sabit kalır
      if (K.don === null && !K.mutlak && q.webkitCompassHeading >= 0 && Math.hypot(v.d, v.k) > .2) { K.pus = q.webkitCompassAccuracy; const f = q.webkitCompassHeading * Math.PI / 180 - Math.atan2(v.d, v.k); K.of.push([Math.sin(f), Math.cos(f)]); if (K.of.length > 90) K.of.shift(); }
    },
    sapma() { if (K.don !== null) return K.don; const s = K.of.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 1e-9]); return Math.atan2(s[0], s[1]) * 180 / Math.PI; },
    // dokunma telefonu sarstığı için son 0,1 saniye işarete katılmaz
    yon(at = 0) { const t = performance.now(), a = K.son.filter(s => s.t < t - at), b = a.length ? a : K.son; if (!b.length || t - b.at(-1).t > 1500) return null; const o = { d: 0, k: 0, a: 0 }; b.forEach(s => { o.d += s.d; o.k += s.k; o.a += s.a; }); const n = Math.hypot(o.d, o.k, o.a); return { d: o.d / n, k: o.k / n, a: o.a / n }; },
    nokta(at) { const v = K.yon(at), p = v && yerNokta(v, N(D().goz), K.sapma() + N0(D().pus)); return p ? { ...p, x: D().ben.x + p.x, y: D().ben.y + p.y } : null; },
    goster() {
      if (!D() || !K.son.length || !$('#k-m')) return; const p = K.nokta(0), s = sonNokta(), m = $('#k-m'), a = $('#k-a');
      if (!p) { m.textContent = 'Artıyı yere indir'; a.textContent = ''; } else { m.textContent = s ? 'Son noktadan ' + F(Math.hypot(p.x - N(s.x), p.y - N(s.y))) + ' m' : 'Benden ' + F(p.m) + ' m'; a.textContent = p.m > 15 ? `Benden ${F(p.m, 1)} m, çok uzak. Yaklaş.` : `Benden ${F(p.m, 1)} m, hata payı en az ±${F(p.bel, 1)} m` + (K.pus > 25 ? '. Pusula zayıf, telefonu 8 çizerek salla' : ''); }
      G.ciz(p && p.m <= 40 ? p : null);
    },
    kapat() { clearInterval(K.sayac); clearTimeout(K.bek); removeEventListener('deviceorientation', K.olc); removeEventListener('deviceorientationabsolute', K.olc); K.yayin?.getTracks().forEach(t => t.stop()); K.yayin = null; G.bu = null; const e = $('.kp'); if (e) e.hidden = true; }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && K.yayin) { K.kapat(); G.arac(); } });
  const kapat = () => { ls.set('acik', 0); gpsKapat(); kart.forEach(o => { o.i.onload = o.i.onerror = null; }); kart.clear(); K.kapat(); G.ro?.disconnect(); $('#kam')?.remove(); G.yf = null; G.sec = ''; };

  async function git(s) {
    let k = llYap(koor(s)); if (k && !k.ll) return bildir('Koordinat anlaşılmadı. Örnek: 32.887200, 13.191300');
    if (!k) { if (!s.trim()) return; bildir('Aranıyor'); const al = async a => { const c = new AbortController(), z = setTimeout(() => c.abort(), 9000); try { const r = await fetch(a, { signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(z); } }, q = encodeURIComponent(s); let hata = 0;
      try { const r = await al('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=tr&q=' + q); if (r[0]) k = { ll: 1, a: +r[0].lat, b: +r[0].lon }; } catch { hata++; }
      if (!k) try { const r = (await al('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&maxLocations=1&singleLine=' + q)).candidates?.[0]; if (r) k = { ll: 1, a: +r.location.y, b: +r.location.x }; } catch { hata++; }
      if (!k && hata === 2) return bildir('Arama yapılamadı. İnternetini kontrol et veya koordinat yaz.'); if (!k) return bildir('Bulunamadı. Şehir adını da ekle veya koordinat yaz.'); }
    $('#toast').hidden = true;
    const d = D(); if (!d || !$('#kam')) return; G.gezdi = true; if (!d.rows.length) basla(k); const f = farkM(koor(d.k0), k); if (!f) return bildir('Bu kaydın başlangıcı UTM, haritada gidilemiyor.'); G.bak = { ...f, k: 2.5 }; G.mod = 'ekle'; A.taslak(); G.arac(); G.ciz();
  }
  const IS = {
    kol() { if (!G.hat) return bildir('Önce bir hat seç.'); if (aktif().tur === 'alan') return bildir('Yeni alan için hat listesinden + Yeni alan seç.'); if (!sonNokta()) return bildir('Zaten yeni koldasın. İlk noktasına dokun.'); yeniKol(); G.mod = 'ekle'; G.sec = ''; G.arac(); G.ciz(); bildir('Yeni kol. İlk noktasına dokun.'); },
    tasi() { G.mod = 'tasi'; G.arac(); },
    fekle() { if (!koor(D().k0)?.ll) return bildir('Önce haritada fotoğrafın çekildiği yere git.'); const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => i.files[0] && fotoSec(i.files[0]); i.click(); },
    fkoor() { const k = llYap(koor($('#h-fk').value)); if (!k?.ll) return bildir('Koordinat anlaşılmadı. Örnek: 32.887200, 13.191300 veya UTM'); fotoAdim(0, 0, k); },
    fbirak() { URL.revokeObjectURL(G.yf?.url); G.yf = null; G.mod = 'ekle'; G.arac(); G.ciz(); },
    fgit(q) { const o = G.foto.find(o => o.id === q.f2), k = { ll: 1, a: (o.p[0].a + o.p[1].a) / 2, b: (o.p[0].b + o.p[1].b) / 2 }; if (!D().rows.length) basla(k); const f = farkM(koor(D().k0), k); if (!f) return; const t = fotoOturt(koor(D().k0), o.p); G.gezdi = true; G.bak = { ...f, k: $('#h-s').getBoundingClientRect().width / (o.w * t.m) }; G.mod = 'ekle'; G.arac(); G.ciz(); },
    async fsil(q) { const o = G.foto.find(o => o.id === q.f2); G.foto = G.foto.filter(x => x !== o); G.arac(); G.ciz(); const { url, ...kayit } = o; await depo('readwrite', s => s.delete(o.id)).catch(() => {}); bildir('Fotoğraf silindi', async () => { G.foto.push(o); await depo('readwrite', s => s.put(kayit, o.id)).catch(() => {}); G.arac(); G.ciz(); }); },
    git: () => git($('#h-g').value),
    gpskoy() { const d = D(); if (!d.benVar) return bildir('Konumun henüz bulunmadı. Açık alanda biraz bekle.'); if (!G0.el && G0.hata > 30) return bildir(`GPS henüz zayıf, hata ${F(G0.hata, 0)} m. Biraz bekleyip tekrar dene.`); G.kamerayla = true; const gps = !G0.el, n = d.rows.length; if (noktaKoy(d.ben.x, d.ben.y) && gps && d.rows.length > n && aktif().tur === 'boru' && isNaN(N(d.rows.at(-1).z))) kotOlc(d.rows.at(-1).id); },
    zgps() { const p = secili(); if (p) kotOlc(p.id); },
    zyaz() { const p = secili(), v = $('#h-z').value.trim(); if (!p) return; if (v && isNaN(N(v))) return bildir('Kotu sayı olarak yaz. Örnek: 4,25'); kotYaz(p.id, v, v ? 'elle' : '', ''); G.arac(); G.ciz(); bildir(v ? `${p.n} kotu ${v} m` : p.n + ' kotu silindi'); },
    ac: () => G.ac(), kam: () => K.ac(), bitti() { ls.set('goz', D().goz); kapat(); G.form(); },
    mod(q) { G.yf = null; G.mod = G.mod === 'git' && q.m === 'git' ? 'ekle' : q.m; if (q.m === 'ben') { G0.el = false; if (G0.k && koor(D().k0)?.ll) { D().ben = farkM(koor(D().k0), G0.k); D().benVar = 1; G.bak.x = D().ben.x; G.bak.y = D().ben.y; A.taslak(); } } G.sec = ''; G.arac(); G.ciz(); if (G.mod === 'git') $('#h-g').focus(); },
    isaret() { const p = K.nokta(100); if (!p) return bildir('Artıyı yerdeki noktaya indir.'); if (p.m > 25) return bildir('Bu nokta çok uzak. Yaklaşıp tekrar dene.'); G.kamerayla = true; if (noktaKoy(p.x, p.y)) { if (K.don === null) K.don = K.sapma(); navigator.vibrate?.(40); G.ciz(); } },
    gec() { const r = D().rows.filter(q => q.h === G.hat).at(-1); if (!r) return bildir('Önce bir nokta işaretle.'); D().ben = { x: N(r.x), y: N(r.y) }; D().benVar = 1; G0.el = true; A.taslak(); G.bak.x = D().ben.x; G.bak.y = D().ben.y; G.ciz(); bildir(r.n + ' noktasının tam üstünde dur, oradan devam et.'); },
    geri() { const r = D().rows.pop(); if (!r) return bildir('Geri alınacak nokta yok.'); if (D().hatlar.some(t => t.id === r.h)) G.hat = r.h; G.kol = r.kl || ''; G.sec = ''; A.taslak(); G.arac(); G.ciz(); bildir(r.n + ' geri alındı'); },
    nsil() { const p = secili(), d = D(); if (!p) return; const eski = d.rows; d.rows = d.rows.filter(r => r.x !== p.x || r.y !== p.y); G.sec = ''; A.taslak(); G.arac(); G.ciz(); bildir(p.n + ' silindi', () => { d.rows = eski; A.taslak(); G.arac(); G.ciz(); }); },
    ayarAc() { $('#k-ay').hidden = !$('#k-ay').hidden; }, ayar() { const b = N($('#k-b').value), v = K.yon(100), y = v && Math.hypot(v.d, v.k); if (!(b > 0) || !v || v.a <= .05) return bildir('Artıyı yerdeki noktaya tut ve metreyi yaz.'); const g = b * v.a / y; if (g < .5 || g > 3) return bildir('Bu ölçü tutmuyor. Artının ölçtüğün noktada olduğuna bak.'); D().goz = V(g, 2); ls.set('goz', D().goz); A.taslak(); $('#k-ay').hidden = true; bildir('Ayarlandı. Telefon yüksekliği ' + D().goz + ' m.'); },
    hsil(q) { const d = D(), e = [d.hatlar, d.rows]; d.hatlar = d.hatlar.filter(t => t.id !== q.h); d.rows = d.rows.filter(r => r.h !== q.h); A.taslak(); G.form(); bildir('Hat silindi', () => { [d.hatlar, d.rows] = e; A.taslak(); if (D() === d) G.form(); }); },
    ters(q) { const d = D(), a = d.rows.filter(r => r.h === q.h).reverse(); let i = 0; d.rows = d.rows.map(r => r.h === q.h ? a[i++] : r); A.taslak(); G.form(); bildir('Akış yönü çevrildi'); },
    defter() { const k = A.bul($('#kd').value), d = D(); if (!k) return; const c = kotHesap(k); let n = 0; const M = new Map(); k.rows.forEach((r, i) => { const z = c.out[i].kot; if (r.n.trim() && isFinite(z)) M.set(r.n.trim().toLocaleUpperCase('tr'), z); }); const S1 = new Set(); d.rows.forEach(r => { const z = M.get(r.n.trim().toLocaleUpperCase('tr')); if (z === undefined) return; Object.assign(r, { z: V(z), zk: 'elle', ze: '' }); S1.add(r.n); }); n = S1.size; A.taslak(); G.form(); bildir(n ? `${n} noktanın kotu alındı.` : 'Aynı adlı nokta bulunamadı. Defterdeki adlar haritadakiyle aynı olmalı (M1, B1 gibi).'); },
    boruya(q) { const o = guzHesap(D()).hatlar.find(o => o.t.id === q.h), t = o.t; if (!D().ad.trim()) return $('#hata').textContent = 'Önce ad yaz.'; if (o.p.length < 2) return bildir('Bu hatta en az 2 nokta olmalı.'); if (o.kol.length > 1) return bildir('Bu hatta birden çok kol var. Kotlu metraj tek kollu hatlarda yapılır.'); A.boruyaAc({ ad: D().ad + ', ' + t.ad, cap: t.cap, en: t.en, yatak: t.yatak, gomlek: t.gomlek, boy: t.boy, rows: o.p.map((p, i) => ({ n: p.n, l: i ? V(p.l, 2) : '', z: isNaN(p.z) || p.gps ? '' : V(p.z), a: isNaN(p.ak) || p.gps ? '' : V(p.ak), h: t.der })) }); },
    koor() {
      const d = D(), e = $('#kp'), k = llYap(koor(e.value)); if (!k) return bildir('Koordinat anlaşılmadı. Örnek: 32.887200, 13.191300'); if (!d.k0.trim() && !d.rows.length) d.k0 = e.value.trim();
      const f = farkM(koor(d.k0), k); if (!f) return bildir(koor(d.k0) ? 'Başlangıçla aynı türde yaz: ikisi de enlem-boylam veya ikisi de UTM.' : 'Önce başlangıç koordinatını yaz.');
      if (!G.hat || !d.hatlar.some(t => t.id === G.hat)) { if (!d.hatlar.length) d.hatlar.push(hatYeni('ana', 1)); G.hat = d.hatlar.at(-1).id; hatSec(); } G.kamerayla = true; if (noktaKoy(f.x, f.y)) { G.form(); $('#g-nd').open = true; }
    }
  };
  G.is = (k, q) => IS[k](q);

  // ---- kayıt sayfası ----
  G.yeni = sistem => { const S1 = SIS[sistem] || SIS.pis, t = hatYeni('ana', 1, S1); G.hat = t.id; G.kol = ''; return { sistem: SIS[sistem] ? sistem : 'pis', ad: '', k0: '', goz: ls.get('goz', '1,50'), pus: '0', ben: { x: 0, y: 0 }, benVar: 0, hatlar: [t], rows: [], men: '1,80', mder: '1,80', mdis: '1,20', mtab: '15', kabar: '25', artik: 'evet', yedek: '', fiyat: {} }; };
  const gir = (l, v, at, s, w) => `<label class="${w ? 'w' : ''}">${h(l)}<input value="${h(v)}" ${at} ${s ? 'inputmode="decimal"' : 'maxlength="120"'} autocomplete="off"></label>`;
  G.form = () => {
    const d = D(), var1 = A.bul(d.id), fl = ls.get('fiyat', {}), r = guzHesap(d); r.kesif.forEach(q => { if (d.fiyat[q.k] === undefined && fl[q.k]) d.fiyat[q.k] = fl[q.k]; });
    $('#ana').innerHTML = A.serit() + `<div class="head"><h2>${SIS[d.sistem]?.ad || 'Güzergâh ve keşif'}</h2><button class="txt" data-a="vazgec">Vazgeç</button></div><div class="form">${gir('Ad', d.ad, 'id="f-b-ad" data-f="ad" placeholder="Örn. Sahil yolu 1. kısım"', 0, 1)}</div>
    <div id="g-on" style="margin-top:14px"></div><div class="acts" style="margin-top:10px"><button class="main" data-g="ac">${d.rows.length ? 'Haritada çizmeye devam et' : 'Haritayı aç ve çiz'}</button></div>
    <section class="sec"><h2>Malzeme keşfi</h2><div id="g-kes"></div></section>
    ${d.hatlar.some(t => t.tur === 'boru') && d.rows.length ? `<section class="sec"><h2>Kot ve eğim</h2><p class="dim" style="margin-top:6px">Ana hat, çizdiğin yönde akar. Zemin kotlarını yazınca akar kot ve hendek derinliği çıkar.</p>${A.defter().length ? `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-top:12px"><label for="kd">Kot defterinden al<select id="kd">${A.defter().map(k => `<option value="${h(k.id)}">${h(k.ad)}</option>`).join('')}</select></label><button data-g="defter">Al</button></div>` : ''}<div id="g-ke"></div></section>` : ''}
    <section class="sec"><h2>Hatlar</h2>${d.hatlar.map((t, i) => { const o = r.hatlar[i]; return `<details><summary>${h(t.ad)}, ${isNaN(o.A) ? F(o.L, 1) + ' m' : F(o.A, 1) + ' m²'}${sinif(t) === 'tali' ? `, ${o.kol.length} kol` : ''}</summary><div class="form">${ALAN[t.tur].map(([k, l, s, op]) => op ? `<label>${l}<select data-hi="${i}" data-hk="${k}">${op.map(([a, b]) => `<option value="${a}"${t[k] === a ? ' selected' : ''}>${b}</option>`).join('')}</select></label>` : gir(l, t[k], `data-hi="${i}" data-hk="${k}"`, s)).join('')}</div><div class="acts">${t.tur === 'boru' ? `<button data-g="boruya" data-h="${h(t.id)}">Kotlarla hassas metraj yap</button>${sinif(t) === 'ana' ? `<button data-g="ters" data-h="${h(t.id)}">Akış yönünü çevir</button>` : ''}` : ''}<button class="red" data-g="hsil" data-h="${h(t.id)}">Hattı sil</button></div></details>`; }).join('') || '<p class="dim" style="margin-top:10px">Hatları haritada eklersin.</p>'}
    <details><summary>Boru adedi hesabı</summary><div class="form"><label>Artan parçalar kullanılsın mı?<select data-gs="artik"><option value="evet">Evet, sığan yerde</option><option value="hayir"${d.artik === 'hayir' ? ' selected' : ''}>Hayır, hep yeni boru</option></select></label>${gir('Yedek boru (%)', d.yedek || '', 'data-gs="yedek" placeholder="0"', 1)}</div></details>
    <details><summary>Menhol ölçüleri</summary><div class="form">${gir('Çukur eni (m)', d.men, 'data-f="men"', 1)}${gir('Çukur derinliği (m)', d.mder, 'data-f="mder"', 1)}${gir('Menhol dış çapı (m)', d.mdis, 'data-f="mdis"', 1)}${gir('Taban betonu (cm)', d.mtab, 'data-f="mtab"', 1)}${gir('Toprak kabarması (%)', d.kabar, 'data-f="kabar"', 1)}</div></details>
    <details id="g-nd"><summary>Noktalar ve koordinat</summary><div class="form">${gir('Başlangıcın koordinatı (boş kalabilir)', d.k0, 'data-f="k0" placeholder="32.887200, 13.191300 veya UTM"', 0, 1)}${gir('Telefonun yerden yüksekliği (m)', d.goz, 'data-f="goz"', 1)}${gir('Pusula düzeltmesi (derece)', d.pus, 'data-f="pus"', 1)}</div><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-top:14px"><label for="kp">Koordinattan nokta ekle<input id="kp" autocomplete="off" placeholder="Yapıştır veya yaz"></label><button data-g="koor">Ekle</button></div><div class="list" id="g-n"></div></details></section>
    <p class="cut" id="hata" role="alert" style="margin-top:12px"></p><div class="acts">${A.benimMi(d) ? '<button class="main" data-a="kaydet">Kaydet</button>' : ''}<button data-a="tablo">Keşfi kopyala</button>${A.down ? '<button data-a="excel">Excel için indir</button>' : ''}${var1 && A.benimMi(d) ? '<button class="red" data-a="sil">Sil</button>' : ''}</div>`;
    kotForm(); G.tazele();
  };
  function kotForm() {
    const e = $('#g-ke'); if (!e) return; const r = guzHesap(D()), g = new Set();
    e.innerHTML = r.hatlar.filter(o => o.t.tur === 'boru' && o.kol.some(p => p.length > 1)).map(o => `<h3 style="margin:18px 0 4px">${h(o.t.ad)}</h3>` + o.kol.filter(p => p.length > 1).map(p => p.map(q => { const ilk = !g.has(q.nk.id); g.add(q.nk.id); return `<div class="kes" style="grid-template-columns:minmax(0,1fr) 110px 46px"><b>${h(q.n)} <span class="dim" style="font-weight:400" data-zg="${h(q.id)}"></span></b>${ilk ? `<input id="z-${h(q.id)}" data-zx="${h(q.id)}" inputmode="decimal" autocomplete="off" value="${h(q.nk.zk || !isNaN(q.nk.z) ? D().rows.find(w => w.id === q.nk.id)?.z || '' : '')}" placeholder="Zemin kotu" aria-label="${h(q.n)} zemin kotu"><button data-isr="z-${h(q.id)}" aria-label="Artı eksi değiştir" style="padding:0">±</button>` : ''}<span class="dim" style="text-align:start" data-zo="${h(q.id)}"></span></div>`; }).join('')).join('')).join('');
  }
  function kotYazi(r) {
    if (!$('#g-ke')) return; const M = new Map(); r.hatlar.forEach(o => o.t.tur === 'boru' && o.kol.forEach(p => p.forEach((q, i) => M.set(q.id, [q, i, p]))));
    document.querySelectorAll('[data-zg]').forEach(e => { const q = M.get(e.dataset.zg)?.[0]; e.textContent = !q ? '' : q.nk.zk === 'gps' && !isNaN(q.nk.z) ? `GPS ±${q.nk.ze} m` : ''; });
    document.querySelectorAll('[data-zo]').forEach(e => { const [q, i, p] = M.get(e.dataset.zo) || []; if (!q) return; const yk = p.gps || p.some(k => k.gps) ? 'yaklaşık ' : ''; e.textContent = isNaN(q.z) ? 'Zemin kotu bekliyor' : [q.tah ? `Zemin ${F(q.z)} (aradan bulundu)` : '', isNaN(q.ak) ? '' : `${yk}akar ${F(q.ak)}, hendek ${F(q.h)} m`, i && isFinite(q.zeg) ? `${p[i - 1].n} noktasından ${F(q.l, 1)} m, zemin eğimi %${F(q.zeg)}` + (isFinite(q.beg) ? `, boru %${F(Math.abs(q.beg))}` : '') : ''].filter(Boolean).join(' · '); });
  }
  const top = r => `<div class="res" style="margin-top:12px"><div class="head"><span>Keşif tutarı</span><b class="big" style="font-size:28px">${F(r.tutar, 0)} ${h(A.para)}</b></div>${r.fiyatsiz ? `<p class="dim">${r.fiyatsiz} kalemin birim fiyatı boş, tutara girmedi.</p>` : ''}</div>`;
  const mikYaz = q => F(q.mik, q.bir === 'adet' ? 0 : 1) + ' ' + q.bir;
  G.tazele = () => {
    const d = D(), r = guzHesap(d), e = $('#g-kes'); if (!e) return; let g = '';
    e.innerHTML = r.kesif.length ? (r.ozet.ana + r.ozet.tali ? `<div class="figs"><div><div class="big">${F(r.ozet.ana, 1)}</div><span class="dim">m ana hat</span></div><div><div class="big">${F(r.ozet.tali, 1)}</div><span class="dim">m tali hat</span></div><div><div class="big">${r.ozet.kol}</div><span class="dim">tali bağlantı</span></div></div>` : '') + r.kesif.map(q => (q.grup !== g ? `<h3 style="margin:18px 0 6px">${g = q.grup}</h3>` : '') + `<div class="kes"><b>${h(q.ad)}${q.m ? `<br><span class="dim" style="font-weight:400">Metraj ${F(q.m, 1)} m, artan ${F(q.artan, 1)} m</span>` : ''}</b><span>${mikYaz(q)}</span><input inputmode="decimal" data-fk="${h(q.k)}" value="${h(d.fiyat[q.k] ?? '')}" placeholder="Fiyat" aria-label="${h(q.ad)} birim fiyatı"><span class="dim">${q.tut ? F(q.tut, 0) + ' ' + h(A.para) : ''}</span></div>`).join('') + `<div id="g-top">${top(r)}</div>` + r.hatlar.filter(o => o.adet).map(o => `<p class="dim" style="margin-top:8px">${h(o.t.ad)}: ${o.adet} makara</p>`).join('') + A.uyar(r.uyari) : '<p class="dim" style="margin-top:10px">Haritada hat ve menhol koydukça malzeme listesi burada çıkar.</p>';
    $('#g-n').innerHTML = r.nok.map(p => `<div class="it"><b>${h(p.n)}</b><span class="r">${TIP[p.tip]}</span><span class="dim">${r.k0 ? koorYaz(yerKoor(r.k0, p.x, p.y)) : `Doğuya ${F(p.x)} m, kuzeye ${F(p.y)} m`}</span></div>`).join(''); kotYazi(r); G.onizle();
  };
  G.girdi = t => {
    const s = t.dataset, d = D();
    if (s.fk) { d.fiyat[s.fk] = t.value; const f = ls.get('fiyat', {}); f[s.fk] = t.value; if (!A.demo) ls.set('fiyat', f); A.taslak(); const r = guzHesap(d), q = r.kesif.find(q => q.k === s.fk); t.nextElementSibling.textContent = q?.tut ? F(q.tut, 0) + ' ' + A.para : ''; $('#g-top').innerHTML = top(r); return true; }
    if (s.zx) { const v = t.value.trim(); kotYaz(s.zx, v, v ? 'elle' : '', ''); G.tazele(); return true; }
    if (s.gs) { d[s.gs] = t.value; A.taslak(); G.tazele(); return true; }
    if (s.hk) { d.hatlar[s.hi][s.hk] = t.value; A.taslak(); G.tazele(); return true; }
    return false;
  };
  G.sonuc = d => {
    const r = guzHesap(d), L = r.hatlar.reduce((s, o) => s + (o.t.tur === 'alan' ? 0 : o.L), 0);
    return { oz: F(L, 0) + ' m, ' + (r.say.menhol || 0) + ' menhol', html: '', out: [], tab: [['Malzeme', 'Metraj m', 'Miktar', 'Birim', 'Birim fiyat ' + A.para, 'Tutar ' + A.para], ...r.kesif.map(q => [q.ad, q.m ?? (q.bir === 'm' ? q.mik : ''), q.mik, q.bir, N(d.fiyat[q.k]), q.tut ?? NaN]), ['Toplam', '', '', '', '', r.tutar], ['Ana hat m', r.ozet.ana], ['Tali hat m', r.ozet.tali], ['Tali bağlantı', r.ozet.kol], [], ['Hat', 'Nokta', 'Tür', 'Önceki noktaya m', 'Doğuya m', 'Kuzeye m', 'Zemin kotu', 'Kot kaynağı', 'Akar kotu', 'Hendek m', 'Koordinat', 'UTM dilimi', 'UTM doğu', 'UTM kuzey'], ...r.hatlar.flatMap(o => o.p.map(p => { const k = yerKoor(r.k0, p.x, p.y), u = k?.ll ? utm(k.a, k.b) : null; return [o.t.ad, p.n, TIP[p.tip], p.l ?? '', p.x, p.y, p.z ?? '', p.gps ? 'GPS' : isNaN(p.z ?? NaN) ? '' : p.tah ? 'aradan' : 'ölçü', p.ak ?? '', p.h ?? '', koorYaz(k), u?.z || '', u ? u.E : '', u ? u.N : '']; }))] };
  };
  G.ornek = () => {
    const d = G.yeni(), a = { ...d.hatlar[0], ad: 'Ana hat' }, t = { ...hatYeni('tali', 1), ad: 'Bina bağlantıları' }, c = { ...hatYeni('kablo', 1), ad: 'Aydınlatma kablosu', koruma: '1' }, m = (t, l, kl = '') => l.map(([n, tip, x, y, z]) => ({ id: yeniId(), h: t.id, kl, n, tip, x: V(x), y: V(y), z: z ? V(z, 2) : '', zk: z ? 'elle' : '', ze: '' }));
    return { ...d, ad: 'Bina gideri, 1. kısım', k0: '32.8872000, 13.1905000', hatlar: [a, t, c], rows: [...m(a, [['M1', 'menhol', 0, 0, 6.4], ['M2', 'menhol', 44, 0, 6.22], ['M3', 'menhol', 90, 0, 5.95], ['T1', 'toplama', 128, 20, 5.7]]), ...[12, 24, 36, 56, 68, 80].flatMap((x, i) => m(t, [['B' + (i + 1), 'bina', x, i % 2 ? -5 : 5, 6.5 - x * .005], ['Ç' + (i + 1), 'catal', x, 0]], 'k' + i)), ...m(c, [['P1', 'pano', 6, 14], ['D1', 'direk', 38, 16], ['D2', 'direk', 76, 18], ['D3', 'direk', 112, 32]])], fiyat: { 'PVC Ø200 boru, 6 m boy|adet': '95', 'PVC Ø160 boru, 6 m boy|adet': '60', 'Menhol|adet': '850', 'Kazı|m³': '12' } };
  };
  return G;
}
