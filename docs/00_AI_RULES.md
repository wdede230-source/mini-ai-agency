# AI Coding Rules (SOP)

1. **Tech Stack Wajib:** Next.js (App Router), TypeScript (strict mode), Tailwind CSS, dan SDK resmi `@google/genai` (JANGAN gunakan `@google/generative-ai` yang lama).
2. **Single Source of Truth:** Selalu baca `01_PRD.md` dan `02_ARCHITECTURE.md` sebelum membuat atau mengubah file.
3. **Eksekusi Bertahap:** Kerjakan hanya file yang diminta pada sesi saat ini. Jangan membuat fitur tambahan di luar PRD.
4. **Keamanan API Key:** `GEMINI_API_KEY` hanya boleh diakses di sisi server (`src/app/api/` atau `src/lib/`), tidak boleh bocor ke komponen client (`'use client'`).
5. **Tampilan Bersih:** Gunakan desain minimalis dengan Tailwind CSS, tanpa menginstal library UI tambahan.
