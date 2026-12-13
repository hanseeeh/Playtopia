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
  app/          Rute Next.js: beranda, halaman game, layout, CSS
  components/   Shell, Topbar, Hub, GameHost, Overlay, ui
  games/        registry.ts, komponen tiap game, logic/ berisi aturan main
  hooks/        useGame, useLoop, useDirection
  lib/          storage, sound, utils
tests/          Uji aturan main (node:test)
scripts/        Pembuat roadmap dan perbaikan pasca-build
```

---

## Menambah game

1. Tulis aturan mainnya di `src/games/logic/<nama>.ts` tanpa React dan
   tanpa alias `@/`, lalu uji di `tests/<nama>.test.mts`.
2. Buat komponennya di `src/games/<Nama>.tsx` dengan `'use client'` dan
   `export default`. Ambil `storage`, `setHud`, `showOverlay`, `restart`,
   dan `sfx` dari `useGame()`.
3. Di `src/games/registry.ts`, tambahkan `load: () => import('./<Nama>')`
   pada entri gamenya. Halaman dan kartunya muncul sendiri.
4. Jalankan `npm run roadmap`.

Pakai `useLoop` untuk game yang bergerak tiap frame dan `useDirection`
untuk kontrol arah (keyboard dan geser). Untuk warna, pakai token tema
seperti `bg-surface`, `text-dim`, `bg-accent`, bukan warna mentah.

Sebelum commit: `npm run typecheck`, `npm test`, `npm run lint`.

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
