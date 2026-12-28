// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// YOL VERİSİNİ HAZIRLAMA ARACI (telefonda değil, bilgisayarda çalışır)
// OpenStreetMap'ten indirilen ham veriyi (araclar/osm-ham.json) uygulamanın kullanacağı
// iki küçük dosyaya çevirir:
//   src/veri/yollar.json  → yürünebilen yollar ve özellikleri (merdiven, zemin, yokuş...)
//   src/veri/yerler.json  → önemli yerler (eczane, durak, kütüphane...)
// Çalıştırma:  node araclar/yollari-hazirla.js
// Veri kaynağı: © OpenStreetMap katkıda bulunanları (ODbL lisansı).

const fs = require('fs');
const path = require('path');

const kok = path.join(__dirname, '..');
const ham = JSON.parse(fs.readFileSync(path.join(__dirname, 'osm-ham.json'), 'utf8'));

const yuvarla = (s) => Number(s.toFixed(6));

// Yayaların yürüyemeyeceği yollar (çevre yolu vb.)
const YASAK = ['trunk', 'trunk_link', 'motorway', 'motorway_link', 'construction', 'proposed', 'corridor', 'elevator'];
// Uygulamanın işine yarayan etiketler
const ETIKETLER = ['highway', 'name', 'surface', 'incline', 'wheelchair', 'tactile_paving', 'footway', 'ramp'];

const yollar = ham.elements
  .filter((e) => e.type === 'way' && e.tags && e.tags.highway && !YASAK.includes(e.tags.highway))
  .filter((e) => e.tags.foot !== 'no' && e.tags.access !== 'private' && e.geometry)
  .map((e) => {
    const etiket = {};
    ETIKETLER.forEach((ad) => {
      if (e.tags[ad]) etiket[ad] = e.tags[ad];
    });
    return { e: etiket, n: e.geometry.map((p) => [yuvarla(p.lat), yuvarla(p.lon)]) };
  });

function turBul(t) {
  if (t.amenity === 'pharmacy') return 'eczane';
  if (t.highway === 'bus_stop') return 'durak';
  if (t.amenity === 'clinic' || t.amenity === 'hospital' || t.amenity === 'doctors') return 'saglik';
  if (t.amenity === 'library') return 'kutuphane';
  if (t.amenity === 'place_of_worship') return 'ibadet';
  if (t.amenity === 'bank' || t.amenity === 'atm') return 'banka';
  if (t.amenity === 'toilets') return 'tuvalet';
  if (t.amenity === 'post_office') return 'ptt';
  if (t.amenity === 'townhall') return 'belediye';
  if (t.amenity === 'police') return 'polis';
  return null;
}

const yerler = [];
ham.elements.forEach((e) => {
  const t = e.tags || {};
  const tur = turBul(t);
  if (!tur) return;
  let enlem = e.lat;
  let boylam = e.lon;
  if (e.type === 'way' && e.geometry) {
    // Bina olarak çizilmiş yerler: köşelerinin ortalamasını al.
    enlem = e.geometry.reduce((a, p) => a + p.lat, 0) / e.geometry.length;
    boylam = e.geometry.reduce((a, p) => a + p.lon, 0) / e.geometry.length;
  }
  yerler.push({ tur, ad: t.name || '', enlem: yuvarla(enlem), boylam: yuvarla(boylam), tekerlekli: t.wheelchair || '' });
});

fs.mkdirSync(path.join(kok, 'src', 'veri'), { recursive: true });
fs.writeFileSync(path.join(kok, 'src', 'veri', 'yollar.json'), JSON.stringify(yollar));
fs.writeFileSync(path.join(kok, 'src', 'veri', 'yerler.json'), JSON.stringify(yerler));
console.log(`${yollar.length} yol, ${yerler.length} önemli yer yazıldı.`);
