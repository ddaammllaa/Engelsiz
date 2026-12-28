// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// TİTREŞİM DİLİ
// Görme engelli kullanıcı ekrana bakmadan, sesi duymadan bile yönü anlayabilsin diye.
// Desen şöyle okunur: [bekle, titret, bekle, titret, ...]  (sayılar milisaniye: 1000 = 1 saniye)
// (Bkz. Proje Defteri > 02-kararlar.md, "Titreşim dili")
//
// SORUN (1 Kasım 2026): Test telefonunda titreşim hissedilmedi. Telefonu titretmenin iki yolu var:
//   Yöntem 1: React Native'in "Vibration" özelliği (eski, basit yöntem)
//   Yöntem 2: Expo'nun "Haptics" özelliği (yeni yöntem, titreşimin gücünü de ayarlıyor)
// Hangisinin çalıştığını bulmak için "Titreşim testi" ekledik. Şimdilik ikisini birlikte kullanıyoruz.

import { Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';

export const TITRESIM = {
  duzDevam: [0, 900], // 1 uzun
  sagaDon: [0, 300, 250, 300], // 2 kısa
  solaDon: [0, 300, 250, 300, 250, 300], // 3 kısa
  dur: [0, 2000], // çok uzun = dur
};

// Yöntem 2 ile uzun titreşim: art arda çok sayıda güçlü "vuruş" yapar (makineli tüfek gibi).
function haptikleTitret(desen) {
  let zaman = 0;
  desen.forEach((sure, sira) => {
    if (sira % 2 === 1) {
      // Tek sıradakiler "titret" süresi
      for (let t = 0; t < sure; t += 80) {
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        }, zaman + t);
      }
    }
    zaman += sure;
  });
}

export function titret(desen) {
  Vibration.vibrate(desen); // Yöntem 1
  haptikleTitret(desen); // Yöntem 2
}

// Hangi yöntemin çalıştığını bulmak için: önce söyler, sonra o yöntemle titretir.
export function titresimTesti(konus) {
  konus('Titreşim testi. Birinci yöntem.');
  setTimeout(() => Vibration.vibrate(1500), 2500);
  setTimeout(() => konus('İkinci yöntem.'), 5500);
  setTimeout(() => haptikleTitret([0, 1500]), 7500);
  setTimeout(() => konus('Üçüncü yöntem.'), 10500);
  setTimeout(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  }, 12500);
  setTimeout(() => konus('Test bitti. Hangi yöntemde titreşim hissettiniz?'), 14500);
}
