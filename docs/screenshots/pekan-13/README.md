# Bukti Pekan 13

## Bukti utama pengumpulan

| Bukti | Fungsi |
| --- | --- |
| [01 · Diagram arsitektur](01-architecture-diagram.png) | Jalur draf dan penyimpanan, batas kepercayaan, serta posisi API key. PDF memakai diagram yang sama dalam format SVG. |
| [04 · Draf lengkap](04-ai-draft-success.png) | Deskripsi Ciremai dan pratinjau dari Groq asli. |
| [05 · Respons terstruktur](05-ai-structured-response.png) | JSON yang diterima browser untuk draf Ciremai dengan HTTP 200. |
| [05b · Fallback](05b-ai-partial-fallback.png) | Nama dan lokasi terisi, tiga field perlu dilengkapi. |
| [09 · Review dan sunting](09-ai-draft-review.png) | Draf Groq sudah diterapkan dan nama disunting sebelum pengguna menekan Simpan. |
| [11 · Simpan](11-mountain-saved-success.png) | HikeMate mengonfirmasi entri uji tersimpan ke PostgreSQL. |
| [12 · API key rusak](12-invalid-api-key-error.png) | Pesan frontend setelah Groq asli menolak kunci uji. |
| [14 · Prompt injection](14-prompt-injection-normalized-output.png) | Input percobaan dan lima fallback dari pengujian Groq asli. |

## Bukti tambahan

- Tampilan dan alur: [desktop](02-ai-feature-desktop.png), [input awal](03-ai-input-description.png), [konfirmasi penggantian](10-human-in-the-loop-confirmation.png), dan [mobile](17-ai-feature-mobile.png).
- HTTP: [Bearer dengan nilai disamarkan](06-ai-authorization-bearer.png), [401](07-ai-endpoint-401.png), dan [400](08-ai-input-validation-400.png).
- Keamanan AI: [input sebelum dikirim](13-prompt-injection-input.png), [prompt injection campuran terhadap Groq asli](14b-prompt-injection-mixed-normalized-output.png), dan [fallback dari respons simulasi `HACKED`](simulasi/14-prompt-injection-normalized-output.png).
- Regresi: [unit normalizer](15-normalizer-unit-tests.png), [ringkasan tes](16-all-tests-passed.png), dan [build](18-build-success.png).

Screenshot berasal dari pengujian HikeMate dengan Playwright. Bukti HTTP dan perintah dirender dari respons dan keluaran yang tercatat. [Hasil pengujian](../../pekan-13/HASIL-PENGUJIAN.md)
