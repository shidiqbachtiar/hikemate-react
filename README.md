# HikeMate – Aplikasi Informasi Pendakian Gunung

HikeMate menampilkan informasi gunung di Indonesia. Pengunjung dapat mencari gunung berdasarkan nama atau lokasi dan membuka detailnya. Pengguna yang sudah login dapat menambah, mengubah, dan menghapus data gunung. Aplikasi memakai React dan Vite di frontend, NestJS dan TypeScript di backend, serta Prisma dengan PostgreSQL.

## Struktur proyek

```text
.
├── src/
│   ├── components/          Komponen React
│   └── utils/               Fungsi data gunung dan unit test frontend
├── public/                  Aset statis frontend
├── backend/
│   ├── src/                 Modul auth, users, mountains, dan Prisma
│   ├── prisma/              Skema dan migrasi PostgreSQL
│   └── test/                Pengujian E2E API
├── docs/
│   ├── pekan-12/            Laporan, kontrak fungsi, dan hasil Lighthouse
│   └── screenshots/pekan-12/ Bukti pengujian dan tampilan aplikasi
├── vite.config.js
├── vitest.config.js
└── mountains.http           Contoh request API
```

Konfigurasi NestJS, TypeScript, Prisma, dan Vitest backend berada di `backend/`. Dokumen dan screenshot sebelum Pekan 12 tersedia di riwayat Git pada commit `fa906e1`.

## Menjalankan HikeMate

Siapkan Node.js 24.15 atau lebih baru dalam seri 24, npm, dan PostgreSQL. Buat database lokal `hikemate_db` jika belum tersedia. Pertahankan `backend/.env` yang sudah ada. Untuk instalasi baru, salin `backend/.env.example` ke `backend/.env` dan sesuaikan `DATABASE_URL`.

Isi `JWT_SECRET` di `backend/.env` dengan nilai dari generator kriptografis, misalnya 48 byte acak yang dikodekan sebagai hex. Simpan nilainya langsung di file konfigurasi lokal. Backend menolak startup jika nilai ini kosong atau tidak tersedia.

`JWT_EXPIRES_IN` menentukan umur token dalam detik. Nilai contoh `3600` memberi sesi satu jam. Git mengabaikan `backend/.env`.

Jalankan dari folder utama proyek untuk menyiapkan dan memulai backend.

```sh
cd backend
npm ci
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

Migrasi menambahkan tabel `users` dan indeks unik `users_email_key`. Tabel `mountains` tetap dapat dibaca setelah migrasi. `npx prisma migrate status` menampilkan status migrasi. Backend tersedia di `http://localhost:3000`.

Jalankan frontend dari folder utama di terminal kedua.

```sh
npm ci
npm run dev
```

Buka `http://localhost:5173`. Jika PowerShell memblokir skrip npm atau npx, gunakan `npm.cmd` dan `npx.cmd`. Jika pemuat konfigurasi bawaan Vite gagal karena pembatasan akses direktori, gunakan `npm run dev -- --configLoader runner` atau `npm run build -- --configLoader runner`.

## REST API

Gunakan base URL `http://localhost:3000`.

| Metode | Endpoint | Akses | Hasil |
| --- | --- | --- | --- |
| POST | `/auth/register` | Publik | `201` dan profil akun. Email duplikat menghasilkan `409`. |
| POST | `/auth/login` | Publik | `200` dan `accessToken`. Kredensial salah menghasilkan `401`. |
| GET | `/auth/profile` | Bearer | `200` dan profil pengguna aktif. |
| POST | `/ai/mountain-draft` | Bearer | `200` dan draf gunung dari deskripsi bebas. |
| GET | `/mountains` | Publik | `200` dan daftar gunung. |
| GET | `/mountains/filter?difficulty=Menengah` | Publik | `200` dan daftar berdasarkan tingkat kesulitan. |
| GET | `/mountains/:id` | Publik | `200` dan detail gunung atau `404` jika ID tidak ada. |
| POST | `/mountains` | Bearer | `201` dan data gunung baru. |
| PATCH | `/mountains/:id` | Bearer | `200` dan data terbaru. |
| DELETE | `/mountains/:id` | Bearer | `200` dan data yang dihapus. |

Endpoint berlabel Bearer mengembalikan `401` jika token hilang, tidak valid, atau sudah kedaluwarsa. Input yang gagal validasi menghasilkan `400`.

Mountains adalah katalog bersama. Semua akun terautentikasi dapat mengelola entri katalog. Pembatasan berdasarkan peran atau pemilik entri berada di luar lingkup praktikum.

### Pekan 13 · HikeMate AI

**Isi dengan AI** tersedia di formulir **Tambah Gunung** setelah login. Smart Mountain Form mengirim deskripsi ke Groq melalui NestJS. Periksa pratinjau, pilih **Gunakan Draf**, lengkapi field yang kosong, lalu tekan **Simpan gunung** untuk memasukkan data ke PostgreSQL. Formulir manual tersedia saat layanan AI mengalami gangguan.

Untuk mengaktifkan fitur, buat API key pada proyek Groq Free Plan dan isi `GROQ_API_KEY` pada `backend/.env` yang diabaikan Git. Biarkan `GROQ_MODEL=openai/gpt-oss-20b` atau kosongkan agar backend memakai model bawaan tersebut. Mulai ulang backend setelah mengubah environment. Gunakan prosedur menjalankan HikeMate di atas. Untuk memeriksa hasil build lokal saat Vite dev mengalami pembatasan filesystem, jalankan `npm run build -- --configLoader runner` lalu `npm run preview -- --port 5173`. [Groq API Keys](https://console.groq.com/keys) · [Structured Outputs](https://console.groq.com/docs/structured-outputs) · [Kuota Free Plan](https://console.groq.com/docs/rate-limits)

`POST /ai/mountain-draft` membutuhkan header `Authorization: Bearer <token>` dan JSON `{"text":"Gunung Papandayan berada di Garut dengan ketinggian 2665 mdpl."}`. Contoh kontrak respons untuk input yang belum lengkap:

```json
{
  "draft": {
    "name": "Gunung Papandayan",
    "location": "Garut",
    "elevation": 2665,
    "difficulty": null,
    "description": ""
  },
  "warnings": ["Periksa dan lengkapi: Tingkat kesulitan, Deskripsi."]
}
```

Draf berasal dari informasi yang ditulis pengguna. Batas inputnya 10–2000 karakter, pembatasan endpoint empat permintaan per menit per IP, dan batas waktu provider 12 detik. Endpoint dapat mengembalikan `429` jika batas lokal tercapai, `503` jika layanan belum dikonfigurasi atau sedang gagal, dan `504` jika provider melewati batas waktu. Gunakan deskripsi gunung tanpa kredensial atau data pribadi. Draf dapat salah memahami konteks dan tidak dapat dijadikan acuan keselamatan pendakian.

Groq terkadang menolak keluaran yang gagal memenuhi skema dengan kode `json_validate_failed`. Endpoint mengubah kasus ini menjadi draf kosong dengan peringatan yang bisa dilengkapi pengguna. Pengujian akhir menggunakan Groq asli untuk empat input, termasuk dua percobaan prompt injection. Draf lengkap digunakan untuk menguji sunting dan simpan melalui formulir. Uji singkat memakai `GROQ_MODEL=openai/gpt-oss-20b` langsung dari `backend/.env` menghasilkan HTTP `200` dan pratinjau yang sesuai. Bukti simulasi muncul terpisah pada indeks.

- [Rancangan dan diagram Mermaid](docs/pekan-13/RANCANGAN-ARSITEKTUR.md) · [Diagram SVG](docs/pekan-13/architecture.svg)
- [Analisis keamanan OWASP](docs/pekan-13/ANALISIS-KEAMANAN-AI.md) · [Hasil pengujian](docs/pekan-13/HASIL-PENGUJIAN.md)
- [Bukti screenshot](docs/screenshots/pekan-13/README.md) · [Laporan PDF](docs/pekan-13/LAPORAN-PENGUMPULAN.pdf)

### Register dan login di Postman

1. Buat request `POST /auth/register`. Pilih **Body → raw → JSON** dan isi `name`, `email`, serta `password`. Gunakan email akun uji dan password minimal 8 karakter dan maksimal 72 byte.
2. Kirim `POST /auth/login` dengan `email` dan `password` yang sama. Salin nilai `accessToken` dari response JSON.
3. Untuk `GET /auth/profile` atau request tulis Mountains, pilih **Authorization → Bearer Token** lalu tempel nilai token. Postman akan mengirim header `Authorization: Bearer <token>`.
4. Buat dan edit gunung khusus uji menggunakan ID dari response POST. Gunakan ID yang sama jika perlu menguji DELETE.

Contoh body registrasi dan login tersedia di [mountains.http](mountains.http) bersama request CRUD dan filter. File ini dapat dijalankan dengan VS Code REST Client.

### Format data gunung

```json
{
  "name": "Gunung Papandayan",
  "location": "Garut, Jawa Barat",
  "elevation": 2665,
  "difficulty": "Menengah",
  "description": "Gunung Papandayan memiliki kawah dan kawasan hutan yang menarik."
}
```

## Cara kerja keamanan

- **JWT dan Passport.** Login menerbitkan JWT bertanda tangan HS256 dengan ID pengguna di klaim `sub` dan batas waktu di klaim `exp`. Pada request privat, strategi Passport mengambil token dari header Bearer, memeriksa tanda tangan dan masa berlaku, lalu mencari pengguna di PostgreSQL. React menyimpan token dalam memori tab dan menghapusnya ketika logout, sesi kedaluwarsa, atau request privat menerima `401`. Memuat ulang tab mengakhiri sesi browser. Skrip yang berhasil berjalan pada origin frontend masih dapat menyalahgunakan sesi selama token valid. Gunakan HTTPS saat aplikasi diakses di luar pengembangan lokal.
- **bcrypt.** Registrasi memakai salt bcrypt dengan faktor biaya 10. Login menggunakan `bcrypt.compare` untuk memeriksa password. Batas 72 byte mencegah pemotongan input oleh bcrypt. Query profil dan registrasi hanya memilih kolom yang aman dikirim ke klien.
- **Helmet dan rate limiting.** Helmet mengirim header seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Content-Security-Policy` pada response API. NestJS Throttler mengizinkan lima percobaan login per IP dalam 60 detik. Percobaan berikutnya dalam jendela itu menerima `429`. Penghitung berlaku per proses backend.
- **CORS.** Pada pengembangan lokal, API mengizinkan frontend pada `http://localhost:5173` dan `http://127.0.0.1:5173`, termasuk header `Authorization` pada request lintas origin.
- **SQL Injection.** Auth dan Mountains menggunakan operasi Prisma dengan nilai terparameterisasi dalam `data` dan `where`. Nilai dari pengguna diperlakukan sebagai data dalam query. `ValidationPipe` menjalankan DTO dan class-validator, mengubah bentuk input sesuai DTO, dan menolak kolom tambahan. Validasi melengkapi parameterisasi dengan membatasi bentuk input yang sampai ke layanan.

## Pengujian backend

Jalankan dari folder `backend` setelah migrasi dan generate selesai.

```sh
npx tsc --noEmit
npm run lint
npm run build
npm test
npm run test:e2e
```

Tes e2e menggunakan PostgreSQL dari `DATABASE_URL`. Skenarionya mencakup registrasi, email duplikat, hash bcrypt, login benar dan salah, profil, daftar dan filter publik, CRUD, token hilang/tidak valid/kedaluwarsa, header Helmet, batas login, validasi input, dan respons tanpa password. Tes membersihkan baris uji yang dibuatnya.

## Pekan 12 — Testing dan optimisasi performa

Pekan 12 menguji validasi formulir gunung (`siapkanDataGunung`), pencarian nama atau lokasi (`cariGunung`), dan pemetaan respons API (`ubahFormatGunung`). Vitest meluluskan **10 tes dari 3 file** dengan coverage 100% pada modul ketiga fungsi. [Kontrak fungsi](docs/pekan-12/KONTRAK-FUNGSI.md) · [Hasil testing dan regresi](docs/pekan-12/HASIL-TESTING.md)

```sh
npm test
npm run test:watch
npm run test:coverage
```

Audit Chrome Lighthouse pada halaman produksi menandai permintaan yang menahan render, rantai dependensi jaringan, dan penundaan render judul hero pada rincian LCP. Stylesheet Google Fonts kini ditemukan langsung dari HTML dengan `preconnect`. Pencarian lokal memakai debounce 300 ms untuk mengurangi pemfilteran selama pengguna mengetik.

| Metrik | Sebelum | Sesudah | Perubahan |
| --- | ---: | ---: | ---: |
| Performance Score | 88 | 97 | +9 poin |
| FCP | 1,61 dtk | 1,57 dtk | −0,04 dtk |
| LCP | 1,61 dtk | 1,57 dtk | −0,04 dtk |
| TBT | 71 ms | 133 ms | +62 ms |
| CLS | 0,055 | 0,000 | −0,055 |
| Speed Index | 14,67 dtk | 3,04 dtk | −11,63 dtk |

Speed Index dan CLS membaik, sementara TBT bertambah pada satu audit per versi. Lighthouse mendeteksi kedua origin font yang kini dipersiapkan lebih awal. Efek debounce diverifikasi lewat interaksi di browser. [Audit, laporan asli, dan pembahasan](docs/pekan-12/AUDIT-PERFORMA.md)

| Desktop · 1440 × 900 | Mobile · 390 × 844 |
| --- | --- |
| [![Beranda HikeMate desktop](docs/screenshots/pekan-12/13-frontend-desktop.png)](docs/screenshots/pekan-12/13-frontend-desktop.png) | [![Beranda HikeMate mobile](docs/screenshots/pekan-12/14-frontend-mobile.png)](docs/screenshots/pekan-12/14-frontend-mobile.png) |

[Laporan pengumpulan Pekan 12](docs/pekan-12/LAPORAN-PENGUMPULAN.md) · [Indeks screenshot](docs/screenshots/pekan-12/README.md)
