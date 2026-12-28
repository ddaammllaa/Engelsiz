// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 28 Aralık 2026
//
// SÜRÜM BİLGİSİ
// Telefondaki uygulamanın hangi güncellemede olduğunu gösterir ve "Güncellemeleri kontrol et" düğmesi verir.
// Böylece bir güncelleme yayınladığımızda telefona gelip gelmediğini görebiliriz. (Bizim isteğimiz)
// Her yeni güncellemede SURUM_NOTU satırını değiştiriyoruz; ekranda bu satırı görüyorsak güncelleme gelmiştir.

import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Updates from 'expo-updates';
import { RENKLER } from '../renkler';
import { konus } from '../yardimcilar/ses';

export const SURUM_NOTU = 'Güncelleme 2: titreşim düzeltildi, yeni titreşim dili';

export default function SurumBilgisi() {
  const { currentlyRunning, isUpdatePending } = Updates.useUpdates();
  const [sonuc, setSonuc] = useState('');
  const [mesgul, setMesgul] = useState(false);

  // Güncelleme sistemi Expo Go'da ve geliştirme sırasında kapalıdır.
  const kapali = __DEV__ || !Updates.isEnabled;
  const tarih = currentlyRunning.createdAt ? currentlyRunning.createdAt.toLocaleString('tr-TR') : '';

  async function kontrolEt() {
    setMesgul(true);
    setSonuc('Kontrol ediliyor...');
    try {
      const kontrol = await Updates.checkForUpdateAsync();
      if (!kontrol.isAvailable) {
        setSonuc('Uygulamanız güncel. Yeni güncelleme yok.');
      } else {
        setSonuc('Yeni güncelleme bulundu, indiriliyor...');
        await Updates.fetchUpdateAsync();
        setSonuc('Güncelleme indirildi. Uygulamayı yenilemek için aşağıdaki düğmeye basın.');
        konus('Yeni güncelleme indirildi.');
      }
    } catch (hata) {
      setSonuc('Kontrol edilemedi. İnternet bağlantınızı kontrol edin.');
    }
    setMesgul(false);
  }

  return (
    <View style={stil.kutu} accessible accessibilityLabel="Sürüm bilgisi">
      <Text style={stil.baslik}>Sürüm bilgisi</Text>
      <Text style={stil.satir}>Not: {SURUM_NOTU}</Text>
      <Text style={stil.satir}>Uygulama sürümü: {Updates.runtimeVersion || '—'}</Text>
      {kapali ? (
        <Text style={stil.satir}>Güncelleme sistemi bu çalıştırmada kapalı (Expo Go ya da geliştirme).</Text>
      ) : (
        <>
          <Text style={stil.satir}>Kanal: {Updates.channel || '—'}</Text>
          <Text style={stil.satir}>
            {currentlyRunning.isEmbeddedLaunch
              ? 'Şu an: kurulum dosyasındaki ilk sürüm (hiç güncelleme alınmamış).'
              : `Şu an: güncelleme ${String(currentlyRunning.updateId).slice(0, 8)}, ${tarih}`}
          </Text>
          <Pressable style={[stil.dugme, mesgul && { opacity: 0.5 }]} onPress={kontrolEt} disabled={mesgul} accessibilityRole="button">
            <Text style={stil.dugmeYazi}>Güncellemeleri kontrol et</Text>
          </Pressable>
          {isUpdatePending && (
            <Pressable style={[stil.dugme, stil.yukle]} onPress={() => Updates.reloadAsync().catch(() => {})} accessibilityRole="button">
              <Text style={stil.dugmeYazi}>İndirilen güncellemeyi şimdi yükle</Text>
            </Pressable>
          )}
          {sonuc !== '' && <Text style={stil.sonuc}>{sonuc}</Text>}
        </>
      )}
    </View>
  );
}

const stil = StyleSheet.create({
  kutu: { borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 12, padding: 14, gap: 8, marginTop: 10 },
  baslik: { fontSize: 20, fontWeight: 'bold', color: RENKLER.yazi },
  satir: { fontSize: 16, color: RENKLER.yazi },
  dugme: { backgroundColor: RENKLER.ana, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  yukle: { backgroundColor: RENKLER.uyari },
  dugmeYazi: { color: RENKLER.anaYazi, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  sonuc: { fontSize: 17, fontWeight: 'bold', color: RENKLER.yazi },
});
