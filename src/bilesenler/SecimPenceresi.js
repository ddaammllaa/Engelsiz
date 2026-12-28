// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// SEÇİM PENCERESİ
// Ekranı kaplayan, büyük düğmeli liste. Hedef seçerken ve engel türü seçerken aynı pencereyi kullanırız.

import { Modal, ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RENKLER } from '../renkler';
import UstCubuk from './UstCubuk';

export default function SecimPenceresi({ acik, baslik, secenekler, onSec, onKapat }) {
  return (
    <Modal visible={acik} animationType="slide" onRequestClose={onKapat}>
      <SafeAreaView style={stil.sayfa}>
        <View style={stil.ust}>
          <UstCubuk yardimOncesi={onKapat}>
            <Text style={stil.baslik} accessibilityRole="header">
              {baslik}
            </Text>
          </UstCubuk>
        </View>
        <ScrollView contentContainerStyle={stil.liste}>
          {secenekler.map((s) => (
            <Pressable
              key={s.kod}
              style={({ pressed }) => [stil.dugme, pressed && stil.basili]}
              onPress={() => onSec(s.kod)}
              accessibilityRole="button"
              accessibilityLabel={s.ad}
            >
              <Text style={stil.yazi}>
                {s.simge}  {s.ad}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <Pressable style={stil.vazgec} onPress={onKapat} accessibilityRole="button" accessibilityLabel="Vazgeç">
          <Text style={stil.vazgecYazi}>Vazgeç</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.siyah, padding: 12, gap: 10 },
  ust: { marginHorizontal: -12, marginTop: -12 },
  baslik: { color: RENKLER.vurgu, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  liste: { gap: 10 },
  dugme: { backgroundColor: RENKLER.vurgu, borderRadius: 14, paddingVertical: 20, paddingHorizontal: 16 },
  basili: { opacity: 0.6 },
  yazi: { fontSize: 24, fontWeight: 'bold', color: RENKLER.siyah },
  vazgec: { borderWidth: 2, borderColor: RENKLER.vurgu, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  vazgecYazi: { color: RENKLER.vurgu, fontSize: 22, fontWeight: 'bold' },
});
