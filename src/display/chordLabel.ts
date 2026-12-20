import type { DiatonicTriad } from '../theory';

const QUALITY_SUFFIX: Record<DiatonicTriad['quality'], string> = {
  major: '',
  minor: 'm',
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

/**
 * A chord's scale degree as a Roman numeral, cased by quality: `I` for major, `vi` for
 * minor.
 */
export function chordNumeral({ number, quality }: DiatonicTriad): string {
  const base = ROMAN[number - 1];
  return quality === 'major' ? base : base.toLowerCase();
}

/** A chord's name: `C` / `Am`. */
export function chordName(chord: DiatonicTriad): string {
  return chord.root + QUALITY_SUFFIX[chord.quality];
}
