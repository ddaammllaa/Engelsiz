// Bu dosya Claude (Anthropic, Claude Sonnet 5.5) yardımıyla yazılmıştır. Tarih: 13 Aralık 2026
//
// KALICI YOL ÖZELLİKLERİ (kullanıcıların eklediği merdiven ve rampalar)
// Engellerden farkı: süresi dolmaz, çünkü merdiven ve rampa yerinden kalkmaz.

export const OZELLIK_TURLERI = {
  merdiven: { ad: 'Merdiven var', simge: '🪜', renk: '#F9A825' },
  rampa: { ad: 'Rampa var', simge: '♿', renk: '#039BE5' },
};

// GÜVENLİK KURALLARI: yanlış bilginin zararı iki türde aynı değildir.
// Merdiven bildirimi hemen kullanılır (yanlışsa yalnızca yol biraz uzar).
// Rampa bildirimi ancak onaylanınca kullanılır (yanlışsa kişi merdivenin önünde kalır).
export const RAMPA_ONAY_SINIRI = 1; // Ekleyen dışında kaç kişi "ben de gördüm" demeli?
export const YOK_SINIRI = 2; // Kaç kişi "böyle bir şey yok" derse haritadan silinsin?

export const YOLA_EN_FAZLA = 10; // Bildirim, kayıtlı bir yola en fazla bu kadar metre uzakta olabilir.
export const RAMPA_MERDIVEN_MESAFESI = 15; // Rampa, bu kadar yakınındaki merdivene ait sayılır.
