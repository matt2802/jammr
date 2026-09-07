import type { DiatonicTriad } from '../theory';
import type { LabelStyle } from '../session';

const QUALITY_SUFFIX: Record<DiatonicTriad['quality'], string> = {
  major: '',
  minor: 'm',
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

/**
 * A chord's scale degree as a Roman numeral, cased by quality: `I` for major, `vi` for
 * minor.
 */
function romanNumeral({ number, quality }: DiatonicTriad): string {
  const base = ROMAN[number - 1];
  return quality === 'major' ? base : base.toLowerCase();
}

/** A chord's label for the current toggle: `C` / `Am`, or its Roman numeral. */
export function chordLabel(chord: DiatonicTriad, style: LabelStyle): string {
  return style === 'name' ? chord.root + QUALITY_SUFFIX[chord.quality] : romanNumeral(chord);
}
