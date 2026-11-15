# HikeMate – Aplikasi Informasi Pendakian Gunung

## 1. Deskripsi Project

**HikeMate** merupakan aplikasi berbasis web yang menyediakan informasi mengenai gunung di Indonesia. Aplikasi ini dikembangkan untuk memudahkan pengguna dalam melihat, menambahkan, mengubah, menghapus, dan mencari informasi gunung.

Project ini menggunakan React sebagai frontend, NestJS sebagai backend, serta MySQL sebagai database untuk menyimpan data gunung.

## 2. Fitur Aplikasi

Fitur yang tersedia pada HikeMate:

- Menampilkan daftar gunung.
- Melihat detail informasi gunung.
- Menambahkan data gunung.
- Mengubah data gunung.
- Menghapus data gunung.
- Mencari gunung berdasarkan nama atau lokasi.
- Menampilkan informasi ketinggian dan tingkat kesulitan pendakian.
- Menyimpan data gunung ke database MySQL melalui backend API.

## 3. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React JS | Pengembangan frontend |
| Vite | Development server frontend |
| JavaScript | Bahasa pemrograman frontend |
| NestJS | Pengembangan backend |
| TypeScript | Bahasa pemrograman backend |
| MySQL | Database |
| TypeORM | Integrasi backend dengan database |
| REST API | Komunikasi frontend dan backend |
| REST Client | Pengujian endpoint API |

## 4. Struktur Project

```text
HikeMate-Tugas 9/
│
├── backend/
│   ├── src/
│   │   ├── mountains/
│   │   │   ├── dto/
│   │   │   ├── entities/
│   │   │   ├── interfaces/
│   │   │   ├── mountains.controller.ts
│   │   │   ├── mountains.module.ts
│   │   │   └── mountains.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
│
├── src/
│   ├── components/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── docs/
│   └── screenshots/
│
├── mountains.http
├── index.html
├── package.json
└── README.md
```

## 5. Persyaratan Instalasi

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js dan npm.
- MySQL atau XAMPP.
- Visual Studio Code.
- REST Client Extension pada Visual Studio Code untuk pengujian API.

## 6. Cara Menjalankan Project

### A. Persiapan Database

1. Jalankan MySQL melalui XAMPP atau layanan MySQL lainnya.
2. Buka phpMyAdmin.
3. Buat database dengan nama `hikemate_db`.
4. Pastikan konfigurasi koneksi database pada `backend/src/app.module.ts` sesuai dengan pengaturan MySQL lokal.

Konfigurasi database yang digunakan pada project:

```typescript
{
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '',
  database: 'hikemate_db',
  synchronize: true
}
```

### B. Menjalankan Backend

Buka terminal dan masuk ke folder backend:

```bash
cd backend
npm install
npm run start:dev
```

Backend berjalan pada:

`http://localhost:3000`

### C. Menjalankan Frontend

Buka terminal baru dari folder utama project:

```bash
npm install
npm run dev
```

Frontend berjalan pada alamat yang ditampilkan oleh Vite, biasanya:

`http://localhost:5173`

Pastikan backend dan database tetap aktif ketika menggunakan aplikasi.

## 7. Dokumentasi REST API

Base URL:

`http://localhost:3000`

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/mountains` | Menampilkan seluruh data gunung |
| GET | `/mountains/:id` | Menampilkan detail gunung berdasarkan ID |
| POST | `/mountains` | Menambahkan data gunung |
| PATCH | `/mountains/:id` | Mengubah data gunung |
| DELETE | `/mountains/:id` | Menghapus data gunung |

### Format Data Gunung

```json
{
  "name": "Gunung Papandayan",
  "location": "Garut, Jawa Barat",
  "elevation": 2665,
  "difficulty": "Menengah",
  "description": "Gunung Papandayan memiliki kawah dan kawasan hutan yang menarik."
}
```

### Pengujian API

Pengujian API dilakukan menggunakan REST Client pada Visual Studio Code melalui file `mountains.http`.

Endpoint yang diuji:

1. GET seluruh data gunung.
2. GET detail gunung berdasarkan ID.
3. POST menambahkan data gunung.
4. PATCH memperbarui data gunung.
5. DELETE menghapus data gunung.

## 8. Dokumentasi Screenshot

Screenshot aplikasi dan pengujian API dapat dilihat pada folder `docs/screenshots/`.

Dokumentasi yang disiapkan:

- Tampilan halaman utama HikeMate.
- Tampilan daftar gunung.
- Tampilan detail gunung.
- Form tambah dan edit data gunung.
- Hasil pengujian GET seluruh data.
- Hasil pengujian GET detail gunung.
- Hasil pengujian POST.
- Hasil pengujian PATCH.
- Hasil pengujian DELETE.
- Tampilan database MySQL.

## 9. Database

Project menggunakan database MySQL dengan nama `hikemate_db` dan tabel `mountains`.

Tabel `mountains` memiliki atribut:

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | INT | Primary key dan auto increment |
| name | VARCHAR | Nama gunung |
| location | VARCHAR | Lokasi gunung |
| elevation | INT | Ketinggian gunung |
| difficulty | VARCHAR | Tingkat kesulitan |
| description | TEXT | Deskripsi gunung |

## 10. Pengembang

**Project:** HikeMate – Aplikasi Informasi Pendakian Gunung

**Mata Kuliah:** Perancangan dan Pemrograman Web

