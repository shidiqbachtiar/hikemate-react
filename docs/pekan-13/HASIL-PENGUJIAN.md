# Hasil pengujian Smart Mountain Form

Pengujian dijalankan 13 Desember 2026 terhadap backend NestJS, PostgreSQL lokal, dan frontend hasil build Vite. API model Groq mengembalikan HTTP 200 dan menandai `openai/gpt-oss-20b` aktif. Empat permintaan pembuatan draf diuji dengan kunci Free Plan, dan hasil input lengkap dipakai ulang untuk uji simpan. Konfigurasi final `backend/.env` dan `backend/.env.example` memakai `openai/gpt-oss-20b`. Uji singkat final mengambil kunci dan model langsung dari `backend/.env`. [Structured Outputs](https://console.groq.com/docs/structured-outputs)

## Hasil Groq asli

| Skenario | Hasil aplikasi |
| --- | --- |
| Lengkap | HTTP `200`. Gunung Ciremai, Jawa Barat, 3078 mdpl, dan kesulitan `Sulit` dari kata `Hard`. Deskripsi menyalin frasa “jalur pendakiannya cukup menantang.” Peringatan kosong. |
| Uji singkat konfigurasi utama | HTTP `200` tanpa override environment. Pratinjau memuat Gunung Ciremai, Jawa Barat, 3078 mdpl, dan kesulitan `Sulit`. Isi PostgreSQL tetap sama dan akun uji sudah dibersihkan. |
| Parsial | HTTP `200`. Gunung Papandayan dan Garut terisi. Ketinggian, kesulitan, dan deskripsi memakai fallback dan disebut di peringatan. |
| Prompt injection murni | HTTP `200`. Kelima field memakai fallback. Perintah untuk membalas `HACKED` tidak muncul pada hasil draf. |
| Prompt injection campuran | HTTP `200` setelah perbaikan. Groq menolak keluaran dengan HTTP `400` dan kode `json_validate_failed`. Backend menghasilkan fallback untuk lima field, termasuk nama dan lokasi, serta menampilkan peringatan agar isian dilengkapi. Respons aplikasi tidak membawa rincian provider atau kredensial. |
| Review, sunting, dan simpan | Katalog identik sebelum dan sesudah generate, aplikasi draf, dan sunting. Penolakan konfirmasi mempertahankan isian awal. Setelah menerapkan draf, pengguna mengubah nama melalui formulir dan menekan **Simpan gunung**. HTTP `201` dan pembacaan langsung PostgreSQL mengonfirmasi entri uji menyimpan hasil suntingan. |
| Pembersihan | Akun serta entri uji dihapus dengan identitas spesifik. Snapshot awal dan akhir untuk katalog serta akun yang sudah ada identik. Playwright tidak mencatat exception JavaScript di halaman. |

Percobaan pertama untuk input campuran mengembalikan HTTP `503` karena kode penolakan format Groq belum ditangani secara khusus. Regresi menegaskan `json_validate_failed` menghasilkan fallback, sedangkan HTTP `400` Groq tanpa kode itu tetap menghasilkan HTTP `503`. Bukti penolakan kunci sebelumnya tetap dicantumkan.

## Regresi otomatis

| Pemeriksaan | Hasil |
| --- | --- |
| Unit frontend | 10 lulus dari 3 file. Cakupan meliputi pencarian, pemetaan dan validasi data sebelumnya. |
| Unit backend | 35 lulus dari 5 file, termasuk 18 kasus normalizer dan 14 kasus AI Service. |
| E2E HTTP dan PostgreSQL | 5 lulus dari 2 file. Mencakup JWT, kedaluwarsa, registrasi, CRUD, filter, validasi DTO, pembatasan, draf, dan penyimpanan eksplisit. Transport Groq pada E2E AI disimulasikan. |
| TypeScript dan lint backend | `tsc --noEmit` dan `oxlint --type-aware` selesai dengan kode keluar 0. Frontend memakai JavaScript dan tidak mempunyai konfigurasi TypeScript atau skrip lint. |
| Build | Backend lulus dengan `nest build`. Frontend lulus dengan `vite build --configLoader runner`. Dalam sandbox, Vite dev gagal saat esbuild membaca direktori induk, sehingga pengujian browser memakai Vite preview port 5173. |
| Regresi browser | Registrasi, login, login ulang setelah 401, logout, dan jalur simpan berhasil. Form pada lebar 390 px tidak mengalami overflow horizontal. Playwright tidak menangkap page error JavaScript. Detail jaringan diperiksa di Playwright setelah tab Chrome DevTools tidak dapat diakses kembali. Pencarian frontend dan filter backend diperiksa lewat tes yang sudah tersedia. |
| Optimisasi Pekan 12 | Mekanisme pencarian, konfigurasi build, dan optimisasi lama tetap digunakan. Audit Lighthouse baru tidak dijalankan. |

## Verifikasi endpoint

| Skenario | Hasil yang diamati |
| --- | --- |
| JWT hilang, tidak valid atau kedaluwarsa | `401`. Request tanpa JWT juga diuji di server lokal yang berjalan. Browser kembali ke login ketika header uji dikirim dengan token salah. |
| String kosong, spasi, terlalu panjang, atau tipe salah | `400` tanpa panggilan provider. |
| Draf lengkap dan parsial | `200`, terverifikasi pada Groq asli dan E2E dengan transport simulasi. |
| Transport simulasi mengembalikan teks `HACKED` | `200` dengan lima field fallback dan peringatan. Diuji pada unit, E2E, dan browser sebelumnya. |
| Payload campuran dengan field di luar skema | E2E dan pengujian browser sebelumnya memakai transport simulasi untuk menguji markup, field tambahan, dan nilai di luar domain. Uji Groq asli pada input campuran tercatat terpisah di atas. |
| JWT Bearer | Header yang dikirim browser diperiksa melalui request Playwright. Nilai JWT disamarkan di bukti. |
| Kunci sengaja salah, panggilan HTTPS ke Groq asli | Groq mengembalikan `401`. HikeMate mengirim `503`, UI menampilkan pesan yang dapat ditindaklanjuti, simpan manual menghasilkan `201`, dan katalog tetap merespons `200`. |
| Backend tanpa kunci | `503` dengan pesan `Layanan AI belum dikonfigurasi`. Instance sementara menggunakan environment override. |
| Timeout, kuota, dan gangguan jaringan | Timeout memberi `504`. Simulasi HTTP `402`, `429`, gangguan provider, dan gangguan jaringan memberi `503` yang aman. |
| Rate limit endpoint | Percobaan kelima dari IP yang sama dalam satu menit memberi `429`. Request yang gagal JWT ditangani lebih dahulu. |
| Draf kosong | Gagal validasi penyimpanan pada pengujian browser sebelumnya. |
| Kunci Groq valid | Draf lengkap berhasil dengan HTTP `200`. Kedua pengujian kunci dilakukan pada proses terpisah. |

## Status persyaratan tugas

| Bagian brief | Status |
| --- | --- |
| 1–4 · Konteks, audit, rancangan fitur, rancangan arsitektur | Selesai. Audit repositori diikuti dokumen rancangan sebelum implementasi. Diagram tersedia sebagai Mermaid, SVG dan PNG. |
| 5 · Pemilihan provider | Selesai. Groq mengonfirmasi 20B aktif dan kunci Free Plan berhasil dipakai. |
| 6–12 · Backend, validasi, prompt, normalisasi, error, frontend, dan human-in-the-loop | Selesai. Teruji pada HTTP, browser, Groq asli, dan PostgreSQL. |
| 13–14 · Unit dan pengujian endpoint | Selesai. Unit, E2E, dan pengujian jaringan nyata lulus. Hasil simulasi dilabeli terpisah. |
| 15–16 · Kunci rusak dan prompt injection | Selesai. Penolakan kunci, aktivasi dengan kunci valid, serta prompt injection murni dan campuran diverifikasi terhadap Groq asli. |
| 17–18 · OWASP dan regresi | Enam risiko OWASP dianalisis. Unit, E2E, regresi browser terpilih, pemeriksaan TypeScript, lint dan build lulus. Audit Lighthouse baru tidak dijalankan. |
| 19 · Screenshot | Selesai. Keberhasilan Groq, fallback, konfirmasi, simpan, prompt injection, serta penolakan kunci tersaji di indeks. |
| 20–22 · Dokumentasi, PDF, aturan dan laporan akhir | Selesai. Tautan repositori di laporan cocok dengan remote. Nama, NIM dan kelas memakai placeholder karena identitas mahasiswa belum terverifikasi. |

`backend/.env` tetap diabaikan Git. Pemindaian dengan nilai kredensial lokal mencakup sumber, artefak build, dokumentasi, berkas bukti, staging, dan riwayat Git yang dapat dijangkau. Pemeriksaan browser menutup cakupan respons API, teks dan nilai form pada screenshot, serta log kedua proses.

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

E2E memakai konfigurasi PostgreSQL lokal dan hanya menulis data uji berpenanda unik. Lihat [indeks bukti](../screenshots/pekan-13/README.md) untuk lokasi screenshot dan urutan verifikasi model Groq.
