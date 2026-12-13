'use client';

import { useMemo } from 'react';
import { useShell } from '@/components/Shell';
import { createStorage } from '@/lib/storage';
import { sfx } from '@/lib/sound';

export function useGame() {
  const shell = useShell();
  const id = shell.game?.id ?? '';
  const storage = useMemo(() => createStorage(id), [id]);

  return { ...shell, storage, sfx };
}
