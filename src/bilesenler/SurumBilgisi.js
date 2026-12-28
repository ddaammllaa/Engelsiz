// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 28 Aralık 2026, Claude Sonnet 5.5 · Güncelleme: 28 Aralık 2026, Claude Opus 5.6
//
// SÜRÜM BİLGİSİ
// Telefondaki uygulamanın sürüm numarasını gösterir ve "Güncellemeleri kontrol et" düğmesi verir.
// Sonuç, gözden kaçmasın diye büyük bir pencerede yazılır ve sesli okunur. (Bizim isteğimiz)

import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Updates from 'expo-updates';
import { RENKLER } from '../renkler';
import { SURUM, SURUM_NOTU } from '../ayarlar/surum';
import { konus } from '../yardimcilar/ses';
import { otomatikBildirim } from './GuncellemeBildirimi';
import SoruPenceresi from './SoruPenceresi';

export default function SurumBilgisi() {
  const [soru, setSoru] = useState(null);
  const [mesgul, setMesgul] = useState(false);

  function goster(baslik, metin, dugmeler) {
    konus(`${baslik}. ${metin}`);
    setSoru({ baslik, metin, dugmeler });
  }

  async function kontrolEt() {
    // Güncelleme sistemi Expo Go'da ve geliştirme sırasında kapalıdır.
    if (__DEV__ || !Updates.isEnabled) {
      goster('Kontrol edilemiyor', 'Güncellemeler yalnızca telefona kurulan uygulamada çalışır.');
      return;
    }
    setMesgul(true);
    otomatikBildirim.kapali = true; // Aynı anda iki güncelleme penceresi açılmasın.
    try {
      const kontrol = await Updates.checkForUpdateAsync();
      if (kontrol.isAvailable) {
        await Updates.fetchUpdateAsync();
        goster('🔄 Yeni sürüm hazır', 'Yeni sürüm indirildi. Yüklemek için mavi kutuya dokunun.', [
          { text: 'Şimdi yükle', onPress: () => Updates.reloadAsync().catch(() => {}) },
          { text: 'Sonra', style: 'cancel' },
        ]);
      } else {
        goster('✅ Uygulamanız güncel', `En güncel sürümü kullanıyorsunuz. Sürüm ${SURUM}.`);
      }
    } catch (hata) {
      goster('Kontrol edilemedi', 'İnternet bağlantınızı kontrol edip yeniden deneyin.');
    }
    setMesgul(false);
  }

  return (
    <View style={stil.kutu}>
      <Text style={stil.baslik}>Sürüm {SURUM}</Text>
      <Text style={stil.satir}>{SURUM_NOTU}</Text>
      <Pressable style={[stil.dugme, mesgul && stil.soluk]} onPress={kontrolEt} disabled={mesgul} accessibilityRole="button">
        <Text style={stil.dugmeYazi}>{mesgul ? 'Kontrol ediliyor...' : 'Güncellemeleri kontrol et'}</Text>
      </Pressable>
      <SoruPenceresi soru={soru} onKapat={() => setSoru(null)} />
    </View>
  );
}

const stil = StyleSheet.create({
  kutu: { borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 12, padding: 14, gap: 8, marginTop: 10 },
  baslik: { fontSize: 22, fontWeight: 'bold', color: RENKLER.yazi },
  satir: { fontSize: 16, color: RENKLER.yazi },
  dugme: { backgroundColor: RENKLER.ana, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  soluk: { opacity: 0.5 },
  dugmeYazi: { color: RENKLER.anaYazi, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
});
