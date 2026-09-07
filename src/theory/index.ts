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

export { MAJOR_KEYS, MINOR_KEYS, majorScale, relativeMajor, relativeMinor, tonicFor } from './keys';

export { diatonicTriads } from './diatonic';

export { pentatonicNotes } from './pentatonic';

export {
  cagedTargets,
  defaultPosition,
  gripChoices,
  gripsForProgression,
  positionCount,
  solveStrip,
  stepPosition,
} from './caged';
export type { CagedShape, DrawnGrip, Grip, GripChoice, GripTone } from './caged';

export type { DiatonicTriad, KeyQuality, Pentatonic, TriadQuality } from './types';
