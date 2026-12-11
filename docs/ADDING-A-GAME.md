# Menambah game baru

Menambah game tidak pernah menyentuh kode game lain. Tiga langkah:

1. Buat folder `games/<id>/` berisi `index.js`
2. Tambahkan satu entri di `games/registry.js`
3. Jalankan `npm run roadmap`

Selesai. Tidak ada registrasi lain, tidak ada file build, tidak ada impor manual di `index.html`.

---

## 1. Kontraknya

Sebuah game hanya perlu mengekspor dua fungsi:

```js
// games/contoh/index.js

let teardown = null;

export function mount(root, api) {
  // root : <div class="stage"> kosong, sepenuhnya milikmu
  // api  : semua yang disediakan shell (lihat daftar di bawah)
}

export function unmount() {
  // Dipanggil saat pemain meninggalkan game.
  // Apa pun yang sudah didaftarkan lewat api.* dibersihkan otomatis;
  // di sini cukup lepaskan sisa yang kamu pegang sendiri.
  teardown?.();
  teardown = null;
}
```

Pola `teardown` dipakai karena `unmount()` tidak menerima argumen — simpan fungsi pembersih dari dalam `mount()` ke variabel modul.

## 2. Daftarkan di registry

```js
// games/registry.js
{
  id: 'contoh',                    // unik; dipakai di URL dan namespace localStorage
  title: 'Contoh',
  tagline: 'Satu kalimat pendek yang muncul di kartu.',
  icon: '🎲',                      // emoji
  accent: '--c-teal',              // token warna dari assets/css/tokens.css
  difficulty: 2,                   // 1 (sangat mudah) .. 5 (sulit)
  tags: ['arcade', 'klasik'],      // untuk pencarian & filter di hub
  status: 'ready',                 // 'ready' atau 'soon'
  load: () => import('./contoh/index.js'),
}
```

Selama `status` masih `'soon'`, kartunya tampil dengan badge **Segera** dan tidak bisa diklik — berguna untuk mengumumkan rencana tanpa menulis kodenya dulu.

> **Catatan:** `id` boleh diawali angka (`'2048'`), tetapi nama folder sebaiknya tidak. Game 2048 memakai `id: '2048'` dengan folder `games/n2048/`.

---

## 3. Isi objek `api`

### Status & penyimpanan

| | |
| --- | --- |
| `api.meta` | Entri registry game ini |
| `api.storage.get(key, fallback)` / `.set(key, value)` | Tersimpan di `playtopia.<id>.<key>` |
| `api.storage.best` | Rekor tersimpan |
| `api.submitScore(nilai, { lowerIsBetter })` | → `{ best, isNewRecord }` |

Pakai `lowerIsBetter: true` untuk game yang diukur dengan jumlah langkah atau waktu.

### Tampilan

| | |
| --- | --- |
| `api.hud.set(label, nilai)` | Chip di topbar; dibuat otomatis saat pertama dipanggil |
| `api.hud.remove(label)` | Hapus satu chip |
| `api.overlay.show({ title, message, tone, actions })` | `tone`: `'win'` \| `'lose'` \| `'info'` |
| `api.overlay.hide()` | |
| `api.toast(pesan)` | Pesan singkat yang hilang sendiri |
| `api.loadStyle(new URL('./style.css', import.meta.url))` | Stylesheet game; dilepas otomatis |

`actions` berisi `{ label, onClick, primary }`. Yang `primary: true` digambar sebagai tombol utama dan langsung mendapat fokus.

### Masukan

| | |
| --- | --- |
| `api.input.onKey(cb)` | `cb(code, event)` tiap keydown |
| `api.input.isDown(code)` | Tombol sedang ditahan |
| `api.input.pressed(code)` | `true` sekali per penekanan — untuk dipanggil di dalam `update()` |
| `api.input.axis()` | `{ x, y }` dari panah/WASD |
| `api.input.onSwipe(cb)` | `cb('up'\|'down'\|'left'\|'right')` |
| `api.input.attachSwipe(elemen)` | Pasang deteksi swipe; **kembalikan hasilnya ke `api.onCleanup()`** |
| `api.input.pointerPos(event, canvas)` | Koordinat klik yang sudah dikoreksi terhadap skala CSS |
| `api.createDpad(cb)` | D-pad virtual; hanya muncul di perangkat sentuh |

### Loop

| | |
| --- | --- |
| `api.createLoop({ update, render, fps })` | Loop fixed-timestep; otomatis di-stop saat unmount |
| `new api.StepTimer(ms)` → `.ready(dt)` | Untuk gerakan per petak (Snake, Tetris) |

Tombol jeda di topbar muncul otomatis kalau game memakai `api.createLoop()`.

### Suara

`api.sfx.click` `.move` `.pick` `.place` `.good` `.bad` `.win` `.lose` `.bounce` `.explode` `.tick`

Atau nada sendiri: `api.tone({ freq, to, dur, type, gain })` dan `api.melody([[freq, ms], ...])`. Semuanya dibangkitkan lewat Web Audio — tidak ada file audio di repo ini.

### Pembersihan — bagian terpenting

Semua ini otomatis dibatalkan saat pemain pindah game:

| | |
| --- | --- |
| `api.onCleanup(fn)` | Daftarkan pembersihan apa pun |
| `api.after(ms, fn)` | `setTimeout` yang aman |
| `api.every(ms, fn)` | `setInterval` yang aman |
| `api.listen(target, type, handler)` | `addEventListener` yang aman |
| `api.exit()` | Kembali ke menu utama |

**Jangan pakai `setTimeout`, `setInterval`, atau `addEventListener` secara langsung.** Satu listener yang lolos akan tetap hidup setelah pemain pindah ke game lain dan menimbulkan bug yang sangat sulit dilacak — misalnya tombol panah yang menggerakkan dua game sekaligus.

---

## Contoh minimal yang utuh

```js
import { el } from '../../shared/utils.js';

let teardown = null;

export function mount(root, api) {
  api.loadStyle(new URL('./style.css', import.meta.url));

  let skor = 0;
  api.hud.set('Skor', skor);

  const tombol = el('button', {
    class: 'btn btn-primary',
    type: 'button',
    text: 'Klik aku',
    onClick: () => {
      skor++;
      api.hud.set('Skor', skor);
      api.sfx.pick();
      if (skor === 10) selesai();
    },
  });

  root.append(tombol);

  function selesai() {
    const { best, isNewRecord } = api.submitScore(skor);
    api.sfx.win();
    api.overlay.show({
      title: 'Selesai!',
      message: isNewRecord ? 'Rekor baru!' : `Rekormu ${best}.`,
      tone: 'win',
      actions: [
        { label: 'Main lagi', primary: true, onClick: () => api.overlay.hide() },
        { label: 'Ke menu', onClick: api.exit },
      ],
    });
  }

  teardown = () => { skor = 0; };
}

export function unmount() {
  teardown?.();
  teardown = null;
}
```

## Game berbasis canvas

```js
import { createCanvas } from '../../shared/utils.js';

export function mount(root, api) {
  const { canvas, ctx, destroy } = createCanvas(root, 480, 480);

  const loop = api.createLoop({
    update(dt) { /* logika; dt selalu konstan */ },
    render() { /* gambar */ },
  });

  loop.start();
  api.onCleanup(destroy);
}
```

`createCanvas` sudah menangani layar HiDPI, jadi gambar tidak buram di layar Retina. Ukuran yang kamu berikan adalah ukuran **logis** — koordinat yang dipakai saat menggambar, berapa pun kepadatan piksel layarnya.

---

## Aturan gaya

- **Jangan hardcode warna.** Pakai token: `var(--accent)`, `var(--surface-2)`, `var(--text-dim)`. Tema terang ikut benar dengan sendirinya.
- Dalam canvas, baca token lewat `getComputedStyle(document.documentElement).getPropertyValue('--c-green')`.
- Beri prefiks pendek pada kelas CSS game (`.ttt-`, `.lo-`, `.mem-`, `.tf-`) agar tidak bentrok.
- Komponen yang dipakai lebih dari satu game pindahkan ke `assets/css/app.css` — contohnya `.seg` / `.seg-btn`.

## Sebelum dianggap selesai

- [ ] Bisa dimainkan dengan keyboard
- [ ] Bisa dimainkan di layar sentuh (swipe atau `api.createDpad`)
- [ ] Tidak ada scroll horizontal di lebar 375px
- [ ] Tema terang dan gelap sama-sama terbaca
- [ ] Pindah ke game lain lalu kembali — tidak ada sisa listener, loop, atau elemen
- [ ] Skor tersimpan dan muncul di kartu hub

Untuk memeriksa kebocoran, buka console dan putari beberapa game:

```js
__playtopia.router.toGame('snake');
__playtopia.current;                  // game yang aktif sekarang
__playtopia.current.api._loops;       // loop-nya, bisa di-step manual
```

Setelah kembali ke hub, `__playtopia.current` harus `null` dan `document.querySelectorAll('canvas').length` harus `0`.
