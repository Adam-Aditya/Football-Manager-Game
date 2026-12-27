# Logo Klub Lokal (`public/logos/`)

Setiap klub menggunakan `logoUrl: "/logos/<id-klub>.png"` (contoh: `/logos/persib.png`, `/logos/persija.png`, `/logos/arema.png`).
Jika file gambar belum tersedia di folder ini, komponen `ClubBadge.vue` secara otomatis menampilkan **fallback badge inisial dengan warna kebesaran klub** melalui event `@error` tanpa ikon gambar rusak.

Anda dapat menaruh file `.png` / `.webp` / `.svg` logo klub asli di folder ini sesuai `id` masing-masing klub di `src/data/clubs.ts`.
