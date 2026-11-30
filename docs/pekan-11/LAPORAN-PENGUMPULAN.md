# HikeMate · Tugas Pekan 11

**JWT Authentication dan Keamanan Dasar**  
Nama [isi nama] · NIM [isi NIM] · Kelas [isi kelas]

## Aplikasi

HikeMate adalah katalog pendakian dengan daftar, detail, pencarian, dan filter kesulitan. React dan NestJS berkomunikasi lewat REST API. PostgreSQL menyimpan data melalui Prisma ORM. [Repository GitHub](https://github.com/shidiqbachtiar/hikemate-react)

## Implementasi JWT

Registrasi memvalidasi DTO lalu menyimpan hash bcrypt dengan 10 rounds. Login memakai `bcrypt.compare` dan menerbitkan JWT HS256 selama satu jam, dengan ID pengguna pada `sub`. Passport memeriksa signature dan kedaluwarsa lewat header Bearer. `JwtAuthGuard` melindungi profil serta POST, PATCH, dan DELETE Mountains. GET daftar, detail, dan filter tersedia secara publik.

## Keamanan dasar

Helmet memasang header keamanan. Throttler membatasi login menjadi lima percobaan per IP setiap 60 detik. CORS membatasi origin pengembangan, sedangkan `ValidationPipe` mentransformasi DTO dan menolak properti tambahan. Aplikasi memerlukan `JWT_SECRET` dari konfigurasi lokal. React menyimpan token dalam memori tab dan menghapus sesi saat logout, kedaluwarsa, atau respons privat `401`. Token di memori tetap berisiko jika penyerang berhasil menjalankan JavaScript pada origin aplikasi.

## Mitigasi SQL Injection

Operasi Prisma seperti `findUnique`, `findMany`, dan `create` menerima nilai melalui `where` atau `data`. Prisma mengirim nilai tersebut sebagai parameter query. DTO membatasi tipe dan bentuk input sebelum operasi database.

## Bukti dan kesimpulan

Pengujian PostgreSQL dan browser memeriksa status `201`, `200`, `400`, `401`, `409`, dan `429`, bcrypt, header Helmet, sesi React, serta CRUD. TypeScript dan kedua build lulus. Mountains adalah katalog bersama yang dapat ditulis semua akun terautentikasi. Pembatasan per peran dan kepemilikan berada di luar lingkup praktikum.

[Lampiran screenshot dan sumber bukti](../screenshots/pekan-11/README.md)
