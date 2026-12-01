# System Architecture

## Struktur Kode (`src/`)
- `src/lib/agentLoader.ts`: Membaca file `.md` dari folder `docs/agents/` menggunakan modul Node.js `fs/promises` dan `path`.
- `src/lib/gemini.ts`: Helper untuk memanggil Gemini API (`gemini-3.8-flash`) menggunakan `@google/genai`.
- `src/app/api/run-agency/route.ts`: Endpoint `POST` yang menerima `{ task: string }`, menjalankan ke-3 agen secara berurutan, dan mengembalikan JSON `{ architect, developer, realityCheck }`.
- `src/app/page.tsx`: Halaman utama (Client Component) berisi form input, state loading, dan 3 kartu hasil agen.
