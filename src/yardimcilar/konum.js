// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// KONUM
// Telefonun GPS'ini kullanarak "Ben neredeyim?" sorusunu cevaplar.
// Önce kullanıcıdan izin ister. İzin vermezse konumu alamayız.

import * as Location from 'expo-location';

export async function konumumuAl() {
  const izin = await Location.requestForegroundPermissionsAsync();
  if (izin.status !== 'granted') {
    return null; // Kullanıcı izin vermedi.
  }
  const sonuc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return sonuc.coords; // İçinde: latitude (enlem), longitude (boylam), accuracy (kaç metre şaşabilir)
}

// Koordinatı adrese çevirir. Örneğin 40.765, 29.94  →  "Fethiye Caddesi, İzmit"
export async function adresiBul(enlem, boylam) {
  try {
    const sonuclar = await Location.reverseGeocodeAsync({ latitude: enlem, longitude: boylam });
    return sonuclar[0] || null;
  } catch (hata) {
    return null;
  }
}

// İki nokta arasındaki mesafeyi metre olarak hesaplar.
// Dünya yuvarlak olduğu için düz cetvel hesabı değil, küre üzerinde hesap yapılır (Haversine formülü).
export function mesafeHesapla(enlem1, boylam1, enlem2, boylam2) {
  const R = 6371000; // Dünyanın yarıçapı (metre)
  const radyan = (derece) => (derece * Math.PI) / 180;
  const dEnlem = radyan(enlem2 - enlem1);
  const dBoylam = radyan(boylam2 - boylam1);
  const a =
    Math.sin(dEnlem / 2) ** 2 +
    Math.cos(radyan(enlem1)) * Math.cos(radyan(enlem2)) * Math.sin(dBoylam / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
