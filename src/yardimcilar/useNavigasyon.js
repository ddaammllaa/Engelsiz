// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// NAVİGASYON YÖNETİCİSİ
// Harita ekranı ve görme engelli ekranı aynı navigasyonu kullanır. Bu dosya:
//   - engelleri düzenli olarak yeniler,
//   - hedefe rota hesaplar,
//   - konumu takip edip yeri gelince sesli ve titreşimli tarif verir,
//   - yoldan çıkılınca ya da yola yeni engel çıkınca rotayı yeniden hesaplar.
// PROVA: Pilot bölgede değilken uygulamayı denemek için rota üzerinde yürüyormuş gibi yapar.

import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import yollar from '../veri/yollar.json';
import { PILOT_BOLGE } from '../ayarlar/pilotBolge';
import { ENGEL_TURLERI } from '../ayarlar/engelTurleri';
import { agKur, rotaBul, ozellikleriUygula, yolaUzaklik, MERDIVEN_EK_SINIRI } from './rota';
import { ozellikleriOku, ozellikEkle, ozellikOyla } from './ozellikler';
import { YOLA_EN_FAZLA } from '../ayarlar/ozellikTurleri';
import { tarifleriCikar, sureDakika } from './tarif';
import { uzaklik, yonAcisi, yonAdi, cizgideKonum, cizgideNokta, goreceliYon } from './geometri';
import { engelleriOku, engelEkle } from './engeller';
import { konumumuAl } from './konum';
import { enYakinlar } from './yerler';
import { konus } from './ses';
import { titret, TITRESIM } from './titresim';

const UYARI_MESAFESI = 12; // Dönüşe bu kadar metre kala söyle.
const SAPMA_SINIRI = 25; // Rotadan bu kadar uzaklaşınca "yoldan çıktınız".
const BOLGE_SINIRI = 900; // Merkeze bundan uzaksanız pilot bölgede sayılmazsınız.

const ag = agKur(yollar);

export function bolgedeMi(konum) {
  return uzaklik(konum, PILOT_BOLGE.merkez) <= BOLGE_SINIRI;
}

export function useNavigasyon(profil) {
  const [engeller, setEngeller] = useState([]);
  const [etkin, setEtkin] = useState(null); // { rota, tarifler, hedef }
  const [bilgi, setBilgi] = useState({ kalan: 0, sonraki: '' });
  const [konum, setKonum] = useState(null); // rota takibinde kullanılan konum
  const [prova, setProva] = useState(false);

  // Zamanlayıcıların her zaman en güncel değeri görmesi için "ref" (not kâğıdı) kullanıyoruz.
  const engelRef = useRef([]);
  const [ozellikler, setOzellikler] = useState([]); // kullanıcıların eklediği merdiven ve rampalar
  const ozellikRef = useRef([]);
  const agRef = useRef(ag); // eklemeler işlenmiş yol ağı
  const etkinRef = useRef(null);
  const konumRef = useRef(null);
  const sapmaRef = useRef(0);
  const provaYolRef = useRef(0);
  const pusulaRef = useRef(null); // Telefonun baktığı yön (derece). Bilinmiyorsa null.

  // Görme engelli modunda pusulayı dinle: "güneye" yerine "sağınıza dönün" diyebilmek için.
  useEffect(() => {
    if (profil !== 'gorme') return undefined;
    let abonelik = null;
    let kapandi = false;
    (async () => {
      const izin = await Location.requestForegroundPermissionsAsync();
      if (izin.status !== 'granted') return;
      const a = await Location.watchHeadingAsync((p) => {
        const aci = p.trueHeading >= 0 ? p.trueHeading : p.magHeading;
        // accuracy 0-1: pusula güvenilmez, o zaman kullanma.
        pusulaRef.current = p.accuracy >= 2 ? aci : null;
      });
      if (kapandi) a.remove();
      else abonelik = a;
    })().catch(() => {});
    return () => {
      kapandi = true;
      if (abonelik) abonelik.remove();
    };
  }, [profil]);

  // Verilen açıya nasıl yürüneceğini söyler. Pusula yoksa ana yönü (kuzey, güney...) söyler.
  function yonSozu(aci) {
    if (profil === 'gorme' && pusulaRef.current !== null) return goreceliYon(aci, pusulaRef.current);
    return `${yonAdi(aci)} doğru yürüyün.`;
  }

  function etkinlestir(yeni) {
    etkinRef.current = yeni;
    provaYolRef.current = 0;
    sapmaRef.current = 0;
    setEtkin(yeni);
    if (yeni) setBilgi({ kalan: yeni.rota.mesafe, sonraki: yeni.tarifler[0].metin });
    else setProva(false);
  }

  const ozellikleriYenile = useCallback(async () => {
    try {
      const liste = await ozellikleriOku();
      const eskiler = new Set(ozellikRef.current.filter((o) => o.etkin).map((o) => o.id));
      ozellikRef.current = liste;
      agRef.current = ozellikleriUygula(ag, liste);
      setOzellikler(liste);

      // Yürürken rotanın üstüne merdiven eklendiyse yolu yeniden hesapla (yaya için gerekmez).
      const aktif = etkinRef.current;
      if (!aktif || !profil || profil === 'yaya') return;
      const merdivenVar = liste.some(
        (o) => o.etkin && o.tur === 'merdiven' && !eskiler.has(o.id) && cizgideKonum(o, aktif.rota.noktalar).mesafe < 7
      );
      if (merdivenVar) yenidenHesapla('Yolunuzda merdiven olduğu bildirildi.');
    } catch (hata) {
      // İnternet yoksa eldeki bilgiyle devam ederiz.
    }
  }, [profil]);

  const engelleriYenile = useCallback(async () => {
    try {
      const liste = await engelleriOku();
      const eskiler = new Set(engelRef.current.map((g) => g.id));
      engelRef.current = liste;
      setEngeller(liste);

      // Yürürken rotanın üstüne YENİ bir engel bildirildiyse yolu değiştir.
      const aktif = etkinRef.current;
      if (!aktif || !profil) return;
      const yolUstunde = liste.some(
        (g) =>
          !eskiler.has(g.id) &&
          ENGEL_TURLERI[g.tur].etkiler.includes(profil) &&
          cizgideKonum(g, aktif.rota.noktalar).mesafe < 7
      );
      if (yolUstunde) yenidenHesapla('Yolunuzda yeni bir engel bildirildi.');
    } catch (hata) {
      // İnternet yoksa eldeki engel listesiyle devam ederiz.
    }
  }, [profil]);

  useEffect(() => {
    const yenile = () => {
      ozellikleriYenile();
      engelleriYenile();
    };
    yenile();
    const sayac = setInterval(yenile, 20000); // 20 saniyede bir
    return () => clearInterval(sayac);
  }, [engelleriYenile, ozellikleriYenile]);

  function hesapla(baslangic, adaylar) {
    // Aday hedefler arasından YÜRÜME yolu en kısa olanı seç (kuş uçuşu yakın olan uzak çıkabilir).
    let enIyi = null;
    adaylar.forEach((hedef) => {
      const rota = rotaBul(agRef.current, baslangic, hedef, profil, engelRef.current);
      if (!rota) return;
      // Merdivenli bir hedef, ancak belirgin şekilde daha yakınsa seçilsin.
      const puan = rota.mesafe + (rota.merdivenNedeni ? MERDIVEN_EK_SINIRI : 0);
      if (!enIyi || puan < enIyi.puan) enIyi = { rota, hedef, puan };
    });
    if (!enIyi) return null;
    return { ...enIyi, tarifler: tarifleriCikar(enIyi.rota).map((t) => ({ ...t })) };
  }

  // Seçilen türdeki yerleri YÜRÜME mesafesine göre sıralar (en yakın en başta). Yolu olmayanlar listeye girmez.
  async function hedefleriSirala(tur) {
    let yer = await konumumuAl();
    if (!yer || !bolgedeMi(yer)) yer = PILOT_BOLGE.merkez;
    return enYakinlar(yer, tur, Infinity)
      .map((h) => {
        const rota = rotaBul(agRef.current, yer, h, profil, engelRef.current);
        if (!rota) return null;
        const puan = rota.mesafe + (rota.merdivenNedeni ? MERDIVEN_EK_SINIRI : 0);
        return { ...h, mesafe: rota.mesafe, merdivenli: Boolean(rota.merdivenNedeni), puan };
      })
      .filter(Boolean)
      .sort((a, b) => a.puan - b.puan);
  }

  function baslangicSozu(sonuc) {
    const [a] = sonuc.rota.noktalar;
    const ileri = cizgideNokta(sonuc.rota.noktalar, 10);
    const sokak = sonuc.rota.etiketler[0] && sonuc.rota.etiketler[0].name;
    const neden = sonuc.rota.merdivenNedeni;
    const uyari = !neden
      ? ''
      : `Dikkat, merdivene yönlendiriliyorsunuz. ${
          neden === 'yolYok' ? 'Merdivensiz açık yol yok.' : 'Merdivensiz yol çok uzun.'
        } Merdivene yaklaşınca haber vereceğim. `;
    return `${uyari}${sokak ? sokak + ' üzerinde. ' : ''}${yonSozu(yonAcisi(a, ileri))}`;
  }

  async function baslat(adaylar) {
    konus('Yol hesaplanıyor.');
    let yer = await konumumuAl();
    let onSoz = '';
    if (!yer || !bolgedeMi(yer)) {
      yer = PILOT_BOLGE.merkez;
      onSoz = 'Pilot bölgede değilsiniz. Deneme için bölgenin ortasından başlıyorum. ';
    }
    konumRef.current = yer;
    setKonum(yer);
    const sonuc = hesapla(yer, adaylar);
    if (!sonuc) {
      etkinlestir(null);
      titret(TITRESIM.dur);
      konus('Uygun bir yol bulunamadı.');
      return false;
    }
    etkinlestir(sonuc);
    konus(
      `${onSoz}${sonuc.hedef.ad}. ${sonuc.rota.mesafe} metre, yaklaşık ${sureDakika(sonuc.rota.mesafe, profil)} dakika. ` +
        baslangicSozu(sonuc)
    );
    return true;
  }

  function yenidenHesapla(sebep) {
    const aktif = etkinRef.current;
    const yer = konumRef.current;
    if (!aktif || !yer) return;
    const sonuc = hesapla(yer, [aktif.hedef]);
    titret(TITRESIM.dur);
    if (!sonuc) {
      etkinlestir(null);
      konus(`${sebep} Hedefe giden başka uygun yol bulunamadı.`);
      return;
    }
    etkinlestir(sonuc);
    konus(`${sebep} Yeni yol ${sonuc.rota.mesafe} metre. ${baslangicSozu(sonuc)}`);
  }

  // Her yeni konumda: nerede kaldık, ne söylemeliyiz?
  function konumGeldi(yer) {
    konumRef.current = yer;
    setKonum(yer);
    const aktif = etkinRef.current;
    if (!aktif) return;
    const iz = cizgideKonum(yer, aktif.rota.noktalar);

    if (iz.mesafe > SAPMA_SINIRI) {
      sapmaRef.current += 1;
      if (sapmaRef.current >= 3) yenidenHesapla('Yoldan çıktınız.'); // tek hatalı GPS ölçümüne inanma
      return;
    }
    sapmaRef.current = 0;

    const kalan = Math.max(0, Math.round(aktif.rota.mesafe - iz.yol));
    if (kalan <= 10) {
      titret(TITRESIM.dur);
      konus(`Hedefe vardınız. ${aktif.hedef.ad}.`);
      etkinlestir(null);
      return;
    }

    const siradaki = aktif.tarifler.find((t) => !t.soylendi && t.tip !== 'vardiniz' && t.yol >= iz.yol - 5);
    if (siradaki && siradaki.yol - iz.yol <= UYARI_MESAFESI) {
      siradaki.soylendi = true;
      titret(TITRESIM[siradaki.tip]); // düz devamda titreşim yok
      konus(siradaki.metin);
    }
    const sonra = aktif.tarifler.find((t) => !t.soylendi && t.yol > iz.yol);
    setBilgi({
      kalan,
      sonraki: sonra ? `${Math.max(0, Math.round(sonra.yol - iz.yol))} m sonra: ${sonra.metin}` : '',
    });
  }

  // Gerçek konum takibi (rota varken ve prova kapalıyken)
  const rotaVar = Boolean(etkin);
  const konumGeldiRef = useRef(konumGeldi);
  konumGeldiRef.current = konumGeldi;

  useEffect(() => {
    if (!rotaVar || prova) return undefined;
    let abonelik = null;
    let kapandi = false;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 2, timeInterval: 1000 },
      (sonuc) => {
        // Pilot bölge dışındaysak (deneme) gerçek konumu yok say, yoksa sürekli "yoldan çıktınız" der.
        if (bolgedeMi(sonuc.coords)) konumGeldiRef.current(sonuc.coords);
      }
    )
      .then((a) => {
        if (kapandi) a.remove();
        else abonelik = a;
      })
      .catch(() => {});
    return () => {
      kapandi = true;
      if (abonelik) abonelik.remove();
    };
  }, [rotaVar, prova]);

  // Prova: her saniye rota üzerinde 4 metre ilerle.
  useEffect(() => {
    if (!prova || !rotaVar) return undefined;
    const sayac = setInterval(() => {
      const aktif = etkinRef.current;
      if (!aktif) return;
      provaYolRef.current += 4;
      konumGeldiRef.current(cizgideNokta(aktif.rota.noktalar, provaYolRef.current));
    }, 1000);
    return () => clearInterval(sayac);
  }, [prova, rotaVar]);

  function bitir() {
    etkinlestir(null);
    konus('Rota kapatıldı.');
  }

  async function bildir(tur, nokta) {
    await engelEkle(tur, nokta);
    await engelleriYenile();
  }

  // Merdiven ya da rampa ekle. Nokta yoldan uzaksa eklemez ve false döner.
  async function ozellikBildir(tur, nokta) {
    if (yolaUzaklik(ag, nokta) > YOLA_EN_FAZLA) return false;
    await ozellikEkle(tur, nokta);
    await ozellikleriYenile();
    return true;
  }

  async function ozellikOyu(id, varMi) {
    await ozellikOyla(id, varMi);
    await ozellikleriYenile();
  }

  // "Yolum kapalı, başka yol bul" (Karar 18): 10 metre ileriye türü belli olmayan engel koy, yeni yol çiz.
  async function yolKapali() {
    const aktif = etkinRef.current;
    if (!aktif) {
      konus('Önce nereye gitmek istediğinizi seçin.');
      return;
    }
    titret(TITRESIM.dur);
    const yer = konumRef.current;
    const ileri = cizgideNokta(aktif.rota.noktalar, cizgideKonum(yer, aktif.rota.noktalar).yol + 10);
    try {
      await engelEkle('bilinmiyor', ileri);
      engelRef.current = await engelleriOku();
    } catch (hata) {
      // Sunucuya ulaşılamasa da bu telefondaki rota engelden kaçmalı.
      engelRef.current = [...engelRef.current, { ...ileri, id: `gecici-${Date.now()}`, tur: 'bilinmiyor' }];
    }
    setEngeller(engelRef.current);
    yenidenHesapla('Anlaşıldı.');
  }

  // "Neredeyim?" için rota bilgisi
  function durumSozu() {
    const aktif = etkinRef.current;
    if (!aktif) return '';
    // Şu an ne tarafa yürümesi gerektiğini de söyle (döndükten sonra yönünü kontrol edebilsin).
    const cizgi = aktif.rota.noktalar;
    const yer = konumRef.current;
    const ileri = cizgideNokta(cizgi, cizgideKonum(yer, cizgi).yol + 10);
    return ` ${aktif.hedef.ad} hedefine ${bilgi.kalan} metre kaldı. ${yonSozu(yonAcisi(yer, ileri))} ${bilgi.sonraki.replace(' m sonra:', ' metre sonra')}`;
  }

  return { hedefleriSirala, ozellikler, ozellikBildir, ozellikOyu, engeller, etkin, bilgi, konum, prova, setProva, baslat, bitir, bildir, yolKapali, engelleriYenile, durumSozu };
}
