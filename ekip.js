// Ekip: ortak çizimler şifrelenip birkaç açık Nostr aktarıcısında durur; hesap ve kurulum yoktur. Çözecek anahtar yalnız telefonlarda ve gönderilen linktedir.
// Her çizimin katmanları ayrı yazılır: ana müdürün, su / elk / guc birimlerin. Her katmanın imzası ayrıdır, birim yalnız kendi katmanını değiştirebilir.
const BIRIMLER = {
  su: { ad: 'Su Tesisatı', kisa: 'Su', rk: '#1763a6', nes: ['Su deposu', 'Manhole', 'Hidrofor'], nok: ['nokta', 'menhol', 'toplama', 'bina', 'catal', 'vana'],
    hat: [['pa', 'Pis su hattı', 'ana', 'pis', '#7a4a1e'], ['pt', 'Pis su bağlantısı', 'tali', 'pis', '#a5713f'], ['ta', 'Temiz su hattı', 'ana', 'temiz', '#1763a6'], ['tt', 'Temiz su bağlantısı', 'tali', 'temiz', '#3f95dd'], ['ya', 'Yağmur suyu hattı', 'ana', 'yagmur', '#0a7f7a'], ['yt', 'Yağmur bağlantısı', 'tali', 'yagmur', '#2fb3a8']] },
  elk: { ad: 'Elektrik', kisa: 'Elektrik', rk: '#c8201a', nes: ['Trafo', 'Arazi panosu', 'Aydınlatma direği', 'Handhole', 'Ek kutusu'], nok: ['nokta', 'pano', 'ek', 'handhole', 'direk'], hat: [['ka', 'Kablo hattı', 'kablo', '', '#c8201a'], ['kk', 'Kablo kanalı', 'kanal', '', '#8a1c6a']] },
  guc: { ad: 'Güç Kaynakları', kisa: 'Güç', rk: '#b35c00', nes: ['Jeneratör', 'Yakıt tankı', 'Transfer panosu'], nok: ['nokta', 'pano', 'ek', 'handhole'], hat: [['jk', 'Jeneratör kablosu', 'kablo', '', '#b35c00'], ['kk', 'Kablo kanalı', 'kanal', '', '#8a1c6a']] }
};
// ---- karşılaştırma ve birleştirme (saf hesap) ----
const EKH = (() => {
  const sir = v => Array.isArray(v) ? '[' + v.map(x => sir(x === undefined ? null : x)).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + sir(v[k])).join() + '}' : JSON.stringify(v ?? null);
  const oz = v => { const s = typeof v === 'string' ? v : sir(v); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  // telefona özel alanlar gönderilmez: GPS yeri, göz yüksekliği, birim fiyatlar, kimin kaydı olduğu
  const YEREL = ['goz', 'pus', 'ben', 'benVar', 'fiyat', 'alanGizle', 'by', 'who', 't'], sayi = v => parseFloat(String(v).replace(',', '.'));
  const temiz = d => { const y = { ...d }; YEREL.forEach(k => delete y[k]); return y; };
  const bol = d => { const { hatlar, rows, ...m } = temiz(d), R = new Map(hatlar.map(t => [t.id, []])); rows.forEach(r => R.get(r.h)?.push(r)); return { m, H: new Map(hatlar.map(t => [t.id, { t, r: R.get(t.id) }])) }; };
  const boy = l => { const son = new Map(); let L = 0; for (const r of l) { const k = r.kl || '', o = son.get(k), x = sayi(r.x), y = sayi(r.y); if (o) L += Math.hypot(x - o[0], y - o[1]); son.set(k, [x, y]); } return +L.toFixed(1); };
  const ozet = d => { const { m, H } = bol(d), h = {}; for (const [id, q] of H) { const n = {}; (q.t.nes || []).forEach(w => { const a = w.ad || q.t.nesne || 'Nesne'; n[a] = (n[a] || 0) + 1; }); const gx = new Set(); q.r.forEach(r => { const k = r.x + '|' + r.y; if (r.nesne && !gx.has(k)) { gx.add(k); n[r.nesne] = (n[r.nesne] || 0) + 1; } }); h[id] = [oz(q), q.t.ad, q.t.tur === 'yer' ? 0 : boy(q.r), n, q.r.length, ...(q.t.nes?.length ? [q.t.nes.map(w => oz(w).slice(-6))] : [])]; } return { m: oz(m), h }; };
  const ayni = (a, b) => !!a && !!b && a.m === b.m && Object.keys(a.h).length === Object.keys(b.h).length && Object.keys(a.h).every(k => a.h[k][0] === b.h[k]?.[0]);
  // iki hâl arasındaki farkın okunur listesi: [yazı, hat]
  const m1 = v => String(+v.toFixed(1)).replace('.', ',') + ' m';
  function fark(a, b) {
    const Y = [], T = new Map(); a ||= { h: {} }; // nesneler tür tür, bütün hatların toplamı üzerinden sayılır
    const say = (id, x = {}, y = {}) => { let v = 0; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { const f = (y[k] || 0) - (x[k] || 0); if (f) { v = 1; const e = T.get(k) || [0, '']; T.set(k, [e[0] + f, f > 0 ? id : e[1]]); } } return v; };
    for (const [id, q] of Object.entries(b.h)) { const e = a.h[id]; if (e?.[0] === q[0]) continue; const v = say(id, e?.[3], q[3]); if (!e) { if (q[2] || (!v && q[4])) Y.push([`${q[1]} eklendi` + (q[2] ? ', ' + m1(q[2]) : ''), id]); } else if (e[2] !== q[2]) Y.push([e[2] ? `${q[1]}: ${m1(e[2])} yerine ${m1(q[2])}` : `${q[1]} çizildi, ${m1(q[2])}`, id]); else if (!v) Y.push([e[1] !== q[1] ? `${e[1]} adı ${q[1]} oldu` : `${q[1]} düzenlendi`, id]); }
    for (const [id, e] of Object.entries(a.h)) if (!b.h[id]) { const v = say('', e[3], {}); if (e[2] || !v) Y.push([`${e[1]} silindi`, '']); }
    return [...[...T].filter(([, q]) => q[0]).map(([k, q]) => [`${Math.abs(q[0])} ${k} ${q[0] > 0 ? 'eklendi' : 'silindi'}`, q[0] > 0 ? q[1] : '']), ...Y]; }
  // üçlü birleştirme: t0 son ortak hâlin özeti. Yalnız bir tarafta değişen o taraftan, ikisinde de değişen yeni olandan alınır; silinen, öbür tarafta değiştiyse kalır
  // aynı listeye iki taraf da nesne koyduysa ikisininki de kalır, silinen silinir
  const nesBir = (a, b, t) => { if (!a.t.nes || !b.t.nes) return yeni1(a, b, t); const T = new Set(t?.[5] || []), k = w => oz(w).slice(-6), B1 = new Set(b.t.nes.map(k)), A1 = new Set(a.t.nes.map(k)), g = yeni1(a, b, t); return { ...g, t: { ...g.t, nes: [...b.t.nes.filter(w => A1.has(k(w)) || !T.has(k(w))), ...a.t.nes.filter(w => !B1.has(k(w)) && !T.has(k(w)))] } }; }; let yy = false; const yeni1 = (a, b) => yy ? a : b;
  function birlestir(ye, uz, t0, yeniYerel) { yy = yeniYerel;
    const A = bol(ye), B = bol(uz), T = t0?.h || {}, H = [], al = q => { H.push(q); };
    for (const id of new Set([...B.H.keys(), ...A.H.keys()])) { const a = A.H.get(id), b = B.H.get(id), t = T[id]?.[0], oa = a && oz(a), ob = b && oz(b); if (oa === ob) al(a); else if (a && b) al(oa === t ? b : ob === t ? a : nesBir(a, b, T[id])); else if (a ? oa !== t : ob !== t) al(a || b); }
    const ma = oz(A.m), m = ma === t0?.m || (oz(B.m) !== t0?.m && !yeniYerel) ? B.m : A.m, ek = {}; YEREL.forEach(k => { if (ye[k] !== undefined) ek[k] = ye[k]; });
    return JSON.parse(JSON.stringify({ ...m, ...ek, hatlar: H.map(q => q.t), rows: H.flatMap(q => q.r) }));
  }
  const b64 = b => { let y = ''; for (let i = 0; i < b.length; i += 8192) y += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(y); }, coz64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), hx = b => [...b].map(v => v.toString(16).padStart(2, '0')).join(''), xh = s => Uint8Array.from(s.match(/../g) || [], v => parseInt(v, 16));
  const KAT = ['ana', 'su', 'elk', 'guc'];
  // link: birim harfi + şifre anahtarı + dört katmanın açık imza anahtarı + birimin gizli imza anahtarı, noktadan sonra açılacak çizim
  const link = (o, b, id) => 'p=' + b[0] + b64(Uint8Array.from([...xh(o.enc), ...KAT.flatMap(k => [...xh(o.pub[k])]), ...xh(o.sec[b])])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.' + id;
  function linkOku(h) { const m = /[#&]p=([seg])([\w-]{235,236})\.([\w-]*)/.exec(h); if (!m) return null; try { const v = coz64(m[2].replace(/-/g, '+').replace(/_/g, '/')); if (v.length !== 176) return null; const p = i => hx(v.subarray(16 + i * 32, 48 + i * 32)), b = { s: 'su', e: 'elk', g: 'guc' }[m[1]]; return { enc: hx(v.subarray(0, 16)), pub: { ana: p(0), su: p(1), elk: p(2), guc: p(3) }, sec: { [b]: p(4) }, b, id: m[3] }; } catch { return null; } }
  return { oz, ozet, ayni, fark, birlestir, temiz, link, linkOku, b64, coz64, hx, xh, KAT };
})();
// ---- eşitleme ----
const AKTARICI = ['wss://relay.damus.io', 'wss://nos.lol', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://offchain.pub', 'wss://nostr.oxtr.dev'];
// A: { ls, ayar(): {enc,pub,sec}, birim, kim(), cihaz, belgeler(): gönderilecek kayıtlar, bul(id), al(kayıt), kapandi(id), mesgul(), proje(kayıt), projeAl(id), nesneler(), nesAl(liste, hepsi), oldu(değişenler), durum() }
function Ekip(A) {
  const { hx, xh, b64, coz64 } = EKH, E = A.ls.get('es2', { dosya: {}, sil: [] }), sakla = () => A.ls.set('es2', E), sh = SECP.schnorr, YZ = new TextEncoder(), OK1 = new TextDecoder(), sha = async b => new Uint8Array(await crypto.subtle.digest('SHA-256', typeof b === 'string' ? YZ.encode(b) : b)), bekle1 = ms => new Promise(k => setTimeout(k, ms));
  let hata = '', son = 0, calis = null, tekrar = false, ilkBag = 0, sifre = null, sifreK = ''; const W = new Map(), gelen = [], gordu = new Set(), parca = new Map(), cevap = new Map(), paket = new Map();
  const yol = d => `cizim/${d.ana || d.id}/${d.bm || 'ana'}.json`, kat = p => p.split('/')[2].replace('.json', ''), rev = () => hx(crypto.getRandomValues(new Uint8Array(4)));
  async function anahtar() { const a = A.ayar(); if (sifreK !== a.enc) { sifre = await crypto.subtle.importKey('raw', xh(a.enc), 'AES-GCM', false, ['encrypt', 'decrypt']); sifreK = a.enc; } return sifre; }
  const akis = async (b, t) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
  async function kapat1(o) { let b = YZ.encode(JSON.stringify(o)), f = 0; if (globalThis.CompressionStream) try { b = await akis(b, new CompressionStream('gzip')); f = 1; } catch {} const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await anahtar(), b)), y = new Uint8Array(13 + c.length); y[0] = f; y.set(iv, 1); y.set(c, 13); return b64(y); }
  async function ac1(s) { const y = coz64(s); let b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: y.subarray(1, 13) }, await anahtar(), y.subarray(13))); if (y[0]) b = await akis(b, new DecompressionStream('gzip')); return JSON.parse(OK1.decode(b)); }
  // ---- aktarıcılar: hepsine yazılır, hepsinden dinlenir; biri kapansa öbürleri taşır ----
  function bagla() {
    const a = A.ayar(); if (!a || !globalThis.WebSocket) return; ilkBag ||= Date.now();
    for (const u of AKTARICI) { const e = W.get(u); if (e && (e.w.readyState < 2 || Date.now() < e.son)) continue; let w; try { w = new WebSocket(u); } catch { continue; } const o = { w, u, hazir: false, var1: new Map(), t: Date.now(), n: e?.n || 0, son: 0 }; W.set(u, o); const kop = () => { if (W.get(u) !== o) return; o.hazir = false; o.n++; o.son = Date.now() + Math.min(60000, 1500 * 2 ** Math.min(o.n, 6)); A.durum(); };
      w.onopen = () => w.send(JSON.stringify(['REQ', 'c', { kinds: [30078], authors: EKH.KAT.map(k => a.pub[k]) }])); w.onclose = w.onerror = kop;
      w.onmessage = q => { let m; o.t = Date.now(); try { m = JSON.parse(q.data); } catch { return; } if (m[0] === 'EVENT') olay(m[2], o); else if (m[0] === 'OK') cevap.get(m[1])?.(!!m[2], m[3], u); else if (m[0] === 'EOSE' && m[1] === 'c') { o.n = 0; sira = sira.then(() => { o.hazir = true; o.ta = Date.now(); eksik(o); esitle(); }); } else if (m[0] === 'CLOSED' && m[1] === 'c') { o.son = Date.now() + 30000; w.close(); } }; }
  }
  const hazirlar = () => [...W.values()].filter(o => o.hazir && o.w.readyState === 1); let sira = Promise.resolve();
  const olay = (v, o) => { if (!v || typeof v.id !== 'string') return; sira = sira.then(() => olay1(v, o)).catch(() => {}); };
  async function olay1(v, o) {
    const a = A.ayar(); if (!a) return; const k = EKH.KAT.find(k => a.pub[k] === v.pubkey); if (!k) return; const dd = v.tags?.find(t => t[0] === 'd')?.[1] || ''; o.var1.set(dd, Math.max(v.created_at, o.var1.get(dd) || 0)); if (gordu.has(v.id)) return;
    const id = await sha(JSON.stringify([0, v.pubkey, v.created_at, v.kind, v.tags, v.content])); if (hx(id) !== v.id || !await sh.verifyAsync(xh(v.sig), id, xh(v.pubkey))) return; gordu.add(v.id); let f; try { f = await ac1(v.content); } catch { return; }
    if (!/^cizim\/[\w-]+\/(ana|su|elk|guc)\.json$/.test(f.p) || kat(f.p) !== k) return; // birim başkasının katmanını yazamaz
    const e = parca.get(f.p + f.rev) || { n: f.n, s: [], ts: v.created_at }; e.s[f.i] = f.s; parca.set(f.p + f.rev, e); if (e.s.filter(x => x !== undefined).length < e.n) return; parca.delete(f.p + f.rev); let y; try { y = JSON.parse(e.s.join('')); } catch { return; } gelen.push({ p: f.p, rev: f.rev, ts: e.ts, f: y }); if (o.hazir) { clearTimeout(tg); tg = setTimeout(() => esitle(), 150); }
  } let tg;
  // ---- gelen katmanı içeri alma ----
  function isle({ p, rev: r, ts, f }) {
    const [, id, b0] = p.split('/'), b = b0.replace('.json', ''), e = E.dosya[p], bend = !A.birim || b === A.birim; if (e && (e.rev === r || e.soy?.includes(r))) return false; const soyum = !e?.rev || (f.soy || []).includes(e.rev); if (e && !soyum && ts < e.ts - 120) return false;
    const yeni = !e || ts >= e.ts, ust = { rev: yeni ? r : e.rev, ts: Math.max(ts, e?.ts || 0), soy: [...new Set([...(f.soy || []), ...(e?.soy || []), ...(yeni ? e?.rev ? [e.rev] : [] : [r])])].slice(-60) };
    if (f.sil) { if (!yeni) return false; E.dosya[p] = { ...ust, sil: 1 }; sakla(); if (b === 'ana') A.kapandi(id); return true; }
    const d = f.doc; if (!d || d.id !== (b === 'ana' ? id : id + '-' + b) || !Array.isArray(d.hatlar) || !Array.isArray(d.rows)) return false; if (b === 'ana' && E.sil.includes(id)) return false;
    if (Array.isArray(f.nes)) A.nesAl(f.nes, !!A.birim && b === 'ana'); if (f.proje) A.proje(f.proje); const y = A.bul(d.id);
    // öbür telefon benim son hâlimi görmeden yazdıysa, karşılaştırma benim göndermemden önceki hâle göre yapılır
    const v = y && bend ? EKH.birlestir(y, d, soyum ? e?.oz : e.oz0, y.t > f.t) : { goz: '1,50', pus: '0', ben: { x: 0, y: 0 }, benVar: 0, fiyat: {}, ...(y ? { goz: y.goz, pus: y.pus, ben: y.ben, benVar: y.benVar } : {}), ...d }, ayni = y && EKH.ayni(EKH.ozet(y), EKH.ozet(v));
    if (!ayni && !A.al({ ...v, k: 'isaret', by: y?.by || f.k || '', who: f.who || '', t: Math.max(f.t || 0, ayni ? 0 : y?.t || 0) || Date.now() })) return false;
    const M = new Map([...(e?.gun || []), ...(f.gun || [])].map(q => [q.t + '|' + q.k, q])); E.dosya[p] = { ...ust, oz: yeni ? EKH.ozet(d) : e.oz, ...(e?.g ? { g: e.g } : {}), gun: [...M.values()].sort((a, b) => a.t - b.t).slice(-150), t: Math.max(f.t || 0, e?.t || 0), who: yeni ? f.who : e.who, k: f.k }; sakla(); return !ayni || !e;
  }
  // ---- gönderme ----
  async function paketle(p, f, r, ts) {
    const a = A.ayar(), k = kat(p), sec = xh(a.sec[k]), s = JSON.stringify(f), P = []; for (let i = 0; i < s.length || !i; i += 60000) P.push(s.slice(i, i + 60000)); const L = [];
    for (let i = 0; i < P.length; i++) { const dd = hx((await sha(a.enc + p + '#' + i)).subarray(0, 12)), v = { pubkey: a.pub[k], created_at: ts, kind: 30078, tags: [['d', dd]], content: await kapat1({ p, rev: r, i, n: P.length, s: P[i] }) }, id = await sha(JSON.stringify([0, v.pubkey, v.created_at, v.kind, v.tags, v.content])); L.push({ id: hx(id), ...v, sig: hx(await sh.signAsync(id, sec)) }); } return L;
  }
  const yolla = (L, l) => Promise.all(L.map(v => new Promise(ok => { let n = 0; const bit = k => { clearTimeout(z); cevap.delete(v.id); ok(k); }, z = setTimeout(() => bit(false), 12000); gordu.add(v.id); cevap.set(v.id, (k, _m, u) => { const o = W.get(u); if (k) { o?.var1.set(v.tags[0][1], v.created_at); bit(true); } else if (++n >= l.length) bit(false); }); l.forEach(o => { try { o.w.send(JSON.stringify(['EVENT', v])); } catch {} }); }))).then(l => l.every(Boolean));
  async function koy(p, f, ek) { const e = E.dosya[p] || {}, r = rev(), ts = Math.max(Math.floor(Date.now() / 1000), (e.ts || 0) + 1), soy = [...(e.soy || []), ...(e.rev ? [e.rev] : [])].slice(-60), L = await paketle(p, { ...f, soy }, r, ts), l = hazirlar(); if (!l.length || !await yolla(L, l)) throw Error('gitmedi'); paket.set(p, L); E.dosya[p] = { ...e, rev: r, ts, soy, oz0: e.oz, ...ek, g: Date.now() }; sakla(); }
  const icerik = (d, gun) => ({ v: 2, t: d.t, who: A.kim(), k: A.cihaz, gun, nes: A.nesneler(), ...(d.bm ? {} : { proje: A.projeAl(d.p) }), doc: EKH.temiz(d) });
  async function gonder(acil) {
    let bek = 0; for (const id of [...E.sil]) { const p = `cizim/${id}/ana.json`; if (E.dosya[p]?.rev && !E.dosya[p].sil) await koy(p, { v: 2, sil: 1, t: Date.now() }, { sil: 1, oz: undefined }); E.sil = E.sil.filter(q => q !== id); sakla(); }
    for (const d of A.belgeler()) { const p = yol(d), e = E.dosya[p], o = EKH.ozet(d); if (e && !e.sil && EKH.ayni(e.oz, o)) continue; const m = EKH.fark(e?.oz, o); if (d.bm && !e?.oz && !m.length) continue; if (!acil && e?.g && Date.now() - e.g < 8000) { bek++; continue; } const gun = [...(e?.gun || []), ...(m.length ? [{ t: Date.now(), w: A.kim(), k: A.cihaz, m: m.slice(0, 25) }] : [])].slice(-150); await koy(p, icerik(d, gun), { oz: o, gun, t: d.t, who: A.kim(), k: A.cihaz, sil: undefined }); }
    if (bek) { clearTimeout(tz); tz = setTimeout(() => esitle(), 6000); }
  }
  // yeni bağlanan aktarıcıda bizim yazdığımızın son hâli yoksa ona da verilir
  async function eksik(o) { const a = A.ayar(); if (!a) return; for (const d of A.belgeler()) { const p = yol(d), e = E.dosya[p]; if (!e?.rev || e.sil || !a.sec[kat(p)] || !EKH.ayni(e.oz, EKH.ozet(d))) continue; try { const dd = hx((await sha(a.enc + p + '#0')).subarray(0, 12)); if ((o.var1.get(dd) || 0) >= e.ts) continue; const L = paket.get(p)?.[0]?.created_at === e.ts ? paket.get(p) : await paketle(p, { ...icerik(d, e.gun || []), who: e.who, k: e.k, t: e.t, soy: e.soy }, e.rev, e.ts); for (const v of L) { gordu.add(v.id); o.w.send(JSON.stringify(['EVENT', v])); } } catch {} } }
  // acil: bekletmeden gönder
  function esitle(acil) {
    if (!A.ayar()) return Promise.resolve(false); bagla(); if (calis) { tekrar ||= acil; return calis; }
    return calis = (async () => { const deg = []; await null; try { if (acil) for (let i = 0; i < 40 && !hazirlar().length; i++) await bekle1(200); if (!hazirlar().length) { if (Date.now() - ilkBag > 9000) hata = 'internet'; return false; } const ta = Math.min(...hazirlar().map(o => o.ta)); if (Date.now() - ta < 1200) await bekle1(1200 - (Date.now() - ta)); await sira; // öbür aktarıcıların da cevabı gelsin
        if (A.mesgul()) return false; gelen.sort((x, y) => /ana\.json$/.test(y.p) - /ana\.json$/.test(x.p) || x.ts - y.ts); while (gelen.length) { const q = gelen.shift(); if (isle(q)) deg.push(q.p); } await gonder(acil); hata = ''; son = Date.now(); return true; } catch { hata = 'internet'; return false; } finally { calis = null; if (deg.length) A.oldu(deg); A.durum(); if (tekrar) { tekrar = false; setTimeout(() => esitle(true), 50); } } })();
  }
  let tz; const it = () => { A.durum(); clearTimeout(tz); tz = setTimeout(() => esitle(), 2500); };
  const bekleyen = d => { const e = E.dosya[yol(d)], o = EKH.ozet(d); return !(e && !e.sil && EKH.ayni(e.oz, o)) && !(d.bm && !e?.oz && !EKH.fark(null, o).length); }, kalan = () => E.sil.length + A.belgeler().filter(bekleyen).length;
  // sessizce kopan bağlantı: 40 saniyede bir yoklanır, cevap yoksa yeniden bağlanılır
  setInterval(() => { if (document.visibilityState !== 'visible' || !A.ayar()) return; for (const o of W.values()) if (o.w.readyState === 1) { if (Date.now() - o.t > 75000) o.w.close(); else if (Date.now() - o.t > 35000) try { o.w.send(JSON.stringify(['REQ', 'y', { kinds: [30078], authors: [A.ayar().pub.ana], limit: 1 }])); } catch {} } else if (o.w.readyState === 0 && Date.now() - o.t > 20000) o.w.close(); esitle(); }, 10000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') W.forEach(o => { o.son = 0; if (Date.now() - o.t > 60000 && o.w.readyState === 1) o.w.close(); }); if (A.ayar()) esitle(document.visibilityState === 'hidden'); }); addEventListener('online', () => { W.forEach(o => { o.son = 0; }); esitle(); });
  const gunluk = () => Object.entries(E.dosya).flatMap(([p, e]) => { const id = p.split('/')[1], b = kat(p); return e.sil || !e.gun ? [] : e.gun.map(q => ({ ...q, id, b })); }).sort((a, b) => b.t - a.t);
  return { esitle, it, kalan, gunluk, bekleyen, dosya: p => E.dosya[p], kapat(id) { if (!E.sil.includes(id)) E.sil.push(id); sakla(); it(); }, ac(id) { E.sil = E.sil.filter(q => q !== id); sakla(); it(); }, get hata() { return hata; }, get son() { return son; }, get bagli() { return hazirlar().length; },
    yeniAnahtar() { const sec = {}, pub = {}; for (const k of EKH.KAT) { const b = sh.utils?.randomSecretKey?.() || crypto.getRandomValues(new Uint8Array(32)); sec[k] = hx(b); pub[k] = hx(sh.getPublicKey(b)); } return { v: 2, enc: hx(crypto.getRandomValues(new Uint8Array(16))), sec, pub }; },
    // bütün linkleri geçersiz kıl: eski yerdeki çizimler kapatılır, yeni anahtarla baştan yazılır
    async sifirla(yeniAyar) { let tam = true; for (const [p, e] of Object.entries(E.dosya)) if (e.rev && !e.sil) try { await koy(p, { v: 2, sil: 1, t: Date.now() }, { sil: 1 }); } catch { tam = false; } const G1 = {}; for (const [p, e] of Object.entries(E.dosya)) if (e.gun) G1[p] = { gun: e.gun }; E.dosya = G1; E.sil = []; sakla(); yeniAyar(); W.forEach(o => o.w.close()); W.clear(); gordu.clear(); paket.clear(); parca.clear(); gelen.length = 0; ilkBag = Date.now(); esitle(true); return tam; } };
}
if (typeof module !== 'undefined') module.exports = { EKH, BIRIMLER };
