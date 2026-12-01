# Product Requirements Document (PRD) - Mini AI Agency

## Tujuan Produk
Aplikasi web sederhana di mana pengguna memasukkan ide atau tugas proyek, lalu 3 agen AI spesialis (Architect, Developer, Reality Checker) bekerja berurutan untuk merancang, mengeksekusi, dan mengaudit hasilnya.

## Fitur Utama (MVP)
1. **Input Tugas Pengguna:** Form teks bagi pengguna untuk menuliskan ide/tugas (contoh: *"Buatkan konsep aplikasi kasir warung"*).
2. **Orkestrasi 3 Agen Berurutan:**
   - **Agen 1 (Architect):** Menyusun rencana teknis & struktur solusi dari input pengguna.
   - **Agen 2 (Developer):** Membuat draf solusi/kode berdasarkan rencana Architect.
   - **Agen 3 (Reality Checker):** Mengaudit hasil Developer terhadap permintaan awal dan memberi status `READY` atau `NEEDS WORK`.
3. **Tampilan Hasil Terpisah:** Menampilkan output masing-masing agen dalam 3 kartu terpisah beserta badge status dari Reality Checker.
