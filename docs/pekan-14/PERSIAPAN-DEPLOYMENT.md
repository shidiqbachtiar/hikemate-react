# Persiapan deployment HikeMate Pekan 14

## Perubahan konfigurasi

Kode sebelum perubahan berasal dari commit `7920e09`.

| Path | Sebelum | Sesudah |
| --- | --- | --- |
| `src/App.jsx` | `const API_BASE = "http://localhost:3000";` | `import.meta.env.VITE_API_URL?.trim()` dengan fallback `http://localhost:3000` melalui `import.meta.env.DEV`. |
| `vite.config.js` | Hanya mendaftarkan plugin React. | Memuat `VITE_API_URL` dengan `loadEnv` saat build dan menolak URL kosong, URL dengan format keliru, atau localhost dan loopback. |
| `backend/src/main.ts` | `await app.listen(3000);` | Membaca dan memvalidasi `process.env.PORT`, memakai `3000` di development jika kosong, lalu `await app.listen(port, '0.0.0.0');`. |
| `backend/src/main.ts` | `origin: ['http://localhost:5173', 'http://127.0.0.1:5173']` | `origin: origins` berisi satu origin HTTPS dari `FRONTEND_URL` pada production. Development tetap mengizinkan dua origin lokal tersebut. |
| `backend/src/auth/auth.controller.ts` | `@Post('register')` tanpa pembatasan request. | `@UseGuards(ThrottlerGuard)` dan `@Throttle({ default: { limit: 8, ttl: 60_000 } })` pada registrasi. |
| `backend/vitest.config.e2e.ts` | Prisma membaca `DATABASE_URL` aktif. | Konfigurasi tes mewajibkan `TEST_DATABASE_URL` dan meneruskannya sebagai `DATABASE_URL` khusus worker E2E. |
| `.env.example`, `backend/.env.example` | Frontend belum memiliki contoh. Backend belum mencantumkan port, mode, dan origin frontend. | Contoh mencantumkan `VITE_API_URL`, `PORT`, `NODE_ENV`, dan `FRONTEND_URL`. `JWT_EXPIRES_IN=3600` tetap dalam detik. |

URL localhost dalam bundle membuat browser pengunjung menghubungi komputernya sendiri. Port tetap mengabaikan nilai yang disediakan hosting. Origin lokal saja membuat browser dari domain publik gagal membaca respons API. CORS membatasi akses dari browser berdasarkan origin. API tetap memerlukan JWT untuk operasi privat.

`DATABASE_URL`, `JWT_SECRET`, dan `GROQ_API_KEY` sudah dibaca dari environment pada Pekan 13. Nilai-nilai itu harus berada di backend. Kebocoran URL database dapat membuka akses data, kebocoran JWT secret dapat memungkinkan pemalsuan token, dan kebocoran kunci Groq dapat menghabiskan kuota. `.env` diabaikan Git. `VITE_API_URL` dapat dibaca dari bundle frontend.

Production memakai katalog demonstrasi dengan akun baru. Setiap akun terautentikasi dapat mengedit katalog bersama. Pantau kuota Groq dan penggunaan registrasi. Pada Render, periksa juga cara reverse proxy meneruskan alamat klien sebelum mengandalkan limit per IP. Bagian artikel tetap mengambil data dari JSONPlaceholder langsung melalui browser.

## Hasil verifikasi lokal

Verifikasi menggunakan Node.js portabel `24.24.0`, npm `11.6.2`, dan PostgreSQL `18.7`. E2E serta simulasi HTTP berjalan pada database terpisah di satu klaster PostgreSQL sementara. Kedua migration berhasil diterapkan pada masing-masing database.

| Pemeriksaan | Hasil |
| --- | --- |
| Instalasi lockfile | `npm ci --include=dev` dengan `engine-strict` aktif lulus di salinan kerja bersih. Frontend memasang 163 paket dan backend 413 paket. Kedua lockfile tetap sama. |
| Prisma `6.19.3` | `prisma generate`, `prisma validate`, dan `prisma migrate deploy` lulus untuk persiapan lokal. |
| Pemeriksaan statis | Typecheck TypeScript backend lulus. Oxlint memeriksa 33 file dengan nol peringatan dan nol galat. |
| Build frontend | Build lulus dengan URL HTTPS valid, dan URL tersebut ditemukan di bundle `dist`. Nilai kosong, format tidak valid, `localhost`, loopback IPv4, dan loopback IPv6 ditolak. |
| Build dan startup backend | `npm run build` menghasilkan `dist/main.js`. `npm run start:prod` dengan `NODE_ENV=production` mencapai startup HTTP. Port kosong dan port di luar rentang ditolak. `FRONTEND_URL` kosong, HTTP, dan wildcard juga ditolak. |
| Regresi otomatis | Frontend 10 lulus, backend 35 lulus, dan E2E 7 lulus. Total naik dari 50 pada Pekan 13 menjadi 52 setelah penambahan kasus CORS dan pembatasan registrasi. Unit test serta E2E AI menyimulasikan transport Groq. |
| CORS dan autentikasi | `/mountains` dan profil terautentikasi menghasilkan `200` dengan origin yang tepat. Origin lain tidak menerima `Access-Control-Allow-Origin`. Preflight `Authorization` menghasilkan `204`. Registrasi dan login menghasilkan `201` dan `200`. |
| Playwright | Bundle frontend memakai URL API lokal dari `VITE_API_URL`. Registrasi, login, logout, CRUD, pencarian, detail, dan persistensi data setelah refresh lulus. Refresh mengakhiri sesi browser sesuai desain. Pada lebar 390 px tidak ada luapan horizontal. Pengujian menerima konfirmasi hapus secara otomatis dan mengirim DELETE ke backend. |
| Groq langsung | Smart Mountain Form mengirim input Gunung Papandayan ke Groq melalui backend lokal. `/ai/mountain-draft` memberi `200`, pratinjau menampilkan draf, dan tombol `Gunakan Draf` mengisi formulir. Jalur ini memakai Groq langsung. Pemeriksaan ini berlangsung secara lokal. |

Setelah pembersihan, kedua database uji berisi nol akun dan nol entri gunung. Nilai `DATABASE_URL`, `JWT_SECRET`, dan `GROQ_API_KEY` dari konfigurasi backend tidak ditemukan pada bundle yang diperiksa.

## Kendala persiapan lokal

| Gejala | Diagnosis | Tindakan |
| --- | --- | --- |
| `git ls-remote` gagal dengan `SEC_E_NO_CREDENTIALS`. | TLS Schannel gagal mendapatkan kredensial di lingkungan lokal. | Gunakan `git -c http.sslBackend=openssl ls-remote` untuk pemeriksaan itu. `main` di GitHub cocok dengan commit lokal saat audit. |
| Instalasi ketat backend pada Node `24.12.0` menghasilkan `EBADENGINE`. | Nest Schematics dan Angular DevKit di lockfile memerlukan minimal `24.15.0` pada seri 24. | Jalankan npm secara eksplisit dengan Node portabel `24.24.0` dan pemeriksaan engine aktif. Versi dependency tetap mengikuti lockfile. |
| Loader bawaan Vite dan optimasi dependency server dev melaporkan akses direktori ditolak oleh esbuild. Lint juga melewatkan file dalam salinan di `.tmp`. | Pembatasan akses filesystem di sandbox Windows dan direktori sementara yang diabaikan Git. | Jalankan build dengan `--configLoader runner`, gunakan preview dari hasil build untuk pemeriksaan browser, dan jalankan lint di folder `backend` asli. |
| Instalasi bersih frontend di root gagal dengan `EBUSY`. | Profil Chrome lama mengunci file Crashpad di `node_modules/.cache`. | Jalankan `npm ci` di salinan kerja bersih, lalu pulihkan dependency di root dengan menyalin paket hasil instalasi. Profil Chrome tetap tersimpan. |

Kendala tersebut terjadi saat persiapan lokal. Audit awal juga sengaja mengarahkan Prisma ke alamat database dummy untuk memeriksa entry point. Respons `P1001` pada pemeriksaan itu tidak termasuk kendala deployment. Deployment publik dan bukti production masih menunggu persetujuan.
