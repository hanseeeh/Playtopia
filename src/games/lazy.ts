'use client';

import { lazy, type ComponentType } from 'react';
import { games } from './registry';
import { isReady } from '@/types/game';

/**
 * Komponen game yang dimuat saat dibutuhkan.
 *
 * Dibuat sekali di tingkat modul, bukan di dalam komponen. Memanggil
 * lazy() saat render akan menghasilkan komponen baru tiap render, dan
 * React memperlakukannya sebagai komponen yang berbeda — gamenya akan
 * dibongkar lalu dipasang ulang, sehingga seluruh isinya hilang.
 *
 * lazy() sendiri belum mengunduh apa pun. Kode sebuah game baru diambil
 * ketika komponennya benar-benar dirender.
 */
export const lazyGames: ReadonlyMap<string, ComponentType> = new Map(
  games.filter(isReady).map((game) => [game.id, lazy(game.load)]),
);
