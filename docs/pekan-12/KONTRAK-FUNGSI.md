# Kontrak fungsi frontend

Ketiga fungsi berada di `src/utils/gunung.js`. Fungsi menerima data dari formulir atau dari API HikeMate dan dapat dijalankan tanpa React, DOM, maupun jaringan.

| Fungsi | Tujuan dan input | Output untuk input valid | Input kosong | Input tidak valid |
| --- | --- | --- | --- | --- |
| `siapkanDataGunung(form)` | Menyiapkan objek formulir dengan `nama`, `lokasi`, `ketinggian`, `tingkatKesulitan`, dan `deskripsi`. Ketinggian dapat berupa angka atau teks angka. | Objek baru dengan nama, lokasi, dan deskripsi yang dirapikan, ketinggian berupa angka, serta tingkat kesulitan yang diteruskan. | Nama, lokasi, atau ketinggian kosong menghasilkan `null`. Deskripsi kosong atau berupa spasi memakai “Informasi tambahan belum tersedia.” | Ketinggian nonnumerik, tidak hingga, nol, atau negatif menghasilkan `null`. Bentuk data selain objek formulir berada di luar kontrak. Aturan DTO backend tetap berlaku saat menyimpan. |
| `cariGunung(daftarGunung, kataKunci)` | Mencari teks pada `nama` atau `lokasi` dalam array gunung. Kata kunci, nama, dan lokasi berupa string. | Array hasil dengan urutan awal. Huruf besar dan kecil diperlakukan sama. | Kata kunci kosong mengembalikan seluruh isi daftar. Daftar kosong menghasilkan array kosong. | Kata kunci tanpa kecocokan menghasilkan array kosong. Nilai nonstring berada di luar kontrak dan fungsi dapat melempar `TypeError`. Spasi dalam kata kunci tetap diperhitungkan. |
| `ubahFormatGunung(data)` | Memetakan objek REST API ke model UI. Input menggunakan `id`, `name`, `location`, `elevation`, `difficulty`, dan `description`. | Objek baru berisi `id`, `nama`, `lokasi`, `ketinggian`, `tingkatKesulitan`, dan `deskripsi`, dengan nilai yang sama. | String kosong diteruskan. Objek kosong menghasilkan properti bernilai `undefined`. | Fungsi meneruskan nilai dan tipe yang diterima. Properti yang hilang menjadi `undefined`, sedangkan `null` atau `undefined` sebagai objek dapat melempar `TypeError`. Validasi bentuk data menjadi tanggung jawab kontrak API. |

- `siapkanDataGunung` harus menolak isian wajib yang gagal validasi tanpa mengubah objek asal.
- `cariGunung` harus menjaga isi dan urutan array sumber.
- `ubahFormatGunung` harus menjaga nilai dari API dan objek asal.
