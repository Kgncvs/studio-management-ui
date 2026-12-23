# Tasarım notu: Kırmızı Köşe

**Amaç.** Kulüp çalışanı paneli açtığında bugünü tek bakışta görsün: hangi salonda, saat kaçta, hangi ders var; hafta ne kadar dolu, ne kadar aidat bekliyor.

**Fikir.** Boks ringinde iki köşe vardır: kırmızı ve mavi. Ana sayfadaki maç afişi (`FightCard.jsx`) sıradaki dersi bu iki köşeyle gösterir: solda ders, sağda salon, ortada saat ve kalan süre. Üstteki üç çizgi ringin halatlarıdır. Günün bütün dersleri başladıysa son başlayan ders kalır. Ekranın geri kalanı sade tutulur.

**Kurallar**
- Kırmızı köşe `#C4161C` logo, seçili menü simgesi ve afiştedir. Mavi köşe `#1B4FB8` ana düğme, çubuklar, "Şimdi" çizgisi ve afiştedir.
- Form ve listelerdeki kırmızı yalnızca hata veya kalıcı silme demektir. Bu yüzden ana düğme kırmızı değil mavidir.
- Ders türü renkleri yalnızca dersi gösterir. Ders adı her zaman yazılır; renk tek başına bilgi taşımaz.
- Yeşil başarı ve ödendi, kehribar bekliyor veya tam dolu demektir.
- Doluluk çubuğunun (`Meter.jsx`) yanında sayı her zaman yazar.
- API ders süresi göndermez. Kartın genişliği süre anlamına gelmez; ana sayfada bu açıkça yazılır.
- Silme her zaman onay ister. API reddederse nedeni aynı pencerede durur.
- Rapor grafiği tek renkli yatay çubuktur ve aynı zamanda tablodur; tutar her satırda yazılır.
- Açılışta yalnızca afişin iki köşesi hareket eder. Azaltılmış hareket tercihi bütün animasyonları kapatır.

**Temalar.** Her renk `studio-theme.css` içinde `light-dark(açık, koyu)` ile bir kez tanımlanır. Kişi menüden seçmediyse cihazın ayarı geçerlidir; seçim tarayıcıda saklanır. Yazdırırken her zaman açık tema kullanılır.

| | Açık | Koyu |
| --- | --- | --- |
| Zemin | `#EEF1F7` | `#0F1626` |
| Kart | `#FFFFFF` | `#182136` |
| Metin | `#121A2C` | `#EEF2FA` |
| Yardımcı metin | `#4C5770` | `#A9B5CC` |
| Bağlantı ve odak | `#1B4FB8` | `#9DBBFF` |

Menü iki temada da gece lacivertidir: `#111B33`.

**Yazı.** Başlık ve büyük sayılarda Sofia Sans Extra Condensed (dar, kalın afiş yazısı), diğer metinlerde Inter. İkisi de paketle gelir, dış adrese istek atmaz.

**Yerleşim.** 264 piksel menü, en fazla 1360 piksel içerik. Afiş 24, kart 18, düğme ve alan 10 piksel köşelidir. 960 pikselin altında çizelge yerine saat sıralı liste; 760 pikselin altında açılır menü, alt alta afiş ve 44 piksellik dokunma alanları.
