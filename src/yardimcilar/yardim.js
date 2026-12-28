// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// YARDIM İSTE (Karar 5)
// Konumu harita bağlantısı olarak hazırlar ve telefonun "Paylaş" menüsünü açar.
// Kullanıcı kime göndereceğini (WhatsApp, SMS) kendisi seçer. Uygulama hiçbir numara saklamaz.

import { Share } from 'react-native';
import { konumumuAl } from './konum';
import { konus } from './ses';

export async function yardimIste() {
  konus('Yardım mesajı hazırlanıyor.');
  const konum = await konumumuAl();
  const yer = konum
    ? `Konumum: https://maps.google.com/?q=${konum.latitude.toFixed(6)},${konum.longitude.toFixed(6)} (yaklaşık ${Math.round(konum.accuracy)} metre şaşabilir)`
    : 'Konumum alınamadı, lütfen beni arayın.';
  konus('Kime göndereceğinizi seçin.');
  await Share.share({ message: `Yardıma ihtiyacım var. ${yer}` });
}
