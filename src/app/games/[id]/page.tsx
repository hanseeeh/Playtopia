import type { Metadata } from 'next';
import { GameHost } from '@/components/game/GameHost';
import { findGame, games } from '@/games/registry';

/**
 * Static export tidak punya server saat permintaan datang, jadi semua
 * halaman harus sudah dibuat sewaktu build.
 *
 * Halaman dibuat untuk SELURUH game, termasuk yang masih berstatus
 * 'soon', supaya URL langsung ke game yang belum jadi tetap menampilkan
 * pesan yang ramah, bukan halaman 404.
 */
export function generateStaticParams() {
  return games.map((game) => ({ id: game.id }));
}

/** Hanya id yang sudah dibuat saat build yang dilayani. */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const game = findGame(id);

  return {
    title: game ? `${game.title} — Playtopia` : 'Playtopia',
    description: game?.tagline,
  };
}

export default async function GamePage({ params }: { params: Promise<{ id: string }> }) {
  // Sejak Next.js 15, params adalah Promise dan harus di-await.
  const { id } = await params;
  return <GameHost id={id} />;
}
