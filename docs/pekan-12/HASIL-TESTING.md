# Hasil pengujian Pekan 12

| Fungsi frontend | Kasus lulus | Perilaku yang diperiksa |
| --- | ---: | --- |
| `siapkanDataGunung` | 4 | Normalisasi teks dan angka, deskripsi bawaan, ketinggian yang ditolak, serta nama atau lokasi kosong. |
| `cariGunung` | 3 | Nama dan lokasi dengan kapital berbeda, kata kunci kosong, dan tanpa hasil. |
| `ubahFormatGunung` | 3 | Pemetaan semua properti, deskripsi kosong, dan tipe nilai dari API yang diteruskan. |

Vitest 3.2.6 meluluskan 10 kasus dari 3 file. Semua kasus memakai Arrange, Act, Assert. Coverage pernyataan, cabang, fungsi, dan baris mencapai 100% untuk `src/utils/gunung.js`. Cakupan ini terbatas pada modul fungsi yang diuji.

```sh
npm test
npm run test:watch
npm run test:coverage
```

## Regresi di browser

| Skenario | Hasil |
| --- | --- |
| Registrasi, login, logout | Registrasi menuju login, login memuat profil dengan JWT, dan logout kembali ke layar login. |
| Endpoint privat dan HTTP 401 | Profil tanpa token ditolak dengan 401. Saat header operasi tulis diganti dengan token uji yang tidak valid, backend mengembalikan 401 dan UI membersihkan sesi serta menampilkan pesan login ulang. |
| Daftar, detail, dan pencarian | Daftar asli tampil, modal detail dapat dibuka dan ditutup, hasil pencarian berubah setelah jeda, dan daftar pulih saat kata kunci dikosongkan. |
| Tambah, edit, dan hapus | Formulir menolak nama berupa spasi. Entri uji berhasil ditambah, diubah, dan dihapus melalui UI. Akun uji dibersihkan berdasarkan email unik. |
| Desktop dan mobile | Halaman produksi diambil pada 1440 × 900 dan 390 × 844. Mobile lulus pemeriksaan tanpa overflow horizontal. |

## Pemeriksaan tambahan

| Pemeriksaan | Hasil |
| --- | --- |
| Unit backend | Lulus, 3 tes dari 3 file. |
| E2E backend dengan PostgreSQL | Lulus, 2 tes. Mencakup JWT, registrasi, CRUD, dan proteksi API. |
| TypeScript | Backend `tsc --noEmit` lulus. Frontend memakai JavaScript dan belum memiliki konfigurasi TypeScript. |
| Lint | Backend `oxlint --type-aware` lulus. Frontend belum menyediakan skrip lint. |
| Build frontend | Lulus dengan Vite dan `--configLoader runner`. |
| Build backend | Lulus dengan `nest build`. |

Gunakan `npm.cmd` pada PowerShell jika eksekusi `npm.ps1` diblokir. Bukti tersedia di [indeks screenshot](../screenshots/pekan-12/README.md).
