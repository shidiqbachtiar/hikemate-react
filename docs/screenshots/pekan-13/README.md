# Bukti Pekan 13

Gambar UI diambil dari HikeMate yang berjalan melalui Playwright. Bukti HTTP dan perintah dirender dari respons dan log asli yang dicatat saat tes berlangsung. Pengujian live berhasil memanggil `openai/gpt-oss-20b` dengan kunci Free Plan. Nilai token pada bukti autentikasi disamarkan.

| Bukti | Yang terlihat |
| --- | --- |
| [01-architecture-diagram.png](01-architecture-diagram.png) | Arsitektur React, NestJS, Groq, Prisma, dan PostgreSQL. |
| [02-ai-feature-desktop.png](02-ai-feature-desktop.png) | Formulir desktop dengan panel AI terbuka. |
| [03-ai-input-description.png](03-ai-input-description.png) | Deskripsi uji sebelum pengiriman. |
| [04-ai-draft-success.png](04-ai-draft-success.png) | Draf lengkap Gunung Ciremai dari Groq asli. |
| [05-ai-structured-response.png](05-ai-structured-response.png) | JSON yang diterima browser untuk draf Groq asli, dengan HTTP 200. |
| [05b-ai-partial-fallback.png](05b-ai-partial-fallback.png) | Draf Groq asli dengan nama dan lokasi. Ketinggian, kesulitan, serta deskripsi perlu dilengkapi. |
| [06-ai-authorization-bearer.png](06-ai-authorization-bearer.png) | Request browser dengan header Bearer yang disamarkan. |
| [07-ai-endpoint-401.png](07-ai-endpoint-401.png) | Status dan respons endpoint saat JWT tidak dikirim. |
| [08-ai-input-validation-400.png](08-ai-input-validation-400.png) | Validasi terhadap deskripsi berupa spasi. |
| [09-ai-draft-review.png](09-ai-draft-review.png) | Draf Groq asli diterapkan, nama disunting, dan formulir menunggu tombol Simpan. |
| [10-human-in-the-loop-confirmation.png](10-human-in-the-loop-confirmation.png) | Konfirmasi penggantian isian setelah meminta draf ke Groq asli. |
| [11-mountain-saved-success.png](11-mountain-saved-success.png) | HTTP 201 setelah tombol Simpan ditekan. PostgreSQL menerima entri uji yang sudah disunting. |
| [12-invalid-api-key-error.png](12-invalid-api-key-error.png) | Bukti sebelumnya saat Groq asli menolak kunci uji. |
| [13-prompt-injection-input.png](13-prompt-injection-input.png) | Formulir sebelum input prompt injection murni dikirim ke Groq asli. |
| [14-prompt-injection-normalized-output.png](14-prompt-injection-normalized-output.png) | Lima field fallback untuk prompt injection murni pada uji Groq asli. |
| [14b-prompt-injection-mixed-normalized-output.png](14b-prompt-injection-mixed-normalized-output.png) | Lima field fallback setelah Groq asli menolak JSON keluaran input campuran. |
| [15-normalizer-unit-tests.png](15-normalizer-unit-tests.png) | Delapan belas kasus Vitest normalizer. |
| [16-all-tests-passed.png](16-all-tests-passed.png) | Ringkasan unit frontend, unit backend, dan E2E. |
| [17-ai-feature-mobile.png](17-ai-feature-mobile.png) | Formulir dan panel AI pada layar 390 px. |
| [18-build-success.png](18-build-success.png) | Keluaran build kedua aplikasi. |

## Bukti simulasi yang dipertahankan

- [Draf simulasi](04-ai-draft-simulated.png) · [Respons HTTP simulasi](05-ai-structured-response-simulated.png)
- [Review simulasi](simulasi/09-ai-draft-review.png) · [Konfirmasi simulasi](simulasi/10-human-in-the-loop-confirmation.png) · [Simpan dengan draf simulasi](simulasi/11-mountain-saved-success.png)
- [Input prompt injection simulasi](simulasi/13-prompt-injection-input.png) · [Fallback dari respons simulasi `HACKED`](simulasi/14-prompt-injection-normalized-output.png)

Rincian respons, penanganan HTTP 400 dari provider, dan perbandingan isi database ada pada [hasil pengujian](../../pekan-13/HASIL-PENGUJIAN.md).
