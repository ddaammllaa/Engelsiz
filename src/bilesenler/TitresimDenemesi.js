// Bu dosya Claude (Anthropic, Claude Opus 5.6) yardımıyla yazılmıştır. Tarih: 28 Aralık 2026
//
// TİTREŞİM DENEMESİ
// Titreşim bazı telefonlarda çalışmadı. Sebebini bulmak için her yöntem ayrı bir düğmeyle tek başına denenir.
// Telefonun modeli ve varsa hata mesajı da yazılır. Sorun çözülünce bu bölüm kaldırılacak.

import { useState } from 'react';
import { View, Text, Pressable, Platform, Vibration, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RENKLER } from '../renkler';
import { titret, TITRESIM } from '../yardimcilar/titresim';

const YONTEMLER = [
  ['1. Uzun titreşim (3 saniye)', () => Vibration.vibrate(3000)],
  ['2. İki kısa titreşim', () => titret(TITRESIM.solaDon)],
  ['3. Güçlü vuruş', () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)],
  ['4. Telefonun kendi dokunma titreşimi', () => Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press)],
];

function telefonBilgisi() {
  const s = Platform.constants || {};
  if (Platform.OS !== 'android') return `${Platform.OS} ${Platform.Version}`;
  return `${s.Manufacturer || ''} ${s.Model || ''}, Android ${s.Release || ''}`;
}

export default function TitresimDenemesi() {
  const [sonuc, setSonuc] = useState('');

  async function dene([ad, calistir]) {
    try {
      Vibration.cancel();
      await calistir();
      setSonuc(`${ad}: komut gönderildi, hata yok.`);
    } catch (hata) {
      setSonuc(`${ad}: HATA: ${hata.message}`);
    }
  }

  return (
    <View style={stil.kutu}>
      <Text style={stil.baslik}>Titreşim denemesi</Text>
      <Text style={stil.satir}>Telefon: {telefonBilgisi()}</Text>
      <Text style={stil.satir}>Düğmelere tek tek basın. Hangisinde telefon titriyor?</Text>
      {YONTEMLER.map((y) => (
        <Pressable key={y[0]} style={({ pressed }) => [stil.dugme, pressed && stil.basili]} onPress={() => dene(y)} accessibilityRole="button">
          <Text style={stil.dugmeYazi}>{y[0]}</Text>
        </Pressable>
      ))}
      {sonuc !== '' && <Text style={stil.sonuc}>{sonuc}</Text>}
    </View>
  );
}

const stil = StyleSheet.create({
  kutu: { borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 12, padding: 14, gap: 10 },
  baslik: { fontSize: 22, fontWeight: 'bold', color: RENKLER.yazi },
  satir: { fontSize: 16, color: RENKLER.yazi },
  dugme: { borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center' },
  basili: { opacity: 0.5 },
  dugmeYazi: { color: RENKLER.ana, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  sonuc: { fontSize: 16, fontWeight: 'bold', color: RENKLER.yazi },
});
