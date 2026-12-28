# Tasarım notu: Kırmızı Köşe

**Amaç.** Kulüp çalışanı paneli açtığında bugünü tek bakışta görsün: hangi salonda, saat kaçta, hangi ders var; hafta ne kadar dolu, ne kadar aidat bekliyor.

**Fikir.** Ana sayfadaki maç afişi (`FightCard.jsx`) sıradaki dersi ringin iki köşesi gibi gösterir: solda ana vurgu renginde ders, sağda nötr zeminde salon, ortada saat ve kalan süre. Günün bütün dersleri başladıysa son başlayan ders kalır. Ekranın geri kalanı sade tutulur.

**Kurallar**
- Ana vurgu (`--key`) yalnızca sayfanın asıl düğmesinde ve aktif derstedir: afiş, "Şimdi" çizgisi, seçili oturum. Lime paletinde ilerleme çubuğu da bu renktedir.
- Bağlantı, menü, odak ve seçim nötrdür; ana vurguyla yarışmaz.
- Logodaki kırmızı köşe kulübün adından gelir ve bütün temalarda kalır. Başka yerde kırmızı hata, silme veya "Gelmedi" demektir.
- Ders türü renkleri yalnızca dersi gösterir. Ders adı her zaman yazılır; renk tek başına bilgi taşımaz.
- Yeşil başarı ve ödendi, kehribar bekliyor veya tam dolu demektir.
- Doluluk çubuğunun (`Meter.jsx`) yanında sayı her zaman yazar.
- Çizelgedeki kartın genişliği ders süresini göstermez.
- Silme her zaman onay ister. API reddederse nedeni aynı pencerede durur.
- Rapor grafiği tek renkli yatay çubuktur ve aynı zamanda tablodur; tutar her satırda yazılır.
- Açılışta yalnızca afişin iki köşesi hareket eder. Azaltılmış hareket tercihi bütün animasyonları kapatır.

**Temalar.** Dört tema vardır: Kobalt ve Mor açık, Lime ve Turuncu koyudur. Menünün altından seçilir (`ThemePicker.jsx`) ve tarayıcıda saklanır. Seçim yoksa cihaz açık temadaysa Kobalt, koyu temadaysa Lime gelir. Renkler `studio-theme.css` içinde `light-dark(Kobalt, Lime)` ile tanımlanır; Mor ve Turuncu yalnızca farklı olanları değiştirir. Yazdırırken Kobalt kullanılır.

| | Kobalt | Mor | Lime | Turuncu |
| --- | --- | --- | --- | --- |
| Zemin | `#F7F9FC` | `#F8F7FB` | `#171A20` | `#1C1C1C` |
| Kart | `#FFFFFF` | `#FFFFFF` | `#21252E` | `#282828` |
| Ana vurgu | `#2563EB` | `#6D3BE0` | `#C6F432` | `#FF5722` |
| Vurgunun üstündeki yazı | `#FFFFFF` | `#FFFFFF` | `#0D0F12` | `#121212` |
| Metin | `#0F172A` | `#1C1530` | `#FFFFFF` | `#F5F5F5` |
| Yardımcı metin | `#475569` | `#595270` | `#9EA7B3` | `#B8B8B8` |
| Çubuk | `#10B981` | `#10B981` | `#C6F432` | `#A3A3A3` |
| Kontenjan dolu | `#D97706` | `#D97706` | `#FFB74D` | `#FFB74D` |

Turuncu düğmede yazı koyudur, çünkü beyaz yazının karşıtlığı yaklaşık 3:1'de kalır. Turuncu temada Boks, Mor temada MMA mavidir; kendi renklerinde ana vurguyla karışırlardı. Yoklamada "Geldi" yeşil, "Gelmedi" kırmızıdır; seçilen düğmenin içi dolar.

**Yazı.** Bütün metinlerde Inter kullanılır; başlıklar kalındır. Boyutlar 32, 24, 18, 16 ve 13 pikseldir. Yazı tipi paketle gelir, dış adrese istek atmaz.

**Yerleşim.** 264 piksel menü, en fazla 1200 piksel içerik. Afiş ve kart 12, düğme ve alan 8 piksel köşelidir. Düğmeler her ekranda en az 44 piksel yüksektir. 960 pikselin altında çizelge yerine saat sıralı liste; 760 pikselin altında açılır menü ve alt alta afiş.
