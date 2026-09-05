export {
  LETTERS,
  LETTER_PITCH_CLASS,
  formatNote,
  interval,
  letterAt,
  parseNote,
  pitchClass,
  spellNote,
  transpose,
} from './notes';
export type { Letter, Note } from './notes';

export { MAJOR_KEYS, majorScale, relativeMinor } from './keys';

export { diatonicTriads } from './diatonic';

export { pentatonicNotes } from './pentatonic';

export type { DiatonicTriad, KeyQuality, Pentatonic, TriadQuality } from './types';
