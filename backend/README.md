# Backend HikeMate

API NestJS menyediakan registrasi, login, profil JWT, dan katalog gunung. Prisma menghubungkan API ke PostgreSQL. Gunakan pengaturan dan langkah instalasi di [README proyek](../README.md#menjalankan-hikemate).

## Struktur

- `src/auth/` menangani autentikasi dan proteksi route.
- `src/users/` menangani data pengguna.
- `src/mountains/` menangani katalog, validasi, dan unit test.
- `src/prisma/` menyediakan koneksi database untuk modul aplikasi.
- `prisma/` memuat skema dan migrasi PostgreSQL.
- `test/` memuat tes E2E API.

## Menjalankan dan menguji

Jalankan dari folder `backend` setelah dependensi, konfigurasi lokal, dan migrasi siap.

```sh
npm run start:dev
npm test
npm run test:e2e
npx tsc --noEmit
npm run lint
npm run build
```

Tes E2E memakai PostgreSQL dari `DATABASE_URL` dan membersihkan akun serta gunung yang dibuatnya. Untuk menjalankan hasil build gunakan `npm run start:prod`.

[Daftar endpoint](../README.md#rest-api) · [Contoh request](../mountains.http) · [Hasil testing Pekan 12](../docs/pekan-12/HASIL-TESTING.md)
