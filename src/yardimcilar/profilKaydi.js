// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// PROFİL KAYDI
// Kullanıcının seçtiği profili telefonun hafızasına yazar.
// Böylece uygulama her açıldığında "Hangi profil?" diye tekrar sormaz.
// AsyncStorage = telefonun içindeki küçük bir not kâğıdı gibi düşün.

import AsyncStorage from '@react-native-async-storage/async-storage';

const ANAHTAR = 'secilenProfil';

export async function profiliKaydet(kod) {
  try {
    await AsyncStorage.setItem(ANAHTAR, kod);
  } catch (hata) {
    // Kaydedemezsek sorun değil, kullanıcı bir dahaki sefere tekrar seçer.
  }
}

export async function profiliOku() {
  try {
    return await AsyncStorage.getItem(ANAHTAR);
  } catch (hata) {
    return null;
  }
}

export async function profiliSil() {
  try {
    await AsyncStorage.removeItem(ANAHTAR);
  } catch (hata) {}
}

// SINIRLAR ONAYI
// Kullanıcı "Okudum, kabul ediyorum" dediğinde hangi sürüm listeyi kabul ettiğini kaydeder.
const ONAY_ANAHTAR = 'sinirlarOnaySurumu';

export async function onayiKaydet(surum) {
  try {
    await AsyncStorage.setItem(ONAY_ANAHTAR, String(surum));
  } catch (hata) {}
}

export async function onayiOku() {
  try {
    const deger = await AsyncStorage.getItem(ONAY_ANAHTAR);
    return deger ? Number(deger) : 0;
  } catch (hata) {
    return 0;
  }
}
