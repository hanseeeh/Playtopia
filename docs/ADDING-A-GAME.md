# Menambah Game Baru

Menambah game di Playtopia butuh dua langkah: menulis komponennya, lalu
mendaftarkannya di registry. Tidak ada konfigurasi lain yang perlu disentuh.

---

## 1. Tulis komponennya

Buat satu berkas di `src/games/`, misalnya `src/games/Hangman.tsx`.

Aturannya cuma tiga:

1. Diawali `'use client'` — semua game berjalan di browser.
2. Komponennya `export default`.
3. Ambil perkakas shell lewat hook `useGame()`.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { HelpBar, Key } from '@/components/game/HelpBar';

export default function Hangman() {
  const { storage, setHud, showOverlay, sfx } = useGame();
  const [skor, setSkor] = useState(0);

  useEffect(() => {
    setHud('Skor', skor);
  }, [skor, setHud]);

  return (
    <>
      {/* tampilan gamemu */}

      <HelpBar>
        <span>Ketik huruf untuk menebak</span>
        <span><Key>R</Key> mulai ulang</span>
      </HelpBar>
    </>
  );
}
```

Shell sudah menyediakan topbar, tombol jeda, tombol ulang, suara, tema, dan
overlay. Game tidak perlu menggambar semua itu sendiri.

### Isi `useGame()`

| Yang didapat | Gunanya |
| --- | --- |
| `storage` | Simpan data game ini saja. Otomatis diberi awalan `playtopia.<id>.` |
| `setHud(label, nilai)` | Menampilkan angka di topbar, misalnya skor atau waktu |
| `removeHud(label)` | Menghapus angka tadi |
| `showOverlay({...})` | Layar menang/kalah beserta tombolnya |
| `hideOverlay()` | Menutup overlay |
| `paused` | `true` saat pemain menjeda |
| `setPausable(true)` | Memunculkan tombol jeda (game loop melakukan ini sendiri) |
| `restart()` | Memulai ulang game |
| `sfx` | Efek suara siap pakai: `click`, `pick`, `place`, `good`, `bad`, `win`, `lose`, `move` |

### Hook lain yang sering dipakai

| Hook | Gunanya |
| --- | --- |
| `useKeyboard(handler)` | Menangkap tombol keyboard |
| `useSwipe(ref, handler)` | Geseran jari di HP |
| `useGameLoop({ update, render })` | Loop 60fps untuk game canvas |
| `useCanvas(lebar, tinggi)` | Canvas yang sudah tajam di layar HiDPI |

### Game berbasis canvas

Untuk game yang menggambar tiap frame (Snake, nanti Tetris, Asteroids),
**jangan simpan posisi objek di `useState`**. Setiap langkah akan memicu
render React puluhan kali per detik tanpa guna, karena yang berubah hanya
isi canvas. Simpan di `useRef`, dan biarkan state React hanya memegang hal
yang memang tampil sebagai elemen, seperti skor.

Lihat `src/games/Snake.tsx` sebagai contoh.

---

## 2. Pisahkan aturan mainnya

Taruh logika murni — aturan menang, gerakan, tabrakan — di
`src/games/logic/<nama>.ts`, terpisah dari komponennya.

Alasannya praktis: berkas di `logic/` tidak menyentuh DOM maupun React,
jadi bisa diuji langsung lewat Node:

```bash
npm test
```

Bug paling menyakitkan di game biasanya ada di aturannya, bukan di
tampilannya — dan aturan jauh lebih gampang diuji kalau berdiri sendiri.
Contoh yang sudah ada: `tictactoe.ts`, `n2048.ts`, `lightsOut.ts`,
`snake.ts`, dengan ujinya di `tests/`.

Jangan impor dengan alias `@/` di dalam `logic/`, karena Node tidak
mengenal alias itu saat menjalankan uji.

---

## 3. Daftarkan di registry

Buka `src/games/registry.ts`, cari entri gamemu yang statusnya `'soon'`,
lalu ubah jadi `'ready'` dan tambahkan `load`:

```ts
{
  id: 'hangman',
  title: 'Hangman',
  tagline: 'Tebak katanya sebelum kesempatanmu habis.',
  icon: '🔤',
  accent: 'amber',
  difficulty: 1,
  tags: ['Kata'],
  status: 'ready',
  load: () => import('./Hangman'),
},
```

`load` memakai dynamic import, jadi kode game baru diunduh hanya ketika
game itu dibuka. Mau ada 10 atau 100 game, halaman depan tetap ringan.

Tipe `GameEntry` berupa union: hanya entri `'ready'` yang boleh punya
`load`. Kalau lupa menambahkannya, TypeScript yang menolak — bukan baru
ketahuan sebagai halaman kosong saat dijalankan.

Halaman `/games/hangman` dan kartunya di beranda muncul sendiri. Tidak ada
berkas rute yang perlu dibuat.

---

## 4. Perbarui roadmap

```bash
npm run roadmap
```

`ROADMAP.md` dibuat ulang dari registry, jadi isinya tidak pernah berbeda
dengan isi situsnya.

---

## Warna

Pilih `accent` dari daftar ini (ditentukan di `src/app/globals.css`):

`cyan`, `amber`, `violet`, `green`, `orange`, `pink`, `blue`, `red`,
`teal`, `lime`

Warna itu dipakai sebagai aksen halaman game tersebut. Warna utama situs
tetap satu dan tidak ikut berubah, supaya tampilannya tenang.

Di dalam komponen, pakai kelas Tailwind yang sudah terhubung ke token tema
(`bg-surface`, `border-line`, `text-dim`, `bg-accent`, dan seterusnya),
jangan warna mentah seperti `bg-blue-500` — supaya tema terang dan gelap
dua-duanya benar.

---

## Sebelum commit

```bash
npm run typecheck
npm test
npm run lint
```
