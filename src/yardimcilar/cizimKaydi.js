// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// ÇİZİM KAYDI
// Çizim modunda haritaya dokunarak eklenen noktaları telefonun hafızasına yazar.
// Böylece uygulama kapanıp açılsa bile çizdiğimiz noktalar kaybolmaz.

import AsyncStorage from '@react-native-async-storage/async-storage';

const ANAHTAR = 'cizimNoktalari';

export async function noktalariKaydet(noktalar) {
  try {
    await AsyncStorage.setItem(ANAHTAR, JSON.stringify(noktalar));
  } catch (hata) {}
}

export async function noktalariOku() {
  try {
    const yazi = await AsyncStorage.getItem(ANAHTAR);
    return yazi ? JSON.parse(yazi) : [];
  } catch (hata) {
    return [];
  }
}

// Noktaları, başkasına gönderilebilecek düz yazıya çevirir. Her satırda bir nokta: "enlem, boylam"
export function noktalariYaziyaCevir(noktalar) {
  return noktalar.map((n, i) => `${i + 1}) ${n.latitude.toFixed(6)}, ${n.longitude.toFixed(6)}`).join('\n');
}
