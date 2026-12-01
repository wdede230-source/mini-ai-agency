# Product Requirements Document (PRD) - Mini AI Agency

## Tujuan Produk
Aplikasi web orkestrasi multi-agen AI berbasis *vault* Obsidian sebagai *Single Source of Truth*, lengkap dengan audit kualitas otomatis, putaran revisi mandiri, dan ekspor Markdown.

## Fitur Utama (Tahap 2)
1. **Dynamic Agent Loader:** Membaca seluruh file `.md` di `docs/agents/` secara otomatis sehingga setiap peran baru yang dibuat di Obsidian langsung tampil di antarmuka web.
2. **Orkestrasi Berurutan + Auto-Revision Loop:**
   - **Architect** menyusun rencana teknis dari input pengguna.
   - **Developer** mengeksekusi solusi berdasarkan rencana Architect.
   - **Reality Checker** mengaudit hasil Developer (`READY` atau `NEEDS WORK`). Jika `NEEDS WORK`, sistem otomatis menjalankan 1 putaran revisi pada Developer lalu mengaudit ulang.
3. **Salin & Ekspor Markdown:** Tombol salin cepat di tiap kartu agen serta ekspor seluruh hasil sesi ke format Markdown untuk langsung ditempel ke Obsidian.
