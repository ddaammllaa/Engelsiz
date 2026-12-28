// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 1 Kasım 2026, Claude Opus 5.5 · Güncelleme: 13 Aralık 2026, Claude Sonnet 5.5
//
// 3. EKRAN: HARİTA (Yaya ve Tekerlekli sandalye profilleri için ana ekran)
// - Harita görüntüsü OpenFreeMap'ten, yol bilgisi OpenStreetMap'ten gelir (bkz. HaritaGorunumu.js).
// - Pilot bölge çerçevesini, rotayı (kalın mavi çizgi) ve bildirilen engelleri gösterir.
// - "Nereye gitmek istiyorsunuz?" → yer türü seçilir. Haritaya uzun basıp "Buraya git" de denebilir.
// - "Engel bildir" → tür seçilir; engel, uzun basılan noktaya ya da bulunduğunuz yere konur.
// - Engel işaretine dokununca "Engel kalktı" denebilir.
// - Aynı listeden kalıcı "Merdiven var" / "Rampa var" bilgisi de eklenir; başkaları onaylayabilir.

import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import HaritaGorunumu from '../src/bilesenler/HaritaGorunumu';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { RENKLER } from '../src/renkler';
import { PILOT_BOLGE } from '../src/ayarlar/pilotBolge';
import yollar from '../src/veri/yollar.json';
import { cokgenIcinde } from '../src/yardimcilar/geometri';
import { PROFILLER } from '../src/ayarlar/profiller';
import { ENGEL_TURLERI } from '../src/ayarlar/engelTurleri';
import { OZELLIK_TURLERI } from '../src/ayarlar/ozellikTurleri';
import { profiliOku, profiliSil } from '../src/yardimcilar/profilKaydi';
import { konumumuAl } from '../src/yardimcilar/konum';
import { konus } from '../src/yardimcilar/ses';
import { useNavigasyon, bolgedeMi } from '../src/yardimcilar/useNavigasyon';
import { engelKalkti, ORTAK_MI } from '../src/yardimcilar/engeller';
import { KATEGORILER, YERLER } from '../src/yardimcilar/yerler';
import UstCubuk from '../src/bilesenler/UstCubuk';
import SecimPenceresi from '../src/bilesenler/SecimPenceresi';
import SoruPenceresi from '../src/bilesenler/SoruPenceresi';

const HEDEF_SECENEKLERI = Object.entries(KATEGORILER).map(([kod, k]) => ({ kod, ...k }));

const OZELLIK_ONEKI = 'ozellik:';

// Haritadaki renkler. Sabit bilgi ÇİZGİ, kullanıcıların eklediği (değişebilen) bilgi NOKTA olarak gösterilir.
const ENGEL_RENGI = '#D50000';
const MERDIVEN_RENGI = '#F9A825';

// OpenStreetMap verisinde kayıtlı merdivenlerden pilot bölgenin içinde olanlar.
// (Dışarıdakiler haritada gösterilmez ama rota hesabı yine bilir.)
const MERDIVENLER = yollar
  .filter((y) => y.e.highway === 'steps')
  .map((y) => y.n.map(([latitude, longitude]) => ({ latitude, longitude })))
  .filter((cizgi) => cizgi.some((p) => cokgenIcinde(p, PILOT_BOLGE.cerceve)));

export default function Harita() {
  useKeepAwake(); // Yürürken ekran kapanmasın.
  const harita = useRef(null); // Haritayı koddan kımıldatabilmek için bir "kumanda"
  const [profil, setProfil] = useState(null);
  const [isaret, setIsaret] = useState(null); // Uzun basılan nokta
  const [hedefPenceresi, setHedefPenceresi] = useState(false);
  const [engelPenceresi, setEngelPenceresi] = useState(false);
  const [yerlerAcik, setYerlerAcik] = useState(false);
  const nav = useNavigasyon(profil ? profil.kod : null);
  const [yerListesi, setYerListesi] = useState(null); // Seçilen türdeki yerler
  const [soru, setSoru] = useState(null); // Açık olan soru ya da bilgi penceresi
  const sor = (baslik, metin, dugmeler) => setSoru({ baslik, metin, dugmeler });

  useEffect(() => {
    profiliOku().then((kod) => setProfil(PROFILLER[kod] || null));
  }, []);

  // Haritadaki mavi nokta: bulunduğunuz yer.
  const [benimYerim, setBenimYerim] = useState(null);
  useEffect(() => {
    let abonelik = null;
    let kapandi = false;
    (async () => {
      if (!(await konumumuAl())) return; // İzin de burada istenir.
      const a = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 3, timeInterval: 2000 },
        (s) => setBenimYerim({ latitude: s.coords.latitude, longitude: s.coords.longitude })
      );
      if (kapandi) a.remove();
      else abonelik = a;
    })().catch(() => {});
    return () => {
      kapandi = true;
      if (abonelik) abonelik.remove();
    };
  }, []);

  // Seçilen profile göre yalnızca ilgili engel türleri sunulur.
  const engelSecenekleri = Object.entries(ENGEL_TURLERI)
    .filter(([kod]) => kod !== 'bilinmiyor')
    .map(([kod, t]) => ({ kod, ...t }))
    // En sona kalıcı bilgiler: merdiven ve rampa. Engel türlerinde de "rampa" (kapalı rampa) olduğu için
    // karışmasınlar diye kodlarının başına "ozellik:" ekliyoruz.
    .concat(Object.entries(OZELLIK_TURLERI).map(([kod, t]) => ({ kod: OZELLIK_ONEKI + kod, ...t })));

  async function ozellikSecildi(tur) {
    // Kalıcı bilgi olduğu için yerini haritada elle göstermek gerekir (GPS birkaç metre şaşabilir).
    if (!isaret) {
      sor('Yerini gösterin', 'Haritada tam yerine uzun basın, sonra "Engel bildir"e dokunup tekrar seçin.');
      return;
    }
    try {
      if (!(await nav.ozellikBildir(tur, isaret))) {
        sor('Yoldan uzak', 'İşareti haritadaki bir yolun üzerine koyun.');
        return;
      }
      setIsaret(null);
      konus('Kaydedildi. Teşekkürler.');
      sor('Teşekkürler', tur === 'rampa' ? 'Rampa, onaylanınca rota hesabında kullanılacak.' : 'Merdiven kaydedildi.');
    } catch (hata) {
      sor('Gönderilemedi', 'İnternet bağlantınızı kontrol edip tekrar deneyin.');
    }
  }

  function ozellikDokunuldu(o) {
    const tur = OZELLIK_TURLERI[o.tur];
    const oyVer = async (varMi) => {
      try {
        await nav.ozellikOyu(o.id, varMi);
      } catch (hata) {
        sor('Gönderilemedi', 'İnternet bağlantınızı kontrol edin.');
      }
    };
    const durum = o.etkin ? '' : 'Henüz onaylanmadı, rota hesabında kullanılmıyor. ';
    sor(`${tur.simge} ${tur.ad}`, `${durum}Bunu yerinde gördünüz mü?`, [
      { text: 'Evet, gördüm', onPress: () => oyVer(true) },
      { text: 'Böyle bir şey yok', style: 'destructive', onPress: () => oyVer(false) },
      { text: 'Kapat', style: 'cancel' },
    ]);
  }

  async function hedefSecildi(kod) {
    setHedefPenceresi(false);
    const liste = await nav.hedefleriSirala(kod);
    if (!liste.length) {
      sor('Yol bulunamadı', 'Bu türde gidebileceğiniz bir yer bulunamadı.');
      return;
    }
    if (liste.length === 1) {
      await git(liste);
      return;
    }
    // Birden fazla yer varsa kullanıcı seçsin; en yakın en üstte.
    konus(`En yakını ${liste[0].ad}, ${liste[0].mesafe} metre. Başka birini de seçebilirsiniz.`);
    setYerListesi(liste);
  }

  function yerSecildi(kod) {
    const yer = yerListesi[Number(kod)];
    setYerListesi(null);
    git([yer]);
  }

  async function git(adaylar) {
    setIsaret(null);
    if (await nav.baslat(adaylar)) {
      harita.current?.animateToRegion({ ...PILOT_BOLGE.merkez, ...PILOT_BOLGE.yakinlik });
    }
  }

  async function engelSecildi(tur) {
    setEngelPenceresi(false);
    if (tur.startsWith(OZELLIK_ONEKI)) {
      await ozellikSecildi(tur.slice(OZELLIK_ONEKI.length));
      return;
    }
    let nokta = isaret;
    if (!nokta) nokta = await konumumuAl();
    if (!nokta || !bolgedeMi(nokta)) {
      sor('Engelin yeri', 'Pilot bölgede değilsiniz. Haritada engelin olduğu yere uzun basın, sonra "Engel bildir"e dokunun.');
      return;
    }
    try {
      await nav.bildir(tur, nokta);
      setIsaret(null);
      konus('Engel bildirildi. Teşekkürler.');
      sor('Teşekkürler', ORTAK_MI ? 'Engel herkese bildirildi.' : 'Engel bu telefonda kaydedildi.');
    } catch (hata) {
      sor('Gönderilemedi', 'İnternet bağlantınızı kontrol edip tekrar deneyin.');
    }
  }

  function engeleDokunuldu(g) {
    const tur = ENGEL_TURLERI[g.tur];
    sor(`${tur.simge} ${tur.ad}`, 'Bu engel hâlâ orada mı?', [
      { text: 'Evet, duruyor' },
      {
        text: 'Hayır, kalkmış',
        style: 'destructive',
        onPress: async () => {
          try {
            await engelKalkti(g.id);
            await nav.engelleriYenile();
          } catch (hata) {
            sor('Gönderilemedi', 'İnternet bağlantınızı kontrol edin.');
          }
        },
      },
    ]);
  }

  async function konumumaGit() {
    const konum = await konumumuAl();
    if (!konum) {
      sor('Konum alınamadı', 'Lütfen telefonun ayarlarından konum iznini açın.');
      return;
    }
    harita.current?.animateToRegion({ ...konum, latitudeDelta: 0.003, longitudeDelta: 0.003 });
  }

  async function profilDegistir() {
    await profiliSil();
    router.replace('/profil');
  }

  // Haritada gösterilecek çizgiler (sıra önemli: sonraki öncekinin üstüne çizilir).
  const cizgiler = [
    // Kendi çizdiğimiz iki ana yaya yolu: Fethiye Caddesi (mor) ve Yürüyüş Yolu (yeşil)
    { noktalar: PILOT_BOLGE.fethiyeCaddesi, renk: '#7B1FA2', kalinlik: 6 },
    { noktalar: PILOT_BOLGE.yuruyusYolu, renk: '#2E7D32', kalinlik: 6 },
    ...(nav.etkin ? [{ noktalar: nav.etkin.rota.noktalar, renk: '#1565C0', kalinlik: 8 }] : []),
    ...MERDIVENLER.map((noktalar) => ({ noktalar, renk: MERDIVEN_RENGI, kalinlik: 8 })),
  ];

  // Haritadaki işaretler. Yerler ve seçilen nokta "iğne", değişebilen bilgiler "nokta".
  const igne = (id, nokta, renk) => ({ id, nokta, renk, bicim: 'igne' });
  const nokta = (id, konum, renk, soluk) => ({ id, nokta: konum, renk, soluk, bicim: 'nokta' });
  const isaretler = [
    ...(yerlerAcik ? YERLER.map((y, i) => igne(`yer-${i}`, y, '#C2379B')) : []),
    ...nav.engeller.map((g) => nokta(`engel-${g.id}`, g, ENGEL_RENGI)),
    ...nav.ozellikler.map((o) => nokta(`ozellik-${o.id}`, o, OZELLIK_TURLERI[o.tur].renk, !o.etkin)),
    ...(nav.etkin ? [igne('hedef', nav.etkin.hedef, '#2E7D32')] : []),
    ...(benimYerim ? [nokta('ben', benimYerim, '#4285F4')] : []),
    ...(nav.etkin && nav.konum ? [nokta('yuruyen', nav.konum, '#00C853')] : []),
    ...(isaret ? [igne('secilen', isaret, '#EF6C00')] : []),
  ];

  function isaretDokunuldu(id) {
    const [tur, ...gerisi] = id.split('-');
    const no = gerisi.join('-');
    if (tur === 'engel') {
      const g = nav.engeller.find((x) => String(x.id) === no);
      if (g) engeleDokunuldu(g);
    } else if (tur === 'ozellik') {
      const o = nav.ozellikler.find((x) => String(x.id) === no);
      if (o) ozellikDokunuldu(o);
    } else if (tur === 'yer') {
      const y = YERLER[Number(no)];
      sor(`${KATEGORILER[y.tur].simge} ${y.ad}`, 'Buraya gitmek ister misiniz?', [
        { text: 'Evet, buraya git', onPress: () => git([y]) },
        { text: 'Kapat', style: 'cancel' },
      ]);
    }
  }

  return (
    <SafeAreaView style={stil.sayfa}>
      <UstCubuk>
        {profil && (
          <View style={stil.serit}>
            <Text style={stil.seritYazi}>
              {profil.simge} {profil.ad}
            </Text>
          </View>
        )}
      </UstCubuk>

      {nav.etkin && (
        <View style={stil.rotaKutusu} accessibilityLiveRegion="polite">
          <Text style={stil.rotaBaslik}>
            {nav.etkin.hedef.ad} · {nav.bilgi.kalan} m
          </Text>
          <Text style={stil.rotaYazi}>{nav.bilgi.sonraki}</Text>
          <View style={stil.satir}>
            <Dugme yazi={nav.prova ? 'Provayı durdur' : '▶ Prova yürüyüşü'} onPress={() => nav.setProva(!nav.prova)} />
            <Dugme yazi="Yolum kapalı" onPress={nav.yolKapali} />
            <Dugme yazi="Bitir" onPress={nav.bitir} />
          </View>
        </View>
      )}

      <HaritaGorunumu
        ref={harita}
        style={stil.harita}
        ilkBolge={{ ...PILOT_BOLGE.merkez, ...PILOT_BOLGE.yakinlik }}
        cerceve={PILOT_BOLGE.cerceve}
        cizgiler={cizgiler}
        isaretler={isaretler}
        onUzunBas={setIsaret}
        onIsaretBas={isaretDokunuldu}
      />

      {isaret && (
        <View style={stil.koordinatKutusu}>
          <Text style={stil.koordinatYazi}>
            📌 {isaret.latitude.toFixed(6)}, {isaret.longitude.toFixed(6)}
          </Text>
          <View style={stil.satir}>
            <Dugme yazi="Buraya git" onPress={() => git([{ ...isaret, ad: 'Seçtiğiniz nokta' }])} />
            <Dugme yazi="Engel bildir" onPress={() => setEngelPenceresi(true)} />
            <Dugme yazi="Kapat" onPress={() => setIsaret(null)} />
          </View>
        </View>
      )}

      <View style={stil.altPanel}>
          <View style={stil.aciklamaSatiri}>
            <Text style={[stil.etiket, { color: '#7B1FA2' }]}>━ Fethiye Cd.</Text>
            <Text style={[stil.etiket, { color: '#2E7D32' }]}>━ Yürüyüş Yolu</Text>
            <Text style={[stil.etiket, { color: RENKLER.ana }]}>▢ Pilot bölge</Text>
          </View>
          <View style={stil.aciklamaSatiri}>
            <Text style={[stil.etiket, { color: '#B26A00' }]}>━ ● Merdiven</Text>
            <Text style={[stil.etiket, { color: ENGEL_RENGI }]}>● Engel</Text>
            <Text style={[stil.etiket, { color: OZELLIK_TURLERI.rampa.renk }]}>● Rampa</Text>
          </View>
          <Pressable style={stil.buyukDugme} onPress={() => setHedefPenceresi(true)} accessibilityRole="button">
            <Text style={stil.buyukDugmeYazi}>📍 Nereye gitmek istiyorsunuz?</Text>
          </Pressable>
          <Pressable style={[stil.buyukDugme, stil.engelDugme]} onPress={() => setEngelPenceresi(true)} accessibilityRole="button">
            <Text style={stil.buyukDugmeYazi}>⚠️ Engel, merdiven, rampa bildir</Text>
          </Pressable>
          <View style={stil.satir}>
            <Dugme yazi={yerlerAcik ? 'Yerleri gizle' : 'Yerler'} onPress={() => setYerlerAcik(!yerlerAcik)} />
            <Dugme yazi="Konumum" onPress={konumumaGit} />
            <Dugme yazi="Sınırlar" onPress={() => router.push('/sinirlar')} />
            <Dugme yazi="Profil" onPress={profilDegistir} />
          </View>
        </View>

      <SecimPenceresi
        acik={hedefPenceresi}
        baslik="Nereye gitmek istiyorsunuz?"
        secenekler={HEDEF_SECENEKLERI}
        onSec={hedefSecildi}
        onKapat={() => setHedefPenceresi(false)}
      />
      <SecimPenceresi
        acik={Boolean(yerListesi)}
        baslik="Hangisine gitmek istiyorsunuz?"
        secenekler={(yerListesi || []).map((y, i) => ({
          kod: String(i),
          simge: KATEGORILER[y.tur].simge,
          ad: `${i === 0 ? 'En yakın: ' : ''}${y.ad} · ${y.mesafe} m`,
        }))}
        onSec={yerSecildi}
        onKapat={() => setYerListesi(null)}
      />
      <SecimPenceresi
        acik={engelPenceresi}
        baslik="Ne gördünüz?"
        secenekler={engelSecenekleri}
        onSec={engelSecildi}
        onKapat={() => setEngelPenceresi(false)}
      />
      <SoruPenceresi soru={soru} onKapat={() => setSoru(null)} />
    </SafeAreaView>
  );
}

function Dugme({ yazi, onPress }) {
  return (
    <Pressable style={({ pressed }) => [stil.kucukDugme, pressed && { opacity: 0.7 }]} onPress={onPress} accessibilityRole="button">
      <Text style={stil.kucukDugmeYazi}>{yazi}</Text>
    </Pressable>
  );
}

const stil = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: RENKLER.arkaPlan },
  serit: { backgroundColor: RENKLER.vurgu, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center' },
  seritYazi: { fontSize: 15, fontWeight: 'bold', color: RENKLER.siyah, textAlign: 'center' },
  rotaKutusu: { padding: 10, gap: 6, backgroundColor: '#E3F2FD' },
  rotaBaslik: { fontSize: 20, fontWeight: 'bold', color: RENKLER.yazi },
  rotaYazi: { fontSize: 17, color: RENKLER.yazi },
  harita: { flex: 1 },
  koordinatKutusu: { backgroundColor: '#FFF3E0', padding: 8, gap: 6, alignItems: 'stretch', borderTopWidth: 2, borderColor: 'orange' },
  koordinatYazi: { fontSize: 16, fontWeight: 'bold', color: RENKLER.yazi, textAlign: 'center' },
  altPanel: { padding: 10, gap: 8, borderTopWidth: 1, borderColor: RENKLER.cerceve },
  buyukDugme: { backgroundColor: RENKLER.ana, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  engelDugme: { backgroundColor: RENKLER.uyari },
  buyukDugmeYazi: { color: RENKLER.anaYazi, fontSize: 20, fontWeight: 'bold' },
  satir: { flexDirection: 'row', gap: 6 },
  aciklamaSatiri: { flexDirection: 'row', justifyContent: 'space-between' },
  etiket: { fontSize: 14, fontWeight: 'bold' },
  kucukDugme: { flex: 1, borderWidth: 2, borderColor: RENKLER.ana, borderRadius: 10, paddingVertical: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: RENKLER.arkaPlan },
  kucukDugmeYazi: { color: RENKLER.ana, fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
});
