import {
  COLS, ROWS, createState, placeFood, scoreOf, step, turn,
  type SnakeState, type Point, type Direction,
} from '../src/games/logic/snake.ts';

let gagal = 0;
const cek = (nama: string, lulus: boolean, info = '') => {
  console.log(`  ${lulus ? 'ok  ' : 'GAGAL'}  ${nama}${info ? '  ' + info : ''}`);
  if (!lulus) gagal++;
};

const buat = (snake: Point[], food: Point, dir: Direction = 'right'): SnakeState => ({
  snake: snake.map((p) => ({ ...p })), dir, lastDir: dir, queue: [], food, alive: true, pulse: 0,
});

/* ------------------- 1. Mati di dinding pada langkah ke-16 ---------------- */
{
  const s = createState();
  s.food = { x: 0, y: 0 }; // jauh dari lintasan, supaya tidak tumbuh
  let mati = 0;
  for (let i = 1; i <= 25; i++) {
    if (step(s) === 'dead') { mati = i; break; }
  }
  // Kepala mulai di x=5, dinding di x=21 -> 16 langkah.
  cek('menabrak dinding tepat di langkah ke-16', mati === 16, `(mati di langkah ${mati})`);
  cek('status mati tercatat', s.alive === false);
}

/* ------------- 2. Petak ekor boleh ditempati saat tidak tumbuh ------------ */
{
  const s = buat([{x:2,y:2},{x:2,y:3},{x:3,y:3},{x:3,y:2}], {x:10,y:10}, 'right');
  const hasil = step(s);
  cek('boleh masuk ke petak ekor yang baru ditinggalkan', hasil === 'moved' && s.alive, `(${hasil})`);
}

/* ---------------------- 3. Menabrak badan sendiri ------------------------- */
{
  const s = buat([{x:2,y:2},{x:2,y:3},{x:3,y:3},{x:3,y:2},{x:4,y:2}], {x:10,y:10}, 'right');
  const hasil = step(s);
  cek('menabrak badan sendiri berakibat mati', hasil === 'dead' && !s.alive, `(${hasil})`);
}

/* ------------------------- 4. Makan dan tumbuh ---------------------------- */
{
  const s = buat([{x:5,y:5},{x:4,y:5},{x:3,y:5}], {x:6,y:5}, 'right');
  const panjangAwal = s.snake.length;
  const hasil = step(s);
  cek('makan apel mengembalikan "grew"', hasil === 'grew', `(${hasil})`);
  cek('ular bertambah panjang', s.snake.length === panjangAwal + 1);
  cek('skor naik jadi 1', scoreOf(s) === 1, `(skor ${scoreOf(s)})`);
  cek('apel baru tidak di badan ular', !s.snake.some(p => p.x===s.food.x && p.y===s.food.y));
}

/* ---------------- 5. Panjang tetap saat tidak makan ----------------------- */
{
  const s = buat([{x:5,y:5},{x:4,y:5},{x:3,y:5}], {x:15,y:15}, 'right');
  step(s);
  cek('panjang tetap kalau tidak makan', s.snake.length === 3);
  cek('skor tetap 0', scoreOf(s) === 0);
}

/* --------------------------- 6. Aturan belokan ---------------------------- */
{
  const s = buat([{x:5,y:5},{x:4,y:5},{x:3,y:5}], {x:15,y:15}, 'right');
  turn(s, 'left');
  cek('berbalik arah ditolak', s.queue.length === 0);
  turn(s, 'right');
  cek('arah yang sama diabaikan', s.queue.length === 0);
  turn(s, 'up');
  cek('belokan sah diterima', s.queue.length === 1);
  turn(s, 'down');
  cek('berbalik dari belokan di antrean ditolak', s.queue.length === 1);
  turn(s, 'left');
  cek('dua belokan cepat berturut diterima', s.queue.length === 2, `(antrean ${s.queue.join('>')})`);
}

/* ------------------- 7. Papan penuh: tidak ada petak bebas ---------------- */
{
  const penuh: Point[] = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) penuh.push({ x, y });
  cek('papan penuh -> tidak ada tempat apel', placeFood(penuh) === null, `(${COLS}x${ROWS})`);
  cek('papan kurang satu -> ada tempat apel', placeFood(penuh.slice(1)) !== null);
}

/* ------------- 8. Main panjang: tidak pernah keluar papan ----------------- */
{
  const s = createState();
  let langkah = 0, keluar = false;
  while (s.alive && langkah < 2000) {
    step(s);
    langkah++;
    if (s.snake.some(p => p.x<0||p.y<0||p.x>=COLS||p.y>=ROWS)) { keluar = true; break; }
  }
  cek('tidak ada petak ular di luar papan sepanjang permainan', !keluar, `(${langkah} langkah)`);
  cek('tidak ada petak ganda di badan ular', new Set(s.snake.map(p=>`${p.x},${p.y}`)).size === s.snake.length);
}

console.log(gagal === 0 ? '\nSEMUA UJI SNAKE LULUS' : `\n${gagal} UJI GAGAL`);
process.exit(gagal === 0 ? 0 : 1);
