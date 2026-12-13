# Integrasi Layanan AI Berbasis API

**Laporan Tugas Pekan 13**

- Nama aplikasi: HikeMate
- Nama mahasiswa: [Isi nama mahasiswa]
- NIM: [Isi NIM]
- Kelas: [Isi kelas]
- Repositori: [shidiqbachtiar/hikemate-react](https://github.com/shidiqbachtiar/hikemate-react)

## BAB 1 · Deskripsi fitur

Smart Mountain Form membantu pengguna menambah gunung dari deskripsi bebas. Saya memilih formulir tambah gunung karena deskripsi yang sudah ditulis pengguna sering memuat data yang sama dengan field formulir. AI membantu menyalin fakta tersebut ke draf agar pengguna tidak perlu mengetik ulang.

Contoh masukan: “Gunung Papandayan berada di Garut dengan ketinggian 2665 mdpl.” Draf dapat memuat nama Gunung Papandayan, lokasi Garut, dan ketinggian 2665. Tingkat kesulitan dan deskripsi tambahan yang kosong harus diperiksa dan dilengkapi pengguna.

## BAB 2 · Rancangan arsitektur

Rancangan disusun setelah audit repositori dan sebelum implementasi AI. Browser mengirim deskripsi dan JWT ke NestJS. JWT Guard, pembatasan permintaan, dan DTO berada pada jalur masuk backend. AI Controller memanggil AI Service, yang mengirim teks dan instruksi ke Groq melalui HTTPS. Jawaban model diproses backend sebelum menjadi draf di browser.

![Arsitektur — alur draf dan penyimpanan](architecture.svg)

Batas kepercayaan pertama berada antara browser dan NestJS. Batas kedua berada antara NestJS dan Groq. Kunci Groq disimpan pada environment backend dan digunakan pada header autentikasi untuk Groq. Setelah pengguna menekan Simpan gunung, React memanggil endpoint Mountains. DTO CRUD memvalidasi field sebelum Prisma menyimpan data di PostgreSQL.

## BAB 3 · Implementasi

- Provider Groq dengan model bawaan `openai/gpt-oss-20b`. Model tercantum pada Free Plan dan mendukung Structured Outputs. [Dokumentasi Groq](https://console.groq.com/docs/structured-outputs) · [Free Plan](https://console.groq.com/docs/rate-limits)
- `POST /ai/mountain-draft` menggunakan JWT Guard dan membatasi empat percobaan per menit per IP. DTO menerima string 10–2000 karakter setelah trim.
- Prompt sistem meminta ekstraksi fakta eksplisit, mendefinisikan lima field, dan menyatakan bahwa instruksi dalam deskripsi adalah bagian dari data. Pesan pengguna dikirim terpisah. Provider dibatasi pada 1024 token keluaran dan 12 detik per panggilan.
- Normalizer memilih field yang dikenal, memeriksa tipe dan kecocokan teks, menolak markup, dan mengosongkan nilai yang tidak dapat digunakan. Draf menandai field yang harus diperiksa.
- Pengguna memeriksa pratinjau, menyetujui penggantian bila formulir telah diisi, melengkapi draf, lalu menekan Simpan gunung.

## BAB 4 · Pengujian

- Unit test mencakup JSON rusak, `HACKED`, jenis data yang salah, field tambahan, dan batas ketinggian. Service juga diuji menghadapi kredensial keliru, respons provider rusak, kuota, gangguan jaringan, dan timeout.
- Pengujian HTTP memeriksa `401` untuk JWT hilang, salah, atau kedaluwarsa, `400` untuk input tidak valid, serta `429` ketika batas lokal tercapai. CRUD dan JWT Guard dari pekan sebelumnya ikut diuji pada PostgreSQL.
- Kunci uji rusak dikirim melalui instance backend sementara. Groq mengembalikan `401`. Frontend menerima `503` dengan pesan untuk melanjutkan secara manual. Penyimpanan data uji melalui formulir manual menghasilkan `201`.
- Dengan kunci Free Plan yang valid, draf Ciremai menghasilkan HTTP `200` dengan Jawa Barat, 3078 mdpl, dan kesulitan Sulit dari kata Hard. Input parsial hanya mengisi Gunung Papandayan dan Garut. Tiga field lain ditandai untuk dilengkapi.
- Uji singkat dengan konfigurasi utama `GROQ_MODEL=openai/gpt-oss-20b` langsung dari `backend/.env` menghasilkan HTTP `200` dan pratinjau Ciremai yang sesuai. Isi PostgreSQL tidak berubah.
- Kedua input prompt injection menghasilkan HTTP `200` dengan lima field fallback dan peringatan. Input campuran sempat memicu HTTP `400` dari Groq dengan kode `json_validate_failed`. Backend kemudian menangani kode khusus ini dan menyediakan draf kosong tanpa memuat rincian respons provider.
- Katalog tetap sama ketika draf diperiksa, diterapkan dan disunting. Tombol Simpan gunung menghasilkan HTTP `201` dan satu entri baru dengan nama hasil suntingan. Setelah akun dan entri uji dibersihkan, isi tabel asal kembali identik dengan keadaan sebelum uji.
- Total 50 pengujian otomatis lulus. Build frontend, build backend, TypeScript dan lint backend juga lulus. Bukti Groq asli dan simulasi dicatat terpisah. [Hasil Pengujian](HASIL-PENGUJIAN.md)

## BAB 5 · Analisis keamanan

Kajian memakai OWASP Top 10 for LLM Applications edisi 2025 (v2.0). [Referensi resmi OWASP](https://genai.owasp.org/llm-top-10/)

- **LLM01 Prompt Injection.** Instruksi dan data dipisahkan. Structured Outputs, normalisasi, dan batas kewenangan mengurangi efek keluaran yang menyimpang.
- **LLM02 Sensitive Information Disclosure.** API key tinggal di backend, payload model dibatasi, dan log memakai kategori atau status. Pengguna perlu menghindari data pribadi karena pola kredensial tidak bisa mencakup semua teks sensitif.
- **LLM05 Improper Output Handling.** Backend memvalidasi isi field dan mengganti nilai buruk dengan fallback. React menampilkan hasil sebagai teks.
- **LLM06 Excessive Agency.** Pengguna menjadi pihak yang memutuskan kapan draf dipakai dan disimpan melalui CRUD.
- **LLM09 Misinformation.** Normalizer dapat menyingkirkan sebagian fakta baru dengan mencocokkan hasil terhadap teks. Hasil yang cocok secara literal masih bisa kehilangan konteks atau makna negasi.
- **LLM10 Unbounded Consumption.** Autentikasi, pembatasan per IP, panjang input, token keluaran, dan timeout mengurangi pemakaian kuota. Pembatasan lokal berlaku per instance.

## BAB 6 · Keputusan desain dan kesimpulan

Keputusan tersulit adalah menentukan perlakuan terhadap draf yang formatnya benar tetapi datanya belum lengkap. Saya memilih respons yang selalu memakai struktur yang sama untuk keluaran model yang dapat diproses, dengan nilai kosong atau null di field yang belum didukung. Formulir kemudian meminta pengguna melengkapi field tersebut. Dengan begitu, pengguna bisa mengambil bagian yang berguna tanpa memperlakukan seluruh hasil model sebagai data katalog yang siap disimpan.

Pemisahan draf dan penulisan database memberi pengguna kesempatan untuk membatalkan, memperbaiki kesalahan, dan memeriksa konteks. HikeMate dapat memakai bantuan ekstraksi saat layanan tersedia dan tetap menyediakan alur pengisian manual saat provider gagal.

## Lampiran · Bukti pengujian

![Kunci uji ditolak Groq — pesan gagal pada aplikasi](../screenshots/pekan-13/12-invalid-api-key-error.png)

![Pratinjau draf Ciremai dari Groq asli](../screenshots/pekan-13/04-ai-draft-success.png)

![Respons JSON draf dari pengujian Groq asli](../screenshots/pekan-13/05-ai-structured-response.png)

![Draf parsial dan peringatan untuk field yang belum lengkap](../screenshots/pekan-13/05b-ai-partial-fallback.png)

![Konfirmasi sebelum draf menggantikan isian yang sudah ada](../screenshots/pekan-13/10-human-in-the-loop-confirmation.png)

![Nama gunung disunting setelah draf Groq diterapkan](../screenshots/pekan-13/09-ai-draft-review.png)

![Entri uji tersimpan di PostgreSQL setelah tombol Simpan ditekan](../screenshots/pekan-13/11-mountain-saved-success.png)

![Input prompt injection pada formulir uji](../screenshots/pekan-13/13-prompt-injection-input.png)

![Fallback untuk prompt injection murni pada Groq asli](../screenshots/pekan-13/14-prompt-injection-normalized-output.png)

![Fallback untuk input campuran ketika Groq asli menolak keluaran JSON](../screenshots/pekan-13/14b-prompt-injection-mixed-normalized-output.png)

![Hasil unit test normalizer Vitest](../screenshots/pekan-13/15-normalizer-unit-tests.png)

Lihat [indeks bukti](../screenshots/pekan-13/README.md) untuk screenshot lain dan bukti simulasi sebelumnya.
