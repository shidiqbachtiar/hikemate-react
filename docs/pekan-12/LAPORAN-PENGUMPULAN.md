# HikeMate — Laporan pengumpulan Pekan 12

Pekan 12 menambahkan pengujian logika frontend dan mengukur halaman utama HikeMate sebelum serta sesudah optimisasi. Backend NestJS, PostgreSQL, dan alur autentikasi Pekan 11 dipakai untuk pengujian regresi.

| Persyaratan | Hasil |
| --- | --- |
| Audit repositori dan kondisi awal | Branch `main` bersih pada awal pekerjaan. Build Vite disajikan di port 5173 dan backend NestJS terkoneksi ke PostgreSQL di port 3000. |
| Tiga fungsi dan kontraknya | `siapkanDataGunung`, `cariGunung`, dan `ubahFormatGunung` dipakai pada alur formulir, pencarian, dan pembaruan data dari API. [Kontrak fungsi](KONTRAK-FUNGSI.md) |
| Vitest dan coverage | 10 tes lulus. Coverage 100% pada modul tiga fungsi. [Hasil testing](HASIL-TESTING.md) |
| Lighthouse sebelum dan sesudah | Skor 88 → 97. Laporan HTML dan JSON asli, konfigurasi, rekomendasi, dan tabel enam metrik tersedia. [Audit performa](AUDIT-PERFORMA.md) |
| Dua optimisasi | Pemuatan stylesheet dan koneksi font lebih awal, serta debounce pencarian lokal 300 ms. |
| Regresi, TypeScript, lint, dan build | Regresi browser, unit dan E2E backend, pemeriksaan TypeScript dan lint backend, serta build frontend dan backend lulus. [Hasil testing](HASIL-TESTING.md) |
| Bukti screenshot | Lihat [indeks screenshot Pekan 12](../screenshots/pekan-12/README.md). |

## Cara memeriksa hasil

```sh
npm ci
npm test
npm run test:coverage
npm run build -- --configLoader runner
npm --prefix backend test
npm --prefix backend run build
```

Untuk memeriksa aplikasi, ikuti [cara menjalankan proyek](../../README.md). Untuk menyajikan build produksi pada origin audit, jalankan `npm run preview -- --configLoader runner --host 127.0.0.1 --port 5173 --strictPort`. Jalankan backend sesuai konfigurasi lokal yang sudah ada. Buka laporan HTML di Chrome untuk melihat rincian Lighthouse.

Setiap versi diukur satu kali dengan sesi tamu dan satu entri gunung asli. TBT naik sekitar 62 ms pada pengukuran akhir walaupun skor total naik. Perubahan skor menunjukkan hasil pada sesi audit ini.
