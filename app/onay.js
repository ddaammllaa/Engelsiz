// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// ONAY EKRANI (sadece ilk açılışta)
// Kullanıcı uygulamayı kullanmadan önce sınırlarını okur ve "Okudum, kabul ediyorum" der.
// Bu ekran profil seçiminden ÖNCE geldiği için kullanıcının görme engelli olup olmadığını bilmiyoruz.
// Bu yüzden "Sesli dinle" düğmesi var: listeyi baştan sona sesli okur.
// (Bkz. Proje Defteri > 02-kararlar.md, karar 24)

import { useEffect } from 'react';
import { ScrollView, Text, View, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { RENKLER } from '../src/renkler';
import { SINIRLAR, SINIRLAR_SURUM } from '../src/ayarlar/sinirlar';
import { onayiKaydet } from '../src/yardimcilar/profilKaydi';
import { konus } from '../src/yardimcilar/ses';
import UstCubuk from '../src/bilesenler/UstCubuk';

export default function Onay() {
  function sesliDinle() {
    const metin =
      'Uygulamayı kullanmadan önce lütfen dinleyin. ' +
      SINIRLAR.map((madde, i) => `${i + 1}. ${madde}`).join(' ') +
      ' Kabul ediyorsanız ekranın en altındaki, okudum kabul ediyorum düğmesine dokunun.';
    konus(metin);
  }

  // Görme engelli kullanıcı düğme aramasın diye ekran açılınca kendiliğinden okunur.
  useEffect(() => {
    sesliDinle();
  }, []);

  async function kabulEt() {
    await onayiKaydet(SINIRLAR_SURUM);
    konus('Teşekkürler.');
    router.replace('/profil');
  }

  return (
    <SafeAreaView style={stil.sayfa}>
      <UstCubuk>
        <Text style={[stil.baslik, { fontSize: 20, textAlign: 'center' }]} accessibilityRole="header">
          Başlamadan önce
        </Text>
      </UstCubuk>
      <ScrollView contentContainerStyle={stil.icerik}>
        <Text style={stil.giris}>Bu uygulama bir yardımcıdır. Lütfen şunları okuyun:</Text>

        <Pressable style={stil.sesDugme} onPress={sesliDinle} accessibilityRole="button" accessibilityLabel="Sesli dinle. Listeyi sesli okur.">
          <Text style={stil.sesYazi}>🔊 Sesli dinle</Text>
        </Pressable>

        {SINIRLAR.map((madde, i) => (
          <View key={i} style={stil.madde} accessible accessibilityLabel={`${i + 1}. ${madde}`}>
            <Text style={stil.numara}>{i + 1}</Text>
            <Text style={stil.yazi}>{madde}</Text>
          </View>
        ))}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [stil.kabulDugme, pressed && { opacity: 0.7 }]}
        onPress={kabulEt}
        accessibilityRole="button"
        accessibilityLabel="Okudum, kabul ediyorum"
      >
        <Text style={stil.kabulYazi}>✓ Okudum, kabul ediyorum</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.arkaPlan },
  icerik: { padding: 20, gap: 14 },
  baslik: { fontSize: 28, fontWeight: 'bold', color: RENKLER.yazi },
  giris: { fontSize: 18, color: RENKLER.yazi },
  sesDugme: { borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  sesYazi: { fontSize: 20, fontWeight: 'bold', color: RENKLER.ana },
  madde: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  numara: {
    fontSize: 18, fontWeight: 'bold', color: RENKLER.anaYazi, backgroundColor: RENKLER.ana,
    width: 32, height: 32, borderRadius: 16, textAlign: 'center', lineHeight: 32,
  },
  yazi: { flex: 1, fontSize: 18, color: RENKLER.yazi, lineHeight: 26 },
  kabulDugme: { backgroundColor: RENKLER.ana, margin: 16, borderRadius: 14, paddingVertical: 20, alignItems: 'center' },
  kabulYazi: { color: RENKLER.anaYazi, fontSize: 22, fontWeight: 'bold' },
});
