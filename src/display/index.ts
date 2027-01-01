/**
 * How a chord is presented — its colour and its written label. Shared by the components
 * rather than owned by any one of them: the strip draws each chord in its slot colour, and
 * both the palette and the strip label chords.
 */

export { CHORD_COLORS, chordColor } from './chordColors';
export { chordNumeral, chordName } from './chordLabel';
