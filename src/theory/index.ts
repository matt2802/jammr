export { interval, pitchClass } from './notes';

export { MAJOR_KEYS, relativeMinor } from './keys';

export { diatonicTriads, triadsForNumbers } from './diatonic';

export { BOARD_FRETS, boxWindow, cellKey, diagonalExtension, landmarkBox } from './fretboard';
export type { BoardTone } from './fretboard';

export {
  defaultPosition,
  gripChoices,
  gripsForProgression,
  positionCount,
  shapesForRoot,
  solveStrip,
  stepPosition,
} from './caged';
export type { GripTone } from './caged';

export type { DiatonicTriad } from './types';
