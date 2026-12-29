// Ekip: ortak çizimler kullanıcının GitHub'daki gizli deposunda durur. Her çizimin katmanları ayrı dosyadır:
// cizim/<çizim>/ana.json müdürün, su.json / elk.json / guc.json birimlerin. Herkes yalnız kendi katmanını yazar.
const BIRIMLER = {
  su: { ad: 'Su Tesisatı', kisa: 'Su', rk: '#1763a6', nes: ['Su deposu', 'Manhole', 'Hidrofor'], nok: ['nokta', 'menhol', 'toplama', 'bina', 'catal', 'vana'],
    hat: [['pa', 'Pis su hattı', 'ana', 'pis', '#7a4a1e'], ['pt', 'Pis su bağlantısı', 'tali', 'pis', '#a5713f'], ['ta', 'Temiz su hattı', 'ana', 'temiz', '#1763a6'], ['tt', 'Temiz su bağlantısı', 'tali', 'temiz', '#3f95dd'], ['ya', 'Yağmur suyu hattı', 'ana', 'yagmur', '#0a7f7a'], ['yt', 'Yağmur bağlantısı', 'tali', 'yagmur', '#2fb3a8']] },
  elk: { ad: 'Elektrik', kisa: 'Elektrik', rk: '#c8201a', nes: ['Trafo', 'Arazi panosu', 'Handhole', 'Aydınlatma direği'], nok: ['nokta', 'pano', 'ek', 'handhole', 'direk'], hat: [['ka', 'Kablo hattı', 'kablo', '', '#c8201a'], ['kk', 'Kablo kanalı', 'kanal', '', '#8a1c6a']] },
  guc: { ad: 'Güç Kaynakları Birimi', kisa: 'Güç', rk: '#b35c00', nes: ['Jeneratör', 'Yakıt tankı', 'Transfer panosu'], nok: ['nokta', 'pano', 'ek', 'handhole'], hat: [['jk', 'Jeneratör kablosu', 'kablo', '', '#b35c00'], ['kk', 'Kablo kanalı', 'kanal', '', '#8a1c6a']] }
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
  const ozet = d => { const { m, H } = bol(d), h = {}; for (const [id, q] of H) { const n = {}; (q.t.nes || []).forEach(w => { const a = w.ad || q.t.nesne || 'Nesne'; n[a] = (n[a] || 0) + 1; }); h[id] = [oz(q), q.t.ad, q.t.tur === 'yer' ? 0 : boy(q.r), n, q.r.length]; } return { m: oz(m), h }; };
  const ayni = (a, b) => !!a && !!b && a.m === b.m && Object.keys(a.h).length === Object.keys(b.h).length && Object.keys(a.h).every(k => a.h[k][0] === b.h[k]?.[0]);
  // iki hâl arasındaki farkın okunur listesi: [yazı, hat]
  const m1 = v => String(+v.toFixed(1)).replace('.', ',') + ' m';
  function fark(a, b) {
    const Y = [], nes = (id, x, y, ad) => { let v = 0; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { const f = (y[k] || 0) - (x[k] || 0); if (f) { v = 1; Y.push([`${Math.abs(f)} ${k} ${f > 0 ? 'eklendi' : 'silindi'}`, id]); } } return v; }; a ||= { h: {} };
    for (const [id, q] of Object.entries(b.h)) { const e = a.h[id]; if (e?.[0] === q[0]) continue; if (!e) { if (!nes(id, {}, q[3], q[1]) && q[4]) Y.push([`${q[1]} eklendi` + (q[2] ? ', ' + m1(q[2]) : ''), id]); continue; } const n = nes(id, e[3], q[3], q[1]); if (e[2] !== q[2]) Y.push([e[2] ? `${q[1]}: ${m1(e[2])} yerine ${m1(q[2])}` : `${q[1]} çizildi, ${m1(q[2])}`, id]); else if (!n) Y.push([e[1] !== q[1] ? `${e[1]} adı ${q[1]} oldu` : `${q[1]} düzenlendi`, id]); }
    for (const [id, e] of Object.entries(a.h)) if (!b.h[id]) { if (!nes(id, e[3], {}, e[1])) Y.push([`${e[1]} silindi`, '']); } return Y;
  }
  // üçlü birleştirme: t0 son ortak hâlin özeti. Yalnız bir tarafta değişen o taraftan, ikisinde de değişen yeni olandan alınır; silinen, öbür tarafta değiştiyse kalır
  function birlestir(ye, uz, t0, yeniYerel) {
    const A = bol(ye), B = bol(uz), T = t0?.h || {}, H = [], al = q => { H.push(q); };
    for (const id of new Set([...B.H.keys(), ...A.H.keys()])) { const a = A.H.get(id), b = B.H.get(id), t = T[id]?.[0], oa = a && oz(a), ob = b && oz(b); if (oa === ob) al(a); else if (a && b) al(oa === t ? b : ob === t ? a : yeniYerel ? a : b); else if (a ? oa !== t : ob !== t) al(a || b); }
    const ma = oz(A.m), m = ma === t0?.m || (oz(B.m) !== t0?.m && !yeniYerel) ? B.m : A.m, ek = {}; YEREL.forEach(k => { if (ye[k] !== undefined) ek[k] = ye[k]; });
    return JSON.parse(JSON.stringify({ ...m, ...ek, hatlar: H.map(q => q.t), rows: H.flatMap(q => q.r) }));
  }
  const kod = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), coz = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  return { oz, ozet, ayni, fark, birlestir, temiz, link: o => 'ekip=' + kod(JSON.stringify([o.o, o.r, o.a, o.b, o.ad])), linkOku(h) { const m = /[#&]ekip=([\w-]+)/.exec(h); if (!m) return null; try { const [o, r, a, b, ad] = JSON.parse(coz(m[1])); return [o, r, a].every(v => typeof v === 'string' && /^[\w.-]+$/.test(v)) && BIRIMLER[b] ? { o, r, a, b, ad: String(ad || '').slice(0, 60) } : null; } catch { return null; } } };
})();
// ---- eşitleme ----
// A: { ls, ayar(): {o,r,a}, birim, kim(), cihaz, belgeler(): gönderilecek kayıtlar, bul(id), al(kayıt), sil(id), mesgul(), proje(id), nesneler(), nesAl(liste, hepsi), oldu(değişenler), durum() }
function Ekip(A) {
  const E = A.ls.get('es', { dosya: {}, sil: [] }), sakla = () => A.ls.set('es', E); let etag = '', calis = null, son = 0, hata = '', bek = 0, tekrar = false;
  const yol = d => `cizim/${d.ana || d.id}/${d.bm || 'ana'}.json`, api = (u, o = {}) => { const { o: s, r, a } = A.ayar(); return fetch(`https://api.github.com/repos/${s}/${r}${u}`, { cache: 'no-store', ...o, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + a, ...o.headers } }); };
  const b64 = s => { const b = new TextEncoder().encode(s); let y = ''; for (let i = 0; i < b.length; i += 8192) y += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(y); };
  const HATA = async r => { const k = r.status, m = await r.text().catch(() => ''); throw Object.assign(Error('' + k), { k, m }); };
  async function cek() {
    const r = await api('/git/trees/HEAD?recursive=1', etag ? { headers: { 'If-None-Match': etag } } : {}); if (r.status === 304) return []; let L = [];
    if (r.status === 409 || r.status === 404) { if (r.status === 404 && !(await api('')).ok) throw Object.assign(Error('404'), { k: 404 }); } else if (!r.ok) await HATA(r); else L = (await r.json()).tree || [];
    const et = r.headers.get('etag') || '', iste = L.filter(q => q.type === 'blob' && /^cizim\/[\w-]+\/(ana|su|elk|guc)\.json$/.test(q.path) && E.dosya[q.path]?.sha !== q.sha).sort((a, b) => /ana\.json$/.test(b.path) - /ana\.json$/.test(a.path)), deg = [];
    for (const q of iste) { const b = await api('/git/blobs/' + q.sha, { headers: { Accept: 'application/vnd.github.raw+json' } }); if (!b.ok) await HATA(b); let f; try { f = JSON.parse(await b.text()); } catch { continue; } if (await isle(q.path, q.sha, f)) deg.push(q.path); }
    etag = et; return deg;
  }
  async function isle(p, sha, f) {
    const [, id, b] = p.split('/').map(s => s.replace('.json', '')), e = E.dosya[p], bend = A.birim ? b === A.birim : true;
    if (f.sil) { E.dosya[p] = { sha, sil: 1 }; if (b === 'ana') A.kapandi(id); sakla(); return true; } const d = f.doc; if (!d || d.id !== (b === 'ana' ? id : id + '-' + b) || !Array.isArray(d.hatlar) || !Array.isArray(d.rows)) return false; if (b === 'ana' && E.sil.includes(id)) { E.dosya[p] = { sha }; return false; }
    if (Array.isArray(f.nes)) A.nesAl(f.nes, !!A.birim && b === 'ana'); if (f.proje) A.proje(f.proje);
    const y = A.bul(d.id), v = y && bend ? EKH.birlestir(y, d, e?.oz, y.t > f.t) : { goz: '1,50', pus: '0', ben: { x: 0, y: 0 }, benVar: 0, fiyat: {}, ...(y ? { goz: y.goz, pus: y.pus, ben: y.ben, benVar: y.benVar } : {}), ...d }, ayni = y && EKH.ayni(EKH.ozet(y), EKH.ozet(v));
    if (!ayni && !A.al({ ...v, k: 'isaret', by: y?.by || f.k || '', who: f.who || '', t: f.t || Date.now() })) return false; E.dosya[p] = { sha, oz: EKH.ozet(d), gun: f.gun || [], t: f.t, who: f.who, k: f.k }; sakla(); return !ayni || !e;
  }
  async function gonder(acil) {
    let n = 0; bek = 0;
    for (const id of [...E.sil]) { const p = `cizim/${id}/ana.json`, e = E.dosya[p]; if (e?.sha && !e.sil && !(await koy(p, { v: 1, id, sil: 1, t: Date.now() }, 'Çizim kapandı'))) return -1; E.sil = E.sil.filter(q => q !== id); E.dosya[p] = { ...E.dosya[p], sil: 1, oz: undefined }; sakla(); }
    for (const d of A.belgeler()) {
      const p = yol(d), e = E.dosya[p], o = EKH.ozet(d); if (e && !e.sil && EKH.ayni(e.oz, o)) continue; const m = EKH.fark(e?.oz, o); if (d.bm && !e?.oz && !m.length) continue;
      if (!acil && e?.g && Date.now() - e.g < 40000) { bek++; continue; } const t = Date.now(), gun = [...(e?.gun || []), ...(m.length ? [{ t, w: A.kim(), k: A.cihaz, m: m.slice(0, 25) }] : [])].slice(-150);
      if (!(await koy(p, { v: 1, id: d.ana || d.id, t: d.t, who: A.kim(), k: A.cihaz, gun, nes: A.nesneler(), ...(d.bm ? {} : { proje: A.projeAl(d.p) }), doc: EKH.temiz(d) }, `${A.kim() || 'Adsız'}: ${m[0]?.[0] || 'düzenlendi'}`))) return -1; Object.assign(E.dosya[p], { oz: o, gun, t: d.t, who: A.kim(), k: A.cihaz, g: t, sil: undefined }); sakla(); n++;
    } return n;
  }
  async function koy(p, v, ad) { const e = E.dosya[p] ||= {}, r = await api('/contents/' + p, { method: 'PUT', body: JSON.stringify({ message: ad.slice(0, 120), content: b64(JSON.stringify(v)), ...(e.sha ? { sha: e.sha } : {}) }) }); if (r.status === 409 || r.status === 422) return false; if (!r.ok) await HATA(r); e.sha = (await r.json()).content.sha; return true; }
  // acil: bekletmeden gönder
  function esitle(acil) {
    if (!A.ayar()) return Promise.resolve(false); if (calis) { tekrar ||= acil; return calis; }
    return calis = (async () => { try { let deg = []; for (let i = 0; i < 5; i++) { if (A.mesgul()) break; deg.push(...await cek()); if (A.mesgul()) break; const n = await gonder(acil); if (n >= 0) break; etag = ''; await new Promise(k => setTimeout(k, 400 + Math.random() * 1200)); } hata = ''; son = Date.now(); if (deg.length) A.oldu(deg); return true; } catch (e) { hata = e.k === 401 ? 'anahtar' : e.k === 404 ? 'depo' : e.k === 403 || e.k === 429 ? (/rate limit/i.test(e.m || '') ? 'yogun' : 'izin') : e.k ? 'sunucu' : 'internet'; return false; } finally { calis = null; A.durum(); if (tekrar) { tekrar = false; setTimeout(() => esitle(true), 50); } } })();
  }
  let tz; const it = () => { A.durum(); clearTimeout(tz); tz = setTimeout(() => esitle(), 5000); };
  const kalan = () => E.sil.length + A.belgeler().filter(d => { const e = E.dosya[yol(d)], o = EKH.ozet(d); return !(e && !e.sil && EKH.ayni(e.oz, o)) && !(d.bm && !e?.oz && !EKH.fark(null, o).length); }).length;
  setInterval(() => { if (document.visibilityState === 'visible') esitle(); }, 20000); document.addEventListener('visibilitychange', () => esitle(document.visibilityState === 'hidden')); addEventListener('online', () => esitle());
  // müdürün gördüğü değişiklikler: yeniden eskiye
  const gunluk = () => Object.entries(E.dosya).flatMap(([p, e]) => { const [, id, b] = p.split('/').map(s => s.replace('.json', '')); return e.sil || !e.gun ? [] : e.gun.map(q => ({ ...q, id, b })); }).sort((a, b) => b.t - a.t);
  return { esitle, it, kalan, gunluk, dosya: id => E.dosya[id], kapat(id) { if (!E.sil.includes(id)) E.sil.push(id); sakla(); it(); }, ac(id) { E.sil = E.sil.filter(q => q !== id); sakla(); it(); }, sifirla() { E.dosya = {}; E.sil = []; etag = ''; hata = ''; sakla(); }, get hata() { return hata; }, get son() { return son; },
    // bağlantı denemesi: depo gizli mi, yazma izni var mı
    async dene() { const r = await api('').catch(() => null); if (!r) return 'İnternete ulaşılamadı. Bağlantını kontrol et.'; if (r.status === 401) return 'Anahtar yanlış ya da süresi dolmuş. GitHub’dan yeniden kopyala.'; if (r.status === 404) return 'Depo bulunamadı. Depo adını kontrol et; anahtarı oluştururken bu depoyu seçmiş olmalısın.'; if (!r.ok) return 'GitHub yanıt vermedi (' + r.status + '). Biraz sonra dene.'; if (!(await r.json()).private) return 'Bu depo herkese açık. Çizimlerini herkes görür. Gizli (Private) bir depo aç.';
      const e = await api('/contents/ekip.json').catch(() => null), sha = e?.ok ? (await e.json()).sha : undefined, y = await api('/contents/ekip.json', { method: 'PUT', body: JSON.stringify({ message: 'Şantiye defteri bağlandı', content: b64('{"v":1}'), ...(sha ? { sha } : {}) }) }).catch(() => null); return y?.ok ? '' : 'Anahtarın yazma izni yok. Oluştururken Contents iznini Read and write yap.'; } };
}
if (typeof module !== 'undefined') module.exports = { EKH, BIRIMLER };
