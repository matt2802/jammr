/**
 * Where a chord's root / 3rd / 5th land on the neck, and which of them fall inside the
 * key's pentatonic scale.
 *
 * Phase 5 lights these on the big board in the chord's colour. Tones inside the scale sit
 * on the pentatonic wash; tones outside it (e.g. the root of IV in a major key) are still
 * placed so the player can find them, just drawn faint.
 */

import { mod, pitchClass } from './notes';
import { pentatonicNotes } from './pentatonic';
import { BOARD_FRETS } from './fretboard';
import { OPEN_STRING_PC } from './tuning';
import type { DiatonicTriad, KeyQuality } from './types';

export type ChordToneRole = 'root' | 'third' | 'fifth';

/** Semitones above the root for each chord tone; the third depends on the triad quality. */
function toneOffsets(quality: DiatonicTriad['quality']): Record<ChordToneRole, number> {
  return { root: 0, third: quality === 'major' ? 4 : 3, fifth: 7 };
}

/** One placement of a chord tone on the neck. */
export interface ChordTonePosition {
  /** 1 = high E … 6 = low E (matches `<Fretboard>`). */
  string: number;
  /** 0 = open … `BOARD_FRETS`. */
  fret: number;
  pitchClass: number;
  role: ChordToneRole;
  /** The pitch class is one of the key's pentatonic notes. */
  inScale: boolean;
}

/** The chord's three tones as pitch classes, each tagged with its role. */
export function chordTonePitchClasses(
  chord: DiatonicTriad,
): { pitchClass: number; role: ChordToneRole }[] {
  const root = pitchClass(chord.root);
  const offsets = toneOffsets(chord.quality);
  return (['root', 'third', 'fifth'] as const).map((role) => ({
    pitchClass: mod(root + offsets[role], 12),
    role,
  }));
}

/**
 * Every fret on every string, 0–`BOARD_FRETS`, that sounds one of `chord`'s tones — with
 * `inScale` set when that pitch class is in `key` / `quality`'s pentatonic.
 */
export function chordToneNeckPositions(
  key: string,
  quality: KeyQuality,
  chord: DiatonicTriad,
): ChordTonePosition[] {
  const tones = chordTonePitchClasses(chord);
  const scalePcs = new Set(pentatonicNotes(key, quality).pitchClasses);
  const positions: ChordTonePosition[] = [];
  for (let string = 1; string <= 6; string++) {
    for (let fret = 0; fret <= BOARD_FRETS; fret++) {
      const pc = mod(OPEN_STRING_PC[string - 1] + fret, 12);
      const tone = tones.find((t) => t.pitchClass === pc);
      if (!tone) continue;
      positions.push({ string, fret, pitchClass: pc, role: tone.role, inScale: scalePcs.has(pc) });
    }
  }
  return positions;
}
