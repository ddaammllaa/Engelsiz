// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 1 Kasım 2026, Claude Opus 5.5 · Güncelleme: 13 Aralık 2026, Claude Sonnet 5.5 · 28 Aralık 2026, Claude Opus 5.6
//
// 4. EKRAN: GÖRME ENGELLİ MODU
// Ekrana bakmadan kullanılsın diye ekran 3 BÜYÜK düğmeye bölündü:
//   1) Neredeyim?                    → Konumu sesli okur; rota varsa ne kadar kaldığını da söyler.
//   2) Nereye gitmek istiyorum?      → Hedefler tek tek okunur, istenen duyulunca ekrana dokunulur.
//                                      Birden fazla yer varsa en yakından başlayarak okunur. Rota varken "Rotayı durdur".
//   3) Yolum kapalı, başka yol bul   → Bildirilmemiş bir engelle karşılaşınca yeni yol çizer.
// Renkler siyah üstüne sarı: az gören kişilerin en kolay ayırt ettiği renk ikilisi.
// (Bkz. Proje Defteri > 02-kararlar.md, karar 18)

import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { RENKLER } from '../src/renkler';
import { profiliSil } from '../src/yardimcilar/profilKaydi';
import { konus } from '../src/yardimcilar/ses';
import UstCubuk from '../src/bilesenler/UstCubuk';
import { titret, TITRESIM } from '../src/yardimcilar/titresim';
import { konumumuAl, adresiBul } from '../src/yardimcilar/konum';
import { useNavigasyon, bolgedeMi } from '../src/yardimcilar/useNavigasyon';
import { KATEGORILER } from '../src/yardimcilar/yerler';
import TaramaSecimi from '../src/bilesenler/TaramaSecimi';

const HEDEF_SECENEKLERI = Object.entries(KATEGORILER).map(([kod, k]) => ({ kod, ...k }));

export default function GormeEngelliModu() {
  useKeepAwake(); // Yürürken ekran kapanmasın, yoksa tarif durur.
  const nav = useNavigasyon('gorme');
  const [secim, setSecim] = useState(false);
  const [yerListesi, setYerListesi] = useState(null); // Seçilen türdeki yerler, en yakın başta

  // Ekran açılınca kullanıcıya ekranda ne olduğunu sesle anlat.
  useEffect(() => {
    konus(
      'Görme engelli modu. Ekranda üç büyük düğme var. ' +
        'Üstte: Neredeyim. Ortada: Nereye gitmek istiyorum. Altta: Yolum kapalı, başka yol bul. ' +
        'Sol üst köşede yardım iste, sağ üst köşede tekrar et var.'
    );
  }, []);

  async function neredeyim() {
    konus('Konumunuz bulunuyor.');
    const konum = await konumumuAl();
    if (!konum) {
      konus('Konumunuz alınamadı. Lütfen telefonun ayarlarından konum iznini açın.');
      return;
    }
    const adres = await adresiBul(konum.latitude, konum.longitude);
    let cumle = adres && adres.street ? `Şu an ${adres.street} üzerindesiniz.` : 'Sokak adı bulunamadı.';
    cumle += bolgedeMi(konum) ? ' Pilot bölgenin içindesiniz.' : ' Pilot bölgenin dışındasınız.';
    // Dürüstlük: konumun ne kadar şaşabileceğini de söyle.
    cumle += ` Konum yaklaşık ${Math.round(konum.accuracy)} metre şaşabilir.`;
    konus(cumle + nav.durumSozu());
  }

  function nereyeGidecegim() {
    titret(TITRESIM.dokunma);
    if (nav.etkin) {
      nav.bitir();
      return;
    }
    setSecim(true); // Seçenekleri tek tek TaramaSecimi okur.
  }

  async function hedefSecildi(kod) {
    setSecim(false);
    // Uzun liste dinletmek yorucu olur: en yakın beş yer yeter.
    const liste = (await nav.hedefleriSirala(kod)).slice(0, 5);
    if (liste.length > 1) setYerListesi(liste);
    else if (liste.length === 1) nav.baslat(liste);
    else konus('Bu türde gidebileceğiniz bir yer bulunamadı.');
  }

  function yerSecildi(kod) {
    const yer = yerListesi.find((_, i) => `yer${i}` === kod);
    setYerListesi(null);
    nav.baslat([yer]);
  }

  // Titreşim dilini tanıtır. Önce sesle adını söyler, sonra o titreşimi yapar.
  function titresimleriTanit() {
    const sira = [
      ['Sağa dön.', TITRESIM.sagaDon],
      ['Sola dön.', TITRESIM.solaDon],
      ['Dur ve dinle.', TITRESIM.dur],
    ];
    konus('Titreşim dili. Önce adını söyleyeceğim, sonra telefon titreyecek. Düz devam ederken titreşim olmaz.');
    sira.forEach(([ad, desen], i) => {
      setTimeout(() => {
        konus(ad);
        setTimeout(() => titret(desen), 1300);
      }, 7500 + i * 4500);
    });
    // Ayar kapalıyken Android titreşimi susturuyor; kullanıcı bunu başka türlü fark edemez.
    setTimeout(() => {
      konus('Titreşim hissetmediyseniz, telefonun ayarlarından dokunsal geri bildirimi açın.');
    }, 7500 + sira.length * 4500);
  }

  async function profilDegistir() {
    nav.bitir();
    await profiliSil();
    router.replace('/profil');
  }

  return (
    <SafeAreaView style={stil.sayfa}>
      {/* Üst satır: köşelerde Yardım iste ve Tekrar et, ortada küçük yardımcı düğmeler */}
      <View style={stil.ustSatir}>
        <UstCubuk>
          <KucukDugme yazi="Titreşimler" onPress={titresimleriTanit} />
          {nav.etkin && (
            <KucukDugme yazi={nav.prova ? 'Provayı durdur' : 'Prova'} onPress={() => nav.setProva(!nav.prova)} />
          )}
          <KucukDugme yazi="Profil" onPress={profilDegistir} />
        </UstCubuk>
      </View>

      {nav.etkin && (
        <Text style={stil.durum}>
          {nav.etkin.hedef.ad} · {nav.bilgi.kalan} m{'\n'}
          {nav.bilgi.sonraki}
        </Text>
      )}

      <BuyukDugme yazi="Neredeyim?" simge="📍" onPress={neredeyim} ipucu="Konumunuzu sesli okur" />
      <BuyukDugme
        yazi={nav.etkin ? 'Rotayı durdur' : 'Nereye gitmek istiyorum?'}
        simge={nav.etkin ? '✖️' : '🧭'}
        onPress={nereyeGidecegim}
        ipucu={nav.etkin ? 'Yol tarifini kapatır' : 'Hedef seçer'}
      />
      <BuyukDugme yazi={'Yolum kapalı,\nbaşka yol bul'} simge="⛔" onPress={nav.yolKapali} ipucu="Önünüz kapalıysa yeni yol arar" />

      <TaramaSecimi
        acik={secim}
        secenekler={HEDEF_SECENEKLERI}
        onSec={hedefSecildi}
        onKapat={() => setSecim(false)}
      />
      <TaramaSecimi
        acik={Boolean(yerListesi)}
        giris="Birkaç yer var. Önce en yakını söylüyorum. İstediğinizi duyunca ekrana dokunun. "
        secenekler={(yerListesi || []).map((y, i) => ({
          kod: `yer${i}`,
          simge: KATEGORILER[y.tur].simge,
          ad: `${i === 0 ? 'En yakın: ' : ''}${y.ad}, ${y.mesafe} metre${y.merdivenli ? ', merdivenli' : ''}`,
        }))}
        onSec={yerSecildi}
        onKapat={() => setYerListesi(null)}
      />
    </SafeAreaView>
  );
}

function KucukDugme({ yazi, onPress }) {
  return (
    <Pressable
      style={stil.kucukDugme}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={yazi.replace('\n', ' ')}
    >
      <Text style={stil.kucukYazi}>{yazi}</Text>
    </Pressable>
  );
}

// Üç düğme aynı görünümde olduğu için bir kere tanımlayıp üç kere kullanıyoruz.
function BuyukDugme({ yazi, simge, onPress, ipucu }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [stil.buyukDugme, pressed && stil.basili]}
      accessibilityRole="button"
      accessibilityLabel={yazi.replace('\n', ' ')}
      accessibilityHint={ipucu}
    >
      <Text style={stil.simge}>{simge}</Text>
      <Text style={stil.buyukYazi}>{yazi}</Text>
    </Pressable>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.siyah, padding: 10, gap: 10 },
  // Eksi boşluklar köşe düğmelerini ekranın tam köşesine yapıştırır.
  ustSatir: { marginHorizontal: -10, marginTop: -10 },
  kucukDugme: { borderWidth: 2, borderColor: RENKLER.vurgu, borderRadius: 10, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' },
  kucukYazi: { color: RENKLER.vurgu, fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  durum: { color: RENKLER.vurgu, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  buyukDugme: {
    flex: 1, // Üç düğme ekranı eşit paylaşır
    backgroundColor: RENKLER.vurgu,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  basili: { opacity: 0.6 },
  simge: { fontSize: 48 },
  buyukYazi: { fontSize: 32, fontWeight: 'bold', color: RENKLER.siyah, textAlign: 'center' },
});
