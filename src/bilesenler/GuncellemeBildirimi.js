// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// GÜNCELLEME BİLDİRİMİ
// Uygulamada bir geliştirme yayınladığımızda, kurulu uygulama açılınca onu indirir ve ekrana bir yazı getirir.
// Yeni APK kurmaya gerek kalmaz. (Bizim isteğimiz)
// Yalnızca kurulu uygulamada çalışır; Expo Go'da ve geliştirme sırasında hiçbir şey yapmaz.

import { useEffect, useState } from 'react';
import * as Updates from 'expo-updates';
import SoruPenceresi from './SoruPenceresi';
import { konus } from '../yardimcilar/ses';

// Kullanıcı güncellemeyi kendisi kontrol ederse bu pencere susar; sonucu SurumBilgisi gösterir.
export const otomatikBildirim = { kapali: false };

export default function GuncellemeBildirimi() {
  const { isUpdatePending } = Updates.useUpdates(); // true: yeni sürüm indirildi, uygulanmayı bekliyor
  const [soru, setSoru] = useState(null);

  // Açılışta yeni sürüm var mı diye bak, varsa indir.
  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;
    (async () => {
      const sonuc = await Updates.checkForUpdateAsync();
      if (sonuc.isAvailable) await Updates.fetchUpdateAsync();
    })().catch(() => {}); // İnternet yoksa sessizce eski sürümle devam edilir.
  }, []);

  useEffect(() => {
    if (__DEV__ || !isUpdatePending) return undefined;
    // Açılış ekranlarının konuşması bitsin diye biraz bekliyoruz.
    const sayac = setTimeout(() => {
      if (otomatikBildirim.kapali) return;
      konus('Yeni güncelleme hazır. Yüklemek için büyük mavi kutuya dokunun.');
      setSoru({
        baslik: '🔄 Yeni güncelleme hazır',
        metin: 'Uygulamada yenilikler var.',
        dugmeler: [
          { text: 'Şimdi yükle', onPress: () => Updates.reloadAsync().catch(() => {}) },
          { text: 'Sonra', style: 'cancel' }, // Uygulama bir sonraki açılışta kendiliğinden yenilenir.
        ],
      });
    }, 5000);
    return () => clearTimeout(sayac);
  }, [isUpdatePending]);

  return <SoruPenceresi soru={soru} onKapat={() => setSoru(null)} />;
}
