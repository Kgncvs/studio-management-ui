# Studio Management UI

Kırmızı Köşe adlı örnek bir dövüş kulübünün yönetim paneli (React + Vite). Kulüp çalışanı üyeleri, salonları,
eğitmenleri, dersleri ve aidatları yönetir; tahsilatı ve doluluğu görür.

İzmir Tınaztepe Üniversitesi, İnternet Programcılığı I (BPR215) projesi.

```text
React sayfası → servis dosyası → .NET API → Supabase (PostgreSQL)
```

## Hazır gelenler ve katkılarım

Başlangıç depoları: [UI](https://github.com/goncakoprulu/studio-management-starter) ve
[API](https://github.com/goncakoprulu/studio-management-api).

**Hazır gelenler:** React + Vite kurulumu, ortak yerleşim, `request()` ve `useResource()`, üye ve oturum listeleme,
ekleme, düzenleme, üyenin ders türleri, tek üyenin aidatı, eğitmen ücreti.

**Eklediklerim:**

- Onay pencereli silme işlemleri (`ConfirmDialog.jsx`)
- Salon, eğitmen ve ders türü ekleme, düzenleme (`CatalogPage.jsx`)
- Oturum kayıtları ve bekleme listesi (`RegistrationsPage.jsx`)
- Aidat listesi ve tüm üyelere aidat açma (`DuesPage.jsx`)
- Raporlar, Excel için CSV ve yazdırma (`ReportsPage.jsx`)
- Yoklama (`RegistrationsPage.jsx`), eğitmen kazancı (`ReportsPage.jsx`), ders süresi (`SessionEditor.jsx`)
- Üye formunda telefon, kayıt tarihi ve aylık aidat; üye listesini sıralama (`MembersPage.jsx`)
- Üye profili (`MemberPage.jsx`), haftalık takvim ve haftayı kopyalama (`SchedulePanel.jsx`), dört renk teması (`ThemePicker.jsx`)

**Değiştirdiklerim:** görünüm ve mobil düzen, alan altında hata mesajları, günlük salon çizelgesi.

Projede yapay zekâ desteği kullanıldı.

## Çalıştırma

1. Bu projenin API'sini başlatın: API klasöründe `dotnet run --launch-profile http`.
   Hocanın başlangıç API'si yeterli değildir; silme, kayıt ve rapor işlemleri onda yoktur.
2. Node.js 22.12 veya üzeriyle bu klasörde:

   ```sh
   npm ci
   npm run dev
   ```

3. Paneli açın: <http://localhost:5173>

API başka bir adresteyse `.env.example` dosyasını `.env.local` adıyla kopyalayıp `VITE_API_URL` değerini değiştirin.
Supabase kurulumu API deposunun README'sindedir.

Test: `npm test`. Üretim derlemesi: `npm run build`.

## Ekranlar

| Ekran | Adres | Yapılan iş |
|---|---|---|
| Genel Bakış | `#home` | Sıradaki ders, sayılar, doluluk, tahsilat. Ders programı (gün, hafta, tümü): oturum ekleme, düzenleme, silme, haftayı kopyalama |
| Ders Kayıtları | `#registrations/<oturum>` | Üyeyi oturuma kaydetme, kaydı kaldırma, yoklama |
| Üyeler | `#members` | Arama, sıralama (ad, kayıt tarihi, aidat), aylık aidatla birlikte ekleme ve düzenleme, silme |
| Üye Profili | `#member/<üye>` | Dersler, gelecek oturumlar, aidat geçmişi |
| Üyenin Dersleri | `#member-lessons/<üye>` | İlgilendiği ders türleri |
| Aidatlar | `#dues`, `#dues/<üye>` | Ekleme, ödendi veya bekliyor yapma, silme |
| Raporlar | `#reports` | Haftalık ve aylık tahsilat, bekleyen aidat, doluluk, eğitmen kazancı |
| Salonlar, Eğitmenler, Ders Türleri | `#rooms`, `#trainers`, `#lessons` | Ekleme, düzenleme, silme |

`App.jsx` adresi böler: `#member/4` için sayfa `member`, kimlik `4` olur ve sayfaya `memberId` olarak geçer.

## Dosya düzeni

| Klasör / dosya | Görevi |
|---|---|
| `src/pages/` | Ekranlar |
| `src/layouts/DashboardLayout.jsx` | Ortak menü, üst çubuk ve alt bilgi |
| `src/components/` | Tekrar kullanılan parçalar: form, onay penceresi, takvim, kartlar |
| `src/services/` | API adresleri ve gönderilen veri; her konu ayrı dosyada |
| `src/api.js` | Ortak istek ve hata işleme |
| `src/hooks/` | `useResource`: yükleniyor, veri, hata ve yenileme; `useStudioNow`: İstanbul saati |
| `src/utils/` | Tarih, sıralama, CSV, tema gibi yardımcılar |
| `src/styles/` | Renkler ve stiller; kararlar `docs/tasarim-notu.md` içinde |

## Örnek akış: salon silme

1. `CatalogPage.jsx` içinde **Sil**'e basınca `ConfirmDialog` açılır; henüz istek gitmez.
2. Onaylanınca `deleteRoom(id)` (`catalog.service.js`), `DELETE /api/rooms/deleteRoom/<id>` isteğini gönderir.
3. Salonda oturum varsa API 409 döndürür; pencere açık kalır ve nedeni yazar.
4. Silme başarılıysa API 204 döndürür; pencere kapanır, liste API'den yeniden istenir.

İstekler tarayıcıda **F12 → Network → Fetch/XHR** bölümünde görülür.
