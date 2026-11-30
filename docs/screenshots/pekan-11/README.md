# Bukti Pengujian HikeMate Pekan 11

Bukti menggunakan akun dan data gunung khusus pengujian. Tautan di tabel membuka PNG pada resolusi asli. Cuplikan API dan build menampilkan keluaran aktual dalam halaman laporan lokal. Cuplikan frontend diambil langsung dari aplikasi. Token, password, dan bagian hash yang sensitif disamarkan sebelum penyimpanan.

| Bukti | Hasil yang terlihat | Sumber |
| --- | --- | --- |
| [01 Register](01-register-success.png) | `201` dan profil akun uji | Respons HTTP NestJS |
| [02 Login JWT](02-login-success-jwt.png) | `200`, field `accessToken`, dan umur token | Respons HTTP NestJS dan klaim JWT yang dibaca |
| [03 Bearer](03-authorization-bearer-header.png) | Header Authorization yang benar-benar dikirim oleh React dan status profil `200` | Request yang diamati Playwright |
| [04 Profil tanpa token](04-private-endpoint-401.png) | `401` saat Authorization tidak dikirim | Respons HTTP NestJS |
| [05 Profil dengan token](05-private-endpoint-200.png) | `200` dan profil aman | Respons HTTP NestJS |
| [06 Hash bcrypt](06-bcrypt-password-hash.png) | Awalan hash `$2b$10$` dan hasil verifikasi bcrypt | Baris PostgreSQL aktual yang dibaca dengan Prisma |
| [07 Helmet](07-helmet-security-headers.png) | CSP, X-Frame-Options, X-Content-Type-Options, dan Referrer-Policy | Header respons GET Mountains |
| [08 Rate limiting](08-rate-limiting-429.png) | Percobaan keenam menghasilkan `429` | Enam request HTTP dari IP yang sama |
| [09 Login](09-frontend-login.png) | Formulir Login | Aplikasi React |
| [10 Register](10-frontend-register.png) | Formulir Register | Aplikasi React |
| [11 Dashboard desktop](11-frontend-dashboard-desktop.png) | Beranda dan navigasi akun pada 1440 × 900 | Aplikasi React |
| [12 Dashboard mobile](12-frontend-dashboard-mobile.png) | Beranda dan navigasi akun pada 390 × 844 | Aplikasi React |
| [13 CRUD](13-crud-mountain-authenticated.png) | Data gunung uji setelah edit | Aplikasi React. Tes alur juga memeriksa POST `201`, PATCH `200`, dan DELETE `200`. |
| [14 Logout](14-logout-success.png) | Pesan logout dan formulir Login | Aplikasi React |
| [15 Sesi berakhir](15-session-expired.png) | Pesan sesi berakhir dan pengalihan Login | Aplikasi React dengan token asli dari instance pengujian berumur 12 detik. Konfigurasi praktikum tetap satu jam. |
| [16 Build backend](16-backend-build-success.png) | Keluaran `nest build` | Perintah lokal |
| [17 Build frontend](17-frontend-build-success.png) | Keluaran `vite build` dan bundel | Perintah lokal |

## Jika penilai meminta tampilan alat tertentu

Bukti di atas menggunakan hasil aktual. Ambil ulang hanya bila penilai mensyaratkan antarmuka Postman, Chrome Network, atau Prisma Studio.

1. **Postman** — gunakan `http://localhost:3000`. Kirim POST `/auth/register` dan POST `/auth/login` dengan body raw JSON akun uji. Untuk GET `/auth/profile`, pilih **No Auth** untuk `401` atau **Bearer Token** untuk `200`. Tangkap panel URL, status, dan respons. Samarkan nilai JWT sebelum menyimpan.
2. **Chrome Network** — buka frontend, buka **DevTools → Network**, aktifkan **Preserve log**, lalu login. Pilih request `profile` dengan metode `GET`, lalu **Headers → Request Headers**. Tangkap URL, status dan awalan `Authorization: Bearer`, dengan nilai JWT ditutup.
3. **Prisma Studio** — jalankan `npx prisma studio` dari folder `backend`, pilih model **User**, lalu filter email akun uji lokal. Tangkap awalan `$2b$10$` dan tutup sisa hash. Akun dari tes otomatis dibersihkan setelah pengujian, jadi gunakan akun uji yang dibuat khusus untuk tangkapan manual.
4. **Rate limit di Postman** — dari IP yang sama, kirim enam POST `/auth/login` dalam 60 detik dan tangkap respons `429`. Lakukan ini setelah mengambil bukti login normal.
