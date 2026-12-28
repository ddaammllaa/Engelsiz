// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 1 Kasım 2026, Claude Opus 5.5 · Güncelleme: 28 Aralık 2026, Claude Opus 5.6
//
// TİTREŞİM DİLİ
// Görme engelli kullanıcı ekrana bakmadan, sesi duymadan bile yönü anlayabilsin diye.
//   1 orta titreşim  = sağa dön
//   2 kısa titreşim  = sola dön
//   1 uzun titreşim  = dur ve sesi dinle (engel, merdiven, karşıya geçiş, yoldan çıkma, varış)
//   Düz devam ederken telefon titremez; yalnızca ses vardır.
// (Bkz. Proje Defteri > 02-kararlar.md, "Titreşim dili")
//
// DÜZELTİLEN HATA (28 Aralık 2026): Eskiden iki titreşim yöntemi aynı anda çalışıyordu. Android'de yeni başlayan
// titreşim öncekini keser. Zayıf olan ikinci yöntem, güçlü olan birincisini daha başlarken kesiyordu.
// Artık yalnızca birinci yöntem (Vibration) kullanılıyor.

import { Vibration } from 'react-native';

// Desen şöyle okunur: [bekle, titret, bekle, titret, ...]  (sayılar milisaniye: 1000 = 1 saniye)
export const TITRESIM = {
  sagaDon: [0, 400],
  solaDon: [0, 200, 250, 200],
  dur: [0, 2000],
  dokunma: [0, 100], // Ekrana dokunuşun alındığını belli eder, yön anlamı yoktur.
};

// Android çok kısa titreşimleri "dokunma titreşimi" sayabilir ve o ayar kapalıysa çalıştırmayabilir.
// Yön uyarısı kaybolmasın diye desenin sonuna 1 saniyelik sessiz bir bölüm ekliyoruz.
const SONDAKI_SESSIZLIK = 1000;

export function titret(desen) {
  if (!desen) return; // Titreşimi olmayan tarif (örneğin düz devam)
  Vibration.vibrate([...desen, SONDAKI_SESSIZLIK]);
}
