// Güzergâh ve keşif: harita + kamera çalışma ekranı, hat ayarları, malzeme listesi
function Guzergah(A) {
  const { $, h, ls, yeniId, bildir } = A, V = (v, n = 3) => (Math.abs(v) < .5 * 10 ** -n ? 0 : v).toFixed(n).replace('.', ','), D = () => A.S.d;
  const TIP = { nokta: 'Hat noktası', menhol: 'Menhol', toplama: 'Toplama noktası', bina: 'Bina çıkışı', catal: 'Hat bağlantısı', ek: 'Ek odası', handhole: 'Handhole', direk: 'Direk', vana: 'Vana', pano: 'Pano' }, HAT = { ana: 'Ana boru hattı', tali: 'Tali boru hattı', kablo: 'Kablo hattı', alan: 'Alan', yer: 'Yerleşim alanı' };
  const RENK = { boru: 'var(--fill)', kablo: 'var(--cut)', alan: 'var(--ink)' };
  const YER = { yatak: '10', gomlek: '30' };
  // ilk: tali kolun başladığı nokta. Çap ve eğimler başlangıç değeridir, hat ayarından değişir
  const SIS = {
    pis: { ad: 'Pis su', ilk: 'bina', bas: 'Binaya', ana: { cins: 'PVC', cap: '200', en: '0,80', der: '1,50', ...YER, boy: '6', egim: '0,5' }, tali: { cins: 'PVC', cap: '160', en: '0,60', der: '1,00', ...YER, boy: '6', egim: '1' } },
    yagmur: { ad: 'Yağmur drenajı', ilk: 'toplama', bas: 'Toplama noktasına', ana: { cins: 'Koruge', cap: '300', en: '0,90', der: '1,50', ...YER, boy: '6', egim: '0,5' }, tali: { cins: 'PVC', cap: '200', en: '0,60', der: '1,00', ...YER, boy: '6', egim: '1' } },
    temiz: { ad: 'Temiz su', ilk: 'bina', bas: 'Binaya', ana: { cins: 'PE100', cap: '110', en: '0,60', der: '1,00', ...YER, boy: '12', egim: '' }, tali: { cins: 'PE100', cap: '32', en: '0,40', der: '0,80', ...YER, boy: '100', egim: '' } }
  };
  SIS.yer = { ...SIS.pis, ad: 'Yerleşim' };
  const sis = () => SIS[D()?.sistem] || SIS.pis;
  const hatYeni = (c, no, S1 = sis()) => { const boru = c === 'ana' || c === 'tali', tur = boru ? 'boru' : c; return { id: yeniId(), tur, ad: (boru ? { ana: 'Ana hat', tali: 'Tali hat' }[c] : c === 'yer' ? 'Alan' : HAT[c]) + ' ' + no, ...(boru ? { sinif: c, bak: '', ...S1[c] } : { kablo: { tip: '4x16 NYY', adet: '1', koruma: '0', kcap: '110', en: '0,40', der: '0,80', kum: '20', pay: '1', fire: '5', makara: '500' }, alan: { mal: 'asfalt', kal: '6', yog: '2,40' }, yer: { nesne: 'Konteyner', ...(q => ({ en: vir(q.en), boy: vir(q.boy) }))(nesBul('Konteyner')), ara: '1', kenar: '0', aci: '', nes: [], oto: 0 } }[c]) }; };
  const sinif = t => t.tur !== 'boru' ? t.tur : t.sinif === 'tali' ? 'tali' : 'ana', aktif = () => D().hatlar.find(t => t.id === G.hat);
  const ALAN = {
    boru: [['ad', 'Hat adı'], ['sinif', 'Hat türü', 0, [['ana', 'Ana hat'], ['tali', 'Tali hat']]], ['cins', 'Boru cinsi'], ['cap', 'Dış çap (mm)', 1], ['en', 'Hendek genişliği (m)', 1], ['der', 'Hendek derinliği (m)', 1], ['egim', 'Boru eğimi (%)', 1], ['bak', 'İlk noktanın akar kotu', 1], ['yatak', 'Yatak (cm)', 1], ['gomlek', 'Boru üstü gömlek (cm)', 1], ['boy', 'Boru boyları (m), örn. 6 veya 6; 3; 1']],
    kablo: [['ad', 'Hat adı'], ['tip', 'Kablo tipi'], ['adet', 'Kaç kablo', 1], ['koruma', 'Kaç koruma borusu', 1], ['kcap', 'Koruma borusu çapı (mm)', 1], ['en', 'Hendek genişliği (m)', 1], ['der', 'Hendek derinliği (m)', 1], ['kum', 'Kum kalınlığı (cm)', 1], ['pay', 'Her uçta pay (m)', 1], ['makara', 'Makara boyu (m)', 1], ['fire', 'Fire (%)', 1]],
    alan: [['ad', 'Alan adı'], ['mal', 'Malzeme', 0, Object.entries(HTIP)], ['kal', 'Kalınlık (cm)', 1], ['yog', 'Asfalt yoğunluğu (t/m³)', 1]],
    yer: [['ad', 'Alan adı'], ['nesne', 'Nesne adı'], ['en', 'Nesne eni (m)', 1], ['boy', 'Nesne boyu (m)', 1], ['ara', 'Aralarındaki boşluk (m)', 1], ['kenar', 'Alan kenarına boşluk (m)', 1], ['aci', 'Açı (derece, boş: otomatik)', 1]]
  };
  const G = { kopya: false, parc: null, konan: [], sn: 'nes', ust: false, nt: null, kt: A.ls.get('kt', 'kenar'), ky: null, kk: null, SIS, sekil: 'kare', mod: 'ekle', tip: 'nokta', hat: '', kol: '', sec: '', bak: null };

  // ---- nesne listesi: hazır türler + kullanıcının ekledikleri. Ölçüsü değiştirilen tür telefonda saklanır ----
  const HAZIR = [['Konteyner', 3, 7, '#ffffff', 2.6], ['Cepdepo', 3, 6, '#e0b48a', 2.6], ['Su deposu', 2, 2, '#8fcdf2', 2], ['Nöbet kulübesi', 1.5, 1.5, '#b5dc8f', 2.5], ['Arazi panosu', 1, .5, '#ffab66', 1.8], ['Trafo', 3, 2.5, '#d8b0ff', 2.5], ['Manhole', 1, 1, '#c4c4be', .15], ['Handhole', .6, .6, '#f0a8b8', .15]].map(([ad, en, boy, rk, yuk]) => ({ ad, en, boy, rk, yuk, hz: 1 })), PALET = ['#9be0d0', '#f2d08a', '#b9c4f5', '#e8b6e0', '#cfe39a', '#f5bfa0'];
  const HATLI = { pis: ['Pis su hattı', '#7a4a1e'], temiz: ['Temiz su hattı', '#1763a6'], kanal: ['Kablo kanalı', '#c8201a'] };
  const kc = s => String(s).trim().toLocaleLowerCase('tr'), ozel = () => ls.get('nesneler', []).filter(q => q && typeof q.ad === 'string' && q.en > 0 && q.boy > 0);
  const vir = v => String(v).replace('.', ','), nesBul = ad => ozel().find(q => kc(q.ad) === kc(ad)) || HAZIR.find(q => kc(q.ad) === kc(ad));
  // Nesneler sekmesi: listedeki ölçü yalnız bundan sonra konacak nesnelere uygulanır
  // kapı ve pencere düzeni: kaydı yoksa konteyner hazır düzenle, öbürleri boş gelir
  const duzTam = l => Array.isArray(l) ? l.filter(q => q && (q.t === 'k' || q.t === 'p') && [0, 1, 2, 3].includes(q.y) && q.o >= 0 && q.o <= 1 && q.g > 0 && q.h > 0 && q.b >= 0) : null, duzIlk = ad => kc(ad) === 'konteyner' ? KAPI0 : [];
  let duzB = null, duzM = new Map(); const duzBul = ad => { const s = localStorage.getItem('sd-nesneler'); if (s !== duzB) { duzB = s; duzM = new Map(); } const k = kc(ad); if (!duzM.has(k)) duzM.set(k, duzTam(ozel().find(q => kc(q.ad) === k)?.duz) || duzIlk(ad)); return duzM.get(k); };
  const duzAd = ad => { const l = duzBul(ad), k = l.filter(q => q.t === 'k').length, p = l.length - k; return [k && k + ' kapı', p && p + ' pencere'].filter(Boolean).join(', ') || 'yok'; };
  G.kapiAc = ad => { const q = nesBul(ad); if (!q) return; KapiDuzen({ ad: `${q.ad} kapı ve pencere`, renk: nesRenk(q.ad), en: q.en, boy: q.boy, yuk: yukB(q.ad), duz: duzBul(q.ad), ilk: duzIlk(q.ad), bildir, kaydet: l => { nesSakla({ ...nesBul(ad), duz: l }); }, kapandi: () => A.yenile?.() }); };
  const nesSil = ad => ls.set('nesneler', ozel().filter(q => kc(q.ad) !== kc(ad)));
  G.nesListe = () => [...HAZIR.map(q => nesBul(q.ad)), ...ozel().filter(q => !HAZIR.some(o => kc(o.ad) === kc(q.ad)))].map(q => { const hz = HAZIR.find(o => kc(o.ad) === kc(q.ad)), g = (k, l) => `<label>${l}<input data-nb="${h(q.ad)}" data-k="${k}" inputmode="decimal" autocomplete="off" value="${vir(k === 'yuk' ? yukB(q.ad) : q[k])}" aria-label="${h(q.ad)} ${l}"></label>`; return `<div class="nsn"><i style="background:${nesRenk(q.ad)}"></i><b>${h(hz?.ad || q.ad)}</b>${g('en', 'En')}${g('boy', 'Boy')}${g('yuk', 'Yükseklik')}${hz ? '<span></span>' : `<button class="txt red" data-a="nesSil" data-n2="${h(q.ad)}" aria-label="${h(q.ad)} nesnesini sil">Sil</button>`}${yukB(q.ad) >= 1 && kc(q.ad) !== 'su deposu' ? `<button class="kpb" data-a="kapiAc" data-n2="${h(q.ad)}">Kapı ve pencere: ${duzAd(q.ad)}</button>` : ''}</div>`; }).join('');
  const olcuTam = v => v >= .1 && v <= 500;
  G.nesOlcu = t => { const v = N(t.value), q = nesBul(t.dataset.nb); if (q && (t.dataset.k === 'yuk' ? yukTam(v) : olcuTam(v)) && q[t.dataset.k] !== v) nesSakla({ ...q, [t.dataset.k]: v }); };
  G.nesBit = t => { const v = N(t.value), q = nesBul(t.dataset.nb); if (!q) return; const y = t.dataset.k === 'yuk'; if (!(y ? yukTam(v) : olcuTam(v))) bildir('Ölçüyü metre olarak yaz. Örnek: 2,5'); t.value = vir(y ? yukB(q.ad) : q[t.dataset.k]); };
  G.nesEkle = (ad, en, boy, yuk) => { ad = ad.trim(); if (!ad) return 'Nesnenin adını yaz.'; if (nesBul(ad) || Object.values(HATLI).some(q => kc(q[0]) === kc(ad))) return `${ad} listede zaten var.`; if (!olcuTam(N(en)) || !olcuTam(N(boy))) return 'En ve boyu metre olarak yaz. Örnek: 2,5'; if (String(yuk || '').trim() && !yukTam(N(yuk))) return 'Yüksekliği metre olarak yaz. Örnek: 2,6'; nesSakla({ ad, en: N(en), boy: N(boy), yuk: N(yuk) }); return ''; };
  G.nesSil = ad => { const eski = ls.get('nesneler', []); nesSil(ad); return () => ls.set('nesneler', eski); };
  function nesneler() { // çizimde geçen ama listede olmayan türler de görünür
    const M = new Map(HAZIR.map(q => [kc(q.ad), q])); for (const q of ozel()) M.set(kc(q.ad), { ...M.get(kc(q.ad)), ...q });
    for (const t of D()?.hatlar || []) if (t.tur === 'yer') for (const n of [{}, ...t.nes]) { const q = nesOl(t, n); if (!M.has(kc(q.ad)) && q.en > 0 && q.boy > 0) M.set(kc(q.ad), { ...q, cz: 1 }); } return [...M.values()]; }
  function nesRenk(ad) { const k = kc(ad), q = ozel().find(q => kc(q.ad) === k) || HAZIR.find(q => kc(q.ad) === k), z = HAZIR.find(q => kc(q.ad) === k)?.rk || q?.rk; return /^#[0-9a-f]{6}$/.test(z) ? z : '#ffffff'; }
  const yukTam = v => v >= .05 && v <= 100, yukB = ad => { const v = nesBul(ad)?.yuk; return yukTam(v) ? v : HAZIR.find(q => kc(q.ad) === kc(ad))?.yuk || 2.5; };
  function nesSakla(q) { const dz = q.duz || ozel().find(o => kc(o.ad) === kc(q.ad))?.duz, l = ozel().filter(o => kc(o.ad) !== kc(q.ad)); l.push({ ad: q.ad, en: q.en, boy: q.boy, yuk: yukTam(q.yuk) ? q.yuk : yukB(q.ad), ...(dz ? { duz: dz } : {}), rk: nesRenk(q.ad) !== '#ffffff' || HAZIR.some(o => kc(o.ad) === kc(q.ad)) ? nesRenk(q.ad) : PALET[l.length % PALET.length] }); ls.set('nesneler', l); }
  // o an yerleştirilen tür: listeden seçilen, seçilmediyse alanın kendi nesnesi
  const tipi = () => G.nt || nesOl(aktif(), {});
  function turSec() { const n = G.mod === 'nesne' && aktif().nes[G.nsec], q = n ? nesOl(aktif(), n) : tipi(), L = nesneler(), f = v => String(v).replace('.', ','); if (!L.some(o => kc(o.ad) === kc(q.ad))) L.push(q); return `<label>${n ? 'Seçili nesnenin türü' : 'Nesne'}<select id="h-nt">${L.map(o => { const ay = kc(o.ad) === kc(q.ad), es = o.en === q.en && o.boy === q.boy, w = (v, b, s) => `<option value="${h(v)}"${s ? ' selected' : ''}>${h(o.ad)}, ${f(b.en)}×${f(b.boy)} m</option>`; return (ay && !es ? w('=', q, 1) : '') + w(o.ad, o, ay && es); }).join('')}<option value="+">+ Yeni nesne oluştur</option><optgroup label="Hat olarak çizilir">${Object.entries(HATLI).map(([k, [a]]) => `<option value="+${k}">${a}</option>`).join('')}</optgroup></select></label>`; }
  function turDegis(v) {
    const t = aktif(), d = D(); if (v === '=') return; if (v === '+') { G.mod = 'nyeni'; G.arac(); return $('#n-ad')?.focus(); }
    if (v[0] === '+') { const k = v.slice(1), [ad, rk] = HATLI[k], no = d.hatlar.filter(o => o.ad.startsWith(ad)).length + 1, y = { ...(k === 'kanal' ? hatYeni('kablo', no) : hatYeni('ana', no, SIS[k])), ad: ad + ' ' + no, rk }; if (k === 'kanal') Object.assign(y, { kanal: 1, tip: '', adet: '0', koruma: '0' }); d.hatlar.push(y); G.hat = y.id; G.nsec = -1; hatSec(); G.mod = 'ekle'; A.taslak(); G.arac(); G.ciz(); return bildir(`${y.ad} eklendi. Noktalarına sırayla dokun.`); }
    const q = nesneler().find(o => kc(o.ad) === kc(v)); if (!q) return; const n = G.mod === 'nesne' && t.nes[G.nsec];
    if (n) { tamSakla(); t.nes[G.nsec] = turYaz(t, { ...n }, q); t.oto = 0; } else if (!t.nes.length && !(G.mod === 'olcu' && t.nesne === q.ad)) { const f = x => String(x).replace('.', ','); sakla2(); Object.assign(t, { nesne: q.ad, en: f(q.en), boy: f(q.boy) }); G.nt = null; } else { const a = nesOl(t, {}); G.nt = a.ad === q.ad && a.en === q.en && a.boy === q.boy ? null : { ad: q.ad, en: q.en, boy: q.boy }; }
    A.taslak(); G.arac(); G.ciz();
  }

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
  const karoUrl = (z, x, y, esri) => { if (!esri && google()) return `https://tile.googleapis.com/v1/2dtiles/${z}/${x}/${y}?session=${GM.s.s}&key=${encodeURIComponent(GM.s.k)}`; const t = ls.get('esri', ''); return t ? `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?blankTile=false&token=${encodeURIComponent(t)}` : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?blankTile=false`; };
  function karolar(d, W, H, b, enZ = 21, esri = 0) { // esri: indirilecek görselin karo sayısı sınırı; görselde hep Esri kullanılır
    const k0 = koor(d.k0), l = new Map(); if (!k0?.ll || Math.abs(k0.a) > 84) return [];
    let z = Math.round(Math.log2(156543.03 * Math.cos(k0.a * Math.PI / 180) * b.k * (devicePixelRatio > 1.5 ? 1.7 : 1))); z = Math.max(2, Math.min(google() && !esri ? 21 : 19, enZ, z));
    const n = 2 ** z, kx = lo => (lo + 180) / 360 * n, ky = la => { const s = Math.sin(la * Math.PI / 180); return (.5 - Math.log((1 + s) / (1 - s)) / 4 / Math.PI) * n; };
    const A1 = yerKoor(k0, b.x - W / 2 / b.k, b.y + H / 2 / b.k), B1 = yerKoor(k0, b.x + W / 2 / b.k, b.y - H / 2 / b.k), x0 = Math.floor(kx(A1.b)), x1 = Math.floor(kx(B1.b)), y0 = Math.max(0, Math.floor(ky(A1.a))), y1 = Math.min(n - 1, Math.floor(ky(B1.a)));
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > (esri || 80)) return esri && enZ > 2 ? karolar(d, W, H, b, z - 1, esri) : [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      let q = z, X = ((x % n) + n) % n, Y = y; while (q > 12 && yokK.has(q + '/' + X + '/' + Y)) { q--; X >>= 1; Y >>= 1; } // yakın görüntü yoksa bir üsttekini büyüt
      const id = q + '/' + X + '/' + Y; if (l.has(id) || yokK.has(id)) continue; const m = 2 ** q, p = farkM(k0, { ll: 1, a: enlem(Y, q), b: X / m * 360 - 180 }), r = farkM(k0, { ll: 1, a: enlem(Y + 1, q), b: (X + 1) / m * 360 - 180 });
      l.set(id, { id, z: q, url: karoUrl(q, X, Y, esri), x: p.x, y: p.y, w: r.x - p.x, h: p.y - r.y });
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
    G0.iyi = null; G0.iz = navigator.geolocation.watchPosition(p => {
      const d = D(), c = p.coords, t = Date.now(); if (!d || !$('#kam')) return;
      if (typeof c.altitude === 'number') { G0.irt.push({ z: c.altitude, e: c.altitudeAccuracy > 0 ? c.altitudeAccuracy : 10, t }); if (G0.irt.length > 60) G0.irt.shift(); }
      // baz istasyonundan gelen kaba konum, az önceki iyi konumun yerine geçmesin
      if (G0.iyi && c.accuracy > Math.max(25, G0.iyi.e * 2) && t - G0.iyi.t < 20000) return; G0.iyi = { e: c.accuracy, t };
      G0.k = { ll: 1, a: c.latitude, b: c.longitude }; G0.hata = c.accuracy; gpsYaz(); if (G0.el) return;
      if (!koor(d.k0)?.ll) { if (d.k0.trim()) return; basla(G0.k); }
      if (yok(d) && !G.gezdi) { basla(G0.k); d.ben = { x: 0, y: 0 }; G.bak = { x: 0, y: 0, k: c.accuracy > 150 ? .5 : 2.5 }; } else { d.ben = farkM(koor(d.k0), G0.k); if (G0.takip) { G.bak.x = d.ben.x; G.bak.y = d.ben.y; } }
      d.benVar = 1; ilk = false; A.taslak(); G.ciz();
    }, e => { G0.kod = e.code; gpsYaz(); if (ilk && e.code === 1) bildir('Konum izni yok. Ayarlar, Safari, Konum bölümünden izin ver.'); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  }
  const yok = d => !d.rows.length && !d.hatlar.some(t => t.nes?.length);
  function gpsYaz() { const e = $('#h-gps'); if (!e) return; e.textContent = G0.k ? `GPS ±${F(Math.max(1, G0.hata), 0)} m` : G0.kod === 1 ? 'GPS izni yok' : 'GPS aranıyor'; e.className = G0.k && G0.hata <= 15 ? '' : 'zayif'; }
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
  function kutu(d, r) { const ns = r.hatlar.flatMap(o => o.nes || []); if (ns.length) r = { ...r, nok: [...r.nok, ...ns] }; const p = r.nok.length && !d.benVar ? r.nok : r.nok.length ? [...r.nok, d.ben].filter(q => q !== d.ben || Math.hypot(q.x - r.nok[0].x, q.y - r.nok[0].y) < 3000) : [d.ben]; const x = p.map(q => q.x), y = p.map(q => q.y); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; }
  function bakAyar(d, r, W, H) { const [a, b, c, e] = kutu(d, r); return { x: (a + b) / 2, y: (c + e) / 2, k: Math.min(r.nok.length < 2 ? 2.5 : 10, (W - 90) / Math.max(b - a, 6), (H - 100) / Math.max(e - c, 6)) }; }
  function cizim(d, r, W, H, b, bu) {
    const X = v => W / 2 + (v - b.x) * b.k, Y = v => H / 2 - (v - b.y) * b.k , g = v => v.toFixed(1); let s = '';
    if (!koor(d.k0)?.ll) { const a = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 5000].find(v => v * b.k > 34) || 20000; for (let x = Math.ceil((b.x - W / 2 / b.k) / a) * a; X(x) < W; x += a) s += `<path d="M${g(X(x))} 0V${H}" stroke="var(--line)"/>`; for (let y = Math.ceil((b.y - H / 2 / b.k) / a) * a; Y(y) > 0; y += a) s += `<path d="M0 ${g(Y(y))}H${W}" stroke="var(--line)"/>`; }
    for (const o of r.hatlar) {
      if (o.t.tur === 'yer') {
        const on = o.t.id === G.hat, yol = o.p.map((p, i) => (i && o.p[i - 1].pr === p.pr ? 'L' : (i ? 'Z' : '') + 'M') + g(X(p.x)) + ' ' + g(Y(p.y))).join('') + 'Z'; if (o.p.length > 1) s += `<path d="${yol}" fill-rule="evenodd" fill="#ffc91f" fill-opacity=".14" stroke="${ka.has(o.t.id) ? '#1763a6' : '#ffc91f'}" stroke-width="${ka.has(o.t.id) ? 5 : on ? 3 : 2}"/>`;
        if (G.parc?.id === o.t.id) s += `<path d="${halkalar(o.t).filter(q => G.parc.prs.has(q.pr)).map(q => 'M' + q.P.map(p => g(X(p.x)) + ' ' + g(Y(p.y))).join('L') + 'Z').join('')}" fill-rule="evenodd" fill="#1763a6" fill-opacity=".2" stroke="#1763a6" stroke-width="5"/>`;
        const say = new Map(), rkM = new Map(); let adlar = '';
        const nos = o.nes.map(n => { const q = nesOl(o.t, n), v = (say.get(q.ad) || 0) + 1; say.set(q.ad, v); return v; }), sira = o.nes.some(n => n.kat) ? o.nes.map((n, i) => [n, i]).sort((a, b) => (a[0].kat || 0) - (b[0].kat || 0)) : o.nes.map((n, i) => [n, i]);
        sira.forEach(([n, i]) => { const q = nesOl(o.t, n), no = nos[i], sc = (on && i === G.nsec) || kn.has(n) || ka.has(o.t.id) || !!G.parc?.nes.has(n), x = X(n.x), y = Y(n.y); if (x < -400 || x > W + 400 || y < -400 || y > H + 400) return; if (!rkM.has(q.ad)) rkM.set(q.ad, nesRenk(q.ad)); const rk = rkM.get(q.ad); s += `<polygon points="${kose(n, q.en, q.boy).map(p => g(X(p.x)) + ',' + g(Y(p.y))).join(' ')}" fill="${o.bozuk.has(i) ? '#c8201a' : sc ? '#ffc91f' : rk}" fill-opacity="${n.kat ? 1 : sc ? .95 : .85}" stroke="#141414" stroke-width="${sc ? 3 : 1.5}"/>` + kapiSvg(n, q, X, Y, b.k); const kt = n.kat ? ' ▲' + n.kat : ''; if (kt) s += `<polygon points="${kose(n, q.en * .76, q.boy * .88).map(p => g(X(p.x)) + ',' + g(Y(p.y))).join(' ')}" class="ustk" fill="none" stroke="#1763a6" stroke-width="3"/>`; if (rk !== '#ffffff') { if (Math.max(q.en, q.boy) * b.k > 14) adlar += yaz(x, y + 4.5, h(q.ad) + kt); } else if (Math.min(q.en, q.boy) * b.k > 15) { const ra = n.a * Math.PI / 180, dar = kt && (Math.abs(q.en * Math.cos(ra)) + Math.abs(q.boy * Math.sin(ra))) * b.k < 46, Tx = (t, v) => `<text x="${g(x)}" y="${g(v)}" font-size="13" font-weight="600" text-anchor="middle" style="fill:#141414">${t}</text>`; s += dar ? Tx(no, y - 2) + Tx(kt.trim(), y + 13) : Tx(no + kt, y + 4.5); } }); s += adlar;
        if (o.p.length > 2) { const PR = [...new Set(o.p.map(p => p.pr))].map(k => o.p.filter(p => p.pr === k)), Q1 = PR.length > 1 ? PR.reduce((a, q) => alanHes(q) > alanHes(a) ? q : a) : o.p, ust = Q1.reduce((a, p) => p.y > a ? p.y : a, -Infinity), ox = Q1.reduce((a, p) => a + p.x, 0) / Q1.length, genis = (Math.max(...Q1.map(p => p.x)) - Math.min(...Q1.map(p => p.x))) * b.k; /* ad, en büyük parçanın üstünde */ if (genis > 24 || on) s += o.nes.length ? yaz(X(ox), Y(ust) - 6, h(o.t.ad)) : yaz(X(ox), (Y(ust) + Y(Math.min(...Q1.map(p => p.y)))) / 2, h(o.t.ad)) + (genis > 60 ? yaz(X(ox), (Y(ust) + Y(Math.min(...Q1.map(p => p.y)))) / 2 + 16, F(o.A, 0) + ' m²') : ''); } continue;
      }
      const on = o.t.id === G.hat, renk = /^#[0-9a-f]{6}$/.test(o.t.rk) ? o.t.rk : { ana: '#1763a6', tali: '#0a8f6a', kablo: '#c8201a' }[sinif(o.t)], kal = sinif(o.t) === 'tali' ? 3 : 4; if (!o.p.length) continue;
      for (const kp of o.kol) {
        const P = kp.map(p => g(X(p.x)) + ',' + g(Y(p.y))).join(' ');
        s += o.t.tur === 'alan' ? `<polygon points="${P}" fill="var(--sign)" fill-opacity=".45" stroke="#141414" stroke-width="2"/>` : `<polyline points="${P}" fill="none" stroke="#fff" stroke-width="${kal + (on ? 5 : 3)}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${P}" fill="none" stroke="${renk}" stroke-width="${kal + (on ? 1.5 : 0)}" stroke-linejoin="round" ${o.t.tur === 'kablo' ? 'stroke-dasharray="9 5"' : 'stroke-linecap="round"'}/>`;
        kp.forEach((p, i) => { if (i && p.l * b.k > 48) s += yaz(X((p.x + kp[i - 1].x) / 2), Y((p.y + kp[i - 1].y) / 2) - 5, F(p.l, 1) + ' m'); });
      }
    }
    if (bu) { const q = sonNokta(), o = q && { x: N(q.x), y: N(q.y) }; if (o) s += `<path d="M${g(X(o.x))} ${g(Y(o.y))}L${g(X(bu.x))} ${g(Y(bu.y))}" stroke="#141414" stroke-width="2" stroke-dasharray="4 4"/>`; s += `<path d="M${g(X(bu.x))} ${g(Y(bu.y))}m-9 0h18m-9 -9v18" stroke="#fff" stroke-width="6"/><path d="M${g(X(bu.x))} ${g(Y(bu.y))}m-9 0h18m-9 -9v18" stroke="#141414" stroke-width="3"/>`; }
    { const q = G.kk || G.ky; if (q) { const [x1, y1, x2, y2] = [X(q.a.x), Y(q.a.y), X(q.b.x), Y(q.b.y)], ln = (r, w) => `<line x1="${g(x1)}" y1="${g(y1)}" x2="${g(x2)}" y2="${g(y2)}" stroke="${r}" stroke-width="${w}" stroke-linecap="round"/>`; s += ln('#141414', 8) + ln('#ffc91f', 4) + (G.kr ? '' : yaz((x1 + x2) / 2, (y1 + y2) / 2 - 12, F(Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y), 1) + ' m')); } }
    if (G.kr) { const k = G.kr; s += `<polygon points="${kose(k, k.en, k.boy).map(p => g(X(p.x)) + ',' + g(Y(p.y))).join(' ')}" fill="#ffc91f" fill-opacity=".3" stroke="#ffc91f" stroke-width="3"/>` + yaz(X(k.x), Y(k.y) + 4, `${F(k.en, 1)} × ${F(k.boy, 1)} m`); }
    if (G.kutu) { const [a, c] = G.kutu; s += `<rect x="${g(Math.min(X(a.x), X(c.x)))}" y="${g(Math.min(Y(a.y), Y(c.y)))}" width="${g(Math.abs(X(a.x) - X(c.x)))}" height="${g(Math.abs(Y(a.y) - Y(c.y)))}" fill="#1763a6" fill-opacity=".2" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>`; }
    if (G.donus) { const p = G.donus.p, t = G.donus.t, a = t.kare ? t.kare.a : G.donus.der; s += `<circle cx="${g(X(p.x))}" cy="${g(Y(p.y))}" r="13" fill="none" stroke="#c8201a" stroke-width="4"/>` + yaz(X(p.x), Y(p.y) + 32, F(a, 1) + '°'); }
    const pasif = new Set(d.hatlar.filter(t => t.tur === 'yer' && t.id !== G.hat).map(t => t.id));
    if (G.iz?.length > 1) s += `<polyline points="${G.iz.map(p => g(X(p.x)) + ',' + g(Y(p.y))).join(' ')}" fill="none" stroke="#ffc91f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const p of r.nok) {
      if (pasif.has(p.h) && G.mod !== 'sec') continue;
      const x = +g(X(p.x)), y = +g(Y(p.y)), on = p.id === G.sec, st = `fill="${on ? '#ffc91f' : '#fff'}" stroke="#141414" stroke-width="2.500"`;
      s += p.tip === 'menhol' ? `<circle cx="${x}" cy="${y}" r="9" ${st}/><circle cx="${x}" cy="${y}" r="4" fill="#141414"/>` : p.tip === 'toplama' ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" ${st}/><path d="M${x - 4} ${y - 4}l8 8m0 -8l-8 8" stroke="#141414" stroke-width="2"/>` : p.tip === 'bina' ? `<path d="M${x - 8} ${y + 7}v-9l8 -7l8 7v9z" ${st}/>` : p.tip === 'ek' ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" ${st}/>` : p.tip === 'handhole' ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" ${st}/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#141414"/>` : p.tip === 'direk' ? `<path d="M${x} ${y - 10}l9 16h-18z" ${st}/>` : p.tip === 'vana' ? `<path d="M${x - 10} ${y - 7}l20 14v-14l-20 14z" ${st}/>` : p.tip === 'pano' ? `<rect x="${x - 6}" y="${y - 10}" width="12" height="20" ${st}/>` : `<circle cx="${x}" cy="${y}" r="${on ? 7 : 4.5}" ${st}/>`;
      if (!['nokta', 'catal'].includes(p.tip) || on) s += yaz(x + 12, y - 9, h(p.n), 'start');
    }
    const bx = X(d.ben.x), by = Y(d.ben.y); if (G0.iz !== null && !G0.el && G0.k) s += `<circle cx="${g(bx)}" cy="${g(by)}" r="${g(Math.min(G0.hata * b.k, 2000))}" fill="#4aa3ff" fill-opacity=".18" stroke="#fff" stroke-opacity=".7"/>`; if (d.benVar) s += `<circle cx="${g(bx)}" cy="${g(by)}" r="15" fill="#1763a6" opacity=".25"/><circle cx="${g(bx)}" cy="${g(by)}" r="6" fill="#1763a6" stroke="#fff" stroke-width="2"/>` + yaz(bx, by + 28, 'Ben');
    if (G.yf?.ara && W > 300) s += `<circle cx="${g(X(G.yf.ara.dx))}" cy="${g(Y(G.yf.ara.dy))}" r="9" fill="none" stroke="#c8201a" stroke-width="3"/>`;
    const ad = [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter(v => v * b.k <= W / 3).pop() || .5;
    return s + `<path d="M12 ${H - 12}v6h${g(ad * b.k)}v-6" stroke="#fff" stroke-width="5" fill="none"/><path d="M12 ${H - 12}v6h${g(ad * b.k)}v-6" stroke="#141414" stroke-width="2" fill="none"/>` + yaz(14, H - 16, F(ad, ad < 1 ? 1 : 0) + ' m', 'start') + yaz(W - 20, H - 26, 'K ↑');
  }
  const yaz = (x, y, t, a = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="13" font-weight="600" text-anchor="${a}" style="fill:#141414;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round">${t}</text>`;
  G.ciz = bu => { const e = $('#h-s'), d = D(); if (!e || !d) return; const { width: W, height: H } = e.getBoundingClientRect(), r = guzHesap(d); if (!W || !H) return; G.ekran = { W, H, id: d.id }; G.bak ||= bakAyar(d, r, W, H); if (bu !== undefined) G.bu = bu; e.setAttribute('viewBox', `0 0 ${W} ${H}`); karoCiz(d, W, H); telif(); fotoCiz(d, W, H); e.innerHTML = cizim(d, r, W, H, G.bak, G.bu); tutCiz(); const o = r.hatlar.find(o => o.t.id === G.hat); if ($('#h-t')) $('#h-t').textContent = !o ? 'Önce hat seç' : o.nes ? `${o.t.ad}: ${o.A || !o.nes.length ? F(o.A, 0) + ' m², ' : ''}${o.nes.length} adet` + (o.bozuk.size ? `, ${o.bozuk.size} hatalı` : '') : (isNaN(o.A) ? F(o.L, 1) + ' m' : F(o.A, 1) + ' m²') + ', ' + (r.say.menhol || 0) + ' menhol'; };
  // ---- görsel: çizim, uydu görüntüsünün üstüne işlenmiş tek resim olarak hazırlanır ----
  async function karoAl(url) { // 'yok': o yakınlıkta görüntü yok
    for (const cache of ['default', 'reload']) try { const r = await fetch(url, { mode: 'cors', cache }); if (r.status === 404) return 'yok'; if (!r.ok) continue; const u1 = URL.createObjectURL(await r.blob()), i = new Image(); i.src = u1; try { await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(u1), 30000); } } catch {}
    return null;
  }
  const resim = async src => { const i = new Image(); i.src = src; if (i.decode) await i.decode(); else await new Promise((ok, no) => { i.onload = ok; i.onerror = no; }); return i; };
  async function uyduAl(d, W, H, b, ilerle, sinir = 150) {
    const al = new Map(); let L = []; for (let t = 0; t < 9; t++) { L = karolar(d, W, H, b, 21, sinir); const iste = L.filter(q => !al.has(q.id)); if (!iste.length) break; let yok = 0, bit = 0; const sira = [...iste]; await Promise.all(Array.from({ length: 6 }, async () => { for (let q; (q = sira.pop());) { const i = await karoAl(q.url); if (i === 'yok') { yokK.add(q.id); yok++; } else al.set(q.id, i); ilerle(++bit, iste.length); } })); if (!yok) break; } return { L, al };
  }
  async function uyduBas(x, { L, al }, d, W, H, b) { // karolar ve kullanıcının hava fotoğrafları
    let eksik = 0; const k0 = koor(d.k0); for (const q of L.sort((p, q) => p.z - q.z)) { const i = al.get(q.id); if (!i || i === 'yok') { eksik++; continue; } x.drawImage(i, W / 2 + (q.x - b.x) * b.k, H / 2 - (q.y - b.y) * b.k, q.w * b.k + .6, q.h * b.k + .6); }
    for (const o of G.foto) { const t = oturum(o, k0); if (!t) continue; try { const i = await resim(o.url); x.save(); x.transform(...matris(t, b, W, H)); x.drawImage(i, 0, 0, o.w, o.h); x.restore(); } catch {} } return eksik;
  }
  // ---- 3 boyutlu görünüm ----
  // her nesnenin tabanı: altındaki daha alçak kattakilerin en yüksek tavanı
  // haritada kapılar: kenarda kalın çizgi, içeri bakan ok; pencereler mavi çizgi
  function kapiSvg(n, q, X, Y, k) {
    if (Math.min(q.en, q.boy) * k < 12) return ''; const dz = duzBul(q.ad); if (!dz.length) return ''; const K1 = kose(n, q.en, q.boy).map(p => [X(p.x), Y(p.y)]), y = kapiYerles(dz, q.en, q.boy, yukB(q.ad), kapiYan(n, q.en, q.boy)); let kd = '', pd = '', ok = ''; const f = v => v.toFixed(1);
    y.forEach((l, i) => { const a = K1[i], b = K1[(i + 1) % 4], L = i % 2 ? q.boy : q.en, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N1 = [u[1], -u[0]], T = (v, w = 0) => f(a[0] + u[0] * v + N1[0] * w) + ' ' + f(a[1] + u[1] * v + N1[1] * w); for (const m of l) { const c = `M${T(m.u0)}L${T(m.u1)}`; if (m.t === 'p') pd += c; else { kd += c; const o = (m.u0 + m.u1) / 2, g = Math.min(.42, 7 / k), d = Math.min(q.en, q.boy) * .12; ok += `M${T(o - g, d)}L${T(o + g, d)}L${T(o, d + g * 1.5)}Z`; } } });
    return (pd ? `<path d="${pd}" stroke="#2f86c8" stroke-width="3.5" fill="none"/>` : '') + (kd ? `<path class="kapi" d="${kd}" stroke="#a3480c" stroke-width="5" fill="none"/><path d="${ok}" fill="#a3480c"/>` : '');
  }
  function yukselt() { const M = new Map(); alanlar().flatMap(t => t.nes.map(n => ({ t, n }))).sort((a, b) => (a.n.kat || 0) - (b.n.kat || 0)).forEach(({ t, n }) => { const hh = yukB(nesOl(t, n).ad), z = !n.kat ? 0 : altindakiler(t, n).filter(q => (q.n.kat || 0) < n.kat).reduce((m, q) => Math.max(m, M.get(q.n)?.ust || 0), 0); M.set(n, { z, h: hh, ust: z + hh }); }); return M; }
  async function ucAc() {
    const d = D(), r = guzHesap(d), k0 = koor(d.k0), P = [...r.nok, ...r.hatlar.flatMap(o => (o.nes || []).flatMap(n => kosN(o.t, n)))], svg = $('#kam') && $('#h-s'); if (!P.length) return bildir('Önce haritaya bir şey çiz.');
    let c, S1; if (svg) { const q = svg.getBoundingClientRect(); c = { x: G.bak.x, y: G.bak.y }; S1 = Math.max(q.width, q.height) / G.bak.k * 1.25; } else { const m = (k, f) => P.reduce((s, p) => f(s, p[k]), P[0][k]), x0 = m('x', Math.min), x1 = m('x', Math.max), y0 = m('y', Math.min), y1 = m('y', Math.max); c = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; S1 = Math.max(x1 - x0, y1 - y0) * 1.35 + 24; } S1 = Math.max(24, Math.min(6000, S1));
    const M = yukselt(), kutu = [], etiket = [], golge = [];
    for (const o of r.hatlar) if (o.t.tur === 'yer') {
      const say = new Map(); let tepe = 0; for (const n of o.nes) { const q = nesOl(o.t, n), v = (say.get(q.ad) || 0) + 1, k = M.get(n), x = n.x - c.x, y = n.y - c.y; say.set(q.ad, v); tepe = Math.max(tepe, k.ust); if (Math.max(Math.abs(x), Math.abs(y)) > S1 * .75) continue; const ad = kc(q.ad), rk = nesRenk(q.ad), usN = altindakiler(o.t, n).some(w => (w.n.kat || 0) > (n.kat || 0)); kutu.push({ x, y, z: k.z, en: q.en, boy: q.boy, h: k.h, a: n.a, rk: rk === '#ffffff' ? '#f1efe8' : rk, sek: ad === 'konteyner' ? 'konteyner' : ad === 'su deposu' ? 'silindir' : '', yuz: kapiYerles(duzBul(q.ad), q.en, q.boy, k.h, kapiYan(n, q.en, q.boy)), no: usN ? '' : rk === '#ffffff' ? String(v) : q.ad });
        const K1 = kose(n, q.en, q.boy).map(p => ({ x: p.x, y: p.y })), sx = .62, sy = .5; golge.push(disKabuk([...K1.map(p => ({ x: p.x + sx * k.z, y: p.y + sy * k.z })), ...K1.map(p => ({ x: p.x + sx * k.ust, y: p.y + sy * k.ust }))])); }
      if (o.p.length > 2) { const H1 = halkalar(o.t).filter(q => q.dis).sort((a, b) => alanHes(b.P) - alanHes(a.P))[0]; if (H1) etiket.push({ x: H1.P.reduce((s, p) => s + p.x, 0) / H1.P.length - c.x, y: H1.P.reduce((s, p) => s + p.y, 0) / H1.P.length - c.y, z: tepe + 2.5, t: o.t.ad }); }
    } else if (o.p.length > 1 && o.t.tur !== 'alan') { const p = o.p[Math.floor(o.p.length / 2)]; etiket.push({ x: p.x - c.x, y: p.y - c.y, z: 1, t: o.t.ad }); }
    let v; try { v = UcBoyut({ ad: d.ad.trim() || SIS[d.sistem]?.ad || 'Çizim', S: S1, kutu, etiket, uydu: false, bildir, kaydet: b => A.dosyaVer((d.ad.trim() || 'harita').replace(/[^\p{L}\d ._-]/gu, '').slice(0, 56) + ' 3B.jpg', b, 'image/jpeg') }); } catch { v = null; } if (!v) return bildir('Bu telefon 3 boyutlu görünümü açamıyor.'); G.uc = v;
    const Z = Math.min(v.azami, S1 > 260 ? 3072 : 2048), b = { ...c, k: Z / S1 }, cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = cv.height = Z; const X = p => Z / 2 + (p.x - c.x) * b.k, Y = p => Z / 2 - (p.y - c.y) * b.k, yol = (P, kap = true) => { P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p), Y(p))); if (kap) x.closePath(); };
    const ustu = () => { // zemine çizilenler: gölge, alan sınırı, hatlar
      x.lineJoin = x.lineCap = 'round'; x.beginPath(); golge.forEach(q => yol(q)); x.fillStyle = 'rgba(0,0,0,.38)'; x.fill('nonzero'); const kal = (m, enaz) => Math.max(enaz, m * b.k);
      for (const o of r.hatlar) { if (o.t.tur === 'yer' || o.t.tur === 'alan') { if (o.p.length < 3) continue; x.beginPath(); if (o.t.tur === 'yer') halkalar(o.t).forEach(q => yol(q.P)); else yol(o.p); x.fillStyle = 'rgba(255,201,31,.16)'; x.fill('evenodd'); x.strokeStyle = '#ffc91f'; x.lineWidth = kal(.25, 3); x.stroke(); continue; }
        const rk = /^#[0-9a-f]{6}$/.test(o.t.rk) ? o.t.rk : { ana: '#1763a6', tali: '#0a8f6a', kablo: '#c8201a' }[sinif(o.t)] || '#1763a6'; for (const kp of o.kol) { for (const [r1, e1] of [['#fff', .9], [rk, .5]]) { x.beginPath(); yol(kp, false); x.strokeStyle = r1; x.lineWidth = kal(e1, r1 === '#fff' ? 8 : 5); x.stroke(); } } }
      for (const p of r.nok) if (!['nokta', 'catal'].includes(p.tip)) { x.beginPath(); x.arc(X(p), Y(p), kal(.5, 7), 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#141414'; x.lineWidth = kal(.12, 3); x.stroke(); } };
    const taban = () => { x.fillStyle = '#c9b993'; x.fillRect(0, 0, Z, Z); x.strokeStyle = 'rgba(0,0,0,.10)'; x.lineWidth = 2; const ar = [5, 10, 20, 50, 100, 200, 500].find(a => S1 / a < 30) || 1000; for (let q = 0; q <= S1; q += ar) { x.beginPath(); x.moveTo(q * b.k, 0); x.lineTo(q * b.k, Z); x.moveTo(0, q * b.k); x.lineTo(Z, q * b.k); x.stroke(); } };
    taban(); ustu(); v.zemin(cv); if (!k0?.ll) return v.durum(''); v.durum('Uydu görüntüsü alınıyor…'); const uy = await uyduAl(d, Z, Z, b, (n, m) => v.acik && v.durum(`Uydu görüntüsü alınıyor, ${n} / ${m}`), 100); if (!v.acik) return; taban(); const ek = await uyduBas(x, uy, d, Z, Z, b); ustu(); v.zemin(cv); v.uydu(ek < uy.L.length || G.foto.length > 0); v.durum(ek ? 'Uydu görüntüsünün bir kısmı alınamadı. İnternetini kontrol et.' : 'Tek parmak çevirir, iki parmak yaklaştırır ve kaydırır.'); setTimeout(() => v.acik && v.durum(''), 5000);
  }
  // noktaların dış kabuğu (gölge biçimi)
  function disKabuk(P) { P = [...P].sort((a, b) => a.x - b.x || a.y - b.y); const c = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), yr = L => { const s = []; for (const p of L) { while (s.length > 1 && c(s.at(-2), s.at(-1), p) <= 0) s.pop(); s.push(p); } s.pop(); return s; }; return [...yr(P), ...yr([...P].reverse())]; }
  async function gorselYap(tum, ilerle) {
    const d = { ...D(), benVar: 0 }, r = guzHesap(d), k0 = koor(d.k0), UZ = 1100, R1 = 2.6; let W, H, b;
    if (tum) {
      const P = [...r.nok, ...r.hatlar.flatMap(o => (o.nes || []).flatMap(n => kosN(o.t, n)))], x = P.map(p => p.x), y = P.map(p => p.y), mn = l => l.reduce((a, v) => Math.min(a, v), Infinity), mx = l => l.reduce((a, v) => Math.max(a, v), -Infinity), x0 = mn(x), x1 = mx(x), y0 = mn(y), y1 = mx(y), or = Math.max(.6, Math.min(1.65, Math.max(x1 - x0, 5) / Math.max(y1 - y0, 5)));
      W = or > 1 ? UZ : Math.round(UZ * or); H = or > 1 ? Math.round(UZ / or) : UZ; b = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: Math.min(30, (W - 130) / Math.max(x1 - x0, 5), (H - 130) / Math.max(y1 - y0, 5)) };
    } else { const e = G.ekran, m = UZ / Math.max(e.W, e.H); W = Math.round(e.W * m); H = Math.round(e.H * m); b = { ...G.bak, k: G.bak.k * m }; }
    // açıklama: renk, ad, adet veya boy
    const say = new Map(); let alan = 0, alanN = 0; for (const o of r.hatlar) { if (o.t.tur === 'yer') { if (o.p.length > 2) { alan += o.A; alanN++; } for (const n of o.nes) { const q = nesOl(o.t, n), ad = `${q.ad} ${vir(q.en)}×${vir(q.boy)} m`, e = say.get(ad) || { rk: nesRenk(q.ad), n: 0 }; e.n++; say.set(ad, e); } } }
    const ac = [...say].map(([ad, e]) => ({ rk: e.rk, t: `${ad}: ${e.n} adet` })); for (const o of r.hatlar) if (o.t.tur !== 'yer' && o.p.length > 1) ac.push({ rk: /^#[0-9a-f]{6}$/.test(o.t.rk) ? o.t.rk : { ana: '#1763a6', tali: '#0a8f6a', kablo: '#c8201a' }[sinif(o.t)] || '#ffc91f', cz: 1, t: `${o.t.ad}: ${isNaN(o.A) ? F(o.L, 1) + ' m' : F(o.A, 1) + ' m²'}` }); const ustN = r.hatlar.reduce((s, o) => s + (o.nes || []).filter(n => n.kat).length, 0); if (ustN) ac.push({ rk: '#1763a6', t: `▲ üst katta: ${ustN} adet` }); if (alanN) ac.push({ rk: '#ffc91f', al: 1, t: `${alanN} alan: ${F(alan, 0)} m²` });
    const c = document.createElement('canvas'), x = c.getContext('2d'), YZ = '-apple-system,system-ui,Roboto,Arial,sans-serif'; x.font = '15px ' + YZ; let sx = 20, sy = 0; for (const q of ac) { const w = x.measureText(q.t).width + 52; if (sx + w > W - 10 && sx > 20) { sx = 20; sy++; } q.x = sx; q.s = sy; sx += w; } const alt = 62 + (ac.length ? (sy + 1) * 26 : 0) + 30;
    c.width = Math.round(W * R1); c.height = Math.round((H + alt) * R1); x.scale(R1, R1); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H + alt); x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip(); x.fillStyle = '#f3f3f0'; x.fillRect(0, 0, W, H);
    // uydu: yakını olmayan yerde bir üst görüntü büyütülür
    const uy = await uyduAl(d, W, H, b, ilerle), eksik = await uyduBas(x, uy, d, W, H, b), L = uy.L;
    // çizim: seçim ve düzenleme işaretleri olmadan
    const ESK = ['hat', 'sec', 'mod', 'nsec', 'kr', 'kk', 'ky', 'kutu', 'donus', 'iz', 'yf', 'parc'], e0 = ESK.map(k => G[k]); let s; try { ESK.forEach(k => G[k] = null); G.hat = ''; s = cizim(d, r, W, H, b); } finally { ESK.forEach((k, i) => G[k] = e0[i]); }
    s = s.replace(/var\(--line\)/g, '#d9d9d6').replace(/var\(--sign\)/g, '#ffc91f').replace(/var\(--[a-z]+\)/g, '#141414'); x.drawImage(await resim('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W * R1)}" height="${Math.round(H * R1)}" viewBox="0 0 ${W} ${H}" font-family="${YZ}">${s}</svg>`)), 0, 0, W, H); x.restore();
    // alt bilgi
    x.fillStyle = '#ffc91f'; x.fillRect(0, H, W, 4); x.fillStyle = '#141414'; x.textBaseline = 'alphabetic'; x.font = '700 22px ' + YZ; x.fillText(d.ad.trim() || SIS[d.sistem]?.ad || 'Çizim', 20, H + 36, W * .62); x.font = '15px ' + YZ; x.textAlign = 'right'; x.fillText([A.projeAd(), new Date().toLocaleDateString('tr-TR')].filter(Boolean).join(', '), W - 20, H + 35, W * .32); x.textAlign = 'left';
    for (const q of ac) { const y = H + 66 + q.s * 26; x.fillStyle = q.rk; x.strokeStyle = '#141414'; x.lineWidth = 1.5; if (q.cz) x.fillRect(q.x, y - 8, 22, 5); else { if (q.al) { x.strokeStyle = '#ffc91f'; x.lineWidth = 3; x.fillStyle = '#fff6d6'; } x.fillRect(q.x + 3, y - 14, 15, 15); x.strokeRect(q.x + 3, y - 14, 15, 15); } x.fillStyle = '#141414'; x.fillText(q.t, q.x + 29, y); }
    x.fillStyle = '#5a5a5a'; x.font = '12px ' + YZ; x.fillText((tum ? '' : 'Adet ve metrajlar çizimin tümü içindir. ') + 'Uydu görüntüsü: Powered by Esri. Kaynak: Esri, Maxar, Earthstar Geographics', 20, H + alt - 12);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); c.width = c.height = 0; if (!blob) throw Error('görsel'); return { blob, eksik: k0?.ll ? eksik : 0, karo: L.length };
  }
  G.onizle = () => { const e = $('#g-on'), d = D(); if (!e || !d) return; const W = e.clientWidth || 340, H = 250, r = guzHesap(d); e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;background:var(--soft)" role="img" aria-label="Güzergâh haritası">${(b => karolar(d, W, H, b, 18).map(q => `<image href="${h(q.url)}" x="${(W / 2 + (q.x - b.x) * b.k).toFixed(1)}" y="${(H / 2 - (q.y - b.y) * b.k).toFixed(1)}" width="${(q.w * b.k + .6).toFixed(1)}" height="${(q.h * b.k + .6).toFixed(1)}" preserveAspectRatio="none"/>`).join('') + G.foto.map(o => { const t = oturum(o, koor(d.k0)); return t ? `<image href="${o.url}" width="${o.w}" height="${o.h}" transform="matrix(${matris(t, b, W, H).join()})"/>` : ''; }).join('') + cizim(d, r, W, H, b))(bakAyar(d, r, W, H))}</svg>`; };

  // ---- çalışma ekranı ----
  G.ac = () => {
    if ($('#kam') || !D()) return; const d = D(); G.bak = null; G.bu = null; G.sec = ''; G.mod = 'ekle'; if (!d.hatlar.some(t => t.id === G.hat)) G.hat = d.hatlar.at(-1)?.id || ''; hatSec(); googleAc();
    ls.set('acik', A.demo ? 0 : 1); const e = document.createElement('div'); e.id = 'kam'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Harita ve kamera');
    e.innerHTML = `<div class="bas"><b id="h-t"></b><span id="h-gps"></span></div><div class="kp" hidden><video playsinline muted autoplay></video><svg class="arti" viewBox="-60 -60 120 120" aria-hidden="true"><path d="M-46 0H-8M8 0H46M0-46V-8M0 8V46" stroke="#000" stroke-width="6"/><path d="M-46 0H-8M8 0H46M0-46V-8M0 8V46" stroke="#ffc91f" stroke-width="3"/><circle r="2.500" fill="#ffc91f"/></svg><div class="oku"><b id="k-m">Sensör bekleniyor</b><span id="k-a"></span></div><div id="k-ay" hidden><label for="k-b">Artının gösterdiği yer benden kaç metre? Metreyle ölç.<input id="k-b" inputmode="decimal" placeholder="Örn. 5"></label><button data-g="ayar">Ayarla</button><button data-g="ayarAc">Kapat</button></div></div>
    <div class="hp"><div id="h-u" aria-hidden="true"></div><svg id="h-s" role="img" aria-label="Çizim haritası"></svg><div id="h-bil" role="status"></div><button id="h-3b" data-g="uc" aria-label="3 boyutlu gör">3B</button><span id="h-c">Uydu: Esri, Maxar, Earthstar Geographics</span></div>
    <div class="alt"><div class="sr"><select id="h-h" aria-label="Hat"></select><button id="h-o" data-g="mod" data-m="olcu"></button><select id="h-n" aria-label="Nokta türü"></select></div><div class="sr" id="h-m"></div><div class="sr" id="h-k"></div><div class="sr"><button data-g="geri">Geri al</button><button data-g="kol">Yeni kol</button><button data-g="mod" data-m="ben" id="h-kon" hidden>Konum</button><button data-g="mod" data-m="git">Yer bul</button><button class="main" data-g="bitti">Bitti</button></div></div>`;
    document.body.append(e); document.documentElement.classList.add('kilit'); G0.takip = false; G.nsec = -1; G.ky = G.kk = null; kopBirak(); G.gecmis = []; G.mod = ilkMod(); gpsYaz(); dokun($('#h-s')); G.ro = new ResizeObserver(() => G.ciz()); G.ro.observe($('#h-s'));
    $('#h-h').onchange = q => { const v = q.target.value; if (v[0] === '+') { const t = v.slice(1), y = hatYeni(t, D().hatlar.filter(x => sinif(x) === t).length + 1); D().hatlar.push(y); G.hat = y.id; A.taslak(); G.nsec = -1; G.mod = 'olcu'; bildir(t === 'tali' ? `Tali hat eklendi. ${sis().bas} dokun, sonra ana hatta dokun.` : HAT[t] + ' eklendi. Noktalarını koy.'); } else { G.hat = v; G.mod = ilkMod(); } G.ky = null; kopBirak(); hatSec(); G.sec = ''; G.arac(); G.ciz(); if (v[0] !== '+') G.bolge({ h: v }, true); };
    $('#h-n').onchange = q => { const p = secili(); if (p) { const t = q.target.value, n = new RegExp('^' + HARF[p.tip] + '\\d+$').test(p.n) ? adVer(t) : p.n, { x, y } = p; D().rows.forEach(r => { if (r.x === x && r.y === y) { r.n = n; r.tip = t; } }); A.taslak(); G.ciz(); } else G.tip = q.target.value; };
    if (!d.k0.trim() && yok(d)) d.k0 = ls.get('yer', '32.8872000, 13.1913000'); G0.el = false; G0.k = null; G.gezdi = false; gpsAc(); G.arac(); G.ciz();
  };
  // ---- listeden seçilen alana, nesneye veya hatta git. i: nesnenin sırası; gerekirse: zaten görünüyorsa kımıldama ----
  G.bolge = ({ h: id, i, gr2 }, gerekirse) => {
    const d = D(), gl = gr2 ? d?.hatlar.filter(t => t.grp === gr2) || [] : null, t = gl ? gl[0] : d?.hatlar.find(t => t.id === id); if (!t) return bildir('Bu alan artık çizimde yok.'); if (!$('#kam')) G.ac(); const n = i === undefined || i === '' ? null : t.nes?.[+i], P = n ? kosN(t, n) : (gl || [t]).flatMap(t => [...NK(t), ...(t.nes || []).flatMap(n => kosN(t, n))]); if (!P.length) return gerekirse ? undefined : bildir(`${t.ad} henüz boş.`);
    if (!gerekirse) { G.hat = t.id; hatSec(); G.sec = ''; G.ky = null; kopBirak(); if (n) { G.mod = 'nesne'; G.nsec = +i; } else if (t.tur === 'yer') { G.mod = 'kop'; G.sn = 'alan'; (gl || [t]).forEach(t => ka.add(t.id)); } else G.mod = ilkMod(); G.arac(); }
    const { width: W, height: H } = $('#h-s').getBoundingClientRect(), ust = ($('#h-bil').hidden ? 0 : $('#h-bil').offsetHeight) + 34, mn = k => P.reduce((s, p) => Math.min(s, p[k]), Infinity), mx = k => P.reduce((s, p) => Math.max(s, p[k]), -Infinity), x0 = mn('x'), x1 = mx('x'), y0 = mn('y'), y1 = mx('y'), en = Math.max(x1 - x0, 1), boy = Math.max(y1 - y0, 1), Hk = Math.max(H - ust - 50, 80);
    if (gerekirse && G.bak) { const X = v => W / 2 + (v - G.bak.x) * G.bak.k, Y = v => H / 2 - (v - G.bak.y) * G.bak.k; if (X(x0) > 0 && X(x1) < W && Y(y1) > 0 && Y(y0) < H && Math.max(en, boy) * G.bak.k > 40) return; }
    const k = n ? Math.min(W, Hk) / (Math.max(en, boy) * 4) : Math.min(40, (W - 70) / en, Hk / boy); G.gezdi = true; G0.takip = false; G.bak = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + (ust + (Hk) / 2 - H / 2) / k, k }; G.ciz();
  };
  // Nesneler sekmesindeki liste: çizim, içindeki alan ve hatlar
  G.yerListe = l => l.map(d => { const r = guzHesap(d), giz = false, L = r.hatlar.filter(o => o.p.length || o.nes?.length), ic = o => `<div class="yr"><button data-a="yerGit" data-d="${h(d.id)}" data-h="${h(o.t.id)}"><b>${h(o.t.ad)}</b><span class="dim">${o.nes ? h(ozet2([o], giz).join(', ') || 'Boş alan') : isNaN(o.A) ? F(o.L, 1) + ' m' : F(o.A, 1) + ' m²'}</span></button>${o.nes?.length ? `<button class="txt" data-a="yerAc" data-d="${h(d.id)}" data-h="${h(o.t.id)}" aria-expanded="false" aria-label="${h(o.t.ad)} nesneleri">Nesneler</button>` : ''}<div class="yn" hidden></div></div>`, s = gruplu(d, L, ic, q => `<div class="acts" style="margin:4px 0 8px"><button data-a="yerGit" data-d="${h(d.id)}" data-gr2="${h(q.id)}">Grubu haritada göster</button></div>`, giz); return s ? `<section class="sec"><h2>${h(d.ad || 'Adsız')}</h2>${s}</section>` : ''; }).join('');
  G.yerNes = (d, id) => { const t = d.hatlar.find(t => t.id === id), M = new Map(); (t?.nes || []).forEach((n, i) => { const q = nesOl(t, n); if (!M.has(q.ad)) M.set(q.ad, []); M.get(q.ad).push(i); }); return [...M].map(([ad, l]) => `<p><i style="background:${nesRenk(ad)}"></i>${h(ad)}, ${l.length} adet</p><div>${l.map((i, k) => `<button data-a="yerGit" data-d="${h(d.id)}" data-h="${h(id)}" data-i="${i}" aria-label="${h(ad)} ${k + 1}">${k + 1}</button>`).join('')}</div>`).join(''); };
  // kol: tali hatta her bina bağlantısı ayrı kol; hat seçilince yarım kol varsa ona devam edilir
  const hatSon = () => D().rows.filter(r => r.h === G.hat).at(-1), sonNokta = () => { const r = hatSon(); return r && (r.kl || '') === G.kol ? r : null; };
  const yeniKol = () => { G.kol = hatSon() ? yeniId() : ''; };
  function hatSec() { const t = aktif(), r = hatSon(); G.kol = r?.kl || ''; if (!t) return; G.nsec = -1; G.tip = sinif(t) === 'tali' ? sis().ilk : 'nokta'; if (sinif(t) === 'tali' && D().rows.filter(q => q.h === G.hat && (q.kl || '') === G.kol).length > 1) yeniKol(); }
  const yerMi = () => aktif()?.tur === 'yer', ilkMod = () => !yerMi() ? 'ekle' : G.sekil;
  const olcuSon = m => m === 'olcu' && G.don1 === 'nesne' && yerMi() ? 'nesne' : ilkMod(); // ölçü penceresi kapanınca yerleştirmeye geri dönülür
  const olcuAd = t => !t ? 'Ölçü' : t.tur === 'boru' ? 'Ø' + t.cap : t.tur === 'yer' ? (q => `${String(q.en).replace('.', ',')}×${String(q.boy).replace('.', ',')} m`)(tipi()) : t.tur === 'kablo' ? (t.kanal ? `${t.en}×${t.der} m` : t.tip || 'Kablo') : t.kal + ' cm';
  const CAP = ['50', '75', '110', '125', '160', '200', '250', '315', '400'], CAPT = ['20', '25', '32', '40', '63', '75', '90', '110', '160', '200'];
  function olcuPanel() {
    const t = aktif(), i = D().hatlar.indexOf(t); if (!t) return 'Önce hat seç.';
    const g = (k, l, m) => `<label>${l}<input data-hi="${i}" data-hk="${k}" ${m ? 'maxlength="60"' : 'inputmode="decimal"'} autocomplete="off" value="${h(t[k] ?? '')}"></label>`;
    const ic = t.tur === 'boru' ? `<div class="cip">${(D().sistem === 'temiz' ? CAPT : CAP).map(c => `<button data-g="cap" data-c="${c}" aria-pressed="${t.cap === c}">${c}</button>`).join('')}</div><div class="uc">${g('cap', 'Çap (mm)')}${g('cins', 'Cins', 1)}${g('boy', 'Boru boyu (m)', 1)}</div>` : t.tur === 'yer' ? turSec() + `<div class="uc">${G.nt ? ['en', 'boy'].map(k => `<label>${k === 'en' ? 'En' : 'Boy'} (m)<input data-nt="${k}" inputmode="decimal" autocomplete="off" value="${String(G.nt[k]).replace('.', ',')}"></label>`).join('') : g('en', 'En (m)') + g('boy', 'Boy (m)')}<label>Yükseklik (m)<input data-yuk="1" inputmode="decimal" autocomplete="off" value="${vir(yukB(tipi().ad))}"></label>${g('ara', 'Boşluk (m)')}${g('kenar', 'Kenara (m)')}${g('aci', 'Açı (°)')}</div>` + (ozel().some(q => kc(q.ad) === kc(tipi().ad)) && !HAZIR.some(q => kc(q.ad) === kc(tipi().ad)) ? '<div style="grid-template-columns:1fr"><button class="red" data-g="nlsil">Bu nesneyi listeden sil</button></div>' : '') : t.kanal ? `<div class="uc">${g('en', 'Genişlik (m)')}${g('der', 'Derinlik (m)')}${g('adet', 'Kaç kablo')}</div>` : t.tur === 'kablo' ? `<div class="uc">${g('tip', 'Tip', 1)}${g('adet', 'Kaç kablo')}${g('koruma', 'Koruma')}</div>` : `<div class="uc">${g('kal', 'Kalınlık (cm)')}</div>`;
    return h(t.ad) + ic + '<div style="grid-template-columns:1fr"><button data-g="mod" data-m="olcu">Tamam</button></div>';
  }
  // yerleşim: geri alma için önceki hâl saklanır
  const sakla2 = () => { const t = aktif(); G.gecmis.push({ h: t.id, nes: JSON.stringify(t.nes), rows: D().rows.filter(r => r.h === t.id).map(r => ({ ...r })), oto: t.oto, bit: t.bit, aci: t.aci, tur: [t.nesne, t.en, t.boy], kare: t.kare && { ...t.kare }, acik: t.acik }); if (G.gecmis.length > 40) G.gecmis.shift(); };
  const aralik = t => t.bit ? 0 : N0(t.ara); // dizerken kullanılan boşluk: yazılan aralık ya da sıfıra sıfır
  const NK = t => D().rows.filter(r => r.h === t.id).map(r => ({ x: N(r.x), y: N(r.y), pr: r.pr })), alanP = () => NK({ id: G.hat });
  function doldur(t) { const en = N0(t.en), boy = N0(t.boy), ara = aralik(t), bas = t.nes.filter(n => n.en || n.kat); // ölçüsü ayrı olan nesneler yerinde kalır, araları doldurulur
    t.nes = [...bas, ...yerDoldur(NK(t), en, boy, ara, N0(t.kenar), N(t.aci)).slice(0, 1500).map(n => ({ x: +n.x.toFixed(3), y: +n.y.toFixed(3), a: +n.a.toFixed(2) })).map(n => kapiVer(n, t.nesne, t.kpy)).filter(n => !bas.some(m => !m.kat && Math.hypot(n.x - m.x, n.y - m.y) < (Math.hypot(en, boy) + Math.hypot(m.en, m.boy)) / 2 + ara && cokMesafe(kose(n, en - .04, boy - .04), kose(m, m.en - .04, m.boy - .04)) < Math.max(.001, ara - .02)))]; t.oto = 1; G.nsec = -1; }
  // ---- alanlar: her çizim ayrı alan olur, ölçüler bir öncekinden gelir ----
  const alanlar = () => D().hatlar.filter(t => t.tur === 'yer'), rowsOf = t => D().rows.filter(r => r.h === t.id), dolu = t => t.nes.length > 0 || !rowsOf(t).length;
  function yeniAlan() { // boş alan varsa onu kullanır
    const e = yerMi() ? aktif() : alanlar().at(-1); if (!rowsOf(e).length && !e.nes.length) { G.hat = e.id; sakla2(); if (G.nt) Object.assign(e, { nesne: G.nt.ad, en: String(G.nt.en).replace('.', ','), boy: String(G.nt.boy).replace('.', ',') }); return { t: e, dol: true }; }
    const no = Math.max(0, ...alanlar().map(t => +(/^Alan (\d+)$/.exec(t.ad)?.[1] || 0))) + 1, t = { ...hatYeni('yer', no), ...(G.nt ? { nesne: G.nt.ad, en: String(G.nt.en).replace('.', ','), boy: String(G.nt.boy).replace('.', ',') } : { nesne: e.nesne, en: e.en, boy: e.boy }), ara: e.ara, kenar: e.kenar, aci: e.aci, bit: e.bit, ...(e.kpy === undefined ? {} : { kpy: e.kpy }) }; D().hatlar.push(t); G.gecmis.push({ sil: t.id, h: e.id }); G.hat = t.id; return { t, dol: dolu(e) };
  }
  // kare: K1 köşesi sabit kalarak ölçü, orta nokta sabit kalarak açı değişir
  function kareYaz(t) { const k = t.kare, e = rowsOf(t), c = kose(k, k.en, k.boy); D().rows = D().rows.filter(r => r.h !== t.id); c.forEach((q, i) => D().rows.push({ id: e[i]?.id || yeniId(), h: t.id, kl: '', tip: 'nokta', n: 'K' + (i + 1), x: V(q.x), y: V(q.y) })); }
  const kAci = () => (aktif()?.kare || alanlar().filter(t => t.kare).at(-1)?.kare)?.a || 0;
  // eğik dikdörtgen: önce bir kenar çizilir, sonra genişliği çekilir
  const kenarli = () => G.mod === 'kare' && G.kt === 'kenar';
  const yakinKose = p => { let e = null; alanlar().forEach(t => rowsOf(t).forEach(r => { const q = { x: N(r.x), y: N(r.y) }, m = Math.hypot(q.x - p.x, q.y - p.y); if (m < 14 / G.bak.k && (!e || m < e.m)) e = { q, m }; })); return e?.q; };
  function kenarUc(a, p) { const q = yakinKose(p); if (q && (q.x !== a.x || q.y !== a.y)) return q; const L = Math.hypot(p.x - a.x, p.y - a.y), g = Math.atan2(p.y - a.y, p.x - a.x) * 180 / Math.PI, f = v => ((v % 90) + 135) % 90 - 45, k = [0, ...alanlar().filter(t => t.kare).map(t => t.kare.a)].map(v => f(v - g)).sort((x, y) => Math.abs(x) - Math.abs(y))[0]; if (Math.abs(k) > 1.2) return p; const r = (g + k) * Math.PI / 180; return { x: a.x + L * Math.cos(r), y: a.y + L * Math.sin(r) }; }
  function kenarKare({ a, b }, p) {
    const g = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(g), ny = Math.cos(g), D1 = q => (q.x - a.x) * nx + (q.y - a.y) * ny, d0 = D1(p); let d1 = d0, es = 11 / G.bak.k; alanlar().forEach(t => rowsOf(t).forEach(r => { const v = D1({ x: N(r.x), y: N(r.y) }); if (Math.abs(v) > .5 && Math.abs(v - d0) < es) { es = Math.abs(v - d0); d1 = v; } }));
    let d = g * 180 / Math.PI; if (d > 90) d -= 180; if (d <= -90) d += 180; return kareOlc(a, { x: b.x + nx * d1, y: b.y + ny * d1 }, +d.toFixed(2));
  }
  function kareOlc(p, q, a) { const r = a * Math.PI / 180, c = Math.cos(r), z = Math.sin(r), u = (q.x - p.x) * c + (q.y - p.y) * z, w = -(q.x - p.x) * z + (q.y - p.y) * c; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, en: Math.abs(u), boy: Math.abs(w), a }; }
  // çizilen köşe, komşu alanların kenar hizasına yapışır
  function hizala(p, a, dis) { const r = a * Math.PI / 180, c = Math.cos(r), z = Math.sin(r), U = q => q.x * c + q.y * z, W = q => -q.x * z + q.y * c, es = 11 / G.bak.k; let u = U(p), w = W(p), du = es, dw = es; const u0 = u, w0 = w; for (const t of alanlar()) if (!dis?.has(t.id)) for (const o of rowsOf(t)) { const q = { x: N(o.x), y: N(o.y) }, a1 = Math.abs(U(q) - u0), b1 = Math.abs(W(q) - w0); if (a1 < du) { du = a1; u = U(q); } if (b1 < dw) { dw = b1; w = W(q); } } return { x: u * c - w * z, y: u * z + w * c }; }
  function kareBitir(k) {
    if (k.en < .5 || k.boy < .5) return bildir('Alan çok dar oldu, biraz daha uzağa sürükle.'); G.ky = null; const { t, dol } = yeniAlan(), f = ilkYer(k.x, k.y);
    t.kare = { x: k.x - f.x, y: k.y - f.y, en: +k.en.toFixed(2), boy: +k.boy.toFixed(2), a: k.a }; kareYaz(t); alanBitti(t, dol);
  }
  // dört köşe dik dörtgense ölçüsü ve açısı bulunur
  function dortgen(P) { const a = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x), en = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), boy = Math.hypot(P[2].x - P[1].x, P[2].y - P[1].y), k = { x: P.reduce((s, p) => s + p.x, 0) / 4, y: P.reduce((s, p) => s + p.y, 0) / 4, en: +en.toFixed(2), boy: +boy.toFixed(2), a: +(a * 180 / Math.PI).toFixed(2) }; if (k.a > 90) k.a -= 180; if (k.a <= -90) k.a += 180; return kose(k, en, boy).every(q => P.some(p => Math.hypot(p.x - q.x, p.y - q.y) < .06)) ? k : null; }
  function alanBitti(t, dol) { t.nes = []; t.oto = 0; if (!D().bosAlan) doldur(t); delete t.acik; G.nsec = -1; G.mod = 'adla'; A.taslak(); G.arac(); G.ciz(); }
  function adPanel() {
    const t = aktif(), i = D().hatlar.indexOf(t), k = t.kare, o = guzHesap(D()).hatlar[i], g = (n, l) => `<label>${l}<input data-kr="${n}" inputmode="decimal" autocomplete="off" value="${String(+k[n].toFixed(2)).replace('.', ',')}"></label>`;
    return `<label>Alanın adı<input id="h-ad" data-hi="${i}" data-hk="ad" maxlength="60" autocomplete="off" enterkeyhint="done" value="${h(t.ad)}"></label>${k ? `<div class="uc">${g('en', 'En (m)')}${g('boy', 'Boy (m)')}${g('a', 'Açı (°)')}</div>` : ''}<span id="h-olc">${alanOzet(o)}</span><div style="grid-template-columns:1fr 1fr"><button class="red" data-g="alsil">Alanı sil</button><button data-g="adtamam">Tamam</button></div>`;
  }
  // köşeden döndürme: tutulan köşe parmağı izler, en uzak (karşı) köşe yerinde kalır
  function koseTut(x, y) {
    let e = null; for (const t of alanlar()) rowsOf(t).forEach(r => { const m = Math.hypot(N(r.x) - x, N(r.y) - y) - (t.id === G.hat ? 4 / G.bak.k : 0); if (m < 24 / G.bak.k && (!e || m < e.m)) e = { m, t, x: N(r.x), y: N(r.y) }; }); if (!e || rowsOf(e.t).length < 3) return null;
    const t = e.t, rows = rowsOf(t).map(r => ({ r, x: N(r.x), y: N(r.y), pr: r.pr })), p = rows.reduce((a, b) => Math.hypot(b.x - e.x, b.y - e.y) > Math.hypot(a.x - e.x, a.y - e.y) ? b : a), kn = rows.map((a, i) => { const b = sonra(rows, i); return [Math.hypot(b.x - a.x, b.y - a.y), Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI]; }).sort((a, b) => b[0] - a[0])[0][1];
    return { t, rows, p, nes: t.nes, kare: t.kare && { ...t.kare }, aci: t.aci, ilk: Math.atan2(e.y - p.y, e.x - p.x), yon: t.kare ? t.kare.a : kn };
  }
  function koseDon(s, x, y) {
    let d = x === null ? 0 : (Math.atan2(y - s.p.y, x - s.p.x) - s.ilk) * 180 / Math.PI; const f = v => ((v % 90) + 135) % 90 - 45; // 90'a göre en küçük fark
    if (x !== null) { const son = s.yon + d, h1 = [0, ...alanlar().filter(t => t !== s.t && t.kare).map(t => t.kare.a)].map(a => f(a - son)).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; if (Math.abs(h1) < 2) d += h1; } // başka alanla veya kuzeyle hizaya oturur
    d = ((d + 540) % 360) - 180; const r = d * Math.PI / 180, c = Math.cos(r), z = Math.sin(r), D1 = q => ({ x: s.p.x + (q.x - s.p.x) * c - (q.y - s.p.y) * z, y: s.p.y + (q.x - s.p.x) * z + (q.y - s.p.y) * c }), n1 = a => +((((a + d + 180) % 360) + 360) % 360 - 180).toFixed(2);
    s.rows.forEach(q => { const k = D1(q); q.r.x = V(k.x); q.r.y = V(k.y); }); s.t.nes = d ? s.nes.map(n => { const k = D1(n); return { ...kapiSabit(s.t, { ...n }, n.a), x: +k.x.toFixed(3), y: +k.y.toFixed(3), a: n1(n.a) }; }) : s.nes;
    if (s.kare) s.t.kare = { ...s.kare, ...D1(s.kare), a: n1(s.kare.a) }; if (!isNaN(N(s.aci))) s.t.aci = V(n1(N(s.aci)), 1); s.der = d; if ((s.kpy ??= s.t.kpy) !== undefined) s.t.kpy = s.kpy + d;
  }
  // ---- seçip taşıma ve kopyalama. kn: seçili nesneler, ka: seçili alanlar (nesneleriyle birlikte) ----
  const kn = new Set(), ka = new Set(), secVar = () => kn.size + ka.size > 0 || !!G.parc, kopBirak = () => { G.parc = null; kn.clear(); ka.clear(); G.kopya = false; G.konan = []; };
  const kur = (n, a) => { G.parc = null; kn.clear(); ka.clear(); n.forEach(m => kn.add(m)); a.forEach(i => ka.add(i)); };
  // bu kopyalamada konan kopyalardan dokunulan (yoksa undefined)
  const konanVur = (x, y) => { const v = nesVur(x, y), a = v?.t || alanVur(x, y); return a && G.konan.findLast(k => k.a.includes(a.id) || (v && k.n.includes(v.n))); };
  const alanYakin = (x, y) => { let e = null; for (const t of alanlar()) { const P = NK(t); P.forEach((a, i) => { const b = sonra(P, i), L = (b.x - a.x) ** 2 + (b.y - a.y) ** 2, k = L ? Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / L)) : 0, m = Math.hypot(a.x + k * (b.x - a.x) - x, a.y + k * (b.y - a.y) - y); if (m < 26 / G.bak.k && (!e || m < e.m)) e = { t, m }; }); } return e?.t; }; // kenarına veya adına dokunulan alan
  const tamSakla = () => { G.gecmis.push({ tam: JSON.stringify({ hatlar: D().hatlar, rows: D().rows }), h: G.hat }); if (G.gecmis.length > 40) G.gecmis.shift(); };
  const kosN = (t, n, p = 0) => { const q = nesOl(t, n); return kose(n, q.en + p, q.boy + p); };
  const nesVur = (x, y, hep) => { for (const t of alanlar().reverse()) { const uz = !hep && Math.min(N0(t.en), N0(t.boy)) * G.bak.k < 9 && rowsOf(t).length, n = t.nes.reduce((e, n) => (!e || (n.kat || 0) >= (e.kat || 0)) && (!uz || kn.has(n)) && icinde({ x, y }, kosN(t, n)) ? n : e, null); if (n) return { t, n }; }
    let e = null; const pay = 16 / G.bak.k; for (const t of alanlar()) if (hep || !alanVur(x, y)) for (const n of t.nes) { const m = Math.hypot(n.x - x, n.y - y); if (m < pay && (!e || m < e.m)) e = { t, n, m }; } return e; };
  const secNes = () => alanlar().flatMap(t => ka.has(t.id) ? [] : t.nes.filter(n => kn.has(n)).map(n => ({ t, n })));
  // ---- birleşik alanın tek parçası. G.parc: { id, prs: halkalar, nes: içindeki nesneler } ----
  function halkalar(t) { const M = new Map(); NK(t).forEach(p => { if (!M.has(p.pr)) M.set(p.pr, []); M.get(p.pr).push(p); }); return [...M].map(([pr, P]) => ({ pr, P, dis: P.reduce((s, p, i) => { const b = P[(i + 1) % P.length]; return s + p.x * b.y - b.x * p.y; }, 0) > 0 })); }
  const cokParca = t => t && !t.kare && halkalar(t).filter(q => q.dis).length > 1;
  function parcaSec(t, x, y, pr) {
    const L = halkalar(t), D1 = L.filter(q => q.dis), uz = q => Math.min(...q.P.map(p => Math.hypot(p.x - x, p.y - y))), ic = D1.filter(q => icinde({ x, y }, q.P)).sort((p, q) => alanHes(p.P) - alanHes(q.P))[0], S1 = pr !== undefined ? L.find(q => q.pr === pr) : ic || D1.sort((p, q) => uz(p) - uz(q))[0]; if (!S1) return null;
    const kn1 = (n, q) => Math.min(...q.P.map((p, i) => izdusum(n.x, n.y, p, q.P[(i + 1) % q.P.length]).m)), sahip = n => D1.find(q => icinde(n, q.P)) || D1.reduce((e, q) => { const m = kn1(n, q); return !e || m < e.m ? { q, m } : e; }, null)?.q; // sınır dışında kalan nesne en yakın parçanındır
    const dl = S1.dis ? L.filter(q => !q.dis && icinde(q.P[0], S1.P) && !D1.some(w => w !== S1 && icinde(q.P[0], w.P) && alanHes(w.P) < alanHes(S1.P))) : [];
    return { id: t.id, prs: new Set([S1.pr, ...dl.map(q => q.pr)]), pr: S1.pr, nes: new Set(t.nes.filter(n => sahip(n) === S1)) };
  }
  const parcT = () => G.parc && D().hatlar.find(t => t.id === G.parc.id);
  // tek halka kaldıysa parça bilgisi silinir, dikdörtgense ölçüsü bulunur
  function toparla(t) { const e = rowsOf(t); if (new Set(e.map(r => r.pr)).size > 1) return; e.forEach(r => delete r.pr); const k = e.length === 4 && dortgen(NK(t)); if (k) t.kare = k; else delete t.kare; }
  // noktaları içine alan en dar dikdörtgen; eşit genişlikte olanlardan köşeleri en çok tutan (dik üçgende eksik köşe tamamlanır)
  function enKare(P) {
    let e = null; P.forEach((p, i) => { const b = P[(i + 1) % P.length]; if (Math.hypot(b.x - p.x, b.y - p.y) < .3) return; const r = Math.atan2(b.y - p.y, b.x - p.x), c = Math.cos(r), z = Math.sin(r), U = P.map(q => q.x * c + q.y * z), W = P.map(q => -q.x * z + q.y * c), u0 = Math.min(...U), u1 = Math.max(...U), w0 = Math.min(...W), w1 = Math.max(...W), mu = (u0 + u1) / 2, mw = (w0 + w1) / 2; let d = r * 180 / Math.PI; if (d > 90) d -= 180; if (d <= -90) d += 180;
      const k = { x: mu * c - mw * z, y: mu * z + mw * c, en: +(u1 - u0).toFixed(2), boy: +(w1 - w0).toFixed(2), a: +d.toFixed(2) }, tut = kose(k, k.en, k.boy).filter(q => P.some(p => Math.hypot(p.x - q.x, p.y - q.y) < .5)).length, m = k.en * k.boy * (1 - .04 * tut); if (k.en >= .5 && k.boy >= .5 && (!e || m < e.m - 1e-6)) e = { k, m }; }); return e?.k;
  }
  // numaralar: ayrı parçalar soldan sağa; parçanın içinde üst sıradan başlayıp her sıra soldan sağa
  function sirala(t) {
    const D1 = halkalar(t).filter(q => q.dis), M = D1.map(q => ({ q, x: Math.min(...q.P.map(p => p.x)), l: [] })), uz = (n, q) => Math.min(...q.P.map((p, i) => izdusum(n.x, n.y, p, q.P[(i + 1) % q.P.length]).m)), tum = { x: 0, l: [] };
    for (const n of t.nes) { const e = M.find(o => icinde(n, o.q.P)) || (M.length ? M.reduce((a, b) => uz(n, b.q) < uz(n, a.q) ? b : a) : tum); e.l.push(n); }
    const f = v => ((v % 90) + 135) % 90 - 45, S1 = new Map();
    t.nes = [...M, ...(M.length ? [] : [tum])].sort((a, b) => a.x - b.x).flatMap(({ l: hep }) => [...new Set(hep.map(n => n.kat || 0))].sort((a, b) => a - b).flatMap(kt => {
      const l = hep.filter(n => (n.kat || 0) === kt); // önce zemin, sonra üst katlar
      if (!l.length) return []; l.forEach(n => { const k = Math.round(f(n.a)); S1.set(k, (S1.get(k) || 0) + 1); }); const aci = [...S1].sort((a, b) => b[1] - a[1])[0][0]; S1.clear(); const r = aci * Math.PI / 180, c = Math.cos(r), z = Math.sin(r), K = l.map(n => { const o = nesOl(t, n); return { n, u: n.x * c + n.y * z, w: -n.x * z + n.y * c, es: Math.min(o.en, o.boy) / 2 }; }).sort((a, b) => b.w - a.w), sat = [];
      for (const k of K) { const s = sat.at(-1); if (s && s[0].w - k.w < Math.max(s[0].es, k.es)) s.push(k); else sat.push([k]); } return sat.flatMap(s => s.sort((a, b) => a.u - b.u).map(k => k.n)); }));
  }
  const secAd = () => { if (G.parc) return '1 parça'; const n = secNes().length, a = ka.size; return [a ? `${a} alan` : '', n ? `${n} nesne` : ''].filter(Boolean).join(' ve '); };
  // seçimin ilk yerleri; kaydırma hep bunlardan hesaplanır
  function grup() { const N1 = [...secNes().map(q => ({ ...q, x: q.n.x, y: q.n.y, a: q.n.a }))], A1 = alanlar().filter(t => ka.has(t.id)).map(t => ({ t, kare: t.kare && { ...t.kare }, rows: rowsOf(t).map(r => ({ r, x: N(r.x), y: N(r.y) })), aci: t.aci, nes: t.nes.map(n => ({ n, x: n.x, y: n.y, a: n.a })) })); const pt = parcT(); if (pt) A1.push({ t: pt, rows: rowsOf(pt).filter(r => G.parc.prs.has(r.pr)).map(r => ({ r, x: N(r.x), y: N(r.y) })), nes: [...G.parc.nes].map(n => ({ n, x: n.x, y: n.y, a: n.a })) }); return { N1, A1 }; }
  function kaydir(g, dx, dy) { const o = q => { q.n.x = +(q.x + dx).toFixed(3); q.n.y = +(q.y + dy).toFixed(3); }; g.N1.forEach(o); g.A1.forEach(a => { a.rows.forEach(q => { q.r.x = V(q.x + dx); q.r.y = V(q.y + dy); }); if (a.kare) a.t.kare = { ...a.kare, x: a.kare.x + dx, y: a.kare.y + dy }; a.nes.forEach(o); }); }
  const aciN = a => +((((a + 180) % 360) + 360) % 360 - 180).toFixed(2);
  // grubu p çevresinde d derece döndürür; hep ilk yerlerden hesaplanır
  const kapiSabit = (t, n, a) => { if (n.kp === undefined) { const q = nesOl(t, n); if (duzBul(q.ad).length) n.kp = kapiOto(q.en, q.boy, a); } return n; };
  function dondur(g, p, d) {
    const r = d * Math.PI / 180, c = Math.cos(r), z = Math.sin(r), D1 = q => ({ x: p.x + (q.x - p.x) * c - (q.y - p.y) * z, y: p.y + (q.x - p.x) * z + (q.y - p.y) * c }), o = (q, t) => { kapiSabit(t, q.n, q.a); const k = D1(q); q.n.x = +k.x.toFixed(3); q.n.y = +k.y.toFixed(3); q.n.a = aciN(q.a + d); };
    g.N1.forEach(q => o(q, q.t)); g.A1.forEach(a => { if ((a.kpy ??= a.t.kpy) !== undefined) a.t.kpy = a.kpy + d; a.rows.forEach(q => { const k = D1(q); q.r.x = V(k.x); q.r.y = V(k.y); }); if (a.kare) a.t.kare = { ...a.kare, ...D1(a.kare), a: aciN(a.kare.a + d) }; if (!isNaN(N(a.aci))) a.t.aci = V(aciN(N(a.aci) + d), 1); a.nes.forEach(q => o(q, a.t)); });
  }
  // döndürme tutamağı: seçili nesnenin veya grubun dışında, ekranda görünen bir yerde durur
  function secGrup() { if (!yerMi() || G.kopya) return null; if (G.mod === 'nesne') { const t = aktif(), n = t?.nes?.[G.nsec]; return n ? { N1: [{ t, n, x: n.x, y: n.y, a: n.a }], A1: [] } : null; } return G.mod === 'kop' && secVar() ? grup() : null; }
  function tutamak() {
    const g = secGrup(), e = $('#h-s'); if (!g || !e || !G.bak) return null; const K1 = kosN, P = [...g.N1.flatMap(q => K1(q.t, q.n)), ...g.A1.flatMap(a => a.rows.length ? a.rows : a.nes.flatMap(q => K1(a.t, q.n)))]; if (!P.length) return null;
    const tek = g.N1.length === 1 && !g.A1.length ? g.N1[0] : null, x = P.map(q => q.x), y = P.map(q => q.y), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), p = tek ? { x: tek.x, y: tek.y } : { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, pay = 36 / G.bak.k, W = e.clientWidth || e.getBoundingClientRect().width, Hh = e.clientHeight || e.getBoundingClientRect().height, ust = ($('#h-bil')?.hidden ? 0 : $('#h-bil').offsetHeight + 8) + 30, Q = v => [W / 2 + (v.x - G.bak.x) * G.bak.k, Hh / 2 - (v.y - G.bak.y) * G.bak.k];
    const ref = tek ? tek.a : g.N1[0]?.a ?? g.A1[0]?.kare?.a ?? g.A1[0]?.nes[0]?.a ?? 0, r = (tek ? tek.a : 0) * Math.PI / 180, c = Math.cos(r), z = Math.sin(r), yu = tek ? nesOl(tek.t, tek.n).boy / 2 : (y1 - y0) / 2, xu = tek ? nesOl(tek.t, tek.n).en / 2 : (x1 - x0) / 2;
    const aday = [[0, yu + pay], [xu + pay, 0], [-xu - pay, 0], [0, -yu - pay]].map(([i, j]) => Q({ x: p.x + i * c - j * z, y: p.y + i * z + j * c })); let h1 = aday.find(q => q[0] > 26 && q[0] < W - 26 && q[1] > ust && q[1] < Hh - 40);
    if (!h1) { const m = Q(p); if (m[0] < -80 || m[0] > W + 80 || m[1] < -80 || m[1] > Hh + 80) return null; h1 = [Math.max(28, Math.min(W - 28, aday[0][0])), Math.max(ust, Math.min(Hh - 44, aday[0][1]))]; if (Math.hypot(h1[0] - m[0], h1[1] - m[1]) < 40) h1 = [m[0] > W / 2 ? 28 : W - 28, h1[1]]; }
    return { g, p, ref, h: h1, m: Q(p) };
  }
  function tutCiz() {
    const s = G.dnr, t = s || tutamak(), e = $('#h-s'); if (!t) return; const W = e.clientWidth, Hh = e.clientHeight, m = s ? [W / 2 + (s.p.x - G.bak.x) * G.bak.k, Hh / 2 - (s.p.y - G.bak.y) * G.bak.k] : t.m, [x, y] = t.h, f = v => v.toFixed(1);
    e.insertAdjacentHTML('beforeend', `<g id="h-tut"><line x1="${f(m[0])}" y1="${f(m[1])}" x2="${f(x)}" y2="${f(y)}" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="${f(m[0])}" cy="${f(m[1])}" r="4" fill="#fff" stroke="#141414" stroke-width="1.5"/><circle cx="${f(x)}" cy="${f(y)}" r="19" fill="#1763a6" stroke="#fff" stroke-width="3"/><path transform="translate(${f(x)} ${f(y)})" d="M7 -5A8.500 8.500 0 1 0 8.500 2M8 -11V-4.500H1.500" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>${s ? `<text x="${f(m[0])}" y="${f(m[1] - 12)}" font-size="20" font-weight="700" text-anchor="middle" style="fill:#141414;paint-order:stroke;stroke:#fff;stroke-width:5px">${F(aciN(s.ref + (s.der || 0)), 0)}°</text>` : ''}</g>`);
  }
  // parmağın açısına göre döndürür: tam dereceye yuvarlar, dik açıya ve komşuların açısına oturur
  function dnrGit(s, x, y) {
    let d = (Math.atan2(y - s.p.y, x - s.p.x) - s.ilk) * 180 / Math.PI; const f = v => ((v % 90) + 135) % 90 - 45, son = s.ref + d, sc = new Set([...s.g.N1.map(q => q.n), ...s.g.A1.flatMap(a => a.nes.map(q => q.n))]); const al = [0]; alanlar().forEach(t => { if (t.kare && !s.g.A1.some(a => a.t === t)) al.push(t.kare.a); t.nes.forEach(n => { if (!sc.has(n) && Math.hypot(n.x - s.p.x, n.y - s.p.y) < 60) al.push(n.a); }); });
    const k = al.map(a => f(a - son)).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; d = Math.abs(k) < 2.5 ? d + k : Math.round(son) - s.ref; s.der = aciN(d); dondur(s.g, s.p, s.der);
  }
  // grubu komşu nesnelere (aralıklı / sıfıra sıfır) veya komşu alanların kenarına oturtan en küçük ek kayma
  function grupYapis(g, dx, dy, kopya) {
    let e = null; const dene = (x, y) => { const m = Math.hypot(x, y); if (m > 1e-6 && (!e || m < e.m)) e = { x, y, m }; }, es = Math.max(.3, 14 / G.bak.k);
    if (g.A1.length) { const dis = kopya ? null : new Set([...ka, G.parc?.id]), aci = g.A1.find(a => a.kare)?.kare.a || 0, r = aci * Math.PI / 180, c = Math.cos(r), z = Math.sin(r); let bu = 0, bw = 0; const az = (v, b) => Math.abs(v) > 1e-6 && (!b || Math.abs(v) < Math.abs(b)) ? v : b; for (const a of g.A1) for (const q of a.rows) { const p = { x: q.x + dx, y: q.y + dy }, k = hizala(p, aci, dis), ex = k.x - p.x, ey = k.y - p.y; bu = az(ex * c + ey * z, bu); bw = az(-ex * z + ey * c, bw); } dene(bu * c - bw * z, bu * z + bw * c); }
    else for (const q of g.N1.slice(0, 80)) { const t = q.t, n = { ...q.n, x: q.x + dx, y: q.y + dy }, { en, boy } = nesOl(t, n), L = 2 * Math.hypot(en, boy) + N0(t.ara), H = alanVur(n.x, n.y), al = altaOtur(t, n, Math.max(1.2, es), kopya ? null : kn); if (al) { dene(al.x - n.x, al.y - n.y); continue; } const oth = alanlar().flatMap(w => w.nes.filter(m => (kopya || !kn.has(m)) && (m.kat || 0) === (n.kat || 0) && Math.hypot(m.x - n.x, m.y - n.y) < L + Math.max(m.en || 0, m.boy || 0)).map(m => ({ ...m, ...nesOl(w, m) }))), k = yerYapis(n, oth, en, boy, aralik(t), N0(t.kenar), H ? NK(H) : [], es); dene(k.x - n.x, k.y - n.y); }
    return e || { x: 0, y: 0 };
  }
  // nesnenin türü ve ölçüsü alanınkinden farklıysa nesnenin üstünde yazar
  function turYaz(t, n, q) { const a = nesOl(t, {}); if (q.ad === a.ad && q.en === a.en && q.boy === a.boy) { delete n.ad; delete n.en; delete n.boy; } else { n.ad = q.ad; n.en = q.en; n.boy = q.boy; } return n; }
  // nesne, ortasının düştüğü alana; yoksa sınırı olmayan "Alan dışı" listesine girer
  function yerNes(t, n) { let h1 = alanVur(n.x, n.y) || alanlar().find(w => w.dis); if (!h1) { h1 = { ...hatYeni('yer', 0), ad: 'Alan dışı', dis: 1, nesne: t.nesne, en: t.en, boy: t.boy, ara: t.ara, kenar: t.kenar, bit: t.bit }; D().hatlar.push(h1); } turYaz(h1, n, nesOl(t, n)); h1.nes.push(n); h1.oto = 0; }
  // nesnenin ortası kendi alanından çıktıysa bulunduğu alana (yoksa Alan dışı listesine) geçer
  function yerDegis(t, n) { const P = NK(t), a = alanVur(n.x, n.y); if (P.length > 2 ? icinde(n, P) : !a || !t.dis) return false; t.nes = t.nes.filter(m => m !== n); t.oto = 0; yerNes(t, n); return true; }
  function tekDegis(n) { if (!n || !yerDegis(aktif(), n)) return; const t = alanlar().find(t => t.nes.includes(n)); G.hat = t.id; temizle(); G.nsec = t.nes.indexOf(n); }
  function temizle() { const d = D(); d.hatlar = d.hatlar.filter(t => !(t.dis && !t.nes.length)); if (!d.hatlar.some(t => t.tur === 'yer')) d.hatlar.push(hatYeni('yer', 1)); if (!d.hatlar.some(t => t.id === G.hat)) G.hat = alanlar().at(-1).id; }
  function grupBirak(g) { for (const { t, n } of g.N1) { t.oto = 0; yerDegis(t, n); } temizle(); A.taslak(); G.arac(); G.ciz(); }
  function yeniAd(ad) { const [, k, n] = /^(.*?)(?:\s+(\d+))?$/.exec(ad), v = new Set(alanlar().map(t => t.ad)); let i = n ? +n + 1 : 2; while (v.has(`${k} ${i}`)) i++; return `${k} ${i}`; }
  function kopyaKoy(x, y) {
    const g = grup(), P = [...g.N1.map(q => ({ x: q.x, y: q.y })), ...g.A1.flatMap(a => a.rows.length ? a.rows : a.nes)], or = k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2; let dx = x - or('x'), dy = y - or('y'); const s = grupYapis(g, dx, dy, true); dx += s.x; dy += s.y; kopyala(g, dx, dy);
  }
  function kopyala(g, dx, dy) {
    tamSakla(); const d = D(), n1 = [], a1 = [], kay = n => ({ ...n, x: +(n.x + dx).toFixed(3), y: +(n.y + dy).toFixed(3) });
    for (const { t, n } of g.N1) { const m = kay(n); yerNes(t, m); n1.push(m); }
    for (const { t, rows, nes } of g.A1) { const c = { ...t, id: yeniId(), ad: yeniAd(t.ad), nes: nes.map(q => kay(q.n)), kare: t.kare && { ...t.kare, x: t.kare.x + dx, y: t.kare.y + dy } }; if (!c.kare) delete c.kare; d.hatlar.push(c); rows.forEach(q => d.rows.push({ ...q.r, id: yeniId(), h: c.id, x: V(q.x + dx), y: V(q.y + dy) })); if (G.parc) toparla(c); a1.push(c.id); G.hat = c.id; }
    kur(n1, a1); G.konan.push({ n: n1, a: a1 }); A.taslak(); G.arac(); G.ciz();
  }
  // ---- gruplar: d.gruplar [{ id, ad }], alanın grubu t.grp ----
  const gruplar = d => (d.gruplar || []).filter(q => d.hatlar.some(t => t.grp === q.id));
  function grupla(d, L, ad) { ad = ad.trim(); if (!ad) { bildir('Grubun adını yaz.'); return false; } let q = (d.gruplar || []).find(q => kc(q.ad) === kc(ad)); if (!q) { q = { id: yeniId(), ad }; d.gruplar = [...(d.gruplar || []), q]; } L.forEach(t => { t.grp = q.id; }); GA.add(q.id); return q; }
  const GA = new Set(); // açık duran gruplar
  // "14 konteyner, 2 trafo"
  function turOzet(L) { const M = new Map(); for (const o of L) for (const n of o.nes || []) { const ad = nesOl(o.t, n).ad; M.set(ad, (M.get(ad) || 0) + 1); } return [...M].map(([ad, n]) => `${F(n, 0)} ${ad.toLocaleLowerCase('tr')}`).join(', '); }
  const dolu1 = o => o.nes && (o.nes.length || o.p.length), alanTop = L => F(L.reduce((s, o) => s + (o.nes ? o.A : 0), 0), 1) + ' m²';
  const ozet2 = (L, giz, say) => [say && `${L.length} alan`, !giz && L.some(o => o.A) && alanTop(L), turOzet(L)].filter(Boolean);
  // satırlar gruplarına dizilir: ic(o) tek satırı, bas(q, L) grup başlığını yazar
  function gruplu(d, L, ic, bas, giz) { const G1 = gruplar(d).map(q => { const l = L.filter(o => o.t.grp === q.id); return l.length ? `<details class="grp" data-gr="${h(q.id)}"${GA.has(q.id) ? ' open' : ''}><summary><b>${h(q.ad)}</b><span class="dim">${h(ozet2(l, giz, 1).join(', '))}</span></summary>${bas(q, l)}${l.map(ic).join('')}</details>` : ''; }).join(''), ids = new Set(gruplar(d).map(q => q.id)); return G1 + L.filter(o => !ids.has(o.t.grp)).map(ic).join(''); }
  // alanlar gizliyken: grup grup, sonra toplam nesne adetleri
  function adetTablo(d, L) {
    const say = l => { const M = new Map(); for (const o of l) for (const n of o.nes) { const ad = nesOl(o.t, n).ad; M.set(ad, (M.get(ad) || 0) + 1); } return [...M].map(([ad, n]) => `<div class="ads"><span>${h(ad)}</span><b>${F(n, 0)} adet</b></div>`).join(''); };
    const Q = gruplar(d), kal = L.filter(o => !Q.some(q => q.id === o.t.grp)), kut = (id, ad, l) => l.length ? `<details class="grp" data-gr="${h(id)}"${GA.has(id) ? ' open' : ''}><summary><b>${h(ad)}</b><span class="dim">${h(turOzet(l))}</span></summary>${say(l)}</details>` : '';
    return L.length ? Q.map(q => kut(q.id, q.ad, L.filter(o => o.t.grp === q.id))).join('') + (Q.length ? kut('-', 'Grupsuz', kal) + '<h3 class="adt">Toplam</h3>' : '') + say(L) : '<p class="dim">Henüz nesne yok.</p>';
  }
  function alanTablo(d, r) {
    const sc = G.grSec, giz = d.alanGizle && !sc, L = r.hatlar.filter(o => dolu1(o) && (!giz || o.nes.length)); if (!r.hatlar.some(dolu1)) return '<p class="dim" style="margin-top:10px">Haritada kare çizdikçe burada listelenir.</p>';
    const ic = o => `<div class="kes al"${sc ? ' style="grid-template-columns:28px minmax(0,1fr) auto"' : ''}>${sc ? `<input type="checkbox" data-grs="${h(o.t.id)}"${sc.has(o.t.id) ? ' checked' : ''} aria-label="${h(o.t.ad)} seç">` : ''}<input data-hi="${d.hatlar.indexOf(o.t)}" data-hk="ad" maxlength="60" autocomplete="off" value="${h(o.t.ad)}" aria-label="Alan adı"><button data-g="bolge" data-h="${h(o.t.id)}" aria-label="${h(o.t.ad)}, haritada git">Git</button><span class="oz">${h(ozet2([o], giz).join(', ') || 'Boş alan')}</span></div>`;
    const bas = q => `<div class="acts" style="margin:4px 0 8px"><button data-g="bolge" data-gr2="${h(q.id)}">Haritada göster</button><button data-g="grad" data-gr2="${h(q.id)}">Adını değiştir</button><button class="red" data-g="grdagit" data-gr2="${h(q.id)}">Grubu dağıt</button></div>`;
    return `<label class="tik"><input type="checkbox" id="g-giz"${giz ? ' checked' : ''}>Alanları gizle, yalnız nesne adetlerini göster</label>${sc ? `<div class="grk"><p>Gruba girecek alanları işaretle.</p><label>Grubun adı<input id="g-grad" maxlength="60" list="grl2" autocomplete="off" placeholder="Örn. Misafirhaneler"></label><datalist id="grl2">${gruplar(d).map(q => `<option value="${h(q.ad)}">`).join('')}</datalist><div class="acts" style="margin-top:8px"><button class="main" data-g="grkur">Grupla</button>${gruplar(d).length ? '<button data-g="grcik">Gruptan çıkar</button>' : ''}<button data-g="grbas">Vazgeç</button></div></div>` : '<div class="acts" style="margin-top:6px"><button data-g="grbas">Alanları grupla</button></div>'}<div class="tb">${giz ? adetTablo(d, L) : gruplu(d, L, ic, bas)}</div>${giz ? '' : `<p style="margin-top:10px"><b>Toplam ${h(ozet2(L).join(', ') || '0')}</b></p>`}`;
  }
  const alYaz = () => { const e = $('#g-al'), d = D(); if (e && d) e.innerHTML = alanTablo(d, guzHesap(d)); };
  document.addEventListener('toggle', e => { const q = e.target.dataset?.gr; if (q) e.target.open ? GA.add(q) : GA.delete(q); }, true);
  const alanOzet = o => (o.A ? `${F(o.A, 1)} m²` : '') + (o.nes.length ? `${o.A ? ', ' : ''}${o.nes.length} adet` : '');
  const alanVur = (x, y) => alanlar().findLast(t => { const P = NK(t); return P.length > 2 && icinde({ x, y }, P); });
  // boş kayıtta başlangıç, ilk işaretin olduğu yere taşınır
  function ilkYer(x, y) { if (!yok(D()) || !koor(D().k0)?.ll) return { x: 0, y: 0 }; basla(yerKoor(koor(D().k0), x, y)); return { x, y }; }
  function vur(x, y) { const t = aktif(), p = 12 / G.bak.k; let e = -1; t.nes.forEach((n, i) => { if ((e < 0 || (n.kat || 0) >= (t.nes[e].kat || 0)) && icinde({ x, y }, kosN(t, n, p))) e = i; }); return e; } // en üst kattaki
  // ---- katlar. n.kat: 0 zemin, 1 birinci üst kat… altindakiler: aynı yere denk gelen öbür nesneler ----
  const altindakiler = (t, n, haric) => { const K1 = kosN(t, n, -.04), q0 = nesOl(t, n), c0 = Math.hypot(q0.en, q0.boy) / 2, L = []; for (const w of alanlar()) for (const m of w.nes) { if (m === n || haric?.has(m)) continue; const q = nesOl(w, m); if (Math.hypot(m.x - n.x, m.y - n.y) < c0 + Math.hypot(q.en, q.boy) / 2 && cokMesafe(K1, kosN(w, m, -.04)) === 0) L.push({ t: w, n: m }); } return L; };
  const ustKat = (t, n, haric) => altindakiler(t, n, haric).reduce((k, q) => Math.max(k, (q.n.kat || 0) + 1), 0);
  const katYaz = (n, k) => { if (k > 0) n.kat = k; else delete n.kat; };
  // seçili nesneler: tek seçili, tek tek seçilenler veya seçili alanların içindekiler
  const seciliNes = () => G.mod === 'nesne' ? (aktif().nes[G.nsec] ? [{ t: aktif(), n: aktif().nes[G.nsec] }] : []) : [...secNes(), ...alanlar().filter(t => ka.has(t.id)).flatMap(t => t.nes.map(n => ({ t, n }))), ...(G.parc ? [...G.parc.nes].map(n => ({ t: parcT(), n })) : [])];
  const katDug = () => { const L = seciliNes(); if (!L.length) return ''; const us = L.filter(q => q.n.kat), k = us[0]?.n.kat; return `<button data-g="kat" data-b="0" aria-pressed="${!us.length}">Zeminde</button><button data-g="kat" data-b="1" aria-pressed="${us.length === L.length}">${us.length === L.length && us.every(q => q.n.kat === k) ? k + '. üst kat' : 'Üst katta'}</button>`; };
  // kapı yönü. Açı: 0 doğu, 90 kuzey; kapının baktığı yer
  const onYuz = ad => duzBul(ad).find(q => q.t === 'k')?.y ?? duzBul(ad)[0]?.y, kapiAci = (n, q) => n.a - 90 + 90 * ((kapiYan(n, q.en, q.boy) + onYuz(q.ad)) % 4);
  const aciOn = t => { const P = NK(t), u = P.length > 2 ? P.map((a, i) => { const b = sonra(P, i); return [Math.hypot(b.x - a.x, b.y - a.y), Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI]; }).sort((a, b) => b[0] - a[0])[0][1] : 0; return t.nes.at(-1)?.a ?? (isNaN(N(t.aci)) ? u : N(t.aci)); }; // yeni konacak nesnenin açısı
  const kapiVer = (n, ad, aci) => { if (onYuz(ad) !== undefined && aci !== undefined) n.kp = kapiYon(aci, n.a, onYuz(ad)); return n; };
  const kapiSu = () => { const L = seciliNes().map(q => ({ ...q, q: nesOl(q.t, q.n) })).filter(w => onYuz(w.q.ad) !== undefined); if (L.length) return { L, aci: kapiAci(L[0].n, L[0].q) }; if (G.mod !== 'nesne' || G.nsec >= 0) return null; const t = aktif(), q = tipi(); if (onYuz(q.ad) === undefined) return null; return { t, aci: kapiAci(kapiVer({ a: aciOn(t) }, q.ad, t.kpy), q) }; };
  const kapiDug = () => { const s = kapiSu(); if (!s) return ''; const i = ((Math.round(s.aci / 45) % 8) + 8) % 8; return `<button data-g="kapi" aria-label="Kapı ${['doğuya', 'kuzeydoğuya', 'kuzeye', 'kuzeybatıya', 'batıya', 'güneybatıya', 'güneye', 'güneydoğuya'][i]} bakıyor, değiştir">Kapı <span class="yon">${['→', '↗', '↑', '↖', '←', '↙', '↓', '↘'][i]}</span></button>`; };
  const katSec = () => seciliNes().length ? `<div style="grid-template-columns:repeat(${kapiSu() ? 4 : 3},1fr)" class="dort">${katDug()}<button data-g="katekle">Üstüne ekle</button>${kapiDug()}</div>` : '';
  // alan seçiliyken: numaralama, nesneleri ayırma, gruplama, kat ekleme
  const alanSec = () => { const L = D().hatlar.filter(t => ka.has(t.id)), nes = seciliNes().length, b = [ka.size === 1 && L[0]?.nes?.length > 1 && '<button data-g="numara">Numarala</button>', L.some(t => t.nes.length && rowsOf(t).length) && '<button data-g="nesayir">Nesneleri ayır</button>', ka.size && '<button data-g="mod" data-m="grup">Grupla</button>', nes && '<button data-g="katekle">Üstüne ekle</button>', nes && kapiDug()].filter(Boolean); return b.length ? `<div class="dort" style="grid-template-columns:repeat(${b.length},1fr)">${b.join('')}</div>` : ''; };
  // üstüne koy: dokunulan nesnenin üstüne seçili türden bir kat
  function ustKoy(x, y) {
    const v = nesVur(x, y, 1), T = tipi(); if (!v) return bildir('Üstüne koymak için bir nesneye dokun.'); if (!(T.en > 0) || !(T.boy > 0)) return bildir('Önce nesnenin ölçüsünü yaz.'); tamSakla(); const q = nesOl(v.t, v.n), ay = q.en === T.en && q.boy === T.boy, n = turYaz(v.t, { x: ay ? v.n.x : +x.toFixed(3), y: ay ? v.n.y : +y.toFixed(3), a: v.n.a }, T); if (aktif().kpy !== undefined) kapiVer(n, T.ad, aktif().kpy); else if (v.n.kp !== undefined) n.kp = v.n.kp;
    katYaz(n, Math.max(1, ustKat(v.t, n))); v.t.nes.push(n); v.t.oto = 0; G.hat = v.t.id; G.nsec = -1; A.taslak(); G.arac(); G.ciz(); bildir(`${n.kat}. üst kata kondu.`);
  }
  const altaOtur = (t, n, es, haric) => { if (!n.kat) return null; const o = nesOl(t, n); let e = null; for (const w of alanlar()) for (const m of w.nes) { if (m === n || haric?.has(m) || (m.kat || 0) >= n.kat) continue; const q = nesOl(w, m), u = Math.hypot(m.x - n.x, m.y - n.y); if (q.en === o.en && q.boy === o.boy && u < es && (!e || u < e.u)) e = { m, u }; } return e?.m; }; // üst kattaki nesne, altındaki aynı ölçülü nesneyle hizaya oturur
  const yapis = (n, i, es) => { const t = aktif(), o = nesOl(t, n), al = altaOtur(t, n, Math.max(1.2, 18 / G.bak.k), new Set([t.nes[i]])); if (al) return { ...n, x: al.x, y: al.y, a: al.a }; return yerYapis(n, t.nes.filter((m, j) => j !== i && (m.kat || 0) === (n.kat || 0)).map(m => ({ ...m, ...nesOl(t, m) })), o.en, o.boy, aralik(t), N0(t.kenar), alanP(), es || Math.max(.3, 16 / G.bak.k)); };
  function nesneKoy(x, y) { const t = aktif(), T = tipi(); if (!(T.en > 0) || !(T.boy > 0)) return bildir('Önce nesnenin ölçüsünü yaz.'); tamSakla(); const f = ilkYer(x, y), P = alanP(), u = P.map((a, i) => { const b = sonra(P, i); return [Math.hypot(b.x - a.x, b.y - a.y), Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI]; }).sort((a, b) => b[0] - a[0])[0]; const n = kapiVer(yapis(turYaz(t, { x: x - f.x, y: y - f.y, a: t.nes.at(-1)?.a ?? (isNaN(N(t.aci)) ? (P.length > 2 ? u[1] : 0) : N(t.aci)) }, T), -1), T.ad, t.kpy); t.nes.push(n); t.oto = 0; G.nsec = t.nes.length - 1; tekDegis(n); A.taslak(); G.arac(); G.ciz(); }
  function alanCiz(iz) { const p = sade(iz, 7 / G.bak.k); if (p.length > 3 && Math.hypot(p[0].x - p.at(-1).x, p[0].y - p.at(-1).y) < 25 / G.bak.k) p.pop(); if (p.length < 3) return bildir('Alan çok küçük kaldı. Parmağını kaldırmadan çevresini dolaş.'); const { t, dol } = yeniAlan(), d = D(), f = ilkYer(p[0].x, p[0].y); p.forEach((q, i) => d.rows.push({ id: yeniId(), h: t.id, kl: '', tip: 'nokta', n: 'K' + (i + 1), x: V(q.x - f.x), y: V(q.y - f.y) })); alanBitti(t, dol); }
  const secili = () => D().rows.find(r => r.id === G.sec);
  const HARF = { nokta: 'N', menhol: 'M', toplama: 'T', bina: 'B', catal: 'Ç', ek: 'E', handhole: 'H', direk: 'D', vana: 'V', pano: 'P' };
  function adVer(tip) { let i = 1; const s = new Set(D().rows.map(r => r.n)); while (s.has(HARF[tip] + i)) i++; return HARF[tip] + i; }
  // yeni çizilen alanın içi: nesne dizilsin mi, boş mu kalsın. Seçim bu çizimde kalır
  const bosSec = () => G.ky || aktif().acik ? '' : `<div style="grid-template-columns:1fr 1fr"><button data-g="bosal" data-b="0" aria-pressed="${!D().bosAlan}">Nesne dizilsin</button><button data-g="bosal" data-b="1" aria-pressed="${!!D().bosAlan}">Alan boş kalsın</button></div>`;
  const parcKare = () => { const q = halkalar(parcT()).find(q => q.pr === G.parc.pr); return q?.P.length === 4 && dortgen(q.P); }, tekEgri = () => { if (ka.size !== 1 || kn.size) return false; const t = D().hatlar.find(t => ka.has(t.id)); return t && !t.kare && rowsOf(t).length > 2 && halkalar(t).length === 1; };
  G.arac = () => {
    if (G.nt && yerMi()) { const q = nesOl(aktif(), {}); if (q.ad === G.nt.ad && q.en === G.nt.en && q.boy === G.nt.boy) G.nt = null; }
    if (G.mod === 'git' || G.mod === 'adla') $('#toast').hidden = true;
    const d = D(), p = secili(); if (!$('#kam')) return;
    $('#h-h').innerHTML = (d.hatlar.length ? '' : '<option value="">Hat seç</option>') + d.hatlar.map(t => `<option value="${h(t.id)}"${t.id === G.hat ? ' selected' : ''}>${h(t.ad)}</option>`).join('') + Object.entries(HAT).map(([k, a]) => `<option value="+${k}">+ Yeni ${a.toLocaleLowerCase('tr')}</option>`).join('');
    $('#h-n').innerHTML = Object.entries(TIP).map(([k, a]) => `<option value="${k}"${k === (p ? p.tip : G.tip) ? ' selected' : ''}>${a}</option>`).join('');
    const yer = yerMi(); $('#h-n').hidden = yer; $('#h-kon').hidden = !yer; $('#kam [data-g=kol]').hidden = !aktif() || !['boru', 'kablo'].includes(aktif().tur); $('#h-o').textContent = olcuAd(aktif()); $('#h-o').setAttribute('aria-pressed', G.mod === 'olcu'); $('#h-o').setAttribute('aria-label', 'Ölçüleri değiştir');
    $('#h-m').innerHTML = (yer ? [['kare', 'Kare'], ['ciz', 'Serbest'], ['nesne', 'Yerleştir'], ['sec', 'Döndür'], ['kop', 'Seç']] : [['ekle', 'Nokta koy'], ['sec', 'Nokta seç'], ['ben', 'Buradayım'], ...(d.sistem === 'yer' && aktif() ? [['nesne', 'Nesneler']] : [])]).map(([k, a]) => `<button data-g="mod" data-m="${k}" aria-pressed="${G.mod === k || (G.mod === 'grup' && k === 'kop') || (G.mod === 'adla' && G.sekil === k)}">${a}</button>`).join(''); $('#h-m').classList.toggle('dar', yer || d.sistem === 'yer');
    $('#h-k').innerHTML = p ? '<button data-g="tasi">Taşı</button>' + (yer ? '<button class="red" data-g="nsil">Köşeyi sil</button><button class="red" data-g="kosealan">Alanı sil</button>' : '<button class="red" data-g="nsil">Seçili noktayı sil</button>') : (G.mod === 'kop' || G.mod === 'grup') && yer ? (G.kopya ? '<button class="isaretle" data-g="kopbit">Kopyalama bitti</button>' + (G.konan.length ? '<button class="red" data-g="kopsil">Kopyayı sil</button>' : '') : secVar() ? (ka.size > 1 ? '<button class="isaretle" data-g="birlestir">Birleştir</button><button data-g="kopya">Kopyala</button>' : G.parc ? (parcKare() ? '<button data-g="kopya">Kopyala</button>' : '<button data-g="kareyap">Kare yap</button>') + '<button data-g="ayir">Ayır</button>' : '<button class="isaretle" data-g="kopya">Kopyala</button>' + (tekEgri() ? '<button data-g="kareyap">Kare yap</button>' : '<button data-g="kopdon">90°</button>')) + `<button class="red" data-g="kopsil">Sil</button><button data-g="kopbos">Bırak</button>` : (G.sn === 'nes' ? '<button data-g="kopic">Bu alandakileri seç</button>' : '') + '<button data-g="kophep">Hepsini seç</button>') : yer ? (G.nsec >= 0 ? '<button data-g="nesdon">90°</button><button data-g="nesaci">5°</button><button data-g="katekle">Üstüne ekle</button><button class="red" data-g="nessil">Sil</button>' : '<button class="isaretle" data-g="doldur">Otomatik doldur</button><button data-g="bosalt">Hepsini kaldır</button>') : K.yayin ? '<button class="isaretle" data-g="isaret">Artıyı işaretle</button><button data-g="gec">Son noktadayım</button><button data-g="ayarAc">Ayar</button>' : '<button class="isaretle" data-g="kam">Kamerayı aç</button><button data-g="gpskoy">Durduğum yere koy</button>';
    const b = $('#h-bil'), m = G.mod; b.hidden = false;
    b.innerHTML = m === 'tasi' ? 'Noktanın yeni yerine dokun.' : m === 'foto' && G.yf ? (G.yf.adim % 2 ? 'Şimdi aynı yerin haritadaki gerçek noktasına dokun ya da koordinatını yaz.<div><input id="h-fk" autocomplete="off" placeholder="Koordinat"><button data-g="fkoor">Tamam</button></div>' : `Fotoğrafta belli bir yere dokun: bina köşesi, menhol gibi. ${G.yf.adim ? 'İkinci nokta, ilkinden uzakta olsun.' : 'Birinci nokta.'}`) + '<div style="grid-template-columns:1fr"><button data-g="fbirak">Vazgeç</button></div>' : m === 'git' ? 'Nereye gidelim?<div><input id="h-g" autocomplete="off" enterkeyhint="go" placeholder="Yer adı veya koordinat"><button data-g="git">Git</button></div>' + G.foto.map(o => `<div><button data-g="fgit" data-f2="${h(o.id)}" style="text-align:start">${h(o.ad)}</button><button class="red" data-g="fsil" data-f2="${h(o.id)}" aria-label="${h(o.ad)} fotoğrafını sil">Sil</button></div>`).join('') + '<div style="grid-template-columns:1fr"><button data-g="fekle">Hava fotoğrafı ekle</button></div>' : m === 'ben' ? (!G0.k ? 'GPS bekleniyor. Açık havada, uçak modu kapalıyken daha çabuk bulur.' : (G0.hata > 60 ? `GPS çok kaba, hata ±${F(G0.hata, 0)} m. Telefonda Ayarlar, Gizlilik ve Güvenlik, Konum Servisleri, Safari Web Siteleri içinde Hassas Konum açık olsun; uçak modunu kapat. ` : `GPS hatası ±${F(Math.max(1, G0.hata), 0)} m. `) + 'Yerin yanlışsa doğru yere dokun.') : m === 'olcu' ? olcuPanel() : m === 'kop' ? (G.kopya ? `${secAd()} hazır. ${G.konan.length ? 'Yeni kopya için boş yere dokun. Kaydırmak için kopyayı tutup sürükle.' : 'Koyacağın yere dokun ya da basılı tutup sürükle.'}` + (G.konan.length ? katSec() : '') : (secVar() ? `${secAd()} seçili. ${G.parc ? 'Öbür parçaya dokun: onu seç.' : ka.size === 1 && !kn.size && cokParca(D().hatlar.find(t => ka.has(t.id))) ? 'Tek parçası için ona bir daha dokun.' : 'Başkasına dokun: ekle.'}` + (kn.size ? katSec() : alanSec()) : (G.sn === 'nes' ? 'Nesnelere tek tek dokun ya da parmağınla çevrelerine kutu çiz.' : 'Alana dokunup seç ya da tutup sürükleyerek taşı. Birleştirmek ve gruplamak için birkaçını seç.') + `<div style="grid-template-columns:1fr 1fr"><button data-g="sn" data-s="nes" aria-pressed="${G.sn === 'nes'}">Nesneler</button><button data-g="sn" data-s="alan" aria-pressed="${G.sn === 'alan'}">Alanlar</button></div>`)) : m === 'grup' ? `Grubun adı<div style="grid-template-columns:1fr"><input id="h-gr" maxlength="60" list="grl" autocomplete="off" placeholder="Örn. Misafirhaneler"><datalist id="grl">${gruplar(D()).map(q => `<option value="${h(q.ad)}">`).join('')}</datalist></div><div style="grid-template-columns:1fr 1fr"><button data-g="grvaz">Vazgeç</button><button data-g="grtamam">Grupla</button></div>` : m === 'adla' ? adPanel() : m === 'kare' ? (G.kt === 'kose' ? 'Bir köşeden karşı köşeye sürükle.' : G.ky ? 'Şimdi karşı kenara doğru sürükle ya da oraya dokun.' : 'Alanın bir kenarını baştan sona çiz, eğik olabilir.') + `<div style="grid-template-columns:1fr 1fr"><button data-g="kt" data-t="kenar" aria-pressed="${G.kt !== 'kose'}">Önce kenar</button><button data-g="kt" data-t="kose" aria-pressed="${G.kt === 'kose'}">Köşeden köşeye</button></div>` + bosSec() : m === 'ciz' ? (aktif().acik && alanP().length ? (alanP().length > 2 ? 'Bitirmek için ilk köşeye dokun.' : 'Sıradaki köşeye dokun.') : 'Alanın çevresini parmağınla dolaş ya da köşelerine tek tek dokun.') + bosSec() : m === 'nyeni' ? 'Yeni nesne<div class="uc"><label style="grid-column:1/-1">Adı<input id="n-ad" maxlength="40" autocomplete="off" placeholder="Örn. Jeneratör"></label><label>En (m)<input id="n-en" inputmode="decimal" autocomplete="off"></label><label>Boy (m)<input id="n-boy" inputmode="decimal" autocomplete="off"></label><label>Yükseklik (m)<input id="n-yuk" inputmode="decimal" autocomplete="off" placeholder="2,5"></label></div><div style="grid-template-columns:1fr 1fr"><button data-g="nvaz">Vazgeç</button><button data-g="nekle">Listeye ekle</button></div>' : m === 'nesne' ? turSec() + (G.nsec >= 0 ? 'Sürükle: taşı. Mavi düğmeyi çevir: döndür.' : G.ust ? 'Üstüne koymak istediğin nesneye dokun.' : 'Sürükleyerek yerleştir. Boş yere dokununca yenisi eklenir.') + `<div class="dort">${N0(aktif().ara) > 0 ? `<button data-g="bit" data-b="0" aria-pressed="${!aktif().bit}">${h(aktif().ara)} m aralık</button><button data-g="bit" data-b="1" aria-pressed="${!!aktif().bit}">Sıfıra sıfır</button>` : ''}${G.nsec >= 0 ? katDug() : `<button data-g="ustmu" data-b="0" aria-pressed="${!G.ust}">Zemine koy</button><button data-g="ustmu" data-b="1" aria-pressed="${G.ust}">Üstüne koy</button>`}${kapiDug()}</div>` : m === 'sec' ? (p && yerMi() ? `${h(p.n)} köşesi seçildi. Taşı deyip yeni yerine dokun.` : p ? `${h(p.n)} seçildi. Zemin kotu (m)${p.zk === 'gps' ? `, GPS ±${h(p.ze)} m` : ''}<div style="grid-template-columns:minmax(0,1fr) 46px auto auto"><input id="h-z" inputmode="decimal" autocomplete="off" value="${h(p.z || '')}" placeholder="Örn. 4,25" aria-label="Zemin kotu"><button data-isr="h-z" aria-label="Artı eksi değiştir">±</button><button data-g="zyaz">Yaz</button><button data-g="zgps">GPS</button></div>` : yerMi() ? 'Döndürmek için bir köşeyi tutup sürükle, karşı köşe yerinde kalır. Köşeyi taşımak için ona dokun.' : 'Noktayı tutup sürükle ya da değiştirmek için ona dokun.') : !G.hat ? 'Aşağıdan hat seç, sonra noktalarını koy.' : sinif(aktif()) === 'tali' ? (sonNokta() ? 'Ana hatta dokununca kol bağlanır ve biter.' : `${sis().bas} dokun, sonra ana hatta dokun.`) : '';
    b.hidden = !b.innerHTML;
  };
  function noktaKoy(x, y) {
    const d = D(); if (G.hat && yok(d) && koor(d.k0)?.ll) { const k = yerKoor(koor(d.k0), x, y); basla(k); x = y = 0; }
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
    if (m === 'tasi') { const p = secili(), px = p.x, py = p.y, X = V(x), Y = V(y); const yt = d.hatlar.find(t => t.id === p.h && t.tur === 'yer'); d.rows.forEach(r => { if (r.x === px && r.y === py && (!yt || r.h === yt.id)) { r.x = X; r.y = Y; } }); const yk = yt?.kare; if (yt) { delete yt.kare; if (yt.oto) doldur(yt); } G.mod = 'sec'; A.taslak(); G.arac(); G.ciz(); return bildir(p.n + ' taşındı', () => { setTimeout(() => { if (yt) { if (yk) yt.kare = yk; if (yt.oto) doldur(yt); A.taslak(); G.ciz(); } }); d.rows.forEach(r => { if (r.x === X && r.y === Y) { r.x = px; r.y = py; } }); A.taslak(); G.ciz(); }); }
    if (m === 'ben') { d.ben = { x, y }; d.benVar = 1; G0.el = true; A.taslak(); G.mod = ilkMod(); G.arac(); return G.ciz(); }
    if (m === 'sec') { const p = guzHesap(d).nok.map(p => [Math.hypot(p.x - x, p.y - y), p]).sort((a, b) => a[0] - b[0])[0]; G.sec = p && p[0] * G.bak.k < 26 ? p[1].id : ''; G.arac(); return G.ciz(); }
    if (m === 'olcu' || m === 'git') { G.mod = olcuSon(m); G.arac(); return G.ciz(); }
    if (m === 'kop') {
      if (G.kopya) { const k = konanVur(x, y); if (!k) return kopyaKoy(x, y); kur(k.n, k.a); G.arac(); return G.ciz(); }
      if (G.sn === 'nes') { const v = nesVur(x, y, 1); if (v) { kn.has(v.n) ? kn.delete(v.n) : kn.add(v.n); G.hat = v.t.id; } else { const a = !kn.size && (alanVur(x, y) || alanYakin(x, y)); if (!a) return; G.sn = 'alan'; ka.add(a.id); G.hat = a.id; } } // boş alana dokununca alan seçimine geçer
      else { const a = nesVur(x, y)?.t || alanVur(x, y) || alanYakin(x, y); if (!a) return;
        const tek = G.parc?.id === a.id || (ka.size === 1 && ka.has(a.id) && cokParca(a)); // birleşik alana ikinci dokunuş yalnız o parçayı seçer
        if (tek) { const e = G.parc, y1 = parcaSec(a, x, y); ka.clear(); G.parc = e && y1 && e.pr === y1.pr ? null : y1; } else { G.parc = null; ka.has(a.id) ? ka.delete(a.id) : ka.add(a.id); } G.hat = a.id; }
      G.arac(); return G.ciz();
    }
    if (m === 'nesne') return G.ust && G.nsec < 0 ? ustKoy(x, y) : nesneKoy(x, y);
    if (m === 'kare' && G.ky) { kareBitir(kenarKare(G.ky, { x, y })); return G.ciz(); }
    if (m === 'kare') { const t = alanVur(x, y); if (!t) return bildir(G.kt === 'kenar' ? 'Alanın bir kenarını baştan sona sürükleyerek çiz.' : 'Bir köşeden karşı köşeye sürükle.'); G.hat = t.id; hatSec(); G.mod = 'adla'; G.arac(); return G.ciz(); }
    if (m === 'ciz') { let t = aktif(); const P0 = alanP()[0]; if (t.acik && P0 && alanP().length > 2 && Math.hypot(P0.x - x, P0.y - y) < 20 / G.bak.k) return alanBitti(t, t.acik === 'dol'); if (!t.acik) { const y1 = yeniAlan(); t = y1.t; t.acik = y1.dol ? 'dol' : 'bos'; delete t.kare; } else sakla2(); const n = alanP().length, f = ilkYer(x, y); d.rows.push({ id: yeniId(), h: t.id, kl: '', tip: 'nokta', n: 'K' + (n + 1), x: V(x - f.x), y: V(y - f.y) }); A.taslak(); G.arac(); return G.ciz(); }
    G.kamerayla = false; noktaKoy(x, y);
  }
  // hat noktasını sürükleme: aynı yerdeki bütün noktalar birlikte gider, hattın üstüne bağlı kollar hatta kalır
  const hatRow = () => { const Y1 = new Set(alanlar().map(t => t.id)); return D().rows.filter(r => !Y1.has(r.h)); };
  function nkTut(x, y) {
    if (G.yf || K.yayin) return null; const yer = yerMi(); if (yer ? !(G.mod === 'nesne' || (G.mod === 'kop' && !G.kopya)) : !['ekle', 'sec'].includes(G.mod)) return null; const R1 = hatRow(), u = R1.map(r => [Math.hypot(N(r.x) - x, N(r.y) - y) * G.bak.k, r]).sort((a, b) => a[0] - b[0])[0]; if (!u || !(u[0] < (yer ? 14 : 22))) return null;
    if (yer && (nesVur(x, y, 1) || (alanVur(x, y) && ka.has(alanVur(x, y).id)))) return null; const r = u[1], T = R1.filter(q => q.x === r.x && q.y === r.y), S1 = new Set(T), kol = new Map(), bag = [], p0 = { x: N(r.x), y: N(r.y) }; R1.forEach(q => { const k = q.h + '|' + (q.kl || ''); if (!kol.has(k)) kol.set(k, []); kol.get(k).push(q); });
    for (const l of kol.values()) l.forEach((q, i) => { if (S1.has(q)) for (const m of [l[i - 1], l[i + 1]]) if (m && !S1.has(m)) { const u1 = { x: N(m.x), y: N(m.y) }; for (const w of R1) if (!S1.has(w) && w.h !== q.h && !bag.some(z => z.r === w) && Math.hypot(N(w.x) - u1.x, N(w.y) - u1.y) > .01) { const z = izdusum(N(w.x), N(w.y), p0, u1); if (z.m < .05) bag.push({ r: w, t: z.t, u: u1 }); } } });
    const uc = [...kol.values()].some(l => l.length > 1 && (S1.has(l[0]) || S1.has(l.at(-1)))); return { r, T, bag, p0, dx: p0.x - x, dy: p0.y - y, H: uc && T.every(q => sinif(D().hatlar.find(t => t.id === q.h)) === 'tali') ? guzHesap(D()).anaBul : null, es: [...T, ...bag.map(q => q.r)].map(q => ({ id: q.id, x: q.x, y: q.y, tip: q.tip })) };
  }
  function nkGit(s, x, y) { let p = { x: x + s.dx, y: y + s.dy }; s.ana = false; const a = s.H?.(p.x, p.y); if (a && a.m * G.bak.k < 14) { p = a; s.ana = true; } s.T.forEach(q => { q.x = V(p.x); q.y = V(p.y); }); s.bag.forEach(q => { q.r.x = V(p.x + (q.u.x - p.x) * q.t); q.r.y = V(p.y + (q.u.y - p.y) * q.t); }); }
  const nkGeri = es => es.forEach(q => { const r = D().rows.find(r => r.id === q.id); if (r) Object.assign(r, { x: q.x, y: q.y, tip: q.tip }); });
  function nkBitir(s) { if (s.ana) s.T.forEach(q => { if (q.tip === 'nokta') q.tip = 'catal'; }); const l = G.nkG ||= [], kay = { es: s.es, d: D().id, son: hatRow().at(-1)?.id }; l.push(kay); if (l.length > 40) l.shift(); if (!yerMi()) G.hat = s.r.h; A.taslak(); G.arac(); G.ciz(); bildir((s.r.n || 'Nokta') + (s.ana ? ' ana hatta bağlandı' : ' taşındı'), () => { const i = l.indexOf(kay); if (i < 0) return; l.splice(i, 1); nkGeri(kay.es); A.taslak(); G.arac(); G.ciz(); }); }
  function dokun(e) {
    const P = new Map(); let oyn = false, on = null, sur = null, don = null, grp = null, temiz = 0, bas = 0, dnr = null, nk = null;
    const olcu = () => e.getBoundingClientRect(), yer = q => { const r = olcu(); return [q.clientX - r.left, q.clientY - r.top]; }, dun = (x, y) => { const r = olcu(); return [G.bak.x + (x - r.width / 2) / G.bak.k, G.bak.y - (y - r.height / 2) / G.bak.k]; };
    const orta = () => { const a = [...P.values()]; return a.length > 1 ? [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])] : [a[0][0], a[0][1], 0]; };
    const birak = () => { clearTimeout(bas); if (nk) { if (oyn) nkGeri(nk.es); nk = null; } if (dnr) { if (oyn) { dondur(dnr.g, dnr.p, 0); G.gecmis.pop(); } dnr = G.dnr = null; } G.kutu = null; if (grp?.yeni) { if (grp.kop) grupBirak(grp); grp = null; } if (grp) { if (oyn) { kaydir(grp, 0, 0); G.gecmis.pop(); } grp = null; } if (don) { if (oyn) { koseDon(don, null); G.gecmis.pop(); } don = null; G.donus = null; } if (sur) { const t = aktif(); if (t?.nes?.[sur.i]) t.nes[sur.i] = sur.ilk; sur = null; } G.iz = null; G.kb = G.kr = G.kk = null; G.ciz(); };
    e.addEventListener('pointerdown', q => {
      clearTimeout(temiz); clearTimeout(bas); if (!$('#toast button')) $('#toast').hidden = true; // eski mesaj yönergeyi örtmesin
      if (q.isPrimary) { P.clear(); nk = sur = don = grp = dnr = G.dnr = null; G.kutu = null; G.donus = null; G.iz = null; G.kb = G.kr = G.kk = null; } // önceki dokunuştan takılı kalan parmak silinir
      if (P.size > 1) return; try { e.setPointerCapture(q.pointerId); } catch {} const y = yer(q); P.set(q.pointerId, y); if (P.size > 1) { birak(); on = orta(); oyn = true; return; } on = orta();
      oyn = false; if (G.mod === 'adla') { document.activeElement?.blur?.(); G.mod = G.sekil; G.arac(); } if (G.mod === 'grup') { document.activeElement?.blur?.(); G.mod = 'kop'; G.arac(); oyn = true; return; } if (G.mod === 'nyeni') { document.activeElement?.blur?.(); G.mod = 'nesne'; G.arac(); oyn = true; return; } if (G.mod === 'olcu') { document.activeElement?.blur?.(); G.mod = olcuSon('olcu'); G.arac(); } const w = dun(...y); if (!yerMi()) { nk = nkTut(...w); return; } const tt = tutamak();
      if (tt && Math.hypot(tt.h[0] - y[0], tt.h[1] - y[1]) < 30) { dnr = { ...tt, ilk: Math.atan2(w[1] - tt.p.y, w[0] - tt.p.x) }; return; }
      nk = nkTut(...w); if (nk) return;
      if (G.mod === 'kop') { if (G.kopya) {
        const k = konanVur(...w), v = nesVur(...w), a = v?.t || alanVur(...w);
        if (k) grp = { ...k, sec: 1, w }; // konmuş kopya: tutunca o taşınır
        else if (!G.konan.length && ((v && kn.has(v.n)) || (a && ka.has(a.id)))) grp = { yeni: 1, w }; // aslından çekince kopyası çıkar
        else bas = setTimeout(() => { if (oyn || P.size !== 1 || G.mod !== 'kop' || !G.kopya) return; kopyaKoy(...w); grp = { ...grup(), w, yeni: 1, kop: 1 }; oyn = true; navigator.vibrate?.(15); }, 330); // boş yere basılı tutunca kopya parmağın altına gelir
      } else { const nm = G.sn === 'nes', v = nesVur(...w, nm), a = v?.t || alanVur(...w); if ((v && kn.has(v.n)) || (a && ka.has(a.id)) || (G.parc && a?.id === G.parc.id && parcaSec(a, ...w)?.pr === G.parc.pr)) { grp = grup(); grp.w = w; } else if (!nm && a) grp = { n: [], a: [a.id], sec: 1, w }; else G.kutu = [{ x: w[0], y: w[1] }, { x: w[0], y: w[1] }]; } } else if (G.mod === 'sec') don = koseTut(...w); else if (kenarli()) { if (!G.ky) { const p = { x: w[0], y: w[1] }; G.kb = yakinKose(p) || p; } } else if (G.mod === 'kare') G.kb = hizala({ x: w[0], y: w[1] }, kAci()); else if (G.mod === 'ciz' && !aktif().acik) G.iz = [{ x: w[0], y: w[1] }]; else if (G.mod === 'nesne') { let i = vur(...w); if (i < 0) { const v = nesVur(...w); if (v && v.t !== aktif()) { G.hat = v.t.id; G.nsec = -1; i = v.t.nes.indexOf(v.n); G.arac(); } } // başka alandaki nesneye dokununca o alana geçer
        if (i >= 0) { const n = aktif().nes[i]; sur = { i, ilk: n, dx: n.x - w[0], dy: n.y - w[1] }; } }
    });
    e.addEventListener('pointermove', q => {
      if (!P.has(q.pointerId)) return; const y = yer(q); if (!oyn && Math.hypot(y[0] - on[0], y[1] - on[1]) < (dnr ? 3 : 9)) return; if (!oyn && dnr && P.size === 1) { tamSakla(); G.dnr = dnr; } if (!oyn && sur) { tamSakla(); G.nsec = sur.i; G.arac(); } if (!oyn && don) { if (P.size === 1) { G.hat = don.t.id; G.kol = ''; sakla2(); G.sec = ''; G.donus = don; G.arac(); } } clearTimeout(bas); if (!oyn && grp && P.size === 1) { const w = grp.w; if (grp.yeni) { kopyala(grup(), 0, 0); grp = { ...grup(), w, yeni: 1, kop: 1 }; } else { if (grp.sec) { kur(grp.n, grp.a); grp = { ...grup(), w }; G.arac(); } tamSakla(); } } oyn = true; P.set(q.pointerId, y);
      if (P.size === 1 && nk) { nkGit(nk, ...dun(...y)); return G.ciz(); }
      if (P.size === 1 && dnr) { dnr.h = y; dnrGit(dnr, ...dun(...y)); return G.ciz(); }
      if (P.size === 1 && sur) { const w = dun(...y); aktif().nes[sur.i] = yapis({ ...sur.ilk, x: w[0] + sur.dx, y: w[1] + sur.dy }, sur.i); return G.ciz(); }
      if (P.size === 1 && grp) { const w = dun(...y), dx = w[0] - grp.w[0], dy = w[1] - grp.w[1], k = grupYapis(grp, dx, dy, false); kaydir(grp, dx + k.x, dy + k.y); return G.ciz(); }
      if (P.size === 1 && G.kutu) { const w = dun(...y); G.kutu[1] = { x: w[0], y: w[1] }; return G.ciz(); }
      if (P.size === 1 && don) { koseDon(don, ...dun(...y)); return G.ciz(); }
      if (P.size === 1 && kenarli() && (G.ky || G.kb)) { const w = dun(...y), p = { x: w[0], y: w[1] }; if (G.ky) G.kr = kenarKare(G.ky, p); else G.kk = { a: G.kb, b: kenarUc(G.kb, p) }; return G.ciz(); }
      if (P.size === 1 && G.kb) { const w = dun(...y); G.kr = kareOlc(G.kb, hizala({ x: w[0], y: w[1] }, kAci()), kAci()); return G.ciz(); }
      if (P.size === 1 && G.iz) { const w = dun(...y); G.iz.push({ x: w[0], y: w[1] }); return G.ciz(); }
      G.gezdi = true; G0.takip = false; const o = orta(), w = dun(on[0], on[1]); if (o[2] && on[2]) G.bak.k = Math.max(.02, Math.min(400, G.bak.k * o[2] / on[2])); const z = dun(o[0], o[1]); G.bak.x += w[0] - z[0]; G.bak.y += w[1] - z[1]; on = o; G.ciz();
    });
    const bir = q => {
      const p = P.get(q.pointerId); if (!p) return; clearTimeout(bas); P.delete(q.pointerId); if (P.size) { on = orta(); return; }
      if (q.type !== 'pointerup') return birak(); const n0 = nk; nk = null; if (n0 && oyn) return nkBitir(n0); const iz = G.iz, s = sur, kr = G.kr, kk = G.kk, dn = don, gr = grp, dr = dnr; dnr = G.dnr = null; const kt = G.kutu; grp = null; G.kutu = null; don = null; G.donus = null; G.iz = null; G.kb = G.kr = G.kk = null; sur = null;
      if (dr) { if (!oyn) return; if (G.mod === 'kop') return grupBirak(dr.g); dr.g.N1.forEach(q => q.t.oto = 0); A.taslak(); G.arac(); return G.ciz(); }
      if (!oyn && G.mod === 'nesne' && G.ust && G.nsec < 0) return ustKoy(...dun(...p)); if (!oyn) return s ? (G.nsec = G.nsec === s.i ? -1 : s.i, G.arac(), G.ciz()) : tikla(...dun(...p));
      if (gr) return grupBirak(gr);
      if (kt) { const [a, b] = kt, ic = p => p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x) && p.y >= Math.min(a.y, b.y) && p.y <= Math.max(a.y, b.y); G.parc = null; alanlar().forEach(t => { if (G.sn === 'nes') return t.nes.forEach(n => ic(n) && kn.add(n)); const P1 = NK(t), Q = P1.length > 2 ? P1 : t.nes; if (Q.length && Q.every(ic)) ka.add(t.id); }); G.arac(); return G.ciz(); }
      if (dn) { A.taslak(); G.arac(); return G.ciz(); } if (kk) { if (Math.hypot(kk.b.x - kk.a.x, kk.b.y - kk.a.y) < .5) bildir('Kenar çok kısa.'); else G.ky = kk; G.arac(); return G.ciz(); } if (kr) { kareBitir(kr); return G.ciz(); } if (iz?.length > 2) return alanCiz(iz); if (s) { aktif().oto = 0; tekDegis(aktif().nes[s.i]); A.taslak(); G.arac(); G.ciz(); }
    };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(t, bir);
    e.addEventListener('touchend', q => { if (q.cancelable) q.preventDefault(); clearTimeout(temiz); // haritaya dokunuş, o anda altında açılan düğmeye basmasın
      if (!q.touches.length) temiz = setTimeout(() => { if (P.size) { P.clear(); birak(); } }, 60); }, { passive: false });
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
  const kapat = () => { ls.set('acik', 0); gpsKapat(); kart.forEach(o => { o.i.onload = o.i.onerror = null; }); kart.clear(); K.kapat(); G.ro?.disconnect(); kopBirak(); $('#kam')?.remove(); document.documentElement.classList.remove('kilit'); G.yf = null; G.sec = ''; };

  function nesAci(a) { const t = aktif(), n = t.nes[G.nsec]; if (!n) return; sakla2(); t.nes[G.nsec] = { ...kapiSabit(t, { ...n }, n.a), a: aciN(n.a + a) }; t.oto = 0; A.taslak(); G.arac(); G.ciz(); }
  async function git(s) {
    let k = llYap(koor(s)); if (k && !k.ll) return bildir('Koordinat anlaşılmadı. Örnek: 32.887200, 13.191300');
    if (!k) { if (!s.trim()) return; bildir('Aranıyor'); const al = async a => { const c = new AbortController(), z = setTimeout(() => c.abort(), 9000); try { const r = await fetch(a, { signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(z); } }, q = encodeURIComponent(s); let hata = 0;
      try { const r = await al('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=tr&q=' + q); if (r[0]) k = { ll: 1, a: +r[0].lat, b: +r[0].lon }; } catch { hata++; }
      if (!k) try { const r = (await al('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&maxLocations=1&singleLine=' + q)).candidates?.[0]; if (r) k = { ll: 1, a: +r.location.y, b: +r.location.x }; } catch { hata++; }
      if (!k && hata === 2) return bildir('Arama yapılamadı. İnternetini kontrol et veya koordinat yaz.'); if (!k) return bildir('Bulunamadı. Şehir adını da ekle veya koordinat yaz.'); }
    $('#toast').hidden = true;
    const d = D(); if (!d || !$('#kam')) return; G.gezdi = true; if (yok(d)) basla(k); const f = farkM(koor(d.k0), k); if (!f) return bildir('Bu kaydın başlangıcı UTM, haritada gidilemiyor.'); G.bak = { ...f, k: 2.5 }; G.mod = ilkMod(); A.taslak(); G.arac(); G.ciz();
  }
  const IS = {
    bit(q) { // seçili nesne varsa komşusuna göre yeniden oturur, otomatik dizilmişse alan yeniden dolar
      const t = aktif(), b = q.b === '1' ? 1 : 0; if (!!t.bit === !!b) return; sakla2(); t.bit = b; const n = t.nes[G.nsec]; if (n) { t.nes[G.nsec] = yapis(n, G.nsec, N0(t.ara) + .3); t.oto = 0; } else if (t.oto) { doldur(t); bildir(`${t.nes.length} adet sığıyor.`); }
      A.taslak(); G.arac(); G.ciz(); },
    kopya() { G.kopya = true; G.arac(); }, kopbit() { kopBirak(); G.arac(); G.ciz(); }, kopbos() { kopBirak(); G.arac(); G.ciz(); },
    bolge(q) { G.bolge(q); },
    grbas() { G.grSec = G.grSec ? null : new Set(); if (G.grSec) gruplar(D()).forEach(q => GA.add(q.id)); alYaz(); },
    grkur() { const d = D(), L = d.hatlar.filter(t => G.grSec?.has(t.id)); if (!L.length) return bildir('Önce alanları işaretle.'); const q = grupla(d, L, $('#g-grad').value); if (!q) return $('#g-grad').focus(); G.grSec = null; A.taslak(); alYaz(); bildir(`${L.length} alan ${q.ad} grubunda.`); },
    grcik() { const d = D(), L = d.hatlar.filter(t => G.grSec?.has(t.id) && t.grp); if (!L.length) return bildir('Grupta olan alanları işaretle.'); L.forEach(t => delete t.grp); d.gruplar = gruplar(d); G.grSec = null; A.taslak(); alYaz(); bildir(`${L.length} alan gruptan çıktı.`); },
    grdagit(q) { const d = D(), e = JSON.stringify({ g: d.gruplar, t: d.hatlar.filter(t => t.grp === q.gr2).map(t => t.id) }); d.hatlar.forEach(t => { if (t.grp === q.gr2) delete t.grp; }); d.gruplar = gruplar(d); A.taslak(); alYaz(); bildir('Grup dağıldı, alanlar duruyor.', () => { if (D() !== d) return; const o = JSON.parse(e); d.gruplar = o.g; d.hatlar.forEach(t => { if (o.t.includes(t.id)) t.grp = q.gr2; }); A.taslak(); alYaz(); }); },
    grad(q) { const g = D().gruplar.find(g => g.id === q.gr2), e = document.querySelector(`[data-gr="${CSS.escape(q.gr2)}"] summary b`); if (!g || !e) return; e.innerHTML = `<input maxlength="60" autocomplete="off" value="${h(g.ad)}" aria-label="Grubun adı">`; const n = e.firstChild; n.onclick = q => { q.preventDefault(); q.stopPropagation(); }; const bit = () => { const v = n.value.trim(); if (v) { g.ad = v; A.taslak(); } alYaz(); }; n.onblur = bit; n.onkeydown = q => { if (q.key === 'Enter') n.blur(); if (q.key === ' ') q.stopPropagation(); }; n.focus(); n.select(); },
    grvaz() { G.mod = 'kop'; G.arac(); G.ciz(); },
    grtamam() { const d = D(), L = d.hatlar.filter(t => ka.has(t.id)); tamSakla(); const q = grupla(d, L, $('#h-gr').value); if (!q) { G.gecmis.pop(); return $('#h-gr').focus(); } document.activeElement?.blur?.(); G.mod = 'kop'; A.taslak(); G.arac(); G.ciz(); bildir(`${L.length} alan ${q.ad} grubunda.`); },
    nesayir() { // nesneler alandan ayrılır: kendi listesine geçer, alan tek başına taşınır. Yeniden bağlamak için ikisi seçilip birleştirilir
      const d = D(), L = d.hatlar.filter(t => ka.has(t.id) && t.nes.length && rowsOf(t).length); if (!L.length) return; tamSakla(); const y = L.map(t => { const c = { ...t, id: yeniId(), ad: yeniAd(t.ad + ' nesneleri').replace(/ 2$/, ''), nes: t.nes, oto: 0 }; if (alanlar().some(q => q.ad === c.ad)) c.ad = yeniAd(t.ad + ' nesneleri'); delete c.kare; delete c.dis; delete c.acik; t.nes = []; t.oto = 0; d.hatlar.splice(d.hatlar.indexOf(t) + 1, 0, c); return c; });
      kur([], y.map(c => c.id)); G.hat = y[0].id; A.taslak(); G.arac(); G.ciz(); bildir('Nesneler alandan ayrıldı. Bağlamak için alanla nesneleri seçip Birleştir’e bas.'); },
    kapi() { // her basışta saat yönünde bir sonraki yan
      const s = kapiSu(); if (!s) return; const aci = s.aci - 90; tamSakla();
      if (s.L) { s.L.forEach(({ t, n, q }) => { kapiVer(n, q.ad, aci); if (!ka.has(t.id)) t.oto = 0; }); alanlar().forEach(t => { if (ka.has(t.id)) t.kpy = aci; }); }
      else { s.t.kpy = aci; if (s.t.oto) s.t.nes.forEach(n => kapiVer(n, nesOl(s.t, n).ad, aci)); else if (s.t.nes.length) bildir('Bundan sonra koyacakların böyle olur.'); }
      A.taslak(); G.arac(); G.ciz();
    },
    ustmu(q) { G.ust = q.b === '1'; G.arac(); G.ciz(); },
    kat(q) {
      const L = seciliNes(); if (!L.length) return; tamSakla(); const S1 = new Set(L.map(q => q.n)); // JSON yedeği alındı, nesneler yerinde değişir
      const y = L.map(({ t, n }) => q.b === '1' ? Math.max(1, ustKat(t, n, S1)) : 0); L.forEach(({ t, n }, i) => { katYaz(n, y[i]); t.oto = 0; }); A.taslak(); G.arac(); G.ciz(); if (q.b === '1' && L.some(({ t, n }) => !altindakiler(t, n, S1).length)) bildir('Altında nesne olmayanlar var. Onları bir nesnenin üstüne sürükle.');
    },
    katekle() {
      const L = seciliNes(); if (!L.length) return; tamSakla(); const tek = G.mod === 'nesne', y = L.map(({ t, n }) => { const m = { ...n }; katYaz(m, Math.max((n.kat || 0) + 1, ustKat(t, n))); return { t, m }; }); // aynı yerde üst üste seçilenler tek kat ekler
      const ek = y.filter((q, i) => !y.slice(0, i).some(w => w.m.kat === q.m.kat && w.m.x === q.m.x && w.m.y === q.m.y)); ek.forEach(({ t, m }) => { t.nes.push(m); t.oto = 0; }); if (tek) G.nsec = aktif().nes.length - 1; else if (kn.size) { kn.clear(); ek.forEach(q => kn.add(q.m)); } if (G.parc) ek.forEach(q => G.parc.nes.add(q.m)); A.taslak(); G.arac(); G.ciz(); bildir(`${ek.length} nesne üste eklendi.`);
    },
    uc() { ucAc(); },
    bosal(q) { const d = D(); if (q.b === '1') d.bosAlan = 1; else delete d.bosAlan; A.taslak(); G.arac(); G.ciz(); },
    numara() { const t = D().hatlar.find(t => ka.has(t.id)); if (!t) return; tamSakla(); sirala(t); A.taslak(); G.arac(); G.ciz(); bildir('Numaralar soldan sağa sıralandı.'); },
    kt(q) { G.kt = q.t; ls.set('kt', q.t); G.ky = null; G.arac(); G.ciz(); },
    sn(q) { if (G.sn === q.s) return; kopBirak(); G.sn = q.s; G.arac(); G.ciz(); },
    kophep() { alanlar().forEach(t => G.sn === 'alan' ? (rowsOf(t).length || t.nes.length) && ka.add(t.id) : t.nes.forEach(n => kn.add(n))); if (!secVar()) return bildir('Haritada seçilecek bir şey yok.'); G.arac(); G.ciz(); },
    kopic() { const t = aktif(); if (!t.nes.length) return bildir(`${t.ad} içinde nesne yok.`); t.nes.forEach(n => kn.add(n)); G.arac(); G.ciz(); },
    kopdon() { const t = tutamak(), g = t?.g || grup(); if (!t) return bildir('Önce seçtiğin yere yaklaş.'); tamSakla(); dondur(g, t.p, 90); grupBirak(g); },
    kareyap() {
      const d = D(), pt = parcT(), t = pt || d.hatlar.find(t => ka.has(t.id)), H = t && halkalar(t), q = pt ? H.find(q => q.pr === G.parc.pr) : H?.[0], k = q && enKare(q.P); if (!k) return bildir('Bu alan kareye çevrilemedi.'); tamSakla();
      if (!pt) { t.kare = k; kareYaz(t); } else { let kon = false; const y1 = kose(k, k.en, k.boy).map((p, i) => ({ id: yeniId(), h: t.id, kl: '', tip: 'nokta', n: 'K' + (i + 1), x: V(p.x), y: V(p.y), pr: q.pr })); d.rows = d.rows.flatMap(r => r.h !== t.id || !G.parc.prs.has(r.pr) ? [r] : kon ? [] : (kon = true, y1)); G.parc = parcaSec(t, 0, 0, q.pr); }
      A.taslak(); G.arac(); G.ciz(); bildir(`${F(k.en, 1)} × ${F(k.boy, 1)} m kare oldu.`);
    },
    ayir() { const d = D(), t = parcT(), e = G.parc; if (!t) return; tamSakla(); const c = { ...t, id: yeniId(), ad: yeniAd(t.ad), oto: 0, nes: t.nes.filter(n => e.nes.has(n)) }; delete c.kare; t.nes = t.nes.filter(n => !e.nes.has(n)); t.oto = 0; d.hatlar.splice(d.hatlar.indexOf(t) + 1, 0, c); d.rows.forEach(r => { if (r.h === t.id && e.prs.has(r.pr)) r.h = c.id; }); toparla(t); toparla(c); kur([], [c.id]); G.hat = c.id; A.taslak(); G.arac(); G.ciz(); bildir(`${c.ad} ayrı alan oldu.`); },
    kosealan() { const p = secili(), t = p && D().hatlar.find(t => t.id === p.h); if (!t) return; kopBirak(); if (cokParca(t)) G.parc = parcaSec(t, N(p.x), N(p.y), p.pr); else ka.add(t.id); G.sec = ''; IS.kopsil(); },
    kopsil() { const ad = secAd(); tamSakla(); const d = D(), pt = parcT(); if (pt) { const e = G.parc; pt.nes = pt.nes.filter(n => !e.nes.has(n)); pt.oto = 0; d.rows = d.rows.filter(r => r.h !== pt.id || !e.prs.has(r.pr)); toparla(pt); } alanlar().forEach(t => { if (t.nes.some(n => kn.has(n))) { t.nes = t.nes.filter(n => !kn.has(n)); t.oto = 0; } }); d.hatlar = d.hatlar.filter(t => !ka.has(t.id)); d.rows = d.rows.filter(r => !ka.has(r.h)); kopBirak(); temizle(); A.taslak(); G.arac(); G.ciz(); bildir(ad + ' silindi. Geri al ile dönebilirsin.'); },
    async gorsel(q) {
      const d = D(), e = $('#g-gi'); if (!e || G.gUret) return; if (q.v === 'son' && (!G.bak || G.ekran?.id !== d.id)) return bildir('Önce haritayı aç, istediğin yere yaklaş ve Bitti’ye bas.');
      G.gUret = true; if (G.gUrl) URL.revokeObjectURL(G.gUrl); G.gUrl = null; const yz = t => { if ($('#g-gi')) $('#g-gi').innerHTML = `<p class="dim" style="margin-top:10px" role="status">${t}</p>`; }; yz('Görsel hazırlanıyor…');
      try { const o = await gorselYap(q.v !== 'son', (n, m) => yz(`Uydu görüntüsü alınıyor, ${n} / ${m}`)); if (D() !== d || !$('#g-gi')) return; G.gBlob = o.blob; G.gUrl = URL.createObjectURL(o.blob); $('#g-gi').innerHTML = `${o.eksik ? `<p class="cut" style="margin-top:10px">${o.eksik === o.karo ? 'Uydu görüntüsü alınamadı, yalnız çizim var.' : 'Uydu görüntüsünün bir kısmı alınamadı.'} İnternetini kontrol edip yeniden dene.</p>` : ''}<img src="${G.gUrl}" alt="Harita görseli" style="width:100%;display:block;margin-top:12px;border:1px solid var(--line);border-radius:6px"><div class="acts"><button class="main" data-g="gorselver">Kaydet veya gönder</button></div>`; $('#g-gi').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      catch { yz('Görsel hazırlanamadı. Yeniden dene.'); } finally { G.gUret = false; }
    },
    gorselver() { if (G.gBlob) A.dosyaVer((D().ad.trim() || 'harita').replace(/[^\p{L}\d ._-]/gu, '').slice(0, 60) + '.jpg', G.gBlob, 'image/jpeg'); },
    adtamam() { G.mod = G.sekil; G.arac(); G.ciz(); },
    alsil() { const d = D(), t = aktif(), i = d.hatlar.indexOf(t); G.gecmis.push({ ekle: t, i, rows: rowsOf(t) }); d.rows = d.rows.filter(r => r.h !== t.id); d.hatlar.splice(i, 1); if (!alanlar().length) d.hatlar.push({ ...hatYeni('yer', 1), nesne: t.nesne, en: t.en, boy: t.boy, ara: t.ara, kenar: t.kenar }); G.hat = alanlar().at(-1).id; hatSec(); G.mod = G.sekil; A.taslak(); G.arac(); G.ciz(); bildir(t.ad + ' silindi. Geri al ile dönebilirsin.'); },
    cap(q) { const t = aktif(); t.cap = q.c; A.taslak(); G.tazele(); G.arac(); G.ciz(); },
    doldur() { const t = aktif(), T = tipi(); if (alanP().length < 3) { G.mod = G.sekil; G.arac(); return bildir('Önce alanı çiz.'); } if (!(T.en > 0) || !(T.boy > 0)) return bildir('Önce nesnenin ölçüsünü yaz.'); sakla2();
      if (G.nt) { const es = t.nes.map(n => nesOl(t, n)), f = x => String(x).replace('.', ','); Object.assign(t, { nesne: T.ad, en: f(T.en), boy: f(T.boy) }); t.nes = t.nes.map((n, i) => turYaz(t, { ...n }, es[i])); G.nt = null; } // alanın nesnesi artık seçilen tür; eskiler kendi ölçüsüyle kalır
      doldur(t); const n = t.nes.filter(n => !n.en).length; G.mod = 'nesne'; A.taslak(); G.arac(); G.ciz(); bildir(n ? `${n} adet ${kc(t.nesne || 'nesne')} sığıyor.` : 'Bu alana hiç sığmıyor.'); },
    nvaz() { G.mod = 'nesne'; G.arac(); G.ciz(); },
    nekle() { const ad = $('#n-ad').value.trim(), s = G.nesEkle(ad, $('#n-en').value, $('#n-boy').value, $('#n-yuk').value); if (s) return bildir(s); document.activeElement?.blur?.(); G.mod = 'nesne'; G.nsec = -1; turDegis(ad); bildir(`${ad} listeye eklendi. Koyacağın yere dokun.`); },
    nlsil() { const ad = tipi().ad; ls.set('nesneler', ozel().filter(q => kc(q.ad) !== kc(ad))); G.nt = null; G.arac(); G.ciz(); bildir(`${ad} listeden silindi. Haritadakiler duruyor.`); },
    birlestir() {
      const d = D(), L = [...ka].map(i => d.hatlar.find(t => t.id === i)).filter(Boolean); if (L.length < 2) return; const cz = L.filter(t => rowsOf(t).length > 2), t = cz.find(t => !t.dis) || L[0]; let H;
      try { H = cz.length > 1 ? alanBirlestir(cz.map(NK), polygonClipping) : null; if (H && !H.length) throw 0; } catch { return bildir('Bu alanlar birleştirilemedi, hiçbir şey değişmedi.'); }
      tamSakla(); const nes = L.flatMap(q => q.nes.map(n => turYaz(t, { ...n }, nesOl(q, n)))), id = new Set(L.map(q => q.id)); t.nes = nes; t.oto = 0; delete t.acik; if (cz.length) delete t.dis;
      if (H) { delete t.kare; const k = H.length === 4 && !H[0].pr && dortgen(H); d.rows = d.rows.filter(r => !id.has(r.h)); if (k) { t.kare = k; kareYaz(t); } else H.forEach((p, i) => d.rows.push({ id: yeniId(), h: t.id, kl: '', tip: 'nokta', n: 'K' + (i + 1), x: V(p.x), y: V(p.y), ...(p.pr ? { pr: p.pr } : {}) })); } else d.rows = d.rows.filter(r => !id.has(r.h) || r.h === t.id);
      d.hatlar = d.hatlar.filter(q => q === t || !id.has(q.id)); sirala(t); G.hat = t.id; G.nsec = -1; kopBirak(); G.mod = 'adla'; A.taslak(); G.arac(); G.ciz(); },
    bosalt() { const t = aktif(); if (!t.nes.length) return; sakla2(); t.nes = []; t.oto = 0; G.nsec = -1; G.mod = 'nesne'; A.taslak(); G.arac(); G.ciz(); bildir('Nesneler kaldırıldı, alan duruyor.'); },
    nesdon() { nesAci(90); }, nesaci() { nesAci(5); },
    nessil() { const t = aktif(); if (G.nsec < 0) return; sakla2(); t.nes.splice(G.nsec, 1); t.oto = 0; G.nsec = -1; A.taslak(); G.arac(); G.ciz(); },
    kol() { if (!G.hat) return bildir('Önce bir hat seç.'); if (['alan', 'yer'].includes(aktif().tur)) return bildir('Yeni alan için hat listesinden + Yeni alan seç.'); if (!sonNokta()) return bildir('Zaten yeni koldasın. İlk noktasına dokun.'); yeniKol(); G.mod = 'ekle'; G.sec = ''; G.arac(); G.ciz(); bildir('Yeni kol. İlk noktasına dokun.'); },
    tasi() { G.mod = 'tasi'; G.arac(); },
    fekle() { if (!koor(D().k0)?.ll) return bildir('Önce haritada fotoğrafın çekildiği yere git.'); const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => i.files[0] && fotoSec(i.files[0]); i.click(); },
    fkoor() { const k = llYap(koor($('#h-fk').value)); if (!k?.ll) return bildir('Koordinat anlaşılmadı. Örnek: 32.887200, 13.191300 veya UTM'); fotoAdim(0, 0, k); },
    fbirak() { URL.revokeObjectURL(G.yf?.url); G.yf = null; G.mod = 'ekle'; G.arac(); G.ciz(); },
    fgit(q) { const o = G.foto.find(o => o.id === q.f2), k = { ll: 1, a: (o.p[0].a + o.p[1].a) / 2, b: (o.p[0].b + o.p[1].b) / 2 }; if (yok(D())) basla(k); const f = farkM(koor(D().k0), k); if (!f) return; const t = fotoOturt(koor(D().k0), o.p); G.gezdi = true; G.bak = { ...f, k: $('#h-s').getBoundingClientRect().width / (o.w * t.m) }; G.mod = 'ekle'; G.arac(); G.ciz(); },
    async fsil(q) { const o = G.foto.find(o => o.id === q.f2); G.foto = G.foto.filter(x => x !== o); G.arac(); G.ciz(); const { url, ...kayit } = o; await depo('readwrite', s => s.delete(o.id)).catch(() => {}); bildir('Fotoğraf silindi', async () => { G.foto.push(o); await depo('readwrite', s => s.put(kayit, o.id)).catch(() => {}); G.arac(); G.ciz(); }); },
    git: () => git($('#h-g').value),
    gpskoy() { const d = D(); if (!d.benVar) return bildir('Konumun henüz bulunmadı. Açık alanda biraz bekle.'); if (!G0.el && G0.hata > 30) return bildir(`GPS henüz zayıf, hata ${F(G0.hata, 0)} m. Biraz bekleyip tekrar dene.`); G.kamerayla = true; const gps = !G0.el, n = d.rows.length; if (noktaKoy(d.ben.x, d.ben.y) && gps && d.rows.length > n && aktif().tur === 'boru' && isNaN(N(d.rows.at(-1).z))) kotOlc(d.rows.at(-1).id); },
    zgps() { const p = secili(); if (p) kotOlc(p.id); },
    zyaz() { const p = secili(), v = $('#h-z').value.trim(); if (!p) return; if (v && isNaN(N(v))) return bildir('Kotu sayı olarak yaz. Örnek: 4,25'); kotYaz(p.id, v, v ? 'elle' : '', ''); G.arac(); G.ciz(); bildir(v ? `${p.n} kotu ${v} m` : p.n + ' kotu silindi'); },
    ac: () => G.ac(), kam: () => K.ac(), bitti() { ls.set('goz', D().goz); kapat(); G.form(); },
    mod(q) { if (q.m === 'grup') { G.mod = 'grup'; G.arac(); return $('#h-gr')?.focus(); } if (q.m === 'nesne' && !yerMi()) { G.hat = alanlar().at(-1)?.id || (D().hatlar.push(hatYeni('yer', 1)), D().hatlar.at(-1).id); hatSec(); } G.yf = null; G.ky = null; kopBirak(); $('#toast').hidden = true; if (['kare', 'ciz'].includes(q.m)) G.sekil = q.m; if (q.m === 'olcu' && G.mod !== 'olcu') G.don1 = G.mod; G.mod = q.m === G.mod && ['git', 'olcu'].includes(q.m) ? olcuSon(q.m) : q.m; G0.takip = false; if (q.m === 'ben') { G0.el = false; G0.takip = true; if (G0.k && koor(D().k0)?.ll) { D().ben = farkM(koor(D().k0), G0.k); D().benVar = 1; G.bak.x = D().ben.x; G.bak.y = D().ben.y; G.bak.k = Math.max(G.bak.k, 2.5); A.taslak(); } } G.sec = ''; G.nsec = -1; G.arac(); G.ciz(); if (G.mod === 'git') $('#h-g').focus(); },
    isaret() { const p = K.nokta(100); if (!p) return bildir('Artıyı yerdeki noktaya indir.'); if (p.m > 25) return bildir('Bu nokta çok uzak. Yaklaşıp tekrar dene.'); G.kamerayla = true; if (noktaKoy(p.x, p.y)) { if (K.don === null) K.don = K.sapma(); navigator.vibrate?.(40); G.ciz(); } },
    gec() { const r = D().rows.filter(q => q.h === G.hat).at(-1); if (!r) return bildir('Önce bir nokta işaretle.'); D().ben = { x: N(r.x), y: N(r.y) }; D().benVar = 1; G0.el = true; A.taslak(); G.bak.x = D().ben.x; G.bak.y = D().ben.y; G.ciz(); bildir(r.n + ' noktasının tam üstünde dur, oradan devam et.'); },
    geri() { if (yerMi() && G.ky) { G.ky = null; G.arac(); return G.ciz(); } if (yerMi()) { const q = G.gecmis.pop(), d = D(); if (!q) return bildir('Geri alınacak bir şey yok.'); kopBirak(); if (q.tam) { const j = JSON.parse(q.tam), Y1 = new Set([...j.hatlar, ...d.hatlar].filter(t => t.tur === 'yer').map(t => t.id)); d.hatlar = [...j.hatlar.filter(t => Y1.has(t.id)), ...d.hatlar.filter(t => !Y1.has(t.id))]; d.rows = [...j.rows.filter(r => Y1.has(r.h)), ...d.rows.filter(r => !Y1.has(r.h))]; G.hat = d.hatlar.some(t => t.id === q.h) ? q.h : alanlar().at(-1).id; } else if (q.sil) { d.hatlar = d.hatlar.filter(t => t.id !== q.sil); d.rows = d.rows.filter(r => r.h !== q.sil); G.hat = d.hatlar.some(t => t.id === q.h) ? q.h : d.hatlar.at(-1)?.id || ''; } else if (q.ekle) { d.hatlar.splice(q.i, 0, q.ekle); d.rows.push(...q.rows); G.hat = q.ekle.id; } else { const t = d.hatlar.find(t => t.id === q.h); if (t) { t.nes = JSON.parse(q.nes); t.oto = q.oto; t.bit = q.bit; t.aci = q.aci; if (q.tur) [t.nesne, t.en, t.boy] = q.tur; if (q.kare) t.kare = q.kare; else delete t.kare; if (q.acik) t.acik = q.acik; else delete t.acik; d.rows = [...d.rows.filter(r => r.h !== t.id), ...q.rows]; G.hat = t.id; } } G.nsec = -1; G.sec = ''; if (!['kare', 'ciz', 'sec', 'nesne', 'kop'].includes(G.mod)) G.mod = ilkMod(); A.taslak(); G.arac(); return G.ciz(); } { const q = G.nkG?.at(-1); if (q && q.d === D().id && q.son === hatRow().at(-1)?.id) { G.nkG.pop(); nkGeri(q.es); G.sec = ''; A.taslak(); G.arac(); G.ciz(); return bildir('Nokta eski yerine döndü'); } } const Y1 = new Set(alanlar().map(t => t.id)), i = D().rows.findLastIndex(r => !Y1.has(r.h)), r = D().rows[i]; if (!r) return bildir('Geri alınacak nokta yok.'); D().rows.splice(i, 1); if (D().hatlar.some(t => t.id === r.h)) G.hat = r.h; G.kol = r.kl || ''; G.sec = ''; A.taslak(); G.arac(); G.ciz(); bildir(r.n + ' geri alındı'); },
    nsil() { const p = secili(), d = D(); if (!p) return; const t = d.hatlar.find(t => t.id === p.h && t.tur === 'yer'); if (t) { if (rowsOf(t).filter(r => r.pr === p.pr).length < 4) return bildir('Alanın en az 3 köşesi olmalı. Tümünü silmek için Alanı sil’e bas.'); tamSakla(); delete t.kare; d.rows = d.rows.filter(r => r !== p); G.sec = ''; A.taslak(); G.arac(); G.ciz(); return bildir('Köşe silindi. Geri al ile dönebilirsin.'); } const eski = d.rows; d.rows = d.rows.filter(r => r.x !== p.x || r.y !== p.y); G.sec = ''; A.taslak(); G.arac(); G.ciz(); bildir(p.n + ' silindi', () => { d.rows = eski; A.taslak(); G.arac(); G.ciz(); }); },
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
  G.yeni = sistem => { const S1 = SIS[sistem] || SIS.pis, t = sistem === 'yer' ? hatYeni('yer', 1) : hatYeni('ana', 1, S1); G.hat = t.id; G.kol = ''; return { sistem: SIS[sistem] ? sistem : 'pis', ad: '', k0: '', goz: ls.get('goz', '1,50'), pus: '0', ben: { x: 0, y: 0 }, benVar: 0, hatlar: [t], rows: [], men: '1,80', mder: '1,80', mdis: '1,20', mtab: '15', kabar: '25', artik: 'evet', yedek: '', fiyat: {} }; };
  const gir = (l, v, at, s, w) => `<label class="${w ? 'w' : ''}">${h(l)}<input value="${h(v)}" ${at} ${s ? 'inputmode="decimal"' : 'maxlength="120"'} autocomplete="off"></label>`;
  G.form = () => {
    if (G.grKim !== D()?.id) { G.grSec = null; G.grKim = D()?.id; }
    const d = D(), var1 = A.bul(d.id), fl = ls.get('fiyat', {}), r = guzHesap(d); r.kesif.forEach(q => { if (d.fiyat[q.k] === undefined && fl[q.k]) d.fiyat[q.k] = fl[q.k]; });
    $('#ana').innerHTML = A.serit() + `<div class="head"><h2>${SIS[d.sistem]?.ad || 'Güzergâh ve keşif'}</h2><button class="txt" data-a="vazgec">Geri</button></div>${A.demo || !A.benimMi(d) ? '' : '<p class="dim">Çizim kendiliğinden kaydedilir.</p>'}<div class="form">${gir('Ad', d.ad, 'id="f-b-ad" data-f="ad" placeholder="Örn. Sahil yolu 1. kısım"', 0, 1)}</div>
    <div id="g-on" style="margin-top:14px"></div><div class="acts" style="margin-top:10px"><button class="main" data-g="ac">${d.rows.length ? 'Haritada çizmeye devam et' : 'Haritayı aç ve çiz'}</button>${d.rows.length || d.hatlar.some(t => t.nes?.length) ? '<button data-g="uc">3 boyutlu gör</button>' : ''}</div>
    ${d.rows.length || d.hatlar.some(t => t.nes?.length) ? `<section class="sec"><h2>Görsel olarak indir</h2><p class="dim" style="margin-top:6px">Çizimin uydu haritasının üstünde, tek resim olarak hazırlanır.</p><div class="acts"><button data-g="gorsel" data-v="tum">Çizimin tümü</button><button data-g="gorsel" data-v="son">Son baktığım yer</button></div><div id="g-gi"></div></section>` : ''}
    ${d.sistem === 'yer' ? `<section class="sec"><h2>Alanlar</h2><div id="g-al">${alanTablo(d, r)}</div></section>` : ''}
    <section class="sec"><h2>Malzeme keşfi</h2><div id="g-kes"></div></section>
    ${d.hatlar.some(t => t.tur === 'boru') && d.rows.length ? `<section class="sec"><h2>Kot ve eğim</h2><p class="dim" style="margin-top:6px">Ana hat, çizdiğin yönde akar. Zemin kotlarını yazınca akar kot ve hendek derinliği çıkar.</p>${A.defter().length ? `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-top:12px"><label for="kd">Kot defterinden al<select id="kd">${A.defter().map(k => `<option value="${h(k.id)}">${h(k.ad)}</option>`).join('')}</select></label><button data-g="defter">Al</button></div>` : ''}<div id="g-ke"></div></section>` : ''}
    <section class="sec"><h2>Hatlar</h2>${d.hatlar.map((t, i) => { const o = r.hatlar[i]; return `<details><summary>${h(t.ad)}, ${isNaN(o.A) ? F(o.L, 1) + ' m' : F(o.A, 1) + ' m²'}${sinif(t) === 'tali' ? `, ${o.kol.length} kol` : ''}${o.nes ? `, ${o.nes.length} adet` : ''}</summary><div class="form">${ALAN[t.tur].map(([k, l, s, op]) => op ? `<label>${l}<select data-hi="${i}" data-hk="${k}">${op.map(([a, b]) => `<option value="${a}"${t[k] === a ? ' selected' : ''}>${b}</option>`).join('')}</select></label>` : gir(l, t[k], `data-hi="${i}" data-hk="${k}"`, s)).join('')}</div><div class="acts">${t.tur === 'boru' ? `<button data-g="boruya" data-h="${h(t.id)}">Kotlarla hassas metraj yap</button>${sinif(t) === 'ana' ? `<button data-g="ters" data-h="${h(t.id)}">Akış yönünü çevir</button>` : ''}` : ''}<button class="red" data-g="hsil" data-h="${h(t.id)}">Hattı sil</button></div></details>`; }).join('') || '<p class="dim" style="margin-top:10px">Hatları haritada eklersin.</p>'}
    ${!d.hatlar.some(t => t.tur === 'boru') ? '' : `<details><summary>Boru adedi hesabı</summary><div class="form"><label>Artan parçalar kullanılsın mı?<select data-gs="artik"><option value="evet">Evet, sığan yerde</option><option value="hayir"${d.artik === 'hayir' ? ' selected' : ''}>Hayır, hep yeni boru</option></select></label>${gir('Yedek boru (%)', d.yedek || '', 'data-gs="yedek" placeholder="0"', 1)}</div></details>
    <details><summary>Menhol ölçüleri</summary><div class="form">${gir('Çukur eni (m)', d.men, 'data-f="men"', 1)}${gir('Çukur derinliği (m)', d.mder, 'data-f="mder"', 1)}${gir('Menhol dış çapı (m)', d.mdis, 'data-f="mdis"', 1)}${gir('Taban betonu (cm)', d.mtab, 'data-f="mtab"', 1)}${gir('Toprak kabarması (%)', d.kabar, 'data-f="kabar"', 1)}</div></details>
    `}<details id="g-nd"><summary>Noktalar ve koordinat</summary><div class="form">${gir('Başlangıcın koordinatı (boş kalabilir)', d.k0, 'data-f="k0" placeholder="32.887200, 13.191300 veya UTM"', 0, 1)}${gir('Telefonun yerden yüksekliği (m)', d.goz, 'data-f="goz"', 1)}${gir('Pusula düzeltmesi (derece)', d.pus, 'data-f="pus"', 1)}</div><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-top:14px"><label for="kp">Koordinattan nokta ekle<input id="kp" autocomplete="off" placeholder="Yapıştır veya yaz"></label><button data-g="koor">Ekle</button></div><div class="list" id="g-n"></div></details></section>
    <p class="cut" id="hata" role="alert" style="margin-top:12px"></p><div class="acts">${A.benimMi(d) ? '<button class="main" data-a="kaydet">Kaydet ve kapat</button>' : ''}<button data-a="tablo">Keşfi kopyala</button>${A.down ? '<button data-a="excel">Excel için indir</button>' : ''}${A.degisti(d) ? '<button data-a="ilkHal">Açtığım hâle döndür</button>' : ''}${var1 && A.benimMi(d) ? '<button class="red" data-a="sil">Sil</button>' : ''}</div>`;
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
    e.innerHTML = r.kesif.length ? (r.ozet.ana + r.ozet.tali ? `<div class="figs"><div><div class="big">${F(r.ozet.ana, 1)}</div><span class="dim">m ana hat</span></div><div><div class="big">${F(r.ozet.tali, 1)}</div><span class="dim">m tali hat</span></div><div><div class="big">${r.ozet.kol}</div><span class="dim">tali bağlantı</span></div></div>` : '') + r.kesif.map(q => (q.grup !== g ? `<h3 style="margin:18px 0 6px">${g = q.grup}</h3>` : '') + `<div class="kes"><b>${h(q.ad)}${q.m ? `<br><span class="dim" style="font-weight:400">Metraj ${F(q.m, 1)} m, artan ${F(q.artan, 1)} m</span>` : ''}</b><span>${mikYaz(q)}</span><input inputmode="decimal" data-fk="${h(q.k)}" value="${h(d.fiyat[q.k] ?? '')}" placeholder="Fiyat" aria-label="${h(q.ad)} birim fiyatı"><span class="dim">${q.tut ? F(q.tut, 0) + ' ' + h(A.para) : ''}</span></div>`).join('') + `<div id="g-top">${top(r)}</div>` + r.hatlar.filter(o => o.adet).map(o => `<p class="dim" style="margin-top:8px">${h(o.t.ad)}: ${o.adet} makara</p>`).join('') + A.uyar(r.uyari) : '<p class="dim" style="margin-top:10px">Haritada çizdikçe liste burada çıkar.</p>';
    $('#g-n').innerHTML = r.nok.map(p => `<div class="it"><b>${h(p.n)}</b><span class="r">${TIP[p.tip]}</span><span class="dim">${r.k0 ? koorYaz(yerKoor(r.k0, p.x, p.y)) : `Doğuya ${F(p.x)} m, kuzeye ${F(p.y)} m`}</span></div>`).join(''); kotYazi(r); G.onizle();
  };
  G.girdi = t => {
    const s = t.dataset, d = D();
    if (t.id === 'g-giz') { if (t.checked) d.alanGizle = 1; else delete d.alanGizle; A.taslak(); alYaz(); return true; }
    if (s.grs) { if (t.checked) G.grSec?.add(s.grs); else G.grSec?.delete(s.grs); return true; }
    if (s.fk) { d.fiyat[s.fk] = t.value; const f = ls.get('fiyat', {}); f[s.fk] = t.value; if (!A.demo) ls.set('fiyat', f); A.taslak(); const r = guzHesap(d), q = r.kesif.find(q => q.k === s.fk); t.nextElementSibling.textContent = q?.tut ? F(q.tut, 0) + ' ' + A.para : ''; $('#g-top').innerHTML = top(r); return true; }
    if (s.zx) { const v = t.value.trim(); kotYaz(s.zx, v, v ? 'elle' : '', ''); G.tazele(); return true; }
    if (s.gs) { d[s.gs] = t.value; A.taslak(); G.tazele(); return true; }
    if (s.kr) { const q = aktif(), k = q?.kare, v = N(t.value); if (!k || isNaN(v) || (s.kr !== 'a' && v < .5)) return true; if (s.kr === 'a') k.a = v; else { const c = kose(k, k.en, k.boy)[0]; k[s.kr] = v; const y = kose(k, k.en, k.boy)[0]; k.x += c.x - y.x; k.y += c.y - y.y; } kareYaz(q); if (q.oto) doldur(q); A.taslak(); G.ciz(); const o = guzHesap(d).hatlar.find(o => o.t === q); if ($('#h-olc')) $('#h-olc').textContent = alanOzet(o); return true; }
    if (t.id === 'h-nt') { turDegis(t.value); return true; }
    if (['n-ad', 'n-en', 'n-boy', 'n-yuk', 'h-gr', 'g-grad'].includes(t.id)) return true;
    if (s.yuk) { const v = N(t.value); if (yukTam(v)) nesSakla({ ...tipi(), yuk: v }); return true; }
    if (s.nt) { const v = N(t.value), q = aktif(), e = { ...G.nt }; if (!(v > 0)) return true; G.nt[s.nt] = v; q.nes.forEach(n => { if (n.ad === e.ad && n.en === e.en && n.boy === e.boy) { n.en = G.nt.en; n.boy = G.nt.boy; } }); nesSakla(G.nt); A.taslak(); G.tazele(); $('#h-o').textContent = olcuAd(q); G.ciz(); return true; }
    if (s.hk) { const q = d.hatlar[s.hi]; q[s.hk] = t.value; if (q.tur === 'yer' && (s.hk === 'en' || s.hk === 'boy') && N(q.en) > 0 && N(q.boy) > 0) nesSakla(nesOl(q, {})); if (s.hk === 'ara') q.bit = 0; if (q.tur === 'yer' && q.oto && s.hk !== 'ad' && s.hk !== 'nesne') doldur(q); A.taslak(); G.tazele(); if ($('#kam')) { $('#h-o').textContent = olcuAd(aktif()); if (s.hk === 'cap') document.querySelectorAll('.cip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === t.value)); G.ciz(); if (s.hk === 'ad') { const e = $('#h-h')?.selectedOptions[0]; if (e) e.textContent = t.value; } } return true; }
    return false;
  };
  G.sonuc = d => {
    const r = guzHesap(d), L = r.hatlar.reduce((s, o) => s + (['alan', 'yer'].includes(o.t.tur) ? 0 : o.L), 0);
    return { oz: d.sistem === 'yer' ? r.hatlar.reduce((s, o) => s + (o.nes?.length || 0), 0) + ' adet' : F(L, 0) + ' m, ' + (r.say.menhol || 0) + ' menhol', html: '', out: [], tab: [['Malzeme', 'Metraj m', 'Miktar', 'Birim', 'Birim fiyat ' + A.para, 'Tutar ' + A.para], ...r.kesif.map(q => [q.ad, q.m ?? (q.bir === 'm' ? q.mik : ''), q.mik, q.bir, N(d.fiyat[q.k]), q.tut ?? NaN]), ['Toplam', '', '', '', '', r.tutar], ['Ana hat m', r.ozet.ana], ['Tali hat m', r.ozet.tali], ['Tali bağlantı', r.ozet.kol], ...(r.hatlar.some(o => o.nes) ? [[], ['Alan', 'En m', 'Boy m', 'Alan m²', 'Nesne', 'Adet'], ...r.hatlar.filter(o => o.nes).flatMap(o => (o.tur.size ? [...o.tur] : [['', 0]]).map(([ad, n], i) => i ? ['', '', '', '', ad, n] : [o.t.ad, o.t.kare?.en ?? '', o.t.kare?.boy ?? '', o.A, ad, n]))] : []), [], ['Hat', 'Nokta', 'Tür', 'Önceki noktaya m', 'Doğuya m', 'Kuzeye m', 'Zemin kotu', 'Kot kaynağı', 'Akar kotu', 'Hendek m', 'Koordinat', 'UTM dilimi', 'UTM doğu', 'UTM kuzey'], ...r.hatlar.flatMap(o => o.p.map(p => { const k = yerKoor(r.k0, p.x, p.y), u = k?.ll ? utm(k.a, k.b) : null; return [o.t.ad, p.n, TIP[p.tip], p.l ?? '', p.x, p.y, p.z ?? '', p.gps ? 'GPS' : isNaN(p.z ?? NaN) ? '' : p.tah ? 'aradan' : 'ölçü', p.ak ?? '', p.h ?? '', koorYaz(k), u?.z || '', u ? u.E : '', u ? u.N : '']; }))] };
  };
  G.ornek = () => {
    const d = G.yeni(), a = { ...d.hatlar[0], ad: 'Ana hat' }, t = { ...hatYeni('tali', 1), ad: 'Bina bağlantıları' }, c = { ...hatYeni('kablo', 1), ad: 'Aydınlatma kablosu', koruma: '1' }, m = (t, l, kl = '') => l.map(([n, tip, x, y, z]) => ({ id: yeniId(), h: t.id, kl, n, tip, x: V(x), y: V(y), z: z ? V(z, 2) : '', zk: z ? 'elle' : '', ze: '' }));
    return { ...d, ad: 'Bina gideri, 1. kısım', k0: '32.8872000, 13.1905000', hatlar: [a, t, c], rows: [...m(a, [['M1', 'menhol', 0, 0, 6.4], ['M2', 'menhol', 44, 0, 6.22], ['M3', 'menhol', 90, 0, 5.95], ['T1', 'toplama', 128, 20, 5.7]]), ...[12, 24, 36, 56, 68, 80].flatMap((x, i) => m(t, [['B' + (i + 1), 'bina', x, i % 2 ? -5 : 5, 6.5 - x * .005], ['Ç' + (i + 1), 'catal', x, 0]], 'k' + i)), ...m(c, [['P1', 'pano', 6, 14], ['D1', 'direk', 38, 16], ['D2', 'direk', 76, 18], ['D3', 'direk', 112, 32]])], fiyat: { 'PVC Ø200 boru, 6 m boy|adet': '95', 'PVC Ø160 boru, 6 m boy|adet': '60', 'Menhol|adet': '850', 'Kazı|m³': '12' } };
  };
  return G;
}
