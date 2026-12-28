// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// KÖŞE DÜĞMESİ
// Ekranın üst köşesini çapraz kaplayan renkli üçgen. Köşe, ekrana bakmadan parmakla en kolay
// bulunan yerdir. (Tasarım fikri ekibimizin.)
// Dokunma alanı üçgenden biraz büyük (kare), böylece kenarına basınca da çalışır.

import { View, Text, Pressable, StyleSheet } from 'react-native';

export const KOSE_BOYU = 120;

export default function KoseDugmesi({ taraf, renk, simge, yazi, onPress }) {
  const sol = taraf === 'sol';
  return (
    <Pressable
      style={({ pressed }) => [stil.kutu, pressed && { opacity: 0.6 }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={yazi.replace('\n', ' ')}
    >
      <View
        style={[
          stil.ucgen,
          { borderTopColor: renk },
          sol ? { borderRightWidth: KOSE_BOYU, borderRightColor: 'transparent' } : { borderLeftWidth: KOSE_BOYU, borderLeftColor: 'transparent' },
        ]}
      />
      <View style={[stil.icerik, sol ? { left: 8 } : { right: 8, alignItems: 'flex-end' }]}>
        <Text style={stil.simge}>{simge}</Text>
        <Text style={stil.yazi}>{yazi}</Text>
      </View>
    </Pressable>
  );
}

const stil = StyleSheet.create({
  kutu: { width: KOSE_BOYU, height: KOSE_BOYU },
  ucgen: { width: 0, height: 0, borderTopWidth: KOSE_BOYU },
  icerik: { position: 'absolute', top: 6 },
  simge: { fontSize: 22 },
  // İki satır ve küçük yazı: beyaz yazı üçgenin dışına taşarsa açık renkli ekranda görünmez.
  yazi: { fontSize: 15, lineHeight: 18, fontWeight: 'bold', color: '#FFFFFF' },
});
