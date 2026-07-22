# Docker ile Çalıştırma (OptiSched)

Tüm proje (PostgreSQL + FastAPI backend + React frontend) tek komutla ayağa
kalkar. Ekipteki herkesin tek yapması gereken **Docker Desktop** kurmak.

## Gereksinim

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Mac/Windows/Linux)

Başka hiçbir şey gerekmez — Python, Node, PostgreSQL kurmaya gerek yok.

## Çalıştırma

Proje klasöründe:

```bash
docker compose up --build
```

İlk çalıştırmada imajlar build edilir ve veritabanı `database/docker-init/`
içindeki dump'tan otomatik doldurulur (819 ders, 206 öğretim üyesi, 30 kullanıcı).

Hazır olunca:

- **Uygulama:** http://localhost:5173
- **Backend API:** http://localhost:8000/api/health
- **Veritabanı (isteğe bağlı):** `localhost:5433`, kullanıcı `postgres`, şifre `postgres`, db `optisched`

Arka planda çalıştırmak için: `docker compose up -d`

Durdurmak için: `docker compose down`

Veritabanını sıfırlayıp baştan seed yüklemek için:

```bash
docker compose down -v   # -v veritabanı volume'unu da siler
docker compose up --build
```

## Servisler

| Servis     | Açıklama                                             | Port (host) |
|------------|------------------------------------------------------|-------------|
| `db`       | PostgreSQL 16, ilk açılışta seed yüklenir            | 5433 → 5432 |
| `backend`  | FastAPI + OR-Tools çözücü                            | 8000        |
| `frontend` | React (Vite) build'i nginx ile sunulur, `/api` proxy | 5173 → 80   |

Frontend `/api` isteklerini nginx üzerinden backend'e iletir, bu yüzden CORS
ayarı veya ayrı bir API adresi gerekmez.

## Ekibe dağıtım

Bu repo'yu (Git ile) ekiple paylaşmak yeterli. Önemli noktalar:

- `database/docker-init/01_seed.sql` repo'ya **dahil edilmeli** (mevcut veri burada).
- `.venv/`, `.test-postgres/`, `node_modules/` paylaşılmaz (`.gitignore`'da).
- Arkadaşların sadece repo'yu klonlayıp `docker compose up --build` der.

`APP_SECRET` üretimde değiştirilmeli: çalıştırmadan önce ortam değişkeni verin,
örn. `APP_SECRET=uzun-rastgele-bir-deger docker compose up`.
