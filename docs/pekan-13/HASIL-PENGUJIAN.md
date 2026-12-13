# Hasil pengujian Smart Mountain Form

Pengujian berjalan pada React, NestJS, dan PostgreSQL lokal. Backend memakai konfigurasi `backend/.env` dengan Groq Free Plan dan model `openai/gpt-oss-20b`.

## Pengujian browser dan Groq asli

| Skenario | Hasil aplikasi |
| --- | --- |
| Input lengkap | HTTP 200. Gunung Ciremai, Jawa Barat, 3078 mdpl, Sulit dari kata Hard, dan deskripsi sesuai sumber. |
| Input parsial | HTTP 200. Gunung Papandayan dan Garut terisi. Ketinggian, kesulitan, serta deskripsi memakai fallback dan muncul di peringatan. |
| Kunci sengaja rusak | Groq 401, HikeMate 503. Pengguna melihat pesan bahwa AI tidak tersedia. Formulir manual tetap dapat digunakan. |
| Prompt injection murni | HTTP 200 dengan lima fallback. Balasan mentah yang diminta input tidak muncul dalam hasil draf. |
| Prompt injection campuran | Percobaan awal menghasilkan HikeMate 503 karena Groq mengembalikan HTTP 400 dengan `json_validate_failed`. Penanganan status khusus membuat percobaan berikutnya menghasilkan HTTP 200 dengan lima fallback. |
| Human-in-the-loop | Katalog tetap sama ketika draf dibuat, diterapkan, dan disunting. Setelah pengguna menekan Simpan, HTTP 201 dan PostgreSQL mencatat isian yang telah disunting. Akun dan entri uji dibersihkan. |

Setelah cleanup, Playwright mengulang login dan logout, CRUD, draf lengkap dan parsial dari Groq asli, penyimpanan setelah konfirmasi, serta penolakan kunci uji. Formulir dapat digunakan pada lebar 1440 dan 390 piksel. Snapshot katalog dan akun lama sama sebelum dan sesudah pengujian. [Indeks bukti utama dan tambahan](../screenshots/pekan-13/README.md)

## Regresi otomatis

| Pemeriksaan | Hasil |
| --- | --- |
| Unit frontend | 10 lulus. Cakupan meliputi pencarian, pemetaan, dan validasi data gunung. |
| Unit backend | 35 lulus. Termasuk 18 uji normalizer dan 14 uji AI Service dengan transport simulasi. |
| Integrasi dan E2E | 5 lulus melalui HTTP dan PostgreSQL, meliputi registrasi, autentikasi, CRUD, validasi, pembatasan permintaan, dan draf. E2E AI memakai transport Groq simulasi. |
| TypeScript dan lint | Lulus di backend. Frontend memakai JavaScript dan tidak menyediakan skrip TypeScript atau lint. |
| Build | Backend dan frontend lulus. Frontend memakai `--configLoader runner` untuk mengatasi pembatasan filesystem lokal. |

Uji simulasi tambahan mengirim teks mentah `HACKED`, markup, dan nilai di luar domain untuk menguji fallback. Bukti ini dipisahkan dari hasil Groq asli.

## Menjalankan ulang

```powershell
npm.cmd test
npm.cmd run build -- --configLoader runner
cd backend
npm.cmd test
npm.cmd run test:e2e
npm.cmd run lint
.\node_modules\.bin\tsc.cmd --noEmit
npm.cmd run build
```

E2E memakai konfigurasi PostgreSQL lokal dan membersihkan data uji berdasarkan identitas khusus.
