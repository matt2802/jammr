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

export { parseChord, parseProgression } from './parseChord';
export type { ChordQuality, ParsedChord } from './parseChord';

export { inferKey, resolveProgression } from './inferKey';
export type { KeyCandidate } from './inferKey';

export { pentatonicNotes } from './pentatonic';

export { chordToneNeckPositions, chordTonePitchClasses } from './chordTones';
export type { ChordTonePosition, ChordToneRole } from './chordTones';

export {
  BOARD_FRETS,
  boxWindow,
  cellKey,
  diagonalExtension,
  landmarkBox,
  pentatonicBoard,
} from './fretboard';
export type { BoardTone } from './fretboard';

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

export type { DiatonicTriad, KeyQuality, Pentatonic, TriadQuality, UnplacedTriad } from './types';
