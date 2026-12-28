// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// ENGEL TÜRLERİ
// (Bkz. Proje Defteri > 02-kararlar.md, karar 13, 14, 18, 19)
//
// "etkiler": bu engel hangi profillerin yolunu kapatır.
// "saat":    bildirildikten kaç saat sonra kendiliğinden kaybolur.

const HERKES = ['yaya', 'tekerlekli', 'gorme'];

export const ENGEL_TURLERI = {
  arac: { ad: 'Yolda/kaldırımda araç', simge: '🚗', etkiler: HERKES, saat: 3 },
  esya: { ad: 'Yolu kapatan eşya', simge: '📦', etkiler: HERKES, saat: 12 },
  kazi: { ad: 'Kazı / çalışma', simge: '🚧', etkiler: HERKES, saat: 24 * 7 },
  cukur: { ad: 'Çukur / bozuk zemin', simge: '🕳️', etkiler: ['tekerlekli', 'gorme'], saat: 24 * 30 },
  rampa: { ad: 'Rampa kapalı ya da bozuk', simge: '♿', etkiler: ['tekerlekli'], saat: 24 * 30 },
  sariYol: { ad: 'Sarı kabartmalı yol kapalı', simge: '🟨', etkiler: ['gorme'], saat: 24 },
  bilinmiyor: { ad: 'Kapalı yol (türü belli değil)', simge: '❓', etkiler: HERKES, saat: 6 },
};

// Kaç farklı kişi "Engel kalktı" derse engel haritadan silinsin?
export const KALKTI_SINIRI = 2;
