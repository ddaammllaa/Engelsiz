// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// ROTA HESAPLAMA  —  "En kısa yol değil, en uygun yol"
//
// Nasıl çalışır?
// 1) Yollar bir "ağ" (graf) olarak düşünülür: kavşaklar ve kıvrımlar NOKTA, aralarındaki yol parçaları KENAR.
// 2) Her kenarın bir "bedeli" vardır: uzunluk (metre) x profil katsayısı.
//    Kullanıcıya uygun olmayan yol pahalı ya da tamamen yasak olur. (Karar 17)
// 3) Bildirilen engellerin yakınındaki kenarlar kapatılır.
// 4) Dijkstra yöntemiyle başlangıçtan hedefe toplam bedeli EN DÜŞÜK yol bulunur.

import { ENGEL_TURLERI } from '../ayarlar/engelTurleri';
import { YOLA_EN_FAZLA, RAMPA_MERDIVEN_MESAFESI } from '../ayarlar/ozellikTurleri';
import { uzaklik, parcayaIzdusum } from './geometri';

const ENGEL_YARICAPI = 7; // Engele bu kadar metreden yakın geçen yol parçası kapalı sayılır.
const ARAC_YOLLARI = ['primary', 'primary_link', 'secondary', 'tertiary'];
const BOZUK_ZEMIN = ['cobblestone', 'unhewn_cobblestone', 'gravel', 'ground', 'dirt', 'unpaved', 'sand', 'grass'];

// Bu yol parçası bu profil için ne kadar "pahalı"? Infinity = hiç kullanılamaz.
function katsayi(e, profil) {
  let k = 1;
  if (profil === 'yaya') {
    if (ARAC_YOLLARI.includes(e.highway)) k *= 1.1;
    return k;
  }
  if (profil === 'tekerlekli') {
    // Merdiven: rampası yoksa tamamen yasak.
    if (e.highway === 'steps' && e.wheelchair !== 'yes') return Infinity;
    if (e.wheelchair === 'no') return Infinity;
    if (BOZUK_ZEMIN.includes(e.surface)) k *= 2.5;
    if (e.surface === 'sett') k *= 1.5; // parke taşı
    if (e.incline) k *= 1.6; // yokuş
    if (ARAC_YOLLARI.includes(e.highway)) k *= 1.3;
    if (e.highway === 'service') k *= 1.2;
    return k;
  }
  // Görme engelli
  if (e.highway === 'steps') k *= 2;
  if (e.tactile_paving === 'yes') k *= 0.7; // sarı kabartmalı yol tercih edilir
  if (ARAC_YOLLARI.includes(e.highway)) k *= 1.6;
  if (e.highway === 'service' || e.highway === 'residential') k *= 1.25;
  if (e.footway === 'crossing') k *= 2; // az karşıya geçiş
  return k;
}

// Yol verisini ağa çevirir.
export function agKur(yollar) {
  const noktalar = [];
  const sira = new Map();
  const kenarlar = [];
  function noktaNo([enlem, boylam]) {
    const anahtar = `${enlem},${boylam}`;
    if (!sira.has(anahtar)) {
      sira.set(anahtar, noktalar.length);
      noktalar.push({ latitude: enlem, longitude: boylam });
    }
    return sira.get(anahtar);
  }
  yollar.forEach((yol) => {
    for (let i = 0; i < yol.n.length - 1; i++) {
      const a = noktaNo(yol.n[i]);
      const b = noktaNo(yol.n[i + 1]);
      if (a !== b) kenarlar.push({ a, b, e: yol.e, boy: uzaklik(noktalar[a], noktalar[b]) });
    }
  });
  return { noktalar, kenarlar };
}

// Birbirine bağlı en büyük yol grubunu bulur. (Haritada ana ağdan kopuk küçük parçalar olabiliyor;
// başlangıcı yanlışlıkla onlara bağlarsak "yol bulunamadı" derdik.)
function anaGrup(noktaSayisi, kenarlar) {
  const ata = Array.from({ length: noktaSayisi }, (_, i) => i);
  const kokBul = (x) => {
    while (ata[x] !== x) {
      ata[x] = ata[ata[x]];
      x = ata[x];
    }
    return x;
  };
  kenarlar.forEach((k) => {
    ata[kokBul(k.a)] = kokBul(k.b);
  });
  const sayac = new Map();
  kenarlar.forEach((k) => {
    const kok = kokBul(k.a);
    sayac.set(kok, (sayac.get(kok) || 0) + 1);
  });
  let enBuyuk = null;
  sayac.forEach((adet, kok) => {
    if (enBuyuk === null || adet > sayac.get(enBuyuk)) enBuyuk = kok;
  });
  return (kenar) => kokBul(kenar.a) === enBuyuk;
}

// Bir noktaya en yakın yol parçasını bulur.
function enYakinKenar(p, noktalar, kenarlar) {
  let enIyi = null;
  kenarlar.forEach((k) => {
    const iz = parcayaIzdusum(p, noktalar[k.a], noktalar[k.b]);
    if (!enIyi || iz.mesafe < enIyi.mesafe) enIyi = { ...iz, kenar: k };
  });
  return enIyi;
}

// Bir noktanın en yakın kayıtlı yola uzaklığı (metre).
export function yolaUzaklik(ag, p) {
  return enYakinKenar(p, ag.noktalar, ag.kenarlar).mesafe;
}

// Kullanıcıların eklediği merdiven ve rampaları ağa işler. Asıl ağ değişmez, kopyası döner.
export function ozellikleriUygula(ag, ozellikler) {
  const etkinler = ozellikler.filter((o) => o.etkin);
  if (!etkinler.length) return ag;
  const kenarlar = ag.kenarlar.slice();

  // 1) Merdiven: noktaya en yakın yol parçası artık "merdiven" sayılır.
  etkinler
    .filter((o) => o.tur === 'merdiven')
    .forEach((o) => {
      const iz = enYakinKenar(o, ag.noktalar, kenarlar);
      if (!iz || iz.mesafe > YOLA_EN_FAZLA || iz.kenar.e.highway === 'steps') return;
      kenarlar[kenarlar.indexOf(iz.kenar)] = { ...iz.kenar, e: { ...iz.kenar.e, highway: 'steps', wheelchair: undefined } };
    });

  // 2) Rampa: yakınındaki merdiven tekerlekli sandalyeye açılır (merdivenin bütün parçalarıyla).
  etkinler
    .filter((o) => o.tur === 'rampa')
    .forEach((o) => {
      const iz = enYakinKenar(o, ag.noktalar, kenarlar.filter((k) => k.e.highway === 'steps'));
      if (!iz || iz.mesafe > RAMPA_MERDIVEN_MESAFESI) return;
      const merdiven = iz.kenar.e;
      const rampali = { ...merdiven, wheelchair: 'yes' };
      kenarlar.forEach((k, i) => {
        if (k.e === merdiven) kenarlar[i] = { ...k, e: rampali };
      });
    });

  return { noktalar: ag.noktalar, kenarlar };
}

// Küçük bir "öncelik kuyruğu": her seferinde en ucuz noktayı verir.
function kuyrukOlustur() {
  const d = [];
  return {
    ekle(oge) {
      d.push(oge);
      let i = d.length - 1;
      while (i > 0) {
        const u = (i - 1) >> 1;
        if (d[u][0] <= d[i][0]) break;
        [d[u], d[i]] = [d[i], d[u]];
        i = u;
      }
    },
    al() {
      const ilk = d[0];
      const son = d.pop();
      if (d.length) {
        d[0] = son;
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= d.length) break;
          if (c + 1 < d.length && d[c + 1][0] < d[c][0]) c++;
          if (d[i][0] <= d[c][0]) break;
          [d[i], d[c]] = [d[c], d[i]];
          i = c;
        }
      }
      return ilk;
    },
    get bos() {
      return d.length === 0;
    },
  };
}

// Görme engelli modu: merdivensiz yol bu kadar metreden FAZLA uzatıyorsa merdiven kullanılır.
export const MERDIVEN_EK_SINIRI = 150;

/**
 * Rota bulur.
 * @returns {null | { noktalar, etiketler, mesafe, merdivenNedeni }}
 *   noktalar: rotanın çizgisi; etiketler[i]: i. parçanın yol özellikleri; mesafe: metre
 *   merdivenNedeni: görme engelli rotası merdivenliyse sebebi ('yolYok' ya da 'cokUzun')
 */
export function rotaBul(ag, baslangic, hedef, profil, engeller = []) {
  if (profil !== 'gorme') return enUygunYol(ag, baslangic, hedef, profil, engeller);

  // Görme engelli: önce merdivensiz yolu dene. (Ekibimizin kararı, 13 Aralık 2026)
  const merdivensiz = enUygunYol(ag, baslangic, hedef, profil, engeller, true);
  const merdivenli = enUygunYol(ag, baslangic, hedef, profil, engeller);
  if (!merdivenli || !merdivenli.etiketler.some((e) => e.highway === 'steps')) return merdivensiz || merdivenli;
  // Merdivensiz "yol" hedefe yaklaşamıyorsa (ucu başka yerde bitiyorsa) yol sayılmaz.
  if (!merdivensiz) return { ...merdivenli, merdivenNedeni: 'yolYok' };
  if (merdivensiz.mesafe - merdivenli.mesafe > MERDIVEN_EK_SINIRI) return { ...merdivenli, merdivenNedeni: 'cokUzun' };
  return merdivensiz;
}

function enUygunYol(ag, baslangic, hedef, profil, engeller, merdivenYasak = false) {
  const uygun = ag.kenarlar.filter(
    (k) => katsayi(k.e, profil) !== Infinity && !(merdivenYasak && k.e.highway === 'steps')
  );
  if (!uygun.length) return null;
  const anaMi = anaGrup(ag.noktalar.length, uygun);
  const ana = uygun.filter(anaMi);

  const bas = enYakinKenar(baslangic, ag.noktalar, ana);
  const son = enYakinKenar(hedef, ag.noktalar, ana);
  // Merdivenler yasaklanınca hedefe giden yol kopabilir. O zaman uzaktaki bir yola "vardınız" demeyelim.
  if (merdivenYasak) {
    const hepsi = ag.kenarlar;
    const asil = enYakinKenar(hedef, ag.noktalar, hepsi.filter(anaGrup(ag.noktalar.length, hepsi)));
    if (son.mesafe > asil.mesafe + 20) return null;
  }

  // Başlangıç ve hedef yol parçasının ortasında olabilir: onlar için iki geçici nokta ekliyoruz.
  const noktalar = ag.noktalar.concat([bas.nokta, son.nokta]);
  const BAS = ag.noktalar.length;
  const SON = BAS + 1;
  const ekler = [];
  [
    [BAS, bas],
    [SON, son],
  ].forEach(([no, iz]) => {
    [iz.kenar.a, iz.kenar.b].forEach((uc) => {
      ekler.push({ a: no, b: uc, e: iz.kenar.e, boy: uzaklik(noktalar[no], noktalar[uc]) });
    });
  });
  if (bas.kenar === son.kenar) ekler.push({ a: BAS, b: SON, e: bas.kenar.e, boy: uzaklik(bas.nokta, son.nokta) });

  // Bu profili etkileyen engeller
  const ilgili = engeller.filter((g) => (ENGEL_TURLERI[g.tur] || ENGEL_TURLERI.bilinmiyor).etkiler.includes(profil));
  const kapaliMi = (k) =>
    ilgili.some((g) => parcayaIzdusum(g, noktalar[k.a], noktalar[k.b]).mesafe < ENGEL_YARICAPI);

  const komsu = noktalar.map(() => []);
  ana.concat(ekler).forEach((k) => {
    if (kapaliMi(k)) return;
    const bedel = k.boy * katsayi(k.e, profil);
    komsu[k.a].push([k.b, bedel, k]);
    komsu[k.b].push([k.a, bedel, k]);
  });

  // Dijkstra
  const toplam = new Array(noktalar.length).fill(Infinity);
  const onceki = new Array(noktalar.length).fill(null);
  toplam[BAS] = 0;
  const kuyruk = kuyrukOlustur();
  kuyruk.ekle([0, BAS]);
  while (!kuyruk.bos) {
    const [t, n] = kuyruk.al();
    if (n === SON) break;
    if (t > toplam[n]) continue;
    for (const [m, bedel, kenar] of komsu[n]) {
      if (t + bedel < toplam[m]) {
        toplam[m] = t + bedel;
        onceki[m] = { n, kenar };
        kuyruk.ekle([toplam[m], m]);
      }
    }
  }
  if (toplam[SON] === Infinity) return null; // Engeller yüzünden hiçbir yol kalmamış.

  const cizgi = [noktalar[SON]];
  const etiketler = [];
  let mesafe = 0;
  for (let n = SON; n !== BAS; n = onceki[n].n) {
    const once = onceki[n].n;
    mesafe += uzaklik(noktalar[once], noktalar[n]);
    cizgi.unshift(noktalar[once]);
    etiketler.unshift(onceki[n].kenar.e);
  }
  return { noktalar: cizgi, etiketler, mesafe: Math.round(mesafe) };
}
