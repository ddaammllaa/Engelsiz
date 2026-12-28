// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// ENGEL KAYDI
// Engelleri okur, ekler ve "kalktı" bildirimini işler.
// Sunucu ayarı doluysa ortak veritabanını (Supabase), boşsa telefonun hafızasını kullanır.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUNUCU } from '../ayarlar/sunucu';
import { ENGEL_TURLERI, KALKTI_SINIRI } from '../ayarlar/engelTurleri';

const ANAHTAR = 'engeller';
const CIHAZ_ANAHTARI = 'cihazNumarasi';

export const ORTAK_MI = Boolean(SUNUCU.adres && SUNUCU.anahtar);

// Aynı telefonun iki kez oy vermesini önlemek için rastgele bir numara. Kişisel bilgi içermez.
export async function cihazNumarasi() {
  let no = await AsyncStorage.getItem(CIHAZ_ANAHTARI);
  if (!no) {
    no = Math.random().toString(36).slice(2) + Date.now().toString(36);
    await AsyncStorage.setItem(CIHAZ_ANAHTARI, no);
  }
  return no;
}

export async function istek(yol, ayar = {}) {
  const iptal = new AbortController();
  const sayac = setTimeout(() => iptal.abort(), 8000); // 8 saniyede cevap gelmezse vazgeç
  try {
    const cevap = await fetch(`${SUNUCU.adres}/rest/v1/${yol}`, {
      ...ayar,
      signal: iptal.signal,
      headers: { apikey: SUNUCU.anahtar, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    });
    // 409: bu telefon zaten "kalktı" demiş. Hata sayılmaz.
    if (!cevap.ok && cevap.status !== 409) throw new Error(`Sunucu hatası ${cevap.status}`);
    return ayar.method === 'POST' ? null : await cevap.json();
  } finally {
    clearTimeout(sayac);
  }
}

async function yereliOku() {
  const yazi = await AsyncStorage.getItem(ANAHTAR);
  return yazi ? JSON.parse(yazi) : [];
}

// Süresi dolmamış ve yeterince kişi "kalktı" dememiş engelleri döndürür.
function gecerliOlanlar(liste) {
  const simdi = Date.now();
  return liste.filter((g) => {
    const tur = ENGEL_TURLERI[g.tur];
    if (!tur) return false;
    const yas = (simdi - new Date(g.olusturma).getTime()) / 3600000; // saat
    return yas < tur.saat && g.kalktiSayisi < KALKTI_SINIRI;
  });
}

export async function engelleriOku() {
  if (ORTAK_MI) {
    const satirlar = await istek(
      'engeller?select=id,tur,enlem,boylam,olusturma,kalkti(cihaz)&order=olusturma.desc&limit=500'
    );
    return gecerliOlanlar(
      satirlar.map((s) => ({
        id: s.id,
        tur: s.tur,
        latitude: s.enlem,
        longitude: s.boylam,
        olusturma: s.olusturma,
        kalktiSayisi: (s.kalkti || []).length,
      }))
    );
  }
  return gecerliOlanlar(await yereliOku());
}

export async function engelEkle(tur, nokta) {
  if (ORTAK_MI) {
    await istek('engeller', {
      method: 'POST',
      body: JSON.stringify({ tur, enlem: nokta.latitude, boylam: nokta.longitude, cihaz: await cihazNumarasi() }),
    });
    return;
  }
  const liste = await yereliOku();
  liste.push({
    id: Date.now(),
    tur,
    latitude: nokta.latitude,
    longitude: nokta.longitude,
    olusturma: new Date().toISOString(),
    kalktiSayisi: 0,
  });
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(liste));
}

export async function engelKalkti(id) {
  if (ORTAK_MI) {
    await istek('kalkti', { method: 'POST', body: JSON.stringify({ engel_id: id, cihaz: await cihazNumarasi() }) });
    return;
  }
  // Tek telefonda ikinci bir oy veren olmadığı için engel doğrudan silinir.
  const liste = (await yereliOku()).filter((g) => g.id !== id);
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(liste));
}
