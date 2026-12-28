// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// SORU PENCERESİ
// Telefonun küçük yazılı uyarı kutusu yerine, büyük kutulu düğmeleri olan kendi penceremiz.
// Kutuya basmak yazıya basmaktan kolaydır. (Bizim isteğimiz)
//
// soru = { baslik, metin, dugmeler: [{ text, style, onPress }] }  ya da pencere kapalıysa null.
// style: 'cancel' = çerçeveli kutu, 'destructive' = turuncu kutu, yoksa mavi kutu.

import { Modal, ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RENKLER } from '../renkler';
import UstCubuk from './UstCubuk';

export default function SoruPenceresi({ soru, onKapat }) {
  if (!soru) return null;
  const dugmeler = soru.dugmeler || [{ text: 'Tamam' }];

  function basildi(d) {
    onKapat(); // Önce bu pencere kapanır, düğmenin işi yeni bir soru açabilir.
    if (d.onPress) d.onPress();
  }

  return (
    <Modal visible animationType="fade" onRequestClose={onKapat}>
      <SafeAreaView style={stil.sayfa}>
        <UstCubuk yardimOncesi={onKapat} />
        <ScrollView contentContainerStyle={stil.icerik}>
          <Text style={stil.baslik} accessibilityRole="header">
            {soru.baslik}
          </Text>
          <Text style={stil.metin}>{soru.metin}</Text>
          <View style={stil.dugmeler}>
            {dugmeler.map((d) => (
              <Pressable
                key={d.text}
                style={({ pressed }) => [
                  stil.kutu,
                  d.style === 'destructive' && stil.turuncu,
                  d.style === 'cancel' && stil.cerceveli,
                  pressed && stil.basili,
                ]}
                onPress={() => basildi(d)}
                accessibilityRole="button"
              >
                <Text style={[stil.kutuYazi, d.style === 'cancel' && stil.cerceveliYazi]}>{d.text}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.arkaPlan },
  icerik: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 16 },
  baslik: { fontSize: 26, fontWeight: 'bold', color: RENKLER.yazi, textAlign: 'center' },
  metin: { fontSize: 20, color: RENKLER.yazi, textAlign: 'center' },
  dugmeler: { gap: 14, marginTop: 10 },
  kutu: { backgroundColor: RENKLER.ana, borderWidth: 3, borderColor: RENKLER.ana, borderRadius: 14, paddingVertical: 20, alignItems: 'center' },
  turuncu: { backgroundColor: RENKLER.uyari, borderColor: RENKLER.uyari },
  cerceveli: { backgroundColor: RENKLER.arkaPlan },
  basili: { opacity: 0.6 },
  kutuYazi: { fontSize: 22, fontWeight: 'bold', color: RENKLER.anaYazi, textAlign: 'center' },
  cerceveliYazi: { color: RENKLER.ana },
});
