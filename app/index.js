// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 1 Kasım 2026, Claude Opus 5.5 · Güncelleme: 13 Aralık 2026, Claude Sonnet 5.5
//
// 1. EKRAN: AÇILIŞ ("Hoş geldiniz")
// Uygulama açılınca ilk bu ekran görünür. Sıra şöyle:
//   1) Sınırlar daha önce kabul edilmediyse → Onay ekranı
//   2) Sonra HER AÇILIŞTA → Profil Seçimi ekranı (sesli). (Ekibimizin kararı, 13 Aralık 2026)

import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { RENKLER } from '../src/renkler';
import { onayiOku } from '../src/yardimcilar/profilKaydi';
import { SINIRLAR_SURUM } from '../src/ayarlar/sinirlar';

export default function Acilis() {
  useEffect(() => {
    let iptal = false;
    async function yonlendir() {
      const onaySurumu = await onayiOku();
      const hedef = onaySurumu < SINIRLAR_SURUM ? '/onay' : '/profil';
      // 1,5 saniye karşılama ekranını göster, sonra geç.
      setTimeout(() => {
        if (!iptal) router.replace(hedef);
      }, 1500);
    }
    yonlendir();
    return () => {
      iptal = true;
    };
  }, []);

  return (
    <View style={stil.kutu} accessible accessibilityLabel="Engelsiz Navigasyon'a hoş geldiniz.">
      <Text style={stil.simge}>🧭</Text>
      <Text style={stil.hosgeldiniz}>Hoş geldiniz</Text>
      <Text style={stil.baslik}>Engelsiz{'\n'}Navigasyon</Text>
      <Text style={stil.slogan}>En kısa yol değil,{'\n'}en uygun yol.</Text>
    </View>
  );
}

const stil = StyleSheet.create({
  kutu: { flex: 1, backgroundColor: RENKLER.ana, alignItems: 'center', justifyContent: 'center', padding: 24 },
  simge: { fontSize: 72, marginBottom: 16 },
  hosgeldiniz: { fontSize: 26, color: RENKLER.anaYazi, marginBottom: 8 },
  baslik: { fontSize: 40, fontWeight: 'bold', color: RENKLER.anaYazi, textAlign: 'center' },
  slogan: { fontSize: 22, color: RENKLER.vurgu, textAlign: 'center', marginTop: 24 },
});
