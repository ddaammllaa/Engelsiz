// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// PİLOT BÖLGE AYARLARI
// Uygulamayı ilk olarak denediğimiz bölge: İzmit merkez çarşı.
// Enlem = kuzey-güney konumu, boylam = doğu-batı konumu. (Bir yerin "harita adresi" gibi.)
//
// Nasıl bulduk? Bize gönderilen harita resminde iki caminin yeri belliydi:
//   - Fevziye Camii   → 40.76256, 29.92558
//   - Yeni Cuma Camii → 40.7628,  29.9310
// Bu iki noktayı bilince, resimdeki her noktanın gerçek koordinatını orantıyla hesapladık
// (resimde 1 piksel ≈ 0,9 metre). Bu yüzden çizgiler birkaç metre şaşabilir.
// Saha gezisinden sonra düzelteceğiz.
//
// DÜZELTME (1 Kasım 2026): Telefonda bakınca çizgiler binaların üstünde kalıyordu. Fethiye Caddesi ve
// Yürüyüş Yolu'nun uçlarını telefonda haritaya uzun basarak kendimiz ölçtük ve aşağıya yazdık.

export const PILOT_BOLGE = {
  ad: 'İzmit Merkez – Fethiye Caddesi ve Yürüyüş Yolu',

  // Haritanın açılışta ortalayacağı nokta
  merkez: { latitude: 40.7638, longitude: 29.9271 },
  // Haritanın ne kadar yakından açılacağı. Sayı küçüldükçe harita yaklaşır.
  yakinlik: { latitudeDelta: 0.0055, longitudeDelta: 0.0055 },

  // Pilot bölgenin sınırı (çerçeve)
  // Kuzey: İnönü Caddesi · Güney: Şahabettin Bilgisu Caddesi (tren yolu)
  // Batı: Acısu Sokak · Doğu: Yeni Cuma Parkı / Mimar Sinan Caddesi
  cerceve: [
    { latitude: 40.76517, longitude: 29.923992 },
    { latitude: 40.765652, longitude: 29.925792 },
    { latitude: 40.765773, longitude: 29.927062 },
    { latitude: 40.765893, longitude: 29.928756 },
    { latitude: 40.765973, longitude: 29.930132 },
    { latitude: 40.763966, longitude: 29.930291 },
    { latitude: 40.763966, longitude: 29.931826 },
    { latitude: 40.762199, longitude: 29.931826 },
    { latitude: 40.761677, longitude: 29.931085 },
    { latitude: 40.761677, longitude: 29.922404 },
    { latitude: 40.76244, longitude: 29.922404 },
    { latitude: 40.763564, longitude: 29.923039 },
  ],

  // Önemli iki yol (haritada renkli çizgi olarak gösterilir)
  // Bu noktaları 1 Kasım 2026'da uygulamanın ÇİZİM MODU ile, haritayı yakınlaştırıp yolun ortasına
  // dokunarak KENDİMİZ çizdik.
  fethiyeCaddesi: [
    // Güneyden (Fevziye Camii yanı) kuzeye (İnönü Caddesi) doğru 15 nokta
    { latitude: 40.762210, longitude: 29.926391 },
    { latitude: 40.762640, longitude: 29.926357 },
    { latitude: 40.762864, longitude: 29.926339 },
    { latitude: 40.763065, longitude: 29.926308 },
    { latitude: 40.763216, longitude: 29.926291 },
    { latitude: 40.763402, longitude: 29.926302 },
    { latitude: 40.763553, longitude: 29.926309 },
    { latitude: 40.763731, longitude: 29.926302 },
    { latitude: 40.763920, longitude: 29.926289 },
    { latitude: 40.764367, longitude: 29.926132 },
    { latitude: 40.764628, longitude: 29.926069 },
    { latitude: 40.765129, longitude: 29.925933 },
    { latitude: 40.765403, longitude: 29.925870 },
    { latitude: 40.765491, longitude: 29.925826 },
    { latitude: 40.765546, longitude: 29.925818 },
  ],
  yuruyusYolu: [
    // Cumhuriyet Bulvarı: batıdan (Hürriyet Cd. kavşağı) doğuya doğru 10 nokta
    { latitude: 40.762633, longitude: 29.922741 },
    { latitude: 40.762753, longitude: 29.923758 },
    { latitude: 40.762909, longitude: 29.924684 },
    { latitude: 40.762974, longitude: 29.925048 },
    { latitude: 40.763051, longitude: 29.925585 },
    { latitude: 40.763179, longitude: 29.926359 },
    { latitude: 40.763409, longitude: 29.927676 },
    { latitude: 40.763544, longitude: 29.928540 },
    { latitude: 40.763837, longitude: 29.930399 },
    { latitude: 40.763948, longitude: 29.931107 },
  ],
};
