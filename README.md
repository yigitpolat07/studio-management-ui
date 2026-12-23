# Denge – Studio Management UI

İnternet Programcılığı I ve Yazılım Mimarisi dersleri için hazırlanan pilates stüdyosu yönetim paneli.
Üyeleri, oturumları, aidatları ve raporları yönetir; üyenin geldiği derslerden **kas haritası** çıkarıp eksik bölgeye göre ders önerir. Veriyi yalnızca API'den alır; Supabase'e doğrudan bağlanmaz.

**Teknolojiler:** React 19, Vite

- API reposu: https://github.com/yigitpolat07/studio-management-api
- Başlangıç UI reposu: https://github.com/goncakoprulu/studio-management-starter
- Başlangıç API reposu: https://github.com/goncakoprulu/studio-management-api

## Çalıştırma

1. Önce API'yi başlatın (Supabase ayarı API reposunun README dosyasındadır).
2. Node.js 22.12 veya üzeriyle bu klasörde:

```sh
npm ci
npm run dev
```

3. http://localhost:5173 adresini açın.

API başka adresteyse `.env.example` dosyasını `.env.local` adıyla kopyalayıp `VITE_API_URL` değerini değiştirin.
Servis testleri: `npm test` · Derleme: `npm run build`

## Dosya düzeni

| Klasör | Görevi |
|---|---|
| `src/pages/` | Sayfalar |
| `src/components/` | Tekrar kullanılan parçalar (Sidebar, EditForm, DeleteButton…) |
| `src/layouts/` | Ortak yerleşim (`DashboardLayout`) |
| `src/services/` | API çağrıları; sayfalar doğrudan `fetch` kullanmaz |
| `src/hooks/useResource.js` | Yükleniyor, hata ve yenileme durumları |
| `src/api.js` | Ortak istek ve hata işleme |

Sayfa parametresi adresten gelir: `#session-members/5` → `App.jsx` içindeki `param` → `SessionMembersPage` sayfasının `sessionId` değeri.

## Hazır gelenler

- Ortak yerleşim, menü, tema, Genel Bakış
- Üye ve oturum ekleme, listeleme, düzenleme
- Salon, eğitmen, ders türü listeleme; eğitmen ücreti
- Üyenin ders türü kayıtları ve kişi bazlı aidat ekranı

## Değiştirdiklerim

- `MembersPage`, `SessionsPage`: silme
- `CatalogPage`: salon, eğitmen ve ders türü için ekleme, düzenleme, silme
- `MemberRecordsPage`: hatalı dönem kaydını silme
- `ScheduleTable`: Katılımcılar ve Sil işlemleri
- `HomePage`, `studio-theme.css`: yeni açılış alanı ve renkler
- `api.js`: 204 yanıtı ve `addDays`; `App.jsx`, `Sidebar.jsx`: yeni sayfalar

## Eklediklerim

**Vücut Haritası (özgün özellik)**
- `BodyMapPage`: üyenin haritası, denge puanı, ders önerileri, hedef/dikkat bölgeleri, yazdırılabilir vücut karnesi
- `ProgramMapPage`: haftanın programının ihmal ettiği bölgeler ve üyelerin denge sıralaması
- `LessonEffectsPage`: figüre tıklayarak dersin etkilerini ayarlama
- `BodyFigure` (SVG insan figürü), `RegionBars`, `BalanceScore`, `BalanceTable` bileşenleri; `bodyMap.service.js`

**Yönetim ekranları**

- `SessionMembersPage`: oturuma üye ekleme, yoklama, yanlış kaydı kaldırma
- `DueListPage`: ay bazında aidat ekleme, ödendi/bekliyor değiştirme, silme
- `ReportsPage`: haftalık ve aylık tahsilat, ayrı bekleyen toplamı
- `DeleteButton`, `DueTable` bileşenleri; `due.service.js`, `report.service.js`
- **Ek özellikler:** Haftalık Takvim ve raporu Excel'de açılan CSV olarak indirme

## Yapay zekâ kullanımı

Geliştirmede yapay zekâ (Claude) desteği alındı.
