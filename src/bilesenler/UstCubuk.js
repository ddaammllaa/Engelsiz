// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// ÜST ÇUBUK: her ekranda aynı yerde duran iki köşe düğmesi.
// Sol üst: Yardım iste. Sağ üst: Tekrar et. Ortaya o ekrana ait başlık ya da küçük düğmeler konur.
// (Ekibimizin kararı: bu iki düğme her zaman yukarıda sabit kalsın.)

import { View, StyleSheet } from 'react-native';
import KoseDugmesi from './KoseDugmesi';
import { yardimIste } from '../yardimcilar/yardim';
import { tekrarla } from '../yardimcilar/ses';

export default function UstCubuk({ children, yardimOncesi }) {
  function yardim() {
    // Açık bir seçim penceresi varsa önce o kapatılır (yardimOncesi).
    if (yardimOncesi) yardimOncesi();
    yardimIste();
  }

  return (
    <View style={stil.satir}>
      <KoseDugmesi taraf="sol" renk="#D50000" simge="🆘" yazi={'Yardım\niste'} onPress={yardim} />
      <View style={stil.orta}>{children}</View>
      <KoseDugmesi taraf="sag" renk="#1565C0" simge="🔁" yazi={'Tekrar\net'} onPress={tekrarla} />
    </View>
  );
}

const stil = StyleSheet.create({
  satir: { flexDirection: 'row', alignSelf: 'stretch' },
  orta: { flex: 1, justifyContent: 'center', gap: 6, paddingHorizontal: 4 },
});
