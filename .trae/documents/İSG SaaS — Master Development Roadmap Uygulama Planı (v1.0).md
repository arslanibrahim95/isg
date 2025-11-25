## Faz 1: Mimarî Omurga, Güvenlik ve Altyapı

### 1. Multi-Tenant Mimari
- Companies: `Company` modelini tamamla (opsiyonel `sgkNo` alanı, indeksler, seed 2 şirket). UI şirket seçici ve listeyi header/context içinde birleştir.
- İzolasyon: Tüm varlıklarda `companyId` zorunlu yap. Eksik/opsiyonel kalan modeller için non-null migration ve FK constraint’leri.
- RBAC veri modeli: `User.role` (SUPER_ADMIN, COMPANY_ADMIN, SAFETY_EXPERT, SITE_USER) doğrulamalarını garanti et; CompanyAdmin için `companyId` zorunlu.
- Tenant Prisma Middleware: `withTenant` kullanımını API ve servis katmanında standartlaştır; CREATE/READ/UPDATE/DELETE’ye şirket filtresi enjekte eden global yardımcılar.
- Isolation Test Suite: 4 rol x 2 tenant matrisi için Jest/Vitest testleri; leakage = 0 doğrula. Mevcut canary testini genişlet.

### 2. Storage Mimarisi
- Karar: Development’da Local, production’da S3 (veya Supabase) seçeneği. Path konvansiyonu: `/{company_id}/{module}/{year}/{filename}`.
- Uygulama: `StorageService` arayüzü ve provider implementasyonları; RBAC ve tenant doğrulaması ile upload/download endpointleri, presigned URL üretimi.

### 3. Environment & Secret Management
- Ayrım: `.env.production` ve `.env.staging`, `src/env.ts` şemasında zorunlu alanlar.
- Secret yönetimi: Doppler/Vault entegrasyonu (runtime injection), CI/CD’de plaintext yok; rotasyon prosedürü.
- Rate limit: SMS sağlayıcı için `RATE_LIMIT` guard ve global throttling (IP/user/company bazlı) middleware.

## Faz 2: Temel Veri Yönetimi

### 4. Personel Yönetimi Refactor
- Formlar ve API: `companyId` otomatik bağlama (session’dan), UI düzenleme ve validation.
- Toplu import: XLSX/CSV parser, şema doğrulama, hata satır raporu, rollback/partial insert stratejisi.

### 5. Görev ve Unvan Tanımları
- Standartlar: Tehlike sınıfı, unvan, yetki-temsil matrisleri; JSON/seed verisi ve referans ilişkileri.

### 6. KKD & Depo Yönetimi (Inventory)
- Tablolar: `Inventory`, `InventoryAssignment` kuralları ve minimum stok uyarıları.
- İş akışı: Zimmetlenebilir ürün kuralları, personel eşleşme validasyonları.

### 7. Standards Library
- NACE kodları, tehlike sınıfları, periyodik süreler, KVKK hassas alanları; ortak modüller bunlardan veri çeker.

## Faz 3: Operasyonel İSG Süreçleri

### 8. Eğitim Yönetimi
- Takvim, katılımcı atama (toplu), durum yönetimi, raporlar; tümünde tenant + RBAC + audit log.

### 9. Zimmet Yönetimi
- Zimmet fişi, depodan düşüm, personel zimmet geçmişi; imza süreci ile bağlantı.

### 10. Sağlık Gözetimi
- Muayene takvimi, KVKK korumalı alanlar, uyarı sistemi; maskeleme ve erişim kontrolleri.

### 11. Notification Center
- Email/SMS/In-app/Webhook altyapısı; eğitim tarihi yaklaşınca otomatik SMS tetikleyici ve rate limit.

### 12. Risk Analizi Modülü
- Mobil hızlı bildirim, fotoğraf upload, 5x5/3x5/RPN motoru, denetim şablonları; dosya depolama ve RBAC ile.

## Faz 4: Yasal Motor (Legal Engine)

### 13. Dinamik PDF Motoru
- HTML→PDF motoru, eğitim/zimmet/sağlık çıktıları, tema/şablon yönetimi.

### 14. İmza Modülü
- SMS/OTP, guest signing (token bazlı public flow), paylaşılabilir imza linki; audit ve timestamp entegrasyonu.

### 15. Zaman Damgası ve Loglama
- TÜBİTAK/E-Güven uyumlu timestamp modeli; audit log kapsamı genişletme; versiyonlama.

### 16. Signature Queue System
- BullMQ/Upstash ile kuyruğa alma, retry/failover stratejisi.

### 17. Legal Archive / KVKK Uyumlu Arşiv
- 10 yıl saklama politikası, soft/hard delete ayrımı, maskeleme.

## Faz 5: Raporlama ve Dashboard

### 18. Ana Dashboard
- Yaklaşan eğitimler, eksik evrak, süresi dolan raporlar, firma bazlı İSG skor.

### 19. Cross-Firma Benchmarking (Premium)
- Sektör skor, heatmap, kalite endeksi, güvenlik trendleri; veri anonimleştirme ve izinler.

## Genel Fonksiyonlar

### 20. API Layer & Entegrasyonlar
- REST standardizasyonu, Swagger/OpenAPI; webhook listener; ERP/puantaj entegrasyon endpointleri; doküman dışa aktarım API’ları.

### 21. Mobil/PWA Hazırlığı
- Offline-first, local caching, Service Worker, mobil-first UI.

## Test, Güvenlik ve CI/CD

### Test Kapsamı
- Multi-tenant izolasyon: 4 rol x 2 tenant; API ve UI (Playwright) testleri.
- RBAC: Route guard ve conditional rendering testleri.
- Audit: Her işlem için log yazımı ve `companyId` filtresi doğrulaması.
- Import Engine: Validation, hata raporu, büyük dosya performansı.

### Güvenlik
- Secret’lar Doppler/Vault ile; hiçbir ortamda plaintext tutmama.
- Rate limit ve anti-abuse; KVKK veri maskeleme; dosya erişim yetki kontrolü.

### CI/CD
- PostgreSQL servisli CI: Prisma generate + migrate deploy + unit/e2e testler.
- Ortam bazlı konfig: staging/production env’leri ve secret injection.

## Mevcut Dosya ve Bileşenler (Örnek Referanslar)
- Prisma şema: `prisma/schema.prisma:31` (`Company` modeli)
- Personnel API: `src/app/api/personnel/route.ts:19-56` (tenant alma ve `withTenant` kullanımı)
- Tenant test: `tests/tenant-isolation.test.ts:48-73` (cross-tenant erişim engeli)
- CI: `.github/workflows/ci.yml` (Postgres ve test adımları)

## Onay İsteği
- Bu planı onaylıyor musunuz? Onayınız sonrası Faz 1’den başlayarak adım adım uygulayıp testleri çalıştıracağım. İsterseniz başlangıç önceliklerini (örn. RBAC veya Storage) belirtin, ona göre sıralamayı optimize edeyim.