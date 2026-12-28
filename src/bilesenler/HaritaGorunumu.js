// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// ÜCRETSİZ HARİTA
// Google haritası kurulu uygulamada ödeme kartı istediği için (bkz. Proje Defteri > 02-kararlar.md) bunu kullanıyoruz.
// - Harita görüntüsü: OpenFreeMap (ücretsiz, anahtarsız), veri OpenStreetMap'ten.
// - Çizim kütüphanesi: MapLibre GL JS.
// Harita, uygulamanın içindeki küçük bir web sayfasında (WebView) çizilir. Uygulama ile sayfa mesajlaşır:
//   uygulama → sayfa: "şu çizgileri ve işaretleri göster", "şuraya git"
//   sayfa → uygulama: "uzun basıldı", "şu işarete dokunuldu"
// Sağ alttaki kaynak yazısı (OpenStreetMap) kullanım koşulu olduğu için kaldırılmamalıdır.

import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { RENKLER } from '../renkler';

const ADRES = 'https://engelsiz.localhost/';

// Bölge (merkez + genişlik) → haritanın köşeleri [[batı, güney], [doğu, kuzey]]
const koseler = (b) => [
  [b.longitude - b.longitudeDelta / 2, b.latitude - b.latitudeDelta / 2],
  [b.longitude + b.longitudeDelta / 2, b.latitude + b.latitudeDelta / 2],
];

const sayfaKodu = (ilkKoseler) => `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>
  html, body, #h { margin: 0; padding: 0; width: 100%; height: 100%; -webkit-user-select: none; user-select: none; }
  .nokta { padding: 7px; }
  .nokta div { width: 14px; height: 14px; border-radius: 10px; border: 3px solid #fff; box-shadow: 0 0 3px #0008; }
  .igne { padding: 4px 6px 0; }
  .igne svg { display: block; filter: drop-shadow(0 1px 2px #0008); }
</style>
</head><body><div id="h"></div><script>
  var gonder = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  var harita = new maplibregl.Map({
    container: 'h',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    bounds: ${JSON.stringify(ilkKoseler)},
    dragRotate: false,
    pitchWithRotate: false
  });
  harita.touchZoomRotate.disableRotation();

  var bos = { type: 'FeatureCollection', features: [] };
  var isaretler = [];
  var cizgi = function (n) { return n.map(function (p) { return [p.longitude, p.latitude]; }); };

  harita.on('load', function () {
    harita.addSource('alan', { type: 'geojson', data: bos });
    harita.addSource('cizgiler', { type: 'geojson', data: bos });
    harita.addLayer({ id: 'alanIci', type: 'fill', source: 'alan', paint: { 'fill-color': '${RENKLER.ana}', 'fill-opacity': 0.06 } });
    harita.addLayer({ id: 'alanKenari', type: 'line', source: 'alan', paint: { 'line-color': '${RENKLER.ana}', 'line-width': 3 } });
    harita.addLayer({ id: 'cizgiler', type: 'line', source: 'cizgiler',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'renk'], 'line-width': ['get', 'kalinlik'] } });
    gonder({ tip: 'hazir' });
  });

  window.guncelle = function (v) {
    harita.getSource('alan').setData({ type: 'Feature', properties: {},
      geometry: { type: 'Polygon', coordinates: [cizgi(v.cerceve.concat([v.cerceve[0]]))] } });
    harita.getSource('cizgiler').setData({ type: 'FeatureCollection', features: v.cizgiler.map(function (c) {
      return { type: 'Feature', properties: { renk: c.renk, kalinlik: c.kalinlik },
        geometry: { type: 'LineString', coordinates: cizgi(c.noktalar) } };
    }) });
    isaretler.forEach(function (m) { m.remove(); });
    isaretler = v.isaretler.map(function (i) {
      var el = document.createElement('div');
      var igne = i.bicim === 'igne';
      el.className = igne ? 'igne' : 'nokta';
      el.innerHTML = igne
        ? '<svg width="28" height="38" viewBox="0 0 28 38"><path d="M14 37C10 27 1 22 1 13a13 13 0 0 1 26 0c0 9-9 14-13 24z" fill="' + i.renk + '" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>'
        : '<div style="background:' + i.renk + '"></div>';
      if (i.soluk) el.style.opacity = 0.5;
      el.addEventListener('click', function (o) { o.stopPropagation(); gonder({ tip: 'isaret', id: i.id }); });
      return new maplibregl.Marker({ element: el, anchor: igne ? 'bottom' : 'center' })
        .setLngLat([i.nokta.longitude, i.nokta.latitude]).addTo(harita);
    });
  };

  window.git = function (k) { harita.fitBounds(k); };

  // Uzun basma: parmak 0,6 saniye kımıldamadan durursa.
  var sayac = null, ilk = null;
  var iptal = function () { clearTimeout(sayac); };
  var tuval = harita.getCanvas();
  tuval.addEventListener('touchstart', function (o) {
    iptal();
    if (o.touches.length !== 1) return;
    ilk = { x: o.touches[0].clientX, y: o.touches[0].clientY };
    sayac = setTimeout(function () {
      var k = tuval.getBoundingClientRect();
      var n = harita.unproject([ilk.x - k.left, ilk.y - k.top]);
      gonder({ tip: 'uzunBas', latitude: n.lat, longitude: n.lng });
    }, 600);
  });
  tuval.addEventListener('touchmove', function (o) {
    if (o.touches.length !== 1 || Math.abs(o.touches[0].clientX - ilk.x) + Math.abs(o.touches[0].clientY - ilk.y) > 12) iptal();
  });
  tuval.addEventListener('touchend', iptal);
  tuval.addEventListener('touchcancel', iptal);
  document.addEventListener('contextmenu', function (o) { o.preventDefault(); });
</script></body></html>`;

export default function HaritaGorunumu({ ref, ilkBolge, cerceve, cizgiler, isaretler, onUzunBas, onIsaretBas, style }) {
  const sayfa = useRef(null);
  const [hazir, setHazir] = useState(false);
  const [gecikti, setGecikti] = useState(false);
  const [deneme, setDeneme] = useState(0); // "Tekrar dene" denince sayfa baştan yüklenir.
  const [kaynak] = useState(() => ({ html: sayfaKodu(koseler(ilkBolge)), baseUrl: ADRES }));

  const calistir = (kod) => sayfa.current?.injectJavaScript(`${kod}; true;`);

  useImperativeHandle(ref, () => ({ animateToRegion: (b) => calistir(`window.git(${JSON.stringify(koseler(b))})`) }), []);

  // Gösterilecek bir şey değişince sayfaya yeniden gönder.
  const veri = JSON.stringify({ cerceve, cizgiler, isaretler });
  useEffect(() => {
    if (hazir) calistir(`window.guncelle(${veri})`);
  }, [hazir, veri]);

  // 20 saniyede açılmazsa (internet yoksa) kullanıcıya söyle.
  useEffect(() => {
    if (hazir) return undefined;
    const sayac = setTimeout(() => setGecikti(true), 20000);
    return () => clearTimeout(sayac);
  }, [hazir, deneme]);

  function mesajGeldi(olay) {
    const m = JSON.parse(olay.nativeEvent.data);
    if (m.tip === 'hazir') {
      setHazir(true);
      setGecikti(false);
    } else if (m.tip === 'uzunBas') onUzunBas({ latitude: m.latitude, longitude: m.longitude });
    else if (m.tip === 'isaret') onIsaretBas(m.id);
  }

  function tekrarDene() {
    setHazir(false);
    setGecikti(false);
    setDeneme((d) => d + 1);
  }

  return (
    <View style={style} accessibilityLabel="Pilot bölge haritası">
      <WebView
        key={deneme}
        ref={sayfa}
        source={kaynak}
        originWhitelist={['*']}
        onMessage={mesajGeldi}
        // Haritadaki kaynak bağlantılarına dokununca sayfa başka yere gitmesin.
        onShouldStartLoadWithRequest={(i) => i.url.startsWith(ADRES) || i.url === 'about:blank'}
        overScrollMode="never"
      />
      {gecikti && !hazir && (
        <View style={stil.uyari}>
          <Text style={stil.uyariYazi}>Harita yüklenemedi. İnternet bağlantınızı kontrol edin.</Text>
          <Pressable style={stil.dugme} onPress={tekrarDene} accessibilityRole="button">
            <Text style={stil.dugmeYazi}>Tekrar dene</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const stil = StyleSheet.create({
  uyari: { ...StyleSheet.absoluteFill, backgroundColor: RENKLER.arkaPlan, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 14 },
  uyariYazi: { fontSize: 18, color: RENKLER.yazi, textAlign: 'center' },
  dugme: { backgroundColor: RENKLER.ana, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28 },
  dugmeYazi: { color: RENKLER.anaYazi, fontSize: 18, fontWeight: 'bold' },
});
