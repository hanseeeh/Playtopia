# Playtopia

Kumpulan game klasik sederhana yang langsung jalan di browser. Tanpa
install, tanpa daftar akun, tanpa server — semua berjalan di perangkat
pemain, dan skornya pun disimpan di sana.

**6 dari 39 game sudah bisa dimainkan.** Daftar lengkapnya beserta urutan
pengerjaannya ada di [ROADMAP.md](ROADMAP.md).

| Game | Tingkat |
| --- | --- |
| Tic Tac Toe | Sangat mudah |
| Lights Out | Sangat mudah |
| Memory Match | Sangat mudah |
| Reaction Time | Sangat mudah |
| Snake | Mudah |
| 2048 | Mudah |

---

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

### Perintah lain

| Perintah | Gunanya |
| --- | --- |
| `npm run dev` | Mode pengembangan, halaman menyegar sendiri saat kode diubah |
| `npm run build` | Membangun situs statis ke folder `out/` |
| `npm run preview` | Menjalankan hasil build, untuk mengecek sebelum deploy |
| `npm test` | Menguji aturan main tiap game |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run lint` | Memeriksa gaya penulisan kode |
| `npm run roadmap` | Membuat ulang `ROADMAP.md` dari registry |

---

## Teknologi

- **Next.js 16** dengan App Router, di-export jadi situs statis
- **React 19** dan **TypeScript**
- **Tailwind CSS v4** — tema diatur lewat CSS variable, jadi mode terang
  dan gelap bisa ditukar saat berjalan tanpa memuat ulang halaman

Tidak ada backend sama sekali. Hasil build hanyalah kumpulan berkas statis
yang bisa ditaruh di hosting mana pun.

---

## Susunan folder

```
src/
  app/              Rute Next.js
    page.tsx          Beranda (daftar game)
    games/[id]/       Halaman tiap game
  components/
    shell/            Topbar, context, tema, suara
    game/             Overlay, d-pad, panggung game
    hub/              Kartu dan daftar game di beranda
  games/
    registry.ts       Satu-satunya daftar game
    *.tsx             Komponen tiap game
    logic/            Aturan main murni, bisa diuji tanpa browser
  hooks/            useGame, useGameLoop, useCanvas, useKeyboard, useSwipe
  lib/              Loop, storage, suara, utilitas
tests/              Uji aturan main
scripts/            Pembuat roadmap dan perbaikan pasca-build
```

Menambah game cukup menyentuh dua tempat: satu berkas komponen di
`src/games/`, dan satu entri di `src/games/registry.ts`. Halaman dan
kartunya muncul sendiri.

Panduan lengkapnya: [docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md).

---

## Deploy

Situs ini diterbitkan ke GitHub Pages lewat GitHub Actions setiap kali ada
push ke `main`.

Sekali saja sebelum deploy pertama: buka **Settings → Pages** di
repositori, lalu pada **Build and deployment** pilih **Source = GitHub
Actions**.

Setelah itu situsnya tersedia di
`https://hanseeeh.github.io/Playtopia/`.

---

## Lisensi

[MIT](LICENSE) — bebas dipakai, diubah, dan disebarkan, termasuk untuk
keperluan komersial. Syaratnya cuma satu: keterangan hak cipta dan isi
lisensinya tetap disertakan.
