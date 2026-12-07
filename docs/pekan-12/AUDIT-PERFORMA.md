# Audit performa HikeMate

Kedua audit menjalankan build produksi Vite di `http://127.0.0.1:5173/`, dengan API NestJS dan PostgreSQL lokal aktif. Sesi tamu dan katalog asli berisi satu gunung pada kedua pengukuran. Pengujian CRUD dilakukan setelah audit. Lighthouse CLI 13.7.0 terhubung ke Chrome 156.0.8078.79 headless melalui port 9234. Keduanya memakai profil mobile Lighthouse 412 × 823, DPR 1,75, throttling simulasi bawaan, dan kategori Performance.

- [Laporan sebelum dalam HTML](lighthouse/before/report.report.html) · [JSON](lighthouse/before/report.report.json)
- [Laporan sesudah dalam HTML](lighthouse/after/report.report.html) · [JSON](lighthouse/after/report.report.json)

| Metrik | Sebelum | Sesudah | Perubahan |
| --- | ---: | ---: | ---: |
| Performance Score | 88 | 97 | +9 poin |
| FCP | 1,61 dtk | 1,57 dtk | −0,04 dtk |
| LCP | 1,61 dtk | 1,57 dtk | −0,04 dtk |
| TBT | 71 ms | 133 ms | +62 ms |
| CLS | 0,055 | 0,000 | −0,055 |
| Speed Index | 14,67 dtk | 3,04 dtk | −11,63 dtk |

Angka diambil dari nilai numerik laporan JSON lalu dibulatkan. Tampilan ringkas Lighthouse membulatkan FCP dan LCP kedua versi menjadi 1,6 detik.

## Temuan audit awal

- **Render-blocking requests.** Stylesheet Google Fonts dan CSS aplikasi menahan render. Lighthouse memperkirakan potensi penghematan sekitar 1.000 ms.
- **Network dependency tree.** Laporan menunjukkan rantai permintaan kritis dan menyarankan `preconnect` untuk `fonts.googleapis.com`.
- **LCP breakdown.** Pada rincian jejak, Lighthouse menunjuk judul hero `h1` dan menampilkan penundaan render elemen. Rincian jejak dan metrik simulasi di tabel menggunakan pengukuran berbeda.

## Perubahan dan verifikasi

| Optimisasi | Sebelum | Sesudah dan alasan | Verifikasi |
| --- | --- | --- | --- |
| Pemuatan font | Browser baru menemukan stylesheet Google Fonts melalui `@import` pada CSS aplikasi. | `index.html` memuat stylesheet langsung dan memberi `preconnect` ke `fonts.googleapis.com` dan `fonts.gstatic.com`. `src/index.css` melepas `@import`. Browser dapat menemukan stylesheet dan memulai koneksi lebih awal. Keluarga dan bobot font sama. | Audit akhir mendeteksi kedua origin yang sudah diberi `preconnect`. Estimasi permintaan yang menahan render turun menjadi 870 ms. Stylesheet Google Fonts dan CSS aplikasi masih tercantum. |
| Debounce pencarian | Penyaringan berjalan setiap perubahan nilai input. | `src/App.jsx` menyimpan input langsung, lalu memperbarui kata kunci pemfilteran 300 ms setelah ketikan terakhir. Efek membersihkan timer saat input berubah atau App dilepas. Pencarian lokal mengurangi penyaringan selama ketikan beruntun dan memakai dataset terkini. | Playwright memeriksa daftar sebelum jeda, kata kunci terakhir, kata kunci tanpa hasil, dan pengosongan input. Audit navigasi Lighthouse tidak menjalankan skenario mengetik. |

Ilustrasi hero dan kartu menggunakan CSS. Aset gambar publik hanya favicon PNG 668 byte. Katalog satu entri belum membutuhkan pagination.

Speed Index dan CLS membaik dalam pengukuran ini. FCP dan LCP berubah tipis, sementara TBT bertambah. Audit mencakup satu pengukuran per versi. Lighthouse memperingatkan bahwa CPU mesin audit lebih lambat dari perkiraan. Variasi jaringan eksternal dan beban mesin dapat memengaruhi tiap pengukuran. Selisih skor belum mengisolasi kontribusi perubahan font atau debounce.
