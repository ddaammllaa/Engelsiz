// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// SESLİ OKUMA
// Telefonun yazıyı sese çeviren özelliğini kullanır. "konus('Merhaba')" yazınca telefon "Merhaba" der.

import * as Speech from 'expo-speech';

// "bitince": cümle sonuna kadar söylenince çalışır (isteğe bağlı).
let sonSoz = ''; // "Tekrar et" düğmesi için en son söylenen cümle

export function konus(metin, bitince) {
  sonSoz = metin;
  Speech.stop(); // Önceki cümle bitmediyse sustur, yenisini söyle.
  Speech.speak(metin, { language: 'tr-TR', rate: 0.95, onDone: bitince });
}

export function tekrarla() {
  konus(sonSoz || 'Henüz bir şey söylemedim.');
}

export function sus() {
  Speech.stop();
}
