// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// SIRAYLA OKUYAN SEÇİM (görme engelli modu)
// Görme engelli kullanıcı listedeki küçük düğmeleri bulamaz. Bu yüzden seçenekler TEK TEK
// ekrana gelir ve sesli okunur. Kullanıcı istediğini duyunca EKRANIN HERHANGİ BİR YERİNE dokunur.
// Dokunmazsa birkaç saniye sonra sıradaki seçeneğe geçilir. (Kullanıcımızın önerisi.)

import { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RENKLER } from '../renkler';
import { konus, sus } from '../yardimcilar/ses';
import { titret, TITRESIM } from '../yardimcilar/titresim';
import UstCubuk from './UstCubuk';

const BEKLEME = 2500; // Seçenek söylendikten sonra dokunmayı bekleme süresi (milisaniye)
const TUR_SAYISI = 3; // Liste bu kadar kez baştan okunur, seçim yoksa kapanır.
const VAZGEC = { kod: null, ad: 'Vazgeç', simge: '✖️' };
const GIRIS = 'Hedefleri tek tek söyleyeceğim. İstediğinizi duyunca ekrana dokunun. ';

export default function TaramaSecimi({ acik, secenekler, onSec, onKapat, giris = GIRIS }) {
  const [sira, setSira] = useState(0); // Kaçıncı adımdayız
  const hepsi = [...secenekler, VAZGEC];
  const secenek = hepsi[sira % hepsi.length];
  const kapatRef = useRef(onKapat);
  kapatRef.current = onKapat;

  useEffect(() => {
    if (!acik) {
      setSira(0);
      return undefined;
    }
    if (sira >= hepsi.length * TUR_SAYISI) {
      konus('Seçim yapılmadı. Kapatıyorum.');
      kapatRef.current();
      return undefined;
    }
    let iptal = false;
    let gecildi = false;
    let sayac = null;
    const sonraki = () => {
      if (iptal || gecildi) return;
      gecildi = true;
      clearTimeout(sayac);
      sayac = setTimeout(() => {
        if (!iptal) setSira((s) => s + 1);
      }, BEKLEME);
    };
    konus(`${sira === 0 ? giris : ''}${secenek.ad}.`, sonraki);
    // Bazı telefonlar "cümle bitti" haberini vermiyor; o zaman da takılıp kalmayalım.
    sayac = setTimeout(sonraki, sira === 0 ? 12000 : 5000); // yer adları uzun olabiliyor
    return () => {
      iptal = true;
      clearTimeout(sayac);
    };
  }, [acik, sira]);

  function sec() {
    titret(TITRESIM.duzDevam);
    sus();
    if (secenek.kod) onSec(secenek.kod);
    else {
      konus('Vazgeçildi.');
      onKapat();
    }
  }

  return (
    <Modal visible={acik} animationType="fade" onRequestClose={onKapat}>
      <SafeAreaView style={stil.sayfa}>
        {/* Köşelerdeki Yardım iste ve Tekrar et burada da sabit. */}
        <View style={stil.ust}>
          <UstCubuk yardimOncesi={onKapat} />
        </View>
        {/* Geri kalan ekranın tamamı tek bir düğme. Etiketi sabit: ekran okuyucu her adımda araya girip konuşmasın. */}
        <Pressable style={stil.dugme} onPress={sec} accessibilityRole="button" accessibilityLabel="Duyduğunuz hedefi seç">
          <Text style={stil.simge}>{secenek.simge}</Text>
          <Text style={stil.ad}>{secenek.ad}</Text>
          <Text style={stil.ipucu}>Seçmek için dokunun</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.siyah, padding: 10, gap: 10 },
  ust: { marginHorizontal: -10, marginTop: -10 },
  dugme: { flex: 1, backgroundColor: RENKLER.vurgu, borderRadius: 24, alignItems: 'center', justifyContent: 'center', padding: 20 },
  simge: { fontSize: 96 },
  ad: { fontSize: 44, fontWeight: 'bold', color: RENKLER.siyah, textAlign: 'center', marginTop: 16 },
  ipucu: { fontSize: 22, color: RENKLER.siyah, marginTop: 24 },
});
