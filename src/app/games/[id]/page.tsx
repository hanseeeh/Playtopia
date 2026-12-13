import type { Metadata } from 'next';
import { GameHost } from '@/components/GameHost';
import { findGame, games } from '@/games/registry';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return games.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = findGame((await params).id)!;
  return { title: `${game.title} — Playtopia`, description: game.tagline };
}

export default async function GamePage({ params }: Props) {
  return <GameHost id={(await params).id} />;
}
