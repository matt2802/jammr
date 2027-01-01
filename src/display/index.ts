/**
 * How chords and keys are presented — colours, dots and written labels. Shared by the components
 * rather than owned by any one of them: the strip draws each chord in its slot colour, and
 * both the palette and the strip label chords.
 */

export { CHORD_COLORS, chordColor } from './chordColors';
export { chordNumeral, chordName } from './chordLabel';
export { gripDot } from './gripDot';
export { keyLabel } from './keyLabel';
export { SOLO_ROOT_COLOR } from './soloColors';
