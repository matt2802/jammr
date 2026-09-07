/**
 * The fixed chord palette, assigned by progression slot (1st chord = colour A, 2nd = B,
 * …). Each chord's colour is reused later for its pentatonic highlight on the big board,
 * so this lives at the app root rather than inside `<ChordStrip>`.
 *
 * All eight are dark enough for the white chord-tone digits drawn on the grip dots.
 */
export const CHORD_COLORS: readonly string[] = [
  '#2b6cb0', // blue
  '#c05621', // orange
  '#2f855a', // green
  '#9b2c6f', // pink
  '#6b46c1', // purple
  '#975a16', // amber
  '#285e61', // teal
  '#c53030', // red
];

/** The colour for a progression slot, wrapping if the progression is longer than the palette. */
export function chordColor(slot: number): string {
  return CHORD_COLORS[slot % CHORD_COLORS.length];
}
