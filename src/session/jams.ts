/** The ready-made jams: every progression in every jam key. */

import { PROGRESSIONS } from '../content/progressions';
import type { Jam } from './types';

export const JAM_KEYS: readonly string[] = ['C', 'G', 'D', 'A', 'E'];

const JAMS: readonly Jam[] = JAM_KEYS.flatMap((key) =>
  PROGRESSIONS.map(({ numbers }) => ({ key, numbers })),
);

function isSameJam(a: Jam, b: Jam): boolean {
  return a.key === b.key && a.numbers.join() === b.numbers.join();
}

/** A ready-made jam other than `current`. `random` returns a number in [0, 1). */
export function randomJam(current: Jam | null, random: () => number = Math.random): Jam {
  const choices = current ? JAMS.filter((jam) => !isSameJam(jam, current)) : JAMS;
  return choices[Math.floor(random() * choices.length)];
}
