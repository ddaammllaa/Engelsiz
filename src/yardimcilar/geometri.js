// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// GEOMETRİ (harita üzerinde ölçme hesapları)
// Noktalar hep { latitude, longitude } şeklindedir.
// Pilot bölge çok küçük olduğu için (yaklaşık 1 km) küçük alanlarda düz kâğıt hesabı yeterlidir:
// enlem ve boylam farkını metreye çevirip cetvelle ölçer gibi hesaplarız.

const METRE_ENLEM = 111320; // 1 derece enlem ≈ 111 km
const METRE_BOYLAM = 111320 * Math.cos((40.764 * Math.PI) / 180); // İzmit'te 1 derece boylam

// a noktasından b noktasına: kaç metre doğuya (x), kaç metre kuzeye (y)
function fark(a, b) {
  return {
    x: (b.longitude - a.longitude) * METRE_BOYLAM,
    y: (b.latitude - a.latitude) * METRE_ENLEM,
  };
}

// İki nokta arası mesafe (metre)
export function uzaklik(a, b) {
  const f = fark(a, b);
  return Math.sqrt(f.x * f.x + f.y * f.y);
}

// a'dan b'ye gidiş yönü (derece): 0 = kuzey, 90 = doğu, 180 = güney, 270 = batı
export function yonAcisi(a, b) {
  const f = fark(a, b);
  return ((Math.atan2(f.x, f.y) * 180) / Math.PI + 360) % 360;
}

// Açı değerini yön adına çevirir.
export function yonAdi(aci) {
  const adlar = ['kuzeye', 'kuzeydoğuya', 'doğuya', 'güneydoğuya', 'güneye', 'güneybatıya', 'batıya', 'kuzeybatıya'];
  return adlar[Math.round(aci / 45) % 8];
}

// Kişinin baktığı yöne (pusula) göre gidilecek yönü söyler: "düz ileri", "sağınıza dönün"...
export function goreceliYon(hedefAci, pusulaAci) {
  const fark = ((hedefAci - pusulaAci + 540) % 360) - 180; // -180..180 (artı = sağ)
  if (Math.abs(fark) <= 30) return 'Düz ileri yürüyün.';
  if (Math.abs(fark) >= 150) return 'Arkanıza dönüp yürüyün.';
  const taraf = fark > 0 ? 'Sağınıza' : 'Solunuza';
  return Math.abs(fark) < 60 ? `${taraf} hafifçe dönüp yürüyün.` : `${taraf} dönüp yürüyün.`;
}

// p noktasının, a-b doğru parçası üzerindeki en yakın noktasını bulur.
// Sonuç: { nokta, mesafe, oran }  (oran: 0 = a ucunda, 1 = b ucunda)
export function parcayaIzdusum(p, a, b) {
  const ab = fark(a, b);
  const ap = fark(a, p);
  const boy2 = ab.x * ab.x + ab.y * ab.y;
  let oran = boy2 === 0 ? 0 : (ap.x * ab.x + ap.y * ab.y) / boy2;
  oran = Math.max(0, Math.min(1, oran));
  const nokta = {
    latitude: a.latitude + (b.latitude - a.latitude) * oran,
    longitude: a.longitude + (b.longitude - a.longitude) * oran,
  };
  return { nokta, mesafe: uzaklik(p, nokta), oran };
}

// p noktası, köşeleri verilen alanın (pilot bölge çerçevesi) içinde mi?
// Yöntem: noktadan doğuya bir çizgi çekilir; çerçeveyi tek sayıda kesiyorsa nokta içeridedir.
export function cokgenIcinde(p, koseler) {
  let icinde = false;
  for (let i = 0, j = koseler.length - 1; i < koseler.length; j = i++) {
    const a = koseler[i];
    const b = koseler[j];
    if (a.latitude > p.latitude !== b.latitude > p.latitude) {
      const kesisim = ((b.longitude - a.longitude) * (p.latitude - a.latitude)) / (b.latitude - a.latitude) + a.longitude;
      if (p.longitude < kesisim) icinde = !icinde;
    }
  }
  return icinde;
}

// Bir çizgi (rota) üzerinde, p noktasına en yakın yeri bulur.
// "yol": rotanın başından bu yere kadar kaç metre gidildiği.
export function cizgideKonum(p, cizgi) {
  let enIyi = { mesafe: Infinity, yol: 0, sira: 0, nokta: cizgi[0] };
  let toplam = 0;
  for (let i = 0; i < cizgi.length - 1; i++) {
    const boy = uzaklik(cizgi[i], cizgi[i + 1]);
    const iz = parcayaIzdusum(p, cizgi[i], cizgi[i + 1]);
    if (iz.mesafe < enIyi.mesafe) {
      enIyi = { mesafe: iz.mesafe, yol: toplam + boy * iz.oran, sira: i, nokta: iz.nokta };
    }
    toplam += boy;
  }
  return enIyi;
}

// Rotanın başından "metre" kadar ilerideki noktayı verir.
export function cizgideNokta(cizgi, metre) {
  let kalan = Math.max(0, metre);
  for (let i = 0; i < cizgi.length - 1; i++) {
    const boy = uzaklik(cizgi[i], cizgi[i + 1]);
    if (kalan <= boy && boy > 0) {
      const oran = kalan / boy;
      return {
        latitude: cizgi[i].latitude + (cizgi[i + 1].latitude - cizgi[i].latitude) * oran,
        longitude: cizgi[i].longitude + (cizgi[i + 1].longitude - cizgi[i].longitude) * oran,
      };
    }
    kalan -= boy;
  }
  return cizgi[cizgi.length - 1];
}
