// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 13 Aralık 2026, Claude Sonnet 5.5 · Güncelleme: 29 Aralık 2026, Claude Opus 5.6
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

const tumYollar = ham.elements
  .filter((e) => e.type === 'way' && e.tags && e.tags.highway && !YASAK.includes(e.tags.highway))
  .filter((e) => e.tags.foot !== 'no' && e.tags.access !== 'private' && e.geometry)
  .map((e) => {
    const etiket = {};
    ETIKETLER.forEach((ad) => {
      if (e.tags[ad]) etiket[ad] = e.tags[ad];
    });
    const n = e.geometry.map((p) => [yuvarla(p.lat), yuvarla(p.lon)]);
    const kapali = n[0].join() === n[n.length - 1].join();
    // Köprü ve alt geçitler başka yolla aynı yükseklikte değildir; kesişseler de bağlanmaz.
    const katli = Boolean(e.tags.layer || e.tags.bridge || e.tags.tunnel);
    return { e: etiket, n, alan: e.tags.area === 'yes' && kapali, katli };
  });

// MEYDANLAR (29 Aralık 2026)
// Yolda bulduğumuz hata: OpenStreetMap'te meydanlar (area=yes) çevresindeki sınır çizgisiyle kayıtlı.
// Uygulama bu sınırı yürünen yol sanıyor, kişiyi sınır boyunca dolaştırıyordu (80 m yerine 253 m).
// Artık sınır çizgileri yol sayılmıyor. Meydana bağlanan iki yolun arasında kısa bir bağlantı yoksa,
// meydanın içinden düz bir geçiş ekleniyor.
const yollar = tumYollar.filter((y) => !y.alan);
const meydanlar = tumYollar.filter((y) => y.alan);

// Noktayı yaklaşık metreye çevirir (küçük bölge için yeterli).
const metre = ([enlem, boylam]) => [boylam * 111320 * Math.cos((40.765 * Math.PI) / 180), enlem * 110540];
const uzunluk = (a, b) => Math.hypot(metre(a)[0] - metre(b)[0], metre(a)[1] - metre(b)[1]);
const yon = (o, a, b) => (a[1] - o[1]) * (b[0] - o[0]) - (a[0] - o[0]) * (b[1] - o[1]);
const kesisirMi = (a, b, c, d) => yon(a, b, c) * yon(a, b, d) < 0 && yon(c, d, a) * yon(c, d, b) < 0;

function icindeMi(p, sinir) {
  let ic = false;
  for (let i = 0, j = sinir.length - 1; i < sinir.length; j = i++) {
    const [y1, x1] = sinir[i];
    const [y2, x2] = sinir[j];
    if (y1 > p[0] !== y2 > p[0] && p[1] < ((x2 - x1) * (p[0] - y1)) / (y2 - y1) + x1) ic = !ic;
  }
  return ic;
}

// a ile b arasındaki düz çizgi meydanın içinde kalıyor mu?
function icindenGecerMi(a, b, sinir) {
  for (let i = 0; i < sinir.length - 1; i++) if (kesisirMi(a, b, sinir[i], sinir[i + 1])) return false;
  return [0.1, 0.3, 0.5, 0.7, 0.9].every((t) => icindeMi([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], sinir));
}

// İki nokta arasında, yollar üzerinden "sinir" metreden kısa bağlantı var mı?
const komsular = new Map();
function bagla(a, b) {
  [[a, b], [b, a]].forEach(([x, y]) => {
    if (!komsular.has(x.join())) komsular.set(x.join(), []);
    komsular.get(x.join()).push([y.join(), uzunluk(x, y)]);
  });
}
yollar.forEach((y) => y.n.slice(1).forEach((p, i) => bagla(y.n[i], p)));
function kisaYolVarMi(a, b, enFazla) {
  const mesafe = new Map([[a.join(), 0]]);
  const sirada = [a.join()];
  while (sirada.length) {
    const x = sirada.shift();
    (komsular.get(x) || []).forEach(([y, boy]) => {
      const yeni = mesafe.get(x) + boy;
      if (yeni <= enFazla && yeni < (mesafe.has(y) ? mesafe.get(y) : Infinity)) {
        mesafe.set(y, yeni);
        sirada.push(y);
      }
    });
  }
  return mesafe.has(b.join());
}

// Bir meydanın başka yol ya da meydanla ortak olan noktaları: oraya giriş çıkış yapılan yerler.
const kullanan = new Map();
tumYollar.forEach((y) => new Set(y.n.map((p) => p.join())).forEach((k) => kullanan.set(k, (kullanan.get(k) || 0) + 1)));
const merdivenler = yollar.filter((y) => y.e.highway === 'steps');

// Meydanın içinde kalarak bir köşeden öbür köşelere en kısa çizgiler. Köşeli (L gibi) meydanlarda köşelerden döner.
function meydandanGec(aNo, sinir, gorur) {
  const boy = sinir.map(() => Infinity);
  const once = sinir.map(() => -1);
  const bitti = sinir.map(() => false);
  boy[aNo] = 0;
  for (;;) {
    let x = -1;
    boy.forEach((b, i) => {
      if (!bitti[i] && b < Infinity && (x < 0 || b < boy[x])) x = i;
    });
    if (x < 0) break;
    bitti[x] = true;
    gorur[x].forEach((y) => {
      const yeni = boy[x] + uzunluk(sinir[x], sinir[y]);
      if (yeni < boy[y]) {
        boy[y] = yeni;
        once[y] = x;
      }
    });
  }
  const cizgi = (b) => {
    const c = [];
    for (let x = b; x >= 0; x = once[x]) c.unshift(sinir[x]);
    return c;
  };
  return { boy, cizgi };
}

const adaylar = [];
meydanlar.forEach((m) => {
  const halka = m.n;
  const koseler = halka.slice(1);
  const son = koseler.length - 1;
  // Birbirini "gören" köşeler: yan yana olanlar ya da arası meydanın içinde kalanlar.
  const gorur = koseler.map(() => []);
  koseler.forEach((a, i) => {
    for (let j = i + 1; j <= son; j++) {
      if (j === i + 1 || (i === 0 && j === son) || icindenGecerMi(a, koseler[j], halka)) {
        gorur[i].push(j);
        gorur[j].push(i);
      }
    }
  });
  const kapilar = koseler.map((_, i) => i).filter((i) => kullanan.get(koseler[i].join()) > 1);
  kapilar.forEach((a, sira) => {
    const gecis = meydandanGec(a, koseler, gorur);
    kapilar.slice(sira + 1).forEach((b) => {
      if (gecis.boy[b] > 0 && gecis.boy[b] < Infinity) adaylar.push({ cizgi: gecis.cizgi(b), boy: gecis.boy[b], e: m.e });
    });
  });
});
adaylar.sort((x, y) => x.boy - y.boy);

const gecisler = [];
adaylar.forEach(({ cizgi, boy, e }) => {
  if (kisaYolVarMi(cizgi[0], cizgi[cizgi.length - 1], boy * 1.3 + 10)) return; // Zaten yakın bir yol var.
  // Merdivenin üstünden atlayan geçiş ekleme: tekerlekli sandalye için yanlış olur.
  const atliyor = merdivenler.some((y) =>
    y.n.some((p, i) => i && cizgi.some((q, k) => k && kesisirMi(cizgi[k - 1], q, y.n[i - 1], p)))
  );
  if (atliyor) return;
  const gecis = { e, n: cizgi };
  gecisler.push(gecis);
  cizgi.slice(1).forEach((p, i) => bagla(cizgi[i], p));
});
yollar.push(...gecisler);

// Meydan geçişi başka bir yolu kesiyorsa, kesiştikleri yere ortak bir nokta koy (oradan dönülebilsin).
let kesisme = 0;
gecisler.forEach((g) => {
  yollar.forEach((y) => {
    if (y === g || y.katli || y.e.highway === 'steps') return;
    for (let i = 1; i < g.n.length; i++) {
      for (let j = 1; j < y.n.length; j++) {
        const [a, b, c, d] = [g.n[i - 1], g.n[i], y.n[j - 1], y.n[j]];
        if (!kesisirMi(a, b, c, d)) continue;
        const t = yon(c, d, a) / (yon(c, d, a) - yon(c, d, b));
        const p = [yuvarla(a[0] + (b[0] - a[0]) * t), yuvarla(a[1] + (b[1] - a[1]) * t)];
        if (![a, b].some((q) => q.join() === p.join())) g.n.splice(i, 0, p);
        if (![c, d].some((q) => q.join() === p.join())) y.n.splice(j, 0, p);
        kesisme++;
        j++;
      }
    }
  });
});console.log(`${meydanlar.length} meydan sınırı çıkarıldı, ${gecisler.length} meydan geçişi eklendi, ${kesisme} kesişme bağlandı.`);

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
fs.writeFileSync(path.join(kok, 'src', 'veri', 'yollar.json'), JSON.stringify(yollar.map(({ e, n }) => ({ e, n }))));
fs.writeFileSync(path.join(kok, 'src', 'veri', 'yerler.json'), JSON.stringify(yerler));
console.log(`${yollar.length} yol, ${yerler.length} önemli yer yazıldı.`);
