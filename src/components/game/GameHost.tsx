'use client';

import { Suspense, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useShell } from '@/components/shell/ShellContext';
import { GameStage } from './GameStage';
import { isReady } from '@/types/game';
import { findGame } from '@/games/registry';
import { lazyGames } from '@/games/lazy';

/**
 * Menjembatani halaman rute dengan komponen gamenya.
 *
 * Tugasnya tiga:
 *  1. Mendaftarkan meta game ke shell, lalu membersihkannya saat ditinggalkan
 *  2. Memuat komponen game secara malas lewat `load` dari registry
 *  3. Memasang `key={restartKey}`, sehingga tombol mulai ulang cukup
 *     me-remount komponen — React membuang seluruh state lamanya, tanpa
 *     game perlu menulis fungsi reset sendiri
 *
 *  Yang diterima hanyalah `id`, bukan seluruh entri registry. Alasannya:
 *  entri registry memuat fungsi `load`, dan fungsi tidak bisa dikirim dari
 *  Server Component ke Client Component. Jadi pencarian entrinya dilakukan
 *  di sisi klien.
 */
export function GameHost({ id }: { id: string }) {
  const { setMeta, meta, restartKey } = useShell();
  const entry = findGame(id);

  // Objek meta tanpa `load`, supaya identitasnya stabil antar render.
  const identity = useMemo(
    () =>
      entry && {
        id: entry.id,
        title: entry.title,
        tagline: entry.tagline,
        icon: entry.icon,
        accent: entry.accent,
        difficulty: entry.difficulty,
        tags: entry.tags,
      },
    [entry],
  );

  useEffect(() => {
    if (!identity) return;
    setMeta(identity);
    return () => setMeta(null);
  }, [identity, setMeta]);

  /*
   * Peringatan lint "Cannot create components during render" tidak berlaku
   * di sini: lazyGames dibangun sekali di tingkat modul, jadi komponen yang
   * diambil selalu objek yang sama antar render. Justru itu yang membuat
   * state game bertahan. Yang memulai ulang game hanya `restartKey`.
   */
  const LazyGame = entry ? lazyGames.get(entry.id) : undefined;

  if (!entry) {
    return (
      <div className="grid min-h-[min(70vh,640px)] place-items-center rounded-2xl border border-line bg-surface p-6 text-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Game tidak ditemukan</h2>
          <p className="mt-3 text-dim">Tidak ada game dengan id &ldquo;{id}&rdquo;.</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-text transition hover:opacity-90"
          >
            Kembali ke menu
          </Link>
        </div>
      </div>
    );
  }

  if (!isReady(entry) || !LazyGame) {
    return (
      <GameStage accent={entry.accent}>
        <div className="max-w-md text-center">
          <h2 className="text-2xl font-extrabold tracking-tight">{entry.title} belum tersedia</h2>
          <p className="mt-3 text-dim">
            Game ini masih dalam daftar rencana. Pilih game lain dulu, ya.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-text transition hover:opacity-90"
          >
            Lihat game lain
          </Link>
        </div>
      </GameStage>
    );
  }

  // Tunggu sampai meta terpasang, karena game memanggil useGame() yang
  // mengandalkan meta sudah ada di context.
  if (meta?.id !== entry.id) {
    return (
      <GameStage accent={entry.accent}>
        <p className="text-faint">Memuat…</p>
      </GameStage>
    );
  }

  return (
    <GameStage accent={entry.accent}>
      <Suspense fallback={<p className="text-faint">Memuat…</p>}>
        {/* eslint-disable-next-line react-hooks/static-components */}
        <LazyGame key={restartKey} />
      </Suspense>
    </GameStage>
  );
}
