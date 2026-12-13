# Rancangan Smart Mountain Form HikeMate

Smart Mountain Form mempercepat pengisian formulir tambah gunung. Deskripsi bebas yang ditulis pengguna diubah menjadi draf untuk lima field katalog yang sudah tersedia. Pengguna tetap bertanggung jawab memeriksa fakta sebelum menyimpan. Draf AI tidak dapat dijadikan acuan keselamatan pendakian.

Audit awal pada `main` mendapati repositori bersih, JWT Passport dengan pemeriksaan kedaluwarsa dan profil, `ValidationPipe` global, Helmet, pembatasan login, CRUD berbasis Prisma, dan formulir React yang dipakai untuk tambah serta edit. Dokumentasi Pekan 12 mencatat Vitest dan audit Lighthouse. PostgreSQL lokal merespons. Konfigurasi lokal belum berisi kunci Groq.

## Kontrak

- `POST /ai/mountain-draft` menerima `{ "text": "Gunung Papandayan berada di Garut dengan ketinggian 2665 mdpl." }` dan JWT Bearer. DTO memangkas spasi tepi dan menerima 10–2000 karakter.
- Respons `200` memuat `draft` dengan `name`, `location`, `elevation`, `difficulty`, `description`, serta daftar `warnings`. Teks yang hilang menjadi `""`. Ketinggian atau kesulitan yang hilang menjadi `null`.
- Pilihan kesulitan diambil dari formulir yang sudah ada, yaitu `Mudah`, `Menengah`, dan `Sulit`. Padanan eksplisit `Easy`, `Medium`/`Moderate`, dan `Hard` dapat dipetakan. Ketinggian draf berupa bilangan bulat positif sampai 9000 mdpl. DTO CRUD tetap memakai batas PostgreSQL `Int` yang sudah ada.
- Groq menyediakan `openai/gpt-oss-20b` dengan Structured Outputs dan kuota Free Plan. Service memakai HTTPS, pesan `system` dan `user` yang terpisah, batas token, batas waktu 12 detik, dan satu panggilan per permintaan. [Structured Outputs](https://console.groq.com/docs/structured-outputs) · [Kuota](https://console.groq.com/docs/rate-limits)
- Hasil model diparse sebagai JSON, dipilih berdasarkan skema, dan divalidasi per field. Keluaran yang tak memiliki kecocokan dengan teks sumber dikosongkan. Deskripsi memakai kutipan faktual singkat. Pencocokan teks membantu mengurangi fakta baru, dengan keterbatasan pada konteks angka, negasi, dan maksud kalimat.

## Alur dan batas kepercayaan

[Unduh diagram SVG](architecture.svg)

```mermaid
flowchart LR
  subgraph B[Browser pengguna · React]
    Input[Masukkan deskripsi]
    Review[Pratinjau · Gunakan Draf · Edit]
    Save[Tekan Simpan gunung]
  end
  subgraph N[Backend · NestJS]
    Guard[JWT Guard + Rate Limiting]
    DTO[DTO Validation]
    Controller[AI Controller]
    Service[AI Service]
    Normalizer[Output Normalizer]
    Env[Environment backend · GROQ_API_KEY]
    Mountains[Mountains · JWT Guard + DTO CRUD]
    Prisma[Prisma]
  end
  subgraph E[Provider AI eksternal]
    Groq[Groq · GPT-OSS 20B]
  end
  Database[(PostgreSQL)]
  Input -->|Batas browser/backend · POST + JWT| Guard --> DTO --> Controller --> Service
  Env --> Service
  Service -->|Batas backend/provider · HTTPS + autentikasi Groq| Groq
  Groq -->|JSON dari model| Normalizer
  Normalizer -->|Draf dan peringatan| Review --> Save
  Save -->|POST /mountains + JWT| Mountains --> Prisma --> Database
```

Environment `backend/.env` menyimpan kunci yang dipakai AI Service untuk header autentikasi Groq. Body provider berisi instruksi ekstraksi dan teks yang dimasukkan ke panel AI. JWT, akun, serta kredensial database tidak diteruskan. UI mengingatkan pengguna agar tidak menempel data sensitif, dan backend menolak beberapa pola kredensial yang umum. Log provider dibatasi pada kategori kegagalan dan status HTTP.

Pratinjau menampilkan hasil sebagai teks. Pengguna dapat membatalkan draf, mengonfirmasi penggantian isian yang sudah ada, lalu memperbaiki seluruh field. Isian AI yang kosong perlu dilengkapi sebelum disimpan. `POST /mountains` berjalan setelah pengguna menekan **Simpan gunung** dan melewati validasi CRUD. AI Service tidak memiliki akses tulis database atau alat eksekusi.

Risiko awal mencakup instruksi tersisip, kelebihan kuota, keluaran keliru, dan data sensitif yang ikut ditempel. Pembatasan permintaan per IP, JWT Guard, validasi, penolakan pola kredensial, normalisasi, dan pemeriksaan pengguna menjadi lapisan mitigasi. Untuk kegagalan provider, pengguna dapat melanjutkan dengan formulir manual.
