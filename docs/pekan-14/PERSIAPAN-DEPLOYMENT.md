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

Kendala tersebut terjadi saat persiapan lokal. Audit awal juga mengarahkan Prisma ke alamat database dummy untuk memeriksa entry point, yang menghasilkan `P1001` sesuai pengujian. Hasil production dicatat pada bagian Neon, Render, dan Vercel di bawah.

## Integrasi database production Neon

| Pemeriksaan | Hasil |
| --- | --- |
| Target | Organisasi `org-shy-forest-71616906` pada paket Free. Project `broad-brook-03070142`, branch `production` (`br-square-sky-bi31nr1t`), AWS Singapura (`aws-ap-southeast-1`), database `neondb`. PostgreSQL aktual `18.7`. |
| Konfigurasi Neon | Neon CLI `9.19.3` memakai Node.js sistem. Inisialisasi berlangsung di salinan kerja yang diabaikan Git karena CLI menambahkan paket konfigurasi dan menarik variabel environment. `neon config plan` dan `neon deploy` melaporkan hanya Postgres dan tidak ada perubahan pada branch. |
| Koneksi | Klien PostgreSQL memakai endpoint langsung, TLS 1.3, `verify-full`, dan channel binding. Setelah verifikasi dengan penyimpanan CA bawaan `psql` gagal, verifikasi berhasil memakai bundel CA publik Node.js. |
| Pemisahan environment | `backend/.env` dicadangkan dengan Windows DPAPI di AppData dan diverifikasi identik dengan kondisi awal. URL production tersimpan di `backend/.env.production.local`, yang diabaikan Git dan dimuat secara eksplisit untuk proses backend production. `TEST_DATABASE_URL` tetap dikhususkan untuk database pengujian. |
| Migrasi lokal dan production | Pengujian lokal sebelumnya menerapkan kedua migrasi ke klaster PostgreSQL sementara. Setelah persetujuan, `npx prisma migrate deploy` menerapkan file yang sama ke `production/neondb` melalui endpoint langsung Neon. Pemeriksaan sebelum migrasi mendapati tiga tabel target belum ada. Sesudah migrasi, `_prisma_migrations`, `mountains`, dan `users` terverifikasi. |
| Riwayat migrasi | `20261122162458_init_hikemate` dan `20261130000000_add_users` masing-masing tercatat selesai dengan satu langkah, tanpa rollback, dan checksum cocok dengan file di repository. `prisma migrate status` melaporkan skema mutakhir. Pengulangan `migrate deploy` melaporkan nol migrasi tertunda. |
| Prisma dan build | `prisma generate` menghasilkan Prisma Client `6.19.3` dan `prisma validate` menyatakan skema valid. Build backend dan lint lulus. Build frontend lulus dengan `--configLoader runner` memakai URL API HTTPS contoh karena endpoint Render belum tersedia. Kedua build dan 52 tes juga lulus pada verifikasi lokal sebelum integrasi Neon. |
| Backend dengan Neon | Artefak `dist/main.js` dijalankan secara lokal dalam mode production menggunakan database Neon. Registrasi menghasilkan `201`, login dan profil `200`. Pembuatan gunung demo menghasilkan `201`, pembacaan dan perubahan `200`. |
| Persistensi dan pembersihan | Setelah backend dimulai ulang, akun demo masih bisa login dan perubahan gunung terbaca melalui API serta langsung melalui Prisma. Hapus entri demo menghasilkan `200`, lalu pembacaan menghasilkan `404`. Setelah akun demo dibersihkan, tersisa nol akun dan nol gunung dengan penanda pengujian. Penghapusan dibatasi pada data demonstrasi yang dibuat untuk pengujian. |

PowerShell sempat membaca pesan status pada stderr Prisma sebagai galat shell, walaupun migrasi sudah diterapkan. Pemeriksaan ulang dengan exit code proses, `prisma migrate status`, dan checksum database mengonfirmasi hasilnya. Pemeriksaan startup HTTP pertama mengasumsikan rute `/` harus merespons `200`. Backend ini merespons `404` di rute tersebut. Setelah pemeriksaan kesiapan diperbaiki, pengujian terhadap endpoint aplikasi lulus.

Perubahan repository pada tahap ini tercatat di `docs/pekan-14/PERSIAPAN-DEPLOYMENT.md`. `backend/.env.production.local` dan konfigurasi sementara CLI diabaikan Git. Hash `backend/.env` sama dengan hash sebelum integrasi. Dependency dan kedua lockfile tetap sama.

## Verifikasi backend production Render

Verifikasi dilakukan pada 17 Desember 2026 melalui [API HikeMate di Render](https://hikemate-api-blfr.onrender.com/mountains). Berdasarkan dashboard yang dikonfirmasi pengguna, deploy commit `f4201a9` berstatus **Deploy succeeded | Live** pada **Free Instance**. Konfigurasi yang disiapkan untuk layanan adalah branch `main`, root `backend`, Node.js `24.24.0`, region Singapore, dan `PORT` otomatis. Build memakai `npm ci --include=dev --engine-strict && npx prisma generate && npm run build`. Start memakai `npm run start:prod`. Log build lengkap dan detail region belum diperiksa langsung dari dashboard.

| Pemeriksaan | Hasil aktual |
| --- | --- |
| REST dan startup | `GET /mountains` menghasilkan `200` dengan array JSON. Permintaan pertama 1.056 ms dan berikutnya 56 ms. Selisih ini tidak mengonfirmasi cold start karena status idle instance tidak diukur. |
| Neon | Akun yang didaftarkan lewat Render dan perubahan data gunung terlihat langsung di `production/neondb` pada project `broad-brook-03070142`, PostgreSQL 18.7. Penghapusan entri demonstrasi juga terkonfirmasi langsung di Neon. |
| Registrasi, login, dan JWT | Registrasi `201`, login `200`, dan profil dengan Bearer JWT `200`. Token hilang atau tidak valid menghasilkan `401`. Token uji memakai HS256 dan berlaku 3.600 detik. Respons registrasi dan profil tidak memuat kolom password. |
| CRUD gunung | Buat `201`, detail dan filter `200`, ubah `200`, hapus entri demonstrasi `200`. Detail untuk entri itu kemudian `404`. |
| Groq | `POST /ai/mountain-draft` dengan JWT pada API Render memberi `200`. Draf Gunung Papandayan mengembalikan nama, lokasi, elevasi, dan tingkat kesulitan yang sesuai dengan input. |
| CORS | Origin `https://hikemate-react.vercel.app` mendapat header izin yang cocok persis. Preflight untuk `Authorization` menghasilkan `204`. Origin pembanding tidak mendapat header `Access-Control-Allow-Origin`. |
| Rate limiting | Dalam jendela yang sama dengan satu request valid untuk tiap endpoint, tujuh request registrasi invalid menghasilkan `400`, lalu request tambahan `429`. Empat login dengan password salah menghasilkan `401`, lalu `429`. Tiga body AI invalid menghasilkan `400`, lalu `429`. Ketiganya menyertakan `Retry-After: 60`. |
| Pembersihan | Setelah uji, kueri ke Neon menemukan nol akun dan nol entri gunung dengan penanda pengujian. Penghapusan hanya menargetkan akun dan entri demonstrasi yang dibuat untuk verifikasi. |

Browser meminta `/favicon.ico` saat membuka endpoint JSON dan menerima `404`. Permintaan API tetap berhasil, sehingga pengujian tidak memerlukan perubahan aplikasi. Bukti browser diambil dari endpoint katalog publik setelah pembersihan. [Screenshot respons API Render](../screenshots/pekan-14/render-mountains-production.png)

## Deployment dan verifikasi frontend Vercel

Frontend aktif di [hikemate-react.vercel.app](https://hikemate-react.vercel.app) pada project `hikemate-react` (Hobby). Repository `shidiqbachtiar/hikemate-react` memakai branch `main`, root repository, preset Vite, Node.js `24.x`, instalasi `npm ci --engine-strict`, build `npm run build`, dan output `dist`. Environment Production memakai `VITE_API_URL=https://hikemate-api-blfr.onrender.com`. Bundle publik `index-DxRZZl81.js` merespons `200`, memuat URL Render dan bebas dari referensi localhost atau loopback.

### Kendala build Vercel

Percobaan sebelumnya menampilkan `Skipping install command`, lalu `vite: command not found`. Kategori akar penyebabnya adalah konfigurasi tahap build. Ketika tahap instalasi dilewati, binary Vite dari dependency proyek belum tersedia ketika `npm run build` dijalankan. Pemulihan menetapkan root repository, preset Vite, Install Command `npm ci --engine-strict`, Build Command `npm run build`, dan Output Directory `dist`. Deployment dijalankan ulang dengan **Use existing Build Cache** dinonaktifkan agar instalasi dan build berjalan dari awal. Deployment yang sudah berhasil dikonfirmasi pengguna lalu diverifikasi melalui domain publik dan bundle yang tersedia di Vercel.

### Pengujian Playwright production

| Skenario | Hasil aktual |
| --- | --- |
| Beranda dan responsivitas | Domain Vercel merespons `200`. Desktop diuji pada 1440 × 900 dan mobile pada 390 × 844. Tidak ada luapan horizontal pada viewport mobile. |
| Loading dan komunikasi | Penundaan terkontrol pada satu permintaan katalog di browser memunculkan indikator loading. Indikator hilang setelah respons Render `200`. Percobaan ini memverifikasi UI saat respons lambat. Durasi cold start setelah instance idle belum diukur. |
| Registrasi, login, JWT, logout | Registrasi `201`, login dan profil `200`. Permintaan profil memakai Bearer JWT dan CORS cocok. Login ulang setelah reload lulus. Logout menampilkan formulir login kosong. |
| Katalog, pencarian, dan filter | Daftar dan detail tampil. Pencarian nama, lokasi, dan kondisi tanpa hasil lulus. Filter API berdasarkan kesulitan diuji dari origin Vercel dengan respons `200` dan hasil cocok serta tidak cocok sesuai data. |
| CRUD dan persistensi | Simpan `201`, ubah `200`. Revisi tetap tampil setelah reload dan diverifikasi langsung di Neon. Hapus melalui UI `200`, dilanjutkan pembacaan detail `404`. |
| Groq Mountain Draft | Permintaan draf melalui browser memperoleh `200`. Pratinjau Gunung Papandayan dan penerapan draf ke formulir lulus. |
| Pembersihan | Pembersihan terarah menghapus satu entri demonstrasi yang tersisa dan dua akun demonstrasi. Neon mengonfirmasi nol akun dan nol gunung dengan penanda pengujian. |

Tab Network Chrome DevTools merekam `GET /mountains` dari situs Vercel dengan status `200 OK` dari Render. Bagian Response Headers memperlihatkan `Access-Control-Allow-Origin: https://hikemate-react.vercel.app`. Bukti diambil dari permintaan publik tanpa autentikasi. [Screenshot Network CORS](../screenshots/pekan-14/vercel-06-network-cors.png)

Artefak pengumpulan mengikuti lembar **Tugas Pekan 14 – Deployment Aplikasi Web Full-Stack**. [Laporan PDF](LAPORAN-PENGUMPULAN.pdf) memuat URL aktif, audit sebelum dan sesudah, penjelasan migrasi, bukti aplikasi dan AI, analisis CORS, serta kendala build. Bukti pengujian tersedia di [folder screenshot](../screenshots/pekan-14/).
