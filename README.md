# Studio Management UI

Kırmızı Köşe adlı örnek bir dövüş kulübü için yönetim paneli (React + Vite), İzmir Tınaztepe Üniversitesi BPR215 dersi projesi. Kulüp çalışanı üyeleri, salonları, eğitmenleri, ders türlerini, oturumları, oturum kayıtlarını ve aidatları yönetir; haftalık ve aylık tahsilatı görür.

React veritabanına doğrudan bağlanmaz. Her işlem şu yolu izler: **React sayfası → servis dosyası → .NET API → Supabase (PostgreSQL)**.

## Ekranlar

| Ekran | Adres | Yapılan iş |
| --- | --- | --- |
| Genel Bakış | `#home` | Bugünün dersleri, sayılar, haftanın doluluğu, tahsilat |
| Ders Programı | `#sessions`, `#sessions/<oturum>` | Gün, hafta ve tüm tarihler; oturum ekleme, düzenleme, silme; haftayı kopyalama |
| Ders Kayıtları | `#registrations/<oturum>` | Üyeyi oturuma kaydetme, yanlış kaydı kaldırma, bekleme listesi |
| Üyeler | `#members` | Arama, ekleme, düzenleme, silme |
| Üye Profili | `#member/<üye>` | Üyenin dersleri, gelecek oturumları ve aidat geçmişi |
| Üyenin Dersleri | `#member-lessons/<üye>` | Üyenin ilgilendiği ders türleri |
| Aidatlar | `#dues`, `#dues/<üye>` | Aidat ekleme, ödendi veya bekliyor yapma, takip, silme, aylık tutar; tüm üyelere aidat açma |
| Raporlar | `#reports` | Haftalık ve aylık tahsilat, bekleyen aidat, son altı ay, doluluk, Excel ve PDF |
| Salonlar, Eğitmenler, Ders Türleri | `#rooms`, `#trainers`, `#lessons` | Ekleme, düzenleme, silme; kontenjan ve saatlik ücret |

## Hazır gelenler, değiştirdiklerim, eklediklerim

Başlangıç depoları: [UI](https://github.com/goncakoprulu/studio-management-starter) ve [API](https://github.com/goncakoprulu/studio-management-api).

**Hazır gelenler:** React + Vite kurulumu, sayfa adresleri (hash), ortak yerleşim, `request()` ve `useResource()`, üye ve oturum listeleme, ekleme, düzenleme, üyenin ders türleri, tek üyenin aidatı, eğitmen ücreti.

**Değiştirdiklerim:** Arayüzün görünümü ve mobil düzeni, formların çekmecede açılması ve alan altı hata mesajları, günlük salon çizelgesi, `request()` içinde gövdesiz 204 yanıtı, `useResource()` ile yenilemede eski listenin ekranda kalması.

**Eklediklerim:** Üye, salon, eğitmen, ders türü, oturum ve aidat silme (`ConfirmDialog.jsx`); salon, eğitmen ve ders türü ekleme, düzenleme (`CatalogPage.jsx`); oturum kayıtları (`RegistrationsPage.jsx`); aidat listesi (`DuesPage.jsx`); raporlar (`ReportsPage.jsx`, `report.service.js`).

**İsteğe bağlı ek özellikler:** Haftalık takvim (`WeekCalendar.jsx`), kontenjan ve bekleme listesi, raporu Excel için indirme (`csv.js`) ve yazdırma veya PDF, üye profili (`MemberPage.jsx`), haftalık doluluk (`OccupancyTable.jsx`), haftayı kopyalama, tüm üyelere aidat açma, koyu tema (`ThemeToggle.jsx`, `theme.js`).

Projede yapay zekâ desteği kullanıldı.

## Yerelde çalıştırma

1. Bu projenin güncel API’sini başlatın; başlangıç deposundaki API’de silme, kayıt ve rapor işlemleri yoktur. Supabase kurulumu API’nin README dosyasındadır. Windows’ta Visual Studio’da `http` profilini seçin; terminalde proje klasöründen `dotnet run --launch-profile http` kullanabilirsiniz.
2. [Swagger’ı açın](http://localhost:5050/swagger/index.html). `GET /api/dashboard/getDashboardSummary` isteğinin JSON döndürdüğünü kontrol edin.
3. Node.js 22.12 veya üzeriyle bu deponun kökünde `npm ci`, ardından `npm run dev` çalıştırın. Paneli [localhost:5173](http://localhost:5173) adresinde açın.
4. API başka adreste çalışıyorsa proje kökündeki `.env.local` dosyasında (yoksa oluşturun) `VITE_API_URL` değerini değiştirin ve Vite’ı yeniden başlatın. Bu adrese `/api` veya `/swagger` eklemeyin. Frontend adresi değişirse API’nin izinli CORS adreslerini de kontrol edin.

Testler: `npm test`. Üretim derlemesi: `npm run build`.

### Önceki sürümden geçiş

API ve UI depolarını birlikte güncelleyin. Çalışan API’yi durdurup güncel sürümü yeniden başlatın; ardından UI’ı yeniden çalıştırın. UI yalnızca işlem adı açıkça yazan adresleri kullanır. Örneğin üye listesi `GET /api/members/getMembers` isteğiyle gelir. Eski kısa adres için bir yedek istek gönderilmez.

Doğrulamak için Swagger’da `GET /api/members/getMembers` isteğini çalıştırın. Ardından tarayıcıda **Network → Fetch/XHR** açıkken **Üyeler** sayfasını açın. Aynı isteği seçip **Response** içindeki üyeleri ekrandaki listeyle karşılaştırın. Bu kontrolü API’nin yerel çalışma modunda yapın; herkese açık demo modu üye listesini göstermez.


## Dosya düzeni

- `src/pages/`: Sayfaların içerikleri ve ekran akışları.
- `src/layouts/DashboardLayout.jsx`: Menü, üst bar, sayfa içeriği ve footer için ortak yerleşim.
- `src/components/`: Sidebar, StatCard ve ScheduleTable gibi tekrar kullanılan parçalar.
  - `DayBoard.jsx` günün derslerini salon satırlarına yerleştirir, `LessonDot.jsx` ders türünün renk noktasını çizer, `Drawer.jsx` formları sağdan açılan çekmecede gösterir.
  - `ConfirmDialog.jsx` silmeden önce onay ister ve API’nin ret nedenini gösterir. `WeekCalendar.jsx` haftayı yedi sütunda gösterir.
  - `Meter.jsx` dolu yer çubuğunu, `Avatar.jsx` baş harfleri, `OccupancyTable.jsx` doluluğu, `TrendTable.jsx` aylık tahsilatı gösterir. `ThemeToggle.jsx` temayı değiştirir.
  - `Feedback.jsx` sayfa başlığını, yükleme, hata, başarı ve boş liste (`EmptyState`) görünümlerini içerir.
- `src/utils/lessonColor.js`: Her ders türüne sabit bir renk verir.
- `src/utils/seats.js`: Oturum doluluğu ve bekleyen sayısı yazısı. `src/utils/dates.js`: Hafta, gün ve dönem hesapları. `src/utils/csv.js`: Excel’in açtığı CSV dosyası.
- `src/utils/theme.js`: Açık veya koyu tema seçimini tarayıcıda saklar. `src/utils/initials.js`: Adın baş harfleri.
- `src/services/`: İstek adresleri, HTTP yöntemleri ve gönderilecek veri; her konu kendi servisinde.
  - `dashboard.service.js` genel bakış özetini, `session.service.js` ders programını, oturumları ve oturum kayıtlarını yönetir.
  - `report.service.js` tahsilat ve doluluk raporlarını alır.
  - `member.service.js` üyeleri, üyenin ders türlerini ve aidatları; `trainer.service.js` eğitmenleri ve ücretlerini yönetir.
  - `catalog.service.js` salonları ve ders türlerini yönetir.
- `src/api.js`: Ortak API adresi, HTTP isteği ve hata işleme.
- `src/hooks/useResource.js`: Bir servis fonksiyonunu çalıştırır; yükleme, hata, iptal ve yenileme durumlarını yönetir.
- `src/styles/studio-theme.css`: Renk, tipografi ve ortak görsel kimlik. `src/styles/styles.css`: yerleşim ve parçaların stilleri. Tasarım kararları: `docs/tasarim-notu.md`.

Örneğin üye listesini takip etmek için `MembersPage.jsx` → `getMembers()` (`member.service.js`) → `request()` (`api.js`) yolunu izleyin. Tarayıcıda Geliştirici Araçları → Network → Fetch/XHR bölümünde üye listesi için `GET /api/members/getMembers`, tek üye için `GET /api/members/getMemberById/1`, yeni üye için `POST /api/members/createMember` görünür. Servis adı ile URL’deki işlem adı aynıdır. Yeni bir istek eklerken adresi sayfaya değil ilgili servise yazın. Servis sözleşmesini kontrol etmek için `npm test` çalıştırın.

## Örnek akış: salon silme

1. `CatalogPage.jsx` listesindeki **Sil** düğmesi salonu `open` durumuna yazar ve `ConfirmDialog` açılır. Salonun `id` değeri `getRooms()` yanıtından gelir.
2. Onay verilince `deleteRoom(id)` (`catalog.service.js`) çalışır ve `DELETE /api/rooms/deleteRoom/<id>` isteğini gönderir.
3. Salonda oturum varsa API 409 ve nedeni döndürür. `request()` bunu `ApiError` yapar; onay penceresi kapanmaz ve nedeni gösterir.
4. Silme başarılıysa API 204 döndürür; pencere kapanır, liste yeniden istenir.

Üye silmede de aynı yol izlenir. Üyenin adı değil `id` değeri gönderildiği için aynı adlı iki üyeden yalnızca seçilen silinir.

## Tahsilat nasıl hesaplanır?

Toplamı arayüz hesaplamaz; API veritabanında toplar. Aidat ödendi yapılınca ödeme tarihi kaydedilir, haftalık ve aylık tahsilat bu tarihe göre bulunur. Bekleyen aidat ayrı gösterilir ve tahsilata girmez. Örnek: biri ödenmiş, biri bekleyen iki 1.000 TL aidatta tahsilat 1.000 TL’dir.

## Genel Bakış’ta hızlı işlemler

- **Yeni oturum** ve **Yeni üye** bağlantıları ilgili formu açar.
- Üstteki maç afişi (`FightCard.jsx`) sıradaki dersi, saatini ve salonunu gösterir; tıklanınca oturum açılır. Altındaki üye, salon, eğitmen ve bekleyen aidat kartları ilgili sayfaya gider.
- **Salonlar** çizelgesinde her salon bir satır, her ders başlangıç saatinde duran bir karttır. Karta tıklamak oturumu düzenlemeye açar (`#sessions/<id>`).
- Salon seçimi, yüklenen listeyi ek bir API isteği olmadan filtreler.
- Üye listesindeki arama, ad veya tam üye numarasıyla çalışır.
