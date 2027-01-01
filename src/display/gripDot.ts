import type { FretPosition } from '../components/Fretboard';
import type { GripTone } from '../theory';

/** Draw a grip tone: its chord-tone number is the dot label, and roots get the root style. */
export function gripDot({ string, fret, degree }: GripTone): FretPosition {
  return { string, fret, label: degree, variant: degree === '1' ? 'root' : 'dot' };
}
