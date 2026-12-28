// Bu dosya Claude (Anthropic) yardımıyla yazılmıştır.
// İlk hâli: 13 Aralık 2026, Claude Sonnet 5.5 · Güncelleme: 29 Aralık 2026, Claude Opus 5.6
//
// ROTA DENEMESİ (bilgisayarda çalışır, telefonda değil)
// Gerçek harita verisiyle her profil için rota hesaplar ve sonuçları yazar.
// Başlangıç: pilot bölgenin ortası.

import yollar from '../src/veri/yollar.json';
import ornekler from './deneme-noktalari.json';
import { agKur, rotaBul, ozellikleriUygula } from '../src/yardimcilar/rota';
import { tarifleriCikar } from '../src/yardimcilar/tarif';
import { enYakinlar, KATEGORILER } from '../src/yardimcilar/yerler';
import { PILOT_BOLGE } from '../src/ayarlar/pilotBolge';
import { cizgideNokta } from '../src/yardimcilar/geometri';

const ag = agKur(yollar);
console.log('Ağ:', ag.noktalar.length, 'nokta,', ag.kenarlar.length, 'yol parçası');
const bas = PILOT_BOLGE.merkez;

for (const tur of Object.keys(KATEGORILER)) {
  const sonuc = ['yaya', 'tekerlekli', 'gorme'].map((p) => {
    let en = null;
    enYakinlar(bas, tur).forEach((h) => {
      const r = rotaBul(ag, bas, h, p);
      if (r && (!en || r.mesafe < en.mesafe)) en = r;
    });
    if (!en) return `${p}=YOK`;
    return `${p}=${en.mesafe}m${en.etiketler.some((e) => e.highway === 'steps') ? ' (merdiven)' : ''}`;
  });
  console.log(tur.padEnd(10), sonuc.join('  '));
}

const hedef = PILOT_BOLGE.yuruyusYolu[0];
const basla = Date.now();
const rota = rotaBul(ag, bas, hedef, 'gorme');
console.log(`\nÖrnek tarif (görme engelli, ${rota.mesafe} m, hesap ${Date.now() - basla} ms):`);
tarifleriCikar(rota).forEach((t) => console.log(' ', Math.round(t.yol), 'm:', t.metin));

const engel = [{ ...cizgideNokta(rota.noktalar, rota.mesafe / 2), tur: 'kazi' }];
const yeni = rotaBul(ag, bas, hedef, 'gorme', engel);
console.log('Yolun ortasına kazı konunca:', yeni ? `yeni rota ${yeni.mesafe} m` : 'YOL YOK');

// Profiller gerçekten farklı yol seçiyor mu? Nokta çiftleri arasında karşılaştır.
// Noktalar 13 Aralık 2026'daki denemeden sabitlendi; böylece eski ve yeni sonuçlar karşılaştırılabilir.
let cift = 0, yayaMerdiven = 0, tekerlekliMerdiven = 0, farkli = 0, bulunamadi = 0, enBuyuk = null;
for (let i = 0; i < ornekler.length; i++) {
  for (let j = i + 1; j < ornekler.length; j += 3) {
    const y = rotaBul(ag, ornekler[i], ornekler[j], 'yaya');
    const t = rotaBul(ag, ornekler[i], ornekler[j], 'tekerlekli');
    if (!y) continue;
    cift++;
    if (!t) { bulunamadi++; continue; }
    const merdivenli = y.etiketler.some((e) => e.highway === 'steps');
    if (merdivenli) yayaMerdiven++;
    if (t.etiketler.some((e) => e.highway === 'steps' && e.wheelchair !== 'yes')) tekerlekliMerdiven++;
    if (Math.abs(t.mesafe - y.mesafe) > 5) farkli++;
    if (merdivenli && (!enBuyuk || t.mesafe - y.mesafe > enBuyuk.fark)) {
      enBuyuk = { fark: t.mesafe - y.mesafe, yaya: y.mesafe, tekerlekli: t.mesafe, a: ornekler[i], b: ornekler[j] };
    }
  }
}
// Görme engelli kuralı: merdivensiz yol tercih edilir.
let gToplam = 0, gMerdivenli = 0, gYolYok = 0, gCokUzun = 0, ornekMerdiven = null;
for (let i = 0; i < ornekler.length; i++) {
  for (let j = i + 1; j < ornekler.length; j += 3) {
    const g = rotaBul(ag, ornekler[i], ornekler[j], 'gorme');
    if (!g) continue;
    gToplam++;
    if (g.etiketler.some((e) => e.highway === 'steps')) gMerdivenli++;
    if (g.merdivenNedeni === 'yolYok') gYolYok++;
    if (g.merdivenNedeni === 'cokUzun') gCokUzun++;
    if (g.merdivenNedeni && !ornekMerdiven) ornekMerdiven = g;
  }
}
console.log(`\nGörme engelli: ${gToplam} rotanın ${gMerdivenli} tanesi merdivenli (yol yok: ${gYolYok}, çok uzun: ${gCokUzun})`);
if (ornekMerdiven) tarifleriCikar(ornekMerdiven).filter((t) => /erdiven/.test(t.metin)).forEach((t) => console.log(' ', Math.round(t.yol), 'm:', t.metin));

// Uyarı kısmını denemek için: her merdivenin bir ucundan öbür ucuna rota iste.
const nokta = ([latitude, longitude]) => ({ latitude, longitude });
const merdivenler = yollar.filter((y) => y.e.highway === 'steps');
const sayim = { merdivensiz: 0, yolYok: 0, cokUzun: 0 };
let uyarili = null;
merdivenler.forEach((m) => {
  const g = rotaBul(ag, nokta(m.n[0]), nokta(m.n[m.n.length - 1]), 'gorme');
  if (!g) return;
  sayim[g.merdivenNedeni || 'merdivensiz']++;
  if (g.merdivenNedeni && !uyarili) uyarili = g;
});
console.log(`\n${merdivenler.length} merdivenin iki ucu arası (görme engelli):`, JSON.stringify(sayim));
if (uyarili) tarifleriCikar(uyarili).forEach((t) => console.log(' ', Math.round(t.yol), 'm:', t.metin));

// Kullanıcı eklemeleri: düz bir yola merdiven, sonra yanına rampa ekleyince rota nasıl değişiyor?
const orta = cizgideNokta(rota.noktalar, rota.mesafe / 2);
const olc = (ozellikler, profil) => {
  const r = rotaBul(ozellikleriUygula(ag, ozellikler), bas, hedef, profil);
  return r ? `${r.mesafe} m${r.etiketler.some((e) => e.highway === 'steps') ? ' (merdiven)' : ''}` : 'YOL YOK';
};
const merdivenEki = { ...orta, tur: 'merdiven', etkin: true };
for (const p of ['yaya', 'tekerlekli', 'gorme']) {
  console.log(`Ekleme denemesi ${p}: eklemesiz ${olc([], p)} | merdiven ${olc([merdivenEki], p)} | merdiven+rampa ${olc([merdivenEki, { ...orta, tur: 'rampa', etkin: true }], p)} | onaysız rampa ${olc([merdivenEki, { ...orta, tur: 'rampa', etkin: false }], p)}`);
}

console.log(`\n${cift} nokta çifti: yaya rotasının merdivenden geçtiği ${yayaMerdiven}, tekerlekli rotasında merdiven ${tekerlekliMerdiven},`);
console.log(`mesafesi 5 m'den fazla farklı ${farkli}, tekerlekli için yol bulunamayan ${bulunamadi}`);
if (enBuyuk) console.log('En belirgin örnek:', JSON.stringify(enBuyuk));
