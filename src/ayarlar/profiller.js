// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// KULLANICI PROFİLLERİ
// Uygulamada 3 profil var. Her profil aynı haritayı kullanır ama yolu farklı kurallarla seçer.
// (Bkz. Proje Defteri > 02-kararlar.md, karar 16 ve 17)
//
// "anaEkran": Bu profil seçilince hangi ekranın açılacağı.

export const PROFILLER = {
  yaya: {
    kod: 'yaya',
    ad: 'Yaya',
    simge: '🚶',
    aciklama: 'Herkes için. En kısa yaya yolu.',
    anaEkran: '/harita',
  },
  tekerlekli: {
    kod: 'tekerlekli',
    ad: 'Tekerlekli sandalye',
    simge: '♿',
    aciklama: 'Merdivensiz, rampalı ve düz yollar.',
    anaEkran: '/harita',
  },
  gorme: {
    kod: 'gorme',
    ad: 'Görme engelli',
    simge: '🦯',
    aciklama: 'Ekrana bakmadan: sesli ve titreşimli yön tarifi.',
    anaEkran: '/gorme',
  },
};
