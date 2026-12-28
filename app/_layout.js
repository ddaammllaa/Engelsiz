// Bu dosya Claude (Anthropic, Claude Opus 5.5) yardımıyla yazılmıştır. Tarih: 1 Kasım 2026
//
// ANA DÜZEN
// "app" klasöründeki HER DOSYA bir ekrandır. Bu dosya ise ekranların ortak ayarlarını yapar:
// ekranın üstündeki başlık çubuğu, yazı büyüklüğü gibi.

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import GuncellemeBildirimi from '../src/bilesenler/GuncellemeBildirimi';

export default function AnaDuzen() {
  return (
    <>
      <StatusBar style="dark" />
      {/* Başlık çubuğu yok: köşelerde her ekranda "Yardım iste" ve "Tekrar et" duruyor (UstCubuk). */}
      <Stack screenOptions={{ headerShown: false }} />
      <GuncellemeBildirimi />
    </>
  );
}
