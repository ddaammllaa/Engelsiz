// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// 5. EKRAN: UYGULAMANIN SINIRLARI
// Uygulamanın yapamadıklarını dürüstçe söylüyoruz. Kullanıcı neye güvenip neye güvenmeyeceğini bilmeli.
// (Bkz. Proje Defteri > 08-uygulamanin-sinirlari.md)

import { ScrollView, Text, View, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import UstCubuk from '../src/bilesenler/UstCubuk';
import SurumBilgisi from '../src/bilesenler/SurumBilgisi';
import TitresimDenemesi from '../src/bilesenler/TitresimDenemesi';
import { RENKLER } from '../src/renkler';
import { SINIRLAR } from '../src/ayarlar/sinirlar';



export default function Sinirlar() {
  return (
    <SafeAreaView style={stil.sayfa}>
    <UstCubuk>
      <Pressable style={stil.geri} onPress={() => router.back()} accessibilityRole="button">
        <Text style={stil.geriYazi}>← Geri</Text>
      </Pressable>
    </UstCubuk>
    <ScrollView contentContainerStyle={stil.icerik}>
      <Text style={stil.giris}>Bu uygulama bir yardımcıdır. Lütfen şunları bilerek kullanın:</Text>
      {SINIRLAR.map((madde, i) => (
        <View key={i} style={stil.madde} accessible accessibilityLabel={`${i + 1}. ${madde}`}>
          <Text style={stil.numara}>{i + 1}</Text>
          <Text style={stil.yazi}>{madde}</Text>
        </View>
      ))}
      <SurumBilgisi />
      <TitresimDenemesi />
    </ScrollView>
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.arkaPlan },
  icerik: { padding: 20, gap: 14 },
  geri: { borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  geriYazi: { color: RENKLER.ana, fontSize: 18, fontWeight: 'bold' },
  giris: { fontSize: 20, fontWeight: 'bold', color: RENKLER.yazi },
  madde: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  numara: {
    fontSize: 18, fontWeight: 'bold', color: RENKLER.anaYazi, backgroundColor: RENKLER.ana,
    width: 32, height: 32, borderRadius: 16, textAlign: 'center', lineHeight: 32,
  },
  yazi: { flex: 1, fontSize: 18, color: RENKLER.yazi, lineHeight: 26 },
});
