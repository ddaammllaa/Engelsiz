// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// MERDİVEN VE RAMPA KAYDI
// Kullanıcıların eklediği kalıcı bilgileri okur, ekler ve oyları işler.
// Sunucu ayarı doluysa ortak veritabanını (Supabase), boşsa telefonun hafızasını kullanır.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ORTAK_MI, istek, cihazNumarasi } from './engeller';
import { OZELLIK_TURLERI, RAMPA_ONAY_SINIRI, YOK_SINIRI } from '../ayarlar/ozellikTurleri';

const ANAHTAR = 'ozellikler';

async function yereliOku() {
  const yazi = await AsyncStorage.getItem(ANAHTAR);
  return yazi ? JSON.parse(yazi) : [];
}

// Her kayda "etkin" (rota hesabında kullanılsın mı?) bilgisini ekler.
function degerlendir(liste) {
  return liste
    .filter((o) => OZELLIK_TURLERI[o.tur] && o.yokSayisi < YOK_SINIRI)
    .map((o) => ({
      ...o,
      // Rampa: onaylanmış olmalı ve hiç itiraz olmamalı.
      etkin: o.tur !== 'rampa' || (o.onaySayisi >= RAMPA_ONAY_SINIRI && o.yokSayisi === 0),
    }));
}

export async function ozellikleriOku() {
  if (ORTAK_MI) {
    const satirlar = await istek(
      'ozellikler?select=id,tur,enlem,boylam,cihaz,ozellik_oylari(cihaz,var)&order=olusturma.desc&limit=1000'
    );
    return degerlendir(
      satirlar.map((s) => {
        // Ekleyen kişinin kendi oyu sayılmaz.
        const oylar = (s.ozellik_oylari || []).filter((v) => v.cihaz !== s.cihaz);
        return {
          id: s.id,
          tur: s.tur,
          latitude: s.enlem,
          longitude: s.boylam,
          onaySayisi: oylar.filter((v) => v.var).length,
          yokSayisi: oylar.filter((v) => !v.var).length,
        };
      })
    );
  }
  return degerlendir(await yereliOku());
}

export async function ozellikEkle(tur, nokta) {
  if (ORTAK_MI) {
    await istek('ozellikler', {
      method: 'POST',
      body: JSON.stringify({ tur, enlem: nokta.latitude, boylam: nokta.longitude, cihaz: await cihazNumarasi() }),
    });
    return;
  }
  const liste = await yereliOku();
  liste.push({ id: Date.now(), tur, latitude: nokta.latitude, longitude: nokta.longitude, onaySayisi: 0, yokSayisi: 0 });
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(liste));
}

// varMi: true = "ben de gördüm", false = "böyle bir şey yok"
export async function ozellikOyla(id, varMi) {
  if (ORTAK_MI) {
    await istek('ozellik_oylari', {
      method: 'POST',
      body: JSON.stringify({ ozellik_id: id, cihaz: await cihazNumarasi(), var: varMi }),
    });
    return;
  }
  // Sunucu yokken kayıt yalnızca bu telefonu etkiler: onay doğrudan sayılır, "yok" denirse silinir.
  const liste = await yereliOku();
  const yeni = varMi
    ? liste.map((o) => (o.id === id ? { ...o, onaySayisi: o.onaySayisi + 1 } : o))
    : liste.filter((o) => o.id !== id);
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeni));
}
