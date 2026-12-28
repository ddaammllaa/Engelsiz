# Engelsiz Navigasyon

Yaya, tekerlekli sandalye kullanan ve görme engelli kişiler için yol tarifi veren bir Android uygulamasıdır. Pilot bölge İzmit merkezde Fethiye Caddesi ve Yürüyüş Yolu çevresidir. Proje TÜBİTAK 2204 yarışması için hazırlanmıştır.

Uygulama, aynı hedefe giderken her profil için farklı kurallarla yol seçer. Örneğin tekerlekli sandalye için merdiven kullanılmaz. Yoldaki engelleri, haritada eksik olan merdiven ve rampaları kullanıcılar bildirir.

## Neler yapıyor

- Üç profil: yaya, tekerlekli sandalye, görme engelli
- Profile göre yol seçimi (Dijkstra yöntemi, OpenStreetMap yol verisi)
- Sesli ve titreşimli yön tarifi, görme engelli modunda pusulaya göre yön
- Engel bildirimi ve engelin kalktığının bildirilmesi
- Kullanıcıların merdiven ve rampa eklemesi (rampa, başka biri onaylayınca kullanılır)
- Önemli yerler (eczane, durak, banka vb.) ve en yakından başlayan yer listesi
- Görme engelli modunda seçeneklerin tek tek okunup ekrana dokunarak seçilmesi
- Yardım iste düğmesi (konumu paylaşma menüsüyle gönderir)

## Klasörler

| Klasör | İçeriği |
|---|---|
| app | Ekranlar (her dosya bir ekran) |
| src/ayarlar | Pilot bölge, profiller, engel türleri, sınırlar |
| src/yardimcilar | Rota, yol tarifi, konum, ses, titreşim, kayıt işlemleri |
| src/bilesenler | Ekranlarda kullanılan parçalar |
| src/veri | OpenStreetMap'ten hazırlanan yollar ve yerler |
| araclar | Veriyi hazırlayan ve rotayı bilgisayarda deneyen dosyalar, veritabanı kurulumu |

Kodların her dosyasının başında ne işe yaradığı yazılıdır.

## Çalıştırma

Node.js gerekir.

```
npm install
npx expo start
```

Telefona Expo Go uygulamasını kurup ekrandaki karekodu okutun.

Engellerin bütün telefonlarda görünmesi için Supabase veritabanı kullanılır. Kurmak için `araclar/supabase-kurulum.sql` dosyasını Supabase'in SQL Editor bölümünde çalıştırın, sonra proje adresini ve herkese açık anahtarı `src/ayarlar/sunucu.js` dosyasına yazın. Bu alanlar boş bırakılırsa kayıtlar yalnızca telefonda tutulur.

Kurulabilir Android dosyası (APK) Expo'nun derleme hizmetiyle oluşturulur. Ayar dosyası `eas.json` içindedir.

## Veri ve kaynaklar

- Yol bilgisi: © OpenStreetMap katkıda bulunanlar, ODbL lisansı
- Harita görüntüsü: OpenFreeMap, OpenMapTiles, OpenStreetMap verisi
- Harita çizimi: MapLibre GL JS

## Yapay zekâ kullanımı

Kodlar Claude (Anthropic) yardımıyla yazılmıştır: ilk iskelet Claude Opus 5.5 ile (1 Kasım 2026), sonraki bölümler Claude Sonnet 5.5 ile (Aralık 2026), titreşim düzeltmesi Claude Opus 5.6 ile (28 Aralık 2026). Fikirler, kararlar ve denemeler ekibe aittir.

## Durum ve sınırlar

- Uygulama pilot bölge için hazırlanmıştır. Bölge dışında rota hesaplanmaz.
- Konum birkaç metre şaşabilir. Uygulama beyaz bastonun ya da rehber köpeğin yerine geçmez.
- OpenStreetMap'te rampa, yokuş ve sarı kabartmalı yol bilgisi çok azdır. Saha çalışması henüz yapılmamıştır.
- Gerçek kullanıcılarla deneme henüz yapılmamıştır.
