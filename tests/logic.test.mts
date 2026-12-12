/**
 * Uji logika murni game — dijalankan dengan `npm test`.
 *
 * Yang diuji di sini hanya aturan permainannya, bukan tampilannya. Semua
 * fungsi di src/games/logic/ sengaja dibuat tanpa DOM dan tanpa React
 * supaya bisa dipanggil langsung dari Node seperti ini.
 */

import {
  AI, HUMAN, emptyBoard, emptyCells, minimax, winner, type Board,
} from '../src/games/logic/tictactoe.ts';
import { slideLine, move, hasMoves, SIZE } from '../src/games/logic/n2048.ts';
import { SIZES, isSolved, press, scramble, type Board as PapanLampu } from '../src/games/logic/lightsOut.ts';
import {
  MIN_DELAY, MAX_DELAY, ROUNDS, average, bestOf, grade, randomDelay,
} from '../src/games/logic/reaction.ts';

let gagal = 0;
const cek = (nama: string, lulus: boolean, info = '') => {
  console.log(`  ${lulus ? 'ok  ' : 'GAGAL'}  ${nama}${info ? '  ' + info : ''}`);
  if (!lulus) gagal++;
};

/* =========================== TIC TAC TOE ================================= */
console.log('\nTic Tac Toe');
{
  const PARTAI = 3000;
  let kalahAI = 0, seri = 0, menangAI = 0;

  for (let g = 0; g < PARTAI; g++) {
    const board: Board = emptyBoard();
    let giliran = HUMAN;

    while (!winner(board)) {
      const kosong = emptyCells(board);
      if (giliran === HUMAN) board[kosong[Math.floor(Math.random() * kosong.length)]] = HUMAN;
      else board[minimax(board, AI).move] = AI;
      giliran = giliran === HUMAN ? AI : HUMAN;
    }

    const hasil = winner(board);
    if (hasil === HUMAN) kalahAI++;
    else if (hasil === 'draw') seri++;
    else menangAI++;
  }

  // Minimax yang benar tidak bisa dikalahkan. Hasil terburuknya adalah seri.
  cek(`AI tidak pernah kalah dari ${PARTAI} partai`, kalahAI === 0,
      `(menang ${menangAI}, seri ${seri}, kalah ${kalahAI})`);
}
{
  // Menang sendiri lebih diutamakan daripada memblok lawan.
  const menangDulu: Board = ['X','X','',  'O','O','',  '',  '',  ''];
  cek('AI mengambil kemenangannya sendiri', minimax(menangDulu, AI).move === 5,
      `(pilih ${minimax(menangDulu, AI).move})`);

  // Tidak punya kemenangan sendiri, jadi wajib memblok.
  const harusBlok: Board = ['X','X','',  '',  'O','',  '',  '',  ''];
  cek('AI memblok dua berturut lawan', minimax(harusBlok, AI).move === 2,
      `(pilih ${minimax(harusBlok, AI).move})`);
  cek('deteksi menang baris', winner(['O','O','O','X','X','','','','']) === AI);
  cek('deteksi menang diagonal', winner(['X','O','O','','X','','','','X']) === HUMAN);
  cek('deteksi seri', winner(['X','O','X','X','O','O','O','X','X']) === 'draw');
  cek('papan belum selesai bukan seri', winner(emptyBoard()) === null);
}

/* ================================ 2048 =================================== */
console.log('\n2048');
{
  const kasus: Array<[number[], number[], number]> = [
    [[0,0,0,0], [0,0,0,0], 0],
    [[2,0,0,0], [2,0,0,0], 0],
    [[0,0,0,2], [2,0,0,0], 0],
    [[2,2,0,0], [4,0,0,0], 4],
    [[2,0,2,0], [4,0,0,0], 4],
    [[2,2,2,0], [4,2,0,0], 4],
    [[2,2,2,2], [4,4,0,0], 8],
    [[2,2,4,0], [4,4,0,0], 4],
    [[4,4,2,2], [8,4,0,0], 12],
    [[2,4,2,4], [2,4,2,4], 0],
    [[4,2,2,4], [4,4,4,0], 4],
  ];

  for (const [masuk, keluar, poin] of kasus) {
    const r = slideLine(masuk);
    cek(`geser [${masuk}] -> [${keluar}]`, JSON.stringify(r.line) === JSON.stringify(keluar), `(dapat [${r.line}])`);
    cek(`skor [${masuk}] = ${poin}`, r.gained === poin, `(dapat ${r.gained})`);
  }

  // Aturan yang paling sering salah: satu petak cuma boleh bergabung sekali.
  cek('[2,2,4] jadi [4,4], bukan [8]', JSON.stringify(slideLine([2,2,4,0]).line) === JSON.stringify([4,4,0,0]));

  const penuh = [2,4,8,16, 32,64,128,256, 512,1024,2,4, 8,16,32,64];
  const total = penuh.reduce((a, b) => a + b, 0);
  const hasil = move(penuh, 'left');
  cek('papan buntu tidak bergerak', !hasil.moved);
  cek('total nilai tidak berubah', hasil.board.reduce((a, b) => a + b, 0) === total);
  cek('papan buntu terdeteksi habis langkah', !hasMoves(penuh));
  cek('papan dengan kembar masih punya langkah', hasMoves([2,2,8,16, 32,64,128,256, 512,1024,2,4, 8,16,32,64]));
  cek('ukuran papan tetap 16 petak', move(penuh, 'up').board.length === SIZE * SIZE);
}

/* ============================= LIGHTS OUT ================================ */
console.log('\nLights Out');
{
  const N = 5;
  const kosong = (): PapanLampu => Array<boolean>(N * N).fill(false);

  const sekali = press(kosong(), N, 2, 2);
  const menyala = sekali.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  cek('satu tekanan membalik pola salib', JSON.stringify(menyala) === JSON.stringify([7, 11, 12, 13, 17]), `(${menyala})`);

  const sudut = press(kosong(), N, 0, 0);
  cek('tekanan di sudut hanya membalik 3 lampu', sudut.filter(Boolean).length === 3);

  // Menekan dua kali di titik sama harus kembali seperti semula (involusi).
  cek('dua tekanan sama saling membatalkan', isSolved(press(press(kosong(), N, 1, 3), N, 1, 3)));

  // Papan hasil scramble selalu bisa diselesaikan, karena dibuat dengan
  // menekan tombol — bukan dengan menyalakan lampu acak.
  const bisaDiselesaikan = (papan: PapanLampu, size: number): boolean => {
    for (let mask = 0; mask < (1 << size); mask++) {
      let b = papan.slice();
      for (let c = 0; c < size; c++) if (mask & (1 << c)) b = press(b, size, 0, c);
      for (let r = 1; r < size; r++)
        for (let c = 0; c < size; c++) if (b[(r - 1) * size + c]) b = press(b, size, r, c);
      if (isSolved(b)) return true;
    }
    return false;
  };

  for (const config of SIZES) {
    let semua = true;
    for (let i = 0; i < 40; i++) {
      const papan = scramble(config.size, config.scramble);
      if (!bisaDiselesaikan(papan, config.size)) { semua = false; break; }
      if (isSolved(papan)) { semua = false; break; }
    }
    cek(`papan ${config.label}: 40 acakan selalu punya solusi dan tidak langsung beres`, semua);
  }
}

/* ============================ REACTION TIME ============================== */
console.log('\nReaction Time');
{
  // Jeda acak tidak boleh pernah keluar dari rentangnya, karena jeda yang
  // terlalu pendek membuat pemain tidak mungkin bereaksi tepat waktu.
  cek('jeda terpendek tepat di batas bawah', randomDelay(() => 0) === MIN_DELAY);
  cek('jeda terpanjang tepat di batas atas', randomDelay(() => 1) === MAX_DELAY);

  let diLuar = 0;
  for (let i = 0; i < 2000; i++) {
    const ms = randomDelay();
    if (ms < MIN_DELAY || ms > MAX_DELAY) diLuar++;
  }
  cek('2000 jeda acak semuanya di dalam rentang', diLuar === 0, `(${diLuar} di luar)`);

  const variasi = new Set(Array.from({ length: 200 }, () => randomDelay()));
  cek('jedanya benar-benar bervariasi', variasi.size > 100, `(${variasi.size} nilai berbeda)`);

  cek('rata-rata kosong bernilai null', average([]) === null);
  cek('rata-rata dibulatkan', average([200, 201]) === 201, `(dapat ${average([200, 201])})`);
  cek('rata-rata beberapa angka', average([200, 300, 400]) === 300);
  cek('terbaik kosong bernilai null', bestOf([]) === null);
  cek('terbaik adalah yang terkecil', bestOf([320, 210, 265]) === 210);

  cek('180 ms bukan lagi "Luar biasa"', grade(180).label === 'Cepat');
  cek('179 ms masih "Luar biasa"', grade(179).label === 'Luar biasa');
  cek('250 ms dinilai "Bagus"', grade(250).label === 'Bagus');
  cek('500 ms dinilai "Santai"', grade(500).label === 'Santai');
  cek('tiap nilai punya catatan', [100, 200, 250, 300, 900].every((ms) => grade(ms).note.length > 0));
  cek('satu sesi berisi 5 percobaan', ROUNDS === 5);
}

console.log(gagal === 0 ? '\nSEMUA UJI LULUS\n' : `\n${gagal} UJI GAGAL\n`);
process.exit(gagal === 0 ? 0 : 1);
