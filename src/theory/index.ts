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

export { diatonicTriads, triadsForNumbers } from './diatonic';

export { pentatonicNotes } from './pentatonic';

export {
  BOARD_FRETS,
  boxWindow,
  cellKey,
  diagonalArrow,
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
  shapesForRoot,
  solveStrip,
  stepPosition,
} from './caged';
export type { CagedShape, DrawnGrip, Grip, GripChoice, GripTone } from './caged';

export type { DiatonicTriad, Pentatonic, TriadQuality } from './types';
