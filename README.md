# HikeMate – Aplikasi Informasi Pendakian Gunung

HikeMate menampilkan informasi gunung di Indonesia. Pengunjung dapat mencari gunung berdasarkan nama atau lokasi dan membuka detailnya. Pengguna yang sudah login dapat menambah, mengubah, dan menghapus data gunung. Aplikasi memakai React dan Vite di frontend, NestJS dan TypeScript di backend, serta Prisma dengan PostgreSQL.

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
| GET | `/mountains` | Publik | `200` dan daftar gunung. |
| GET | `/mountains/filter?difficulty=Menengah` | Publik | `200` dan daftar berdasarkan tingkat kesulitan. |
| GET | `/mountains/:id` | Publik | `200` dan detail gunung atau `404` jika ID tidak ada. |
| POST | `/mountains` | Bearer | `201` dan data gunung baru. |
| PATCH | `/mountains/:id` | Bearer | `200` dan data terbaru. |
| DELETE | `/mountains/:id` | Bearer | `200` dan data yang dihapus. |

Endpoint berlabel Bearer mengembalikan `401` jika token hilang, tidak valid, atau sudah kedaluwarsa. Input yang gagal validasi menghasilkan `400`.

Mountains adalah katalog bersama. Semua akun terautentikasi dapat mengelola entri katalog. Pembatasan berdasarkan peran atau pemilik entri berada di luar lingkup praktikum.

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

## Pengujian Pekan 11

Jalankan dari folder `backend` setelah migrasi dan generate selesai.

```sh
npx tsc --noEmit
npm run lint
npm run build
npm test
npm run test:e2e
```

Tes e2e menggunakan PostgreSQL dari `DATABASE_URL`. Skenarionya mencakup registrasi, email duplikat, hash bcrypt, login benar dan salah, profil, daftar dan filter publik, CRUD, token hilang/tidak valid/kedaluwarsa, header Helmet, batas login, validasi input, dan respons tanpa password. Tes membersihkan baris uji yang dibuatnya.

| Pemeriksaan | Hasil |
| --- | --- |
| Register, login, dan profil | Register `201`/`409`/`400`; login `200`/`401`; profil `200`/`401`. Hash bcrypt 10 rounds terverifikasi. |
| Mountains | GET daftar, detail, dan filter `200`; POST/PATCH/DELETE dengan token `201`/`200`/`200`; operasi tulis tanpa token `401`. |
| Keamanan | Preflight CORS `204`, header Helmet pada GET `200`, percobaan login keenam `429`, serta validasi elevasi dan nilai `null` menghasilkan `400`. |
| Build | Pemeriksaan TypeScript, lint, build NestJS, dan build Vite lulus. |
| Browser | Playwright memverifikasi register, login, Bearer, daftar, CRUD, logout, respons privat `401`, dan pengalihan ketika token kedaluwarsa. Tampilan diperiksa pada 1440 × 900 dan 390 × 844. |

## Screenshot untuk pengumpulan

Buka [indeks 17 screenshot](docs/screenshots/pekan-11/README.md), [laporan pengumpulan Markdown](docs/pekan-11/LAPORAN-PENGUMPULAN.md), atau [PDF dengan lampiran](docs/pekan-11/LAPORAN-PENGUMPULAN.pdf).

Gunakan akun uji. Samarkan nilai token, kredensial, dan bagian hash yang tidak diperlukan sebelum membagikan screenshot.

1. **Login berhasil** — Postman menampilkan status `200` dan field `accessToken`.
2. **Header Bearer di browser** — DevTools → Network → pilih request `/auth/profile` atau POST/PATCH/DELETE Mountains → Headers → Request Headers, lalu tampilkan nama header `Authorization` dan awalan `Bearer`.
3. **Request tanpa token** — kirim POST `/mountains` dengan **No Auth** di Postman dan tangkap response `401`.
4. **Hash di tabel users** — jalankan `npx prisma studio` dari `backend`, buka model User, dan tangkap baris akun uji dengan awalan bcrypt `$2b$10$`.
5. **Header Helmet** — buka response GET `/mountains` dan tangkap `X-Content-Type-Options`, `X-Frame-Options`, dan `Content-Security-Policy`.
6. **Batas login** — dari IP yang sama, kirim enam POST `/auth/login` dalam satu menit dan tangkap response `429`. Jalankan langkah ini setelah mengambil screenshot login berhasil.

Screenshot dari pekan sebelumnya tersedia di [docs/screenshots](docs/screenshots).

**Mata Kuliah** Perancangan dan Pemrograman Web
