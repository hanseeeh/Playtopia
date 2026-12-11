# Roadmap Playtopia

> Berkas ini dibuat otomatis oleh `npm run roadmap`.
> Jangan diedit manual — ubah `src/games/registry.ts`, lalu jalankan ulang.

**5 dari 39 game sudah bisa dimainkan** (13%).

Urutannya dari yang paling gampang dibuat ke yang paling susah. Kalau mau
menambah game, ambil yang paling atas yang masih kosong — tiap tingkat
membangun keterampilan yang dipakai tingkat berikutnya.

## Sangat mudah — 3/8 selesai

_Logikanya ringan, cocok jadi langkah pertama_

| Status | Game | Keterangan |
| :---: | --- | --- |
| ✅ | **Tic Tac Toe** | Tiga berturut menang. Lawan AI yang tak bisa dikalahkan. |
| ✅ | **Lights Out** | Matikan semua lampu. Satu klik memengaruhi tetangganya. |
| ✅ | **Memory Match** | Temukan semua pasangan kartu dengan langkah seminimal mungkin. |
| ⬜ | **Reaction Time** | Secepat apa jarimu? Klik begitu warnanya berubah. |
| ⬜ | **Whack-a-Mole** | Pukul yang muncul, jangan yang salah. |
| ⬜ | **Simon Says** | Ikuti urutan warna yang makin panjang. |
| ⬜ | **Hangman** | Tebak katanya sebelum kesempatanmu habis. |
| ⬜ | **Typing Test** | Ukur kecepatan dan akurasi mengetikmu. |

## Mudah — 2/11 selesai

_Perlu game loop dan tabrakan sederhana_

| Status | Game | Keterangan |
| :---: | --- | --- |
| ✅ | **Snake** | Makan, panjang, jangan menabrak dirimu sendiri. |
| ✅ | **2048** | Geser dan gabungkan angka sampai mencapai 2048. |
| ⬜ | **Pong** | Duel pantul bola paling klasik sepanjang masa. |
| ⬜ | **Block Breaker** | Hancurkan semua balok dengan satu bola dan satu papan. |
| ⬜ | **Connect Four** | Jatuhkan koin, susun empat berturut. |
| ⬜ | **Sliding Puzzle** | Susun ulang 15 kotak yang teracak. |
| ⬜ | **Flappy Wing** | Satu tombol, celah sempit, kesabaran tak terbatas. |
| ⬜ | **Endless Runner** | Lompati rintangan yang datang makin cepat. |
| ⬜ | **Tower Stack** | Tumpuk balok setinggi mungkin tanpa melenceng. |
| ⬜ | **Word Guess** | Lima huruf, enam percobaan, satu jawaban. |
| ⬜ | **Minesweeper** | Baca angkanya, tandai ranjaunya, jangan salah klik. |

## Menengah — 0/11 selesai

_State lebih banyak, atau butuh AI/generator_

| Status | Game | Keterangan |
| :---: | --- | --- |
| ⬜ | **Tetris** | Balok jatuh, baris penuh hilang, kecepatan naik. |
| ⬜ | **Space Shooter** | Gelombang musuh, power-up, dan satu kapal. |
| ⬜ | **Asteroids** | Inersia, rotasi, dan batu yang terus membelah. |
| ⬜ | **Sky Hopper** | Memantul naik tanpa henti, jangan sampai jatuh. |
| ⬜ | **Bubble Shooter** | Tembak, kelompokkan tiga warna, bersihkan papan. |
| ⬜ | **Sokoban** | Dorong peti ke tempatnya. Satu langkah salah, ulang. |
| ⬜ | **Reversi** | Kepung bidak lawan dan balik warnanya. |
| ⬜ | **Blackjack** | Sedekat mungkin ke 21 tanpa melewatinya. |
| ⬜ | **Checkers** | Lompati bidak lawan sampai habis. |
| ⬜ | **Nonogram** | Angka di pinggir menyimpan gambar tersembunyi. |
| ⬜ | **Sudoku** | Sembilan baris, sembilan kolom, satu solusi. |

## Menengah-sulit — 0/6 selesai

_Aturan berlapis, drag & drop, atau AI berperilaku_

| Status | Game | Keterangan |
| :---: | --- | --- |
| ⬜ | **Maze Muncher** | Habiskan titik di labirin sambil dikejar empat hantu. |
| ⬜ | **Solitaire** | Klondike klasik, lengkap dengan undo dan drag & drop. |
| ⬜ | **FreeCell** | Hampir semua papan bisa diselesaikan. Hampir. |
| ⬜ | **Mahjong Solitaire** | Cocokkan pasangan ubin yang tidak terhalang. |
| ⬜ | **Mini Platformer** | Lari, lompat, dan selesaikan tiap level. |
| ⬜ | **Tower Defense** | Pasang menara, tahan gelombang, kelola uangmu. |

## Sulit — 0/3 selesai

_Fisika akurat atau engine pencarian langkah_

| Status | Game | Keterangan |
| :---: | --- | --- |
| ⬜ | **Bomb Blaster** | Pasang bom, hancurkan dinding, jangan kena ledakanmu. |
| ⬜ | **Billiards** | Fisika tumbukan bola dan sudut yang presisi. |
| ⬜ | **Chess** | Papan lengkap dengan engine minimax dan evaluasi posisi. |

---

Cara menambah game: lihat [docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md).
