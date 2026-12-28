// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// ÖNEMLİ YERLER (hedefler)
// İnsanlar adres değil yer arar: "Eczaneye gitmek istiyorum." (Karar 6)

import yerlerVerisi from '../veri/yerler.json';
import { PILOT_BOLGE } from '../ayarlar/pilotBolge';
import yollar from '../veri/yollar.json';
import { uzaklik, cokgenIcinde, cizgideKonum } from './geometri';

export const KATEGORILER = {
  eczane: { ad: 'Eczane', simge: '💊' },
  durak: { ad: 'Otobüs durağı', simge: '🚌' },
  saglik: { ad: 'Sağlık kuruluşu', simge: '🏥' },
  tuvalet: { ad: 'Tuvalet', simge: '🚻' },
  kutuphane: { ad: 'Kütüphane', simge: '📚' },
  ibadet: { ad: 'Cami', simge: '🕌' },
  banka: { ad: 'Banka / ATM', simge: '🏧' },
  ptt: { ad: 'PTT', simge: '📮' },
  belediye: { ad: 'Belediye', simge: '🏛️' },
  fethiye: { ad: 'Fethiye Caddesi', simge: '🛍️' },
  yuruyus: { ad: 'Yürüyüş Yolu', simge: '🌳' },
};

const orta = (liste) => liste[Math.floor(liste.length / 2)];

// Adı kayıtlı olmayan yerleri birbirinden ayırabilmek için en yakın adlı sokağı bulur.
const ADLI_YOLLAR = yollar.filter((y) => y.e.name);
function yakinSokak(yer) {
  let enIyi = { mesafe: 40, ad: '' }; // 40 metreden uzaktaki sokağın adını kullanmayız.
  ADLI_YOLLAR.forEach((yol) => {
    const cizgi = yol.n.map(([latitude, longitude]) => ({ latitude, longitude }));
    const { mesafe } = cizgideKonum(yer, cizgi);
    if (mesafe < enIyi.mesafe) enIyi = { mesafe, ad: yol.e.name };
  });
  return enIyi.ad;
}

function yerAdi(y) {
  if (y.ad || !KATEGORILER[y.tur]) return y.ad || '';
  const sokak = yakinSokak({ latitude: y.enlem, longitude: y.boylam });
  return KATEGORILER[y.tur].ad + (sokak ? ` (${sokak})` : '');
}

export const YERLER = yerlerVerisi
  .map((y) => ({ tur: y.tur, ad: yerAdi(y), latitude: y.enlem, longitude: y.boylam }))
  .concat([
    { tur: 'fethiye', ad: 'Fethiye Caddesi', ...orta(PILOT_BOLGE.fethiyeCaddesi) },
    { tur: 'yuruyus', ad: 'Yürüyüş Yolu', ...orta(PILOT_BOLGE.yuruyusYolu) },
  ])
  // Yalnızca pilot bölgenin içindeki yerler gösterilir ve hedef olarak önerilir.
  .filter((y) => KATEGORILER[y.tur] && cokgenIcinde(y, PILOT_BOLGE.cerceve));

// Seçilen türden, kuş uçuşu en yakın birkaç yer.
export function enYakinlar(konum, tur, adet = 4) {
  return YERLER.filter((y) => y.tur === tur)
    .sort((a, b) => uzaklik(konum, a) - uzaklik(konum, b))
    .slice(0, adet);
}
