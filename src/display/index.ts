/**
 * How a chord is presented — its colour and its written label. Shared by the components
 * rather than owned by any one of them: a chord's slot colour is reused for its
 * pentatonic highlight on the big board, and both the palette and the strip label chords.
 */

export { CHORD_COLORS, chordColor } from './chordColors';
export { chordNumeral, chordName } from './chordLabel';
