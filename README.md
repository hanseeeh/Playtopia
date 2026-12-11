# Playtopia

Koleksi game klasik sederhana yang berjalan **sepenuhnya di browser**. Tanpa backend, tanpa database, tanpa akun. Satu website, banyak game, dan menambah game baru tidak pernah menyentuh kode game yang sudah ada.

**5 dari 39 game** sudah bisa dimainkan. Sisanya ada di [ROADMAP.md](ROADMAP.md), diurutkan dari yang paling mudah dibuat sampai yang paling sulit.

---

## Menjalankan di komputer sendiri

ES modules diblokir browser kalau file dibuka langsung lewat `file://`, jadi dibutuhkan static server sederhana. Ini bukan backend — hanya penyaji file.

```bash
npm run dev
```

Lalu buka <http://localhost:5173>.

Kalau tidak ingin memakai npm, alternatif apa pun bisa:

```bash
python -m http.server 5173
npx serve .
php -S localhost:5173
```

## Deploy

Tidak ada langkah build. Unggah seluruh folder apa adanya ke hosting statis mana pun:

- **GitHub Pages** — Settings → Pages → Deploy from branch → `main` / root
- **Netlify / Vercel / Cloudflare Pages** — hubungkan repo, biarkan build command kosong, publish directory `.`

Routing memakai hash (`/#/game/snake`), jadi tidak perlu satu pun aturan rewrite di sisi server.

---

## Struktur

```
Playtopia/
├── index.html              Kerangka halaman (topbar, panggung, footer)
├── assets/css/
│   ├── tokens.css          Semua warna, jarak, tipografi — sumber kebenaran tema
│   └── app.css             Shell: layout, hub, kartu, overlay, komponen bersama
├── core/
│   ├── app.js              Memasang & membongkar game, tema, suara, pintasan
│   ├── router.js           Router berbasis hash
│   └── hub.js              Halaman depan: pencarian, filter, kartu game
├── shared/                 Dipakai ulang oleh semua game
│   ├── api.js              Merakit objek `api` + menjamin pembersihan
│   ├── loop.js             Game loop fixed-timestep + StepTimer
│   ├── input.js            Keyboard, pointer, swipe — satu API
│   ├── storage.js          localStorage ber-namespace per game
│   ├── sound.js            Efek suara generatif (tanpa file audio)
│   ├── ui.js               HUD, overlay, d-pad, toast
│   └── utils.js            Helper kecil + canvas HiDPI
└── games/
    ├── registry.js         Daftar semua game — satu-satunya file yang diedit saat menambah game
    └── <id>/
        ├── index.js        mount() dan unmount()
        └── style.css       Gaya khusus game itu (opsional)
```

## Cara kerjanya

Setiap game adalah modul yang mematuhi satu kontrak kecil:

```js
export function mount(root, api) { /* root = <div> kosong milikmu sendiri */ }
export function unmount() { /* bersihkan sisa yang tidak dipegang api */ }
```

Shell menyediakan topbar, HUD, overlay, dan tombol jeda. Game tidak tahu-menahu soal itu — ia hanya menerima sebuah `<div>` kosong dan objek `api`.

Registry memakai **dynamic import**, jadi kode sebuah game baru diunduh saat game itu dibuka. Mau ada 10 atau 100 game, halaman depan tetap ringan.

Detail lengkap kontraknya: **[docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md)**

## Yang membuat ini bisa terus dikembangkan

- **Tidak ada state global.** Tiap game hidup di dalam closure `mount()`-nya sendiri.
- **Pembersihan dijamin.** Apa pun yang didaftarkan lewat `api.onCleanup()`, `api.after()`, `api.every()`, `api.listen()`, dan `api.createLoop()` otomatis dihentikan saat game ditinggalkan. Tanpa ini, satu game yang bocor akan merusak game berikutnya.
- **Skor terpisah.** `playtopia.<gameId>.<key>` — dua game tidak mungkin saling menimpa data.
- **Tema terpusat.** Tidak ada warna hardcode di game; semuanya mengacu ke token.
- **Sentuh otomatis.** Swipe dan d-pad virtual datang dari `shared/`, bukan ditulis ulang per game.

## Pintasan

| Tombol | Fungsi |
| --- | --- |
| `P` | Jeda / lanjut |
| `R` | Mulai ulang |
| `Esc` | Kembali ke menu |
| `M` | Nyala / matikan suara |

## Batasan yang disengaja

Karena tidak ada backend, yang berikut ini **tidak** tersedia: papan peringkat global, akun, multiplayer online, dan progres yang ikut berpindah antar perangkat. Skor disimpan di `localStorage` masing-masing browser.

Kalau suatu saat papan peringkat global dibutuhkan, yang perlu diubah hanya implementasi di `shared/storage.js` — bukan kode 39 game.

## Lisensi

[MIT](LICENSE) © 2025-2026 Hans Thobie Sachio

Lisensi MIT sengaja dipilih supaya proyek ini bebas dipakai siapa pun, tetapi
kepemilikannya tetap jelas.

**Boleh dilakukan siapa saja, tanpa minta izin:**

- memakai, menyalin, dan memodifikasi kode ini
- memakainya untuk proyek pribadi maupun komersial
- menerbitkan ulang, menggabungkan ke proyek lain, bahkan menjualnya

**Satu syarat yang wajib dipenuhi:**

- berkas `LICENSE` beserta baris hak cipta atas nama Hans Thobie Sachio harus
  ikut disertakan pada salinan atau bagian penting mana pun dari kode ini

Artinya hak cipta tidak berpindah. Siapa pun boleh membangun di atas Playtopia,
tetapi tidak boleh mengklaim dirinya sebagai pembuat aslinya.

Perlu dicatat: lisensi ini berlaku untuk **kode** di repositori ini. Nama dan
karakter game yang ditiru mekaniknya tetap milik pemegang mereknya
masing-masing, jadi gunakan nama sendiri untuk game yang terinspirasi karya
berlisensi.
