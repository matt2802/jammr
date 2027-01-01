import { triadsForNumbers } from '../theory';
import { chordName } from '../display';

/** The chords with these numbers in `tonic` major, written `C–G–Am–F`. */
export function chordsFor(tonic: string, numbers: readonly number[]): string {
  return triadsForNumbers(tonic, numbers).map(chordName).join('–');
}
