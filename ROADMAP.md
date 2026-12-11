# Roadmap Playtopia

> Dibuat otomatis dari `games/registry.js` lewat `npm run roadmap`. Jangan diedit langsung — ubah registry-nya, lalu jalankan ulang perintah itu.

**5 dari 39 game sudah bisa dimainkan.**

Daftar ini urut dari yang paling mudah dibuat sampai yang paling sulit. Urutan itu bukan sekadar label: mengerjakannya dari atas ke bawah membuat kode di `shared/` tumbuh secara alami, sehingga game-game sulit di bawah jadi jauh lebih cepat dikerjakan.

## Tingkat 1 — Sangat mudah

_Logikanya ringan, cocok jadi langkah pertama._

| | Game | Deskripsi | Kategori |
| :-: | --- | --- | --- |
| ✅ | **Tic Tac Toe** | Tiga berturut menang. Lawan AI yang tak bisa dikalahkan. | papan, strategi, 2 pemain, ai |
| ✅ | **Lights Out** | Matikan semua lampu. Satu klik memengaruhi tetangganya. | puzzle, logika, grid |
| ✅ | **Memory Match** | Temukan semua pasangan kartu dengan langkah seminimal mungkin. | kartu, ingatan, puzzle |
| ☐ | Reaction Time | Secepat apa jarimu? Klik begitu warnanya berubah. | refleks, tes, cepat |
| ☐ | Whack-a-Mole | Pukul yang muncul, jangan yang salah. | refleks, arcade, cepat |
| ☐ | Simon Says | Ikuti urutan warna yang makin panjang. | ingatan, urutan, musik |
| ☐ | Hangman | Tebak katanya sebelum kesempatanmu habis. | kata, tebak, bahasa |
| ☐ | Typing Test | Ukur kecepatan dan akurasi mengetikmu. | kata, tes, cepat |

## Tingkat 2 — Mudah

_Perlu game loop dan tabrakan sederhana._

| | Game | Deskripsi | Kategori |
| :-: | --- | --- | --- |
| ✅ | **Snake** | Makan, panjang, jangan menabrak dirimu sendiri. | arcade, grid, klasik |
| ✅ | **2048** | Geser dan gabungkan angka sampai mencapai 2048. | puzzle, angka, grid |
| ☐ | Pong | Duel pantul bola paling klasik sepanjang masa. | arcade, klasik, 2 pemain |
| ☐ | Block Breaker | Hancurkan semua balok dengan satu bola dan satu papan. | arcade, klasik, bola |
| ☐ | Connect Four | Jatuhkan koin, susun empat berturut. | papan, strategi, 2 pemain, ai |
| ☐ | Sliding Puzzle | Susun ulang 15 kotak yang teracak. | puzzle, grid, logika |
| ☐ | Flappy Wing | Satu tombol, celah sempit, kesabaran tak terbatas. | arcade, satu tombol, endless |
| ☐ | Endless Runner | Lompati rintangan yang datang makin cepat. | arcade, endless, satu tombol |
| ☐ | Tower Stack | Tumpuk balok setinggi mungkin tanpa melenceng. | arcade, timing, endless |
| ☐ | Word Guess | Lima huruf, enam percobaan, satu jawaban. | kata, puzzle, harian |
| ☐ | Minesweeper | Baca angkanya, tandai ranjaunya, jangan salah klik. | puzzle, logika, grid, klasik |

## Tingkat 3 — Menengah

_State lebih banyak, atau butuh AI/generator._

| | Game | Deskripsi | Kategori |
| :-: | --- | --- | --- |
| ☐ | Tetris | Balok jatuh, baris penuh hilang, kecepatan naik. | arcade, puzzle, klasik, grid |
| ☐ | Space Shooter | Gelombang musuh, power-up, dan satu kapal. | arcade, tembak, klasik |
| ☐ | Asteroids | Inersia, rotasi, dan batu yang terus membelah. | arcade, fisika, klasik |
| ☐ | Sky Hopper | Memantul naik tanpa henti, jangan sampai jatuh. | arcade, endless, platform |
| ☐ | Bubble Shooter | Tembak, kelompokkan tiga warna, bersihkan papan. | puzzle, arcade, tembak |
| ☐ | Sokoban | Dorong peti ke tempatnya. Satu langkah salah, ulang. | puzzle, logika, level |
| ☐ | Reversi | Kepung bidak lawan dan balik warnanya. | papan, strategi, ai, 2 pemain |
| ☐ | Blackjack | Sedekat mungkin ke 21 tanpa melewatinya. | kartu, strategi, ai |
| ☐ | Checkers | Lompati bidak lawan sampai habis. | papan, strategi, ai, 2 pemain |
| ☐ | Nonogram | Angka di pinggir menyimpan gambar tersembunyi. | puzzle, logika, grid |
| ☐ | Sudoku | Sembilan baris, sembilan kolom, satu solusi. | puzzle, logika, angka, grid |

## Tingkat 4 — Menengah–sulit

_Aturan berlapis, drag & drop, atau AI berperilaku._

| | Game | Deskripsi | Kategori |
| :-: | --- | --- | --- |
| ☐ | Maze Muncher | Habiskan titik di labirin sambil dikejar empat hantu. | arcade, labirin, klasik, ai |
| ☐ | Solitaire | Klondike klasik, lengkap dengan undo dan drag & drop. | kartu, puzzle, klasik |
| ☐ | FreeCell | Hampir semua papan bisa diselesaikan. Hampir. | kartu, puzzle, logika |
| ☐ | Mahjong Solitaire | Cocokkan pasangan ubin yang tidak terhalang. | puzzle, ubin, pasangan |
| ☐ | Mini Platformer | Lari, lompat, dan selesaikan tiap level. | platform, fisika, level |
| ☐ | Tower Defense | Pasang menara, tahan gelombang, kelola uangmu. | strategi, pathfinding, gelombang |

## Tingkat 5 — Sulit

_Fisika akurat atau engine pencarian langkah._

| | Game | Deskripsi | Kategori |
| :-: | --- | --- | --- |
| ☐ | Bomb Blaster | Pasang bom, hancurkan dinding, jangan kena ledakanmu. | arcade, labirin, ai |
| ☐ | Billiards | Fisika tumbukan bola dan sudut yang presisi. | fisika, olahraga, presisi |
| ☐ | Chess | Papan lengkap dengan engine minimax dan evaluasi posisi. | papan, strategi, ai, 2 pemain |

## Menambah game ke daftar ini

Tambahkan entri baru di `games/registry.js`, lalu jalankan `npm run roadmap`.
Panduan lengkap membuat gamenya: [docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md).
