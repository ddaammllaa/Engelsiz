// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// UYGULAMANIN SINIRLARI
// Bu liste iki ekranda kullanılıyor: ilk açılıştaki "onay" ekranı ve "Sınırlar" ekranı.
// Listeyi tek yerde tutuyoruz ki ikisi hep aynı olsun.
//
// SURUM: Listeyi değiştirirsek bu sayıyı 1 artırıyoruz. Böylece daha önce onay vermiş kullanıcılara
// yeni liste tekrar gösterilir ve tekrar onay istenir.

export const SINIRLAR_SURUM = 4;

export const SINIRLAR = [
  'Konum tam doğru değildir. Telefonun konumu 5-15 metre şaşabilir. Yüksek binaların arasında daha çok şaşabilir.',
  'Beyaz bastonun ya da rehber köpeğin yerine geçmez. Uygulama sadece yardımcıdır.',
  'Karşıdan karşıya geçişlerde güvenlik garantisi vermez. Trafik ışığını ve araçları göremez.',
  'Engel bilgisi kullanıcı bildirimlerine dayanır. Henüz bildirilmemiş bir engel uygulamada görünmez.',
  'Şimdilik sadece pilot bölgede çalışır: İzmit merkez, Fethiye Caddesi ve Yürüyüş Yolu çevresi.',
  'Yol bilgisi OpenStreetMap haritasından gelir. Eksik ya da eski olabilir. Rampa, yokuş ve sarı kabartmalı yol bilgisi çoğu yerde henüz yoktur.',
  'Kullanıcıların eklediği merdiven ve rampa bilgileri yanlış olabilir.',
  'Yön tarifi için uygulama açık ve ekran açık kalmalıdır.',
  'İnternet ve konum izni gerekir.',
  'Titreşim için telefonun ayarlarında dokunsal geri bildirim (dokunma titreşimi) açık olmalıdır. Kapalıysa uygulama titreşim veremez.',
  'Sürekli konum takibi telefonun pilini daha hızlı bitirir.',
];
