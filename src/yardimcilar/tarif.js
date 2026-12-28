// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// YÖN TARİFİ
// Rota çizgisini insan diline çevirir: "Sağa dönün", "Dikkat, merdiven", "Hedefe vardınız".
// Her tarifin bir "yol" değeri vardır: rotanın başından kaç metre sonra söyleneceği.

import { uzaklik, yonAcisi, cizgideNokta } from './geometri';

const BAKIS = 8; // Dönüşü anlamak için köşenin 8 metre öncesine ve sonrasına bakarız.

export function tarifleriCikar(rota) {
  const { noktalar, etiketler, mesafe } = rota;
  const tarifler = [];
  let yol = 0; // o anki köşeye kadar gidilen metre

  for (let i = 0; i < noktalar.length - 1; i++) {
    const e = etiketler[i];
    const onceki = i > 0 ? etiketler[i - 1] : {};

    if (i > 0) {
      // Köşeden biraz önceki ve sonraki noktaya bakarak dönüş açısını hesapla.
      const once = cizgideNokta(noktalar, yol - BAKIS);
      const sonra = cizgideNokta(noktalar, yol + BAKIS);
      let donus = yonAcisi(noktalar[i], sonra) - yonAcisi(once, noktalar[i]);
      donus = ((donus + 540) % 360) - 180; // -180..180 arasına getir (artı = sağ)
      const sonTarif = tarifler[tarifler.length - 1];
      const cokYakin = sonTarif && yol - sonTarif.yol < 12;
      // İlk 10 metredeki kıvrımlar söylenmez: başlangıç yönü zaten söyleniyor.
      if (Math.abs(donus) > 45 && !cokYakin && yol >= 10) {
        const sag = donus > 0;
        const sokak = e.name && e.name !== onceki.name ? ` ${e.name} üzerinde devam edin.` : '';
        tarifler.push({ yol, tip: sag ? 'sagaDon' : 'solaDon', metin: `${sag ? 'Sağa' : 'Sola'} dönün.${sokak}` });
      }
    }

    if (e.highway === 'steps' && onceki.highway !== 'steps') {
      tarifler.push({ yol, tip: 'dur', metin: 'Dikkat, merdivene yaklaşıyorsunuz.' });
    }
    if (i > 0 && e.highway !== 'steps' && onceki.highway === 'steps') {
      tarifler.push({ yol, tip: 'duzDevam', metin: 'Merdiven bitti.' });
    }
    if (e.footway === 'crossing' && onceki.footway !== 'crossing') {
      tarifler.push({ yol, tip: 'dur', metin: 'Dikkat, karşıdan karşıya geçiş.' });
    }

    yol += uzaklik(noktalar[i], noktalar[i + 1]);
  }

  tarifler.push({ yol: mesafe, tip: 'vardiniz', metin: 'Hedefe vardınız.' });
  return tarifler;
}

// "230 metre, yaklaşık 4 dakika" gibi bir özet. (Profillere göre ortalama hız, metre/dakika)
const HIZ = { yaya: 75, tekerlekli: 55, gorme: 50 };

export function sureDakika(mesafe, profil) {
  return Math.max(1, Math.round(mesafe / (HIZ[profil] || 60)));
}
