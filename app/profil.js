// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 1 Kasım 2026, Claude Opus 5.5 · Güncelleme: 13 Aralık 2026, Claude Sonnet 5.5
//
// 2. EKRAN: PROFİL SEÇİMİ
// Kullanıcı uygulamayı nasıl kullanacağını seçer: Yaya, Tekerlekli sandalye ya da Görme engelli.
// Seçim telefona kaydedilir, bir dahaki açılışta tekrar sorulmaz.
// Görme engelli kullanıcı tek başına seçebilsin diye: ekran açılınca kendiliğinden konuşur ve
// "Görme engelli" düğmesi ekranın EN ALTINDA, en büyük düğmedir. (Ekibimizin kararı)

import { useEffect } from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { RENKLER } from '../src/renkler';
import { PROFILLER } from '../src/ayarlar/profiller';
import { profiliKaydet } from '../src/yardimcilar/profilKaydi';
import { konus } from '../src/yardimcilar/ses';
import UstCubuk from '../src/bilesenler/UstCubuk';

export default function ProfilSecimi() {
  useEffect(() => {
    konus(
      'Engelsiz Navigasyona hoş geldiniz. Görme engelliyseniz ekranın en altındaki büyük düğmeye dokunun. ' +
        'Üstte yaya, ortada tekerlekli sandalye var. Sol üst köşede yardım iste, sağ üst köşede tekrar et.'
    );
  }, []);

  async function sec(profil) {
    await profiliKaydet(profil.kod);
    konus(`${profil.ad} modu seçildi.`);
    router.replace(profil.anaEkran);
  }

  return (
    <SafeAreaView style={stil.sayfa}>
      <UstCubuk>
        <Text style={stil.soru} accessibilityRole="header">
          Nasıl kullanacaksınız?
        </Text>
      </UstCubuk>

      {[PROFILLER.yaya, PROFILLER.tekerlekli, PROFILLER.gorme].map((profil) => {
        const gorme = profil.kod === 'gorme';
        return (
          <Pressable
            key={profil.kod}
            onPress={() => sec(profil)}
            style={({ pressed }) => [stil.kart, gorme && stil.gormeKart, pressed && stil.basili]}
            accessibilityRole="button"
            accessibilityLabel={`${profil.ad}. ${profil.aciklama}`}
          >
            <Text style={stil.simge}>{profil.simge}</Text>
            <Text style={[stil.ad, gorme && stil.gormeYazi]}>{profil.ad}</Text>
            <Text style={[stil.aciklama, gorme && stil.gormeYazi]}>{profil.aciklama}</Text>
          </Pressable>
        );
      })}
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.arkaPlan, paddingBottom: 14, gap: 12 },
  soru: { fontSize: 19, fontWeight: 'bold', color: RENKLER.yazi, textAlign: 'center' },
  kart: { flex: 1, marginHorizontal: 14,backgroundColor: RENKLER.ana, borderRadius: 16, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  gormeKart: { flex: 1.8, backgroundColor: RENKLER.vurgu },
  basili: { opacity: 0.7 },
  simge: { fontSize: 36 },
  ad: { fontSize: 26, fontWeight: 'bold', color: RENKLER.anaYazi, textAlign: 'center' },
  aciklama: { fontSize: 16, color: RENKLER.anaYazi, marginTop: 4, textAlign: 'center' },
  gormeYazi: { color: RENKLER.siyah },
});
