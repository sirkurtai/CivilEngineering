# Şantiye defteri

Altyapı işleri için telefon uygulaması: uydu haritası ve kamerayla güzergâh, otomatik malzeme keşfi, boru/kablo metrajı, kot defteri, plankote, malzeme ve iş takibi.

Kayıtlar kullanan telefonda durur, bu depoya gelmez. Ekibe açılan çizimler kullanıcının kendi gizli deposuna yazılır. Derleme adımı yok; dosyalar GitHub Pages ile olduğu gibi yayınlanır.

- `hesap.js`: hesaplar (test: `node test/hesap.test.js`)
- `harita.js`: harita, GPS, kamera, keşif
- `uygulama.js`: ekranlar ve kayıt
- `ekip.js`: birim panelleri ve ortak çizimlerin gizli bir GitHub deposuyla eşitlenmesi (anahtar yalnız telefonda ve gönderilen linkte durur)

Uydu görüntüsü: Esri World Imagery. Yer arama: OpenStreetMap Nominatim.
