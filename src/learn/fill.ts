import { MAJOR_KEYS, boxWindow, relativeMinor, triadsForNumbers } from '../theory';
import { chordName, chordNumeral, keyLabel } from '../display';

const twoFretsUp = (key: string) => MAJOR_KEYS[(MAJOR_KEYS.indexOf(key) + 2) % MAJOR_KEYS.length];

const chords = (key: string, numbers: number[]) =>
  triadsForNumbers(key, numbers).map(chordName).join('–');

const frets = (key: string, shape: 1 | 4) => boxWindow(key, shape).join(' to ');

/** Which shape is lower on the neck depends on the key. */
const shapesLowToHigh = (key: string) =>
  ([1, 4] as (1 | 4)[]).sort((a, b) => boxWindow(key, a)[0] - boxWindow(key, b)[0]);

/** Placeholders written as a name alone, like `{{key}}`. */
const NAMES: Record<string, (key: string) => string | number> = {
  key: keyLabel,
  major: (key) => key,
  minor: (key) => `${relativeMinor(key)}m`,
  'minor-root': relativeMinor,
  'key-up': (key) => keyLabel(twoFretsUp(key)),
  'shape1-frets': (key) => frets(key, 1),
  'shape4-frets': (key) => frets(key, 4),
  'lower-shape': (key) => shapesLowToHigh(key)[0],
  'upper-shape': (key) => shapesLowToHigh(key)[1],
  // The lower shape's diagonal always tops out here, on the high E string.
  'upper-fret': (key) => boxWindow(key, shapesLowToHigh(key)[1])[0],
};

/** Placeholders followed by chord numbers, like `{{chords 1 5 6 4}}`. */
const WITH_NUMBERS: Record<string, (key: string, numbers: number[]) => string> = {
  chords,
  'chords-up': (key, numbers) => chords(twoFretsUp(key), numbers),
  numbers: (key, numbers) => triadsForNumbers(key, numbers).map(chordNumeral).join('–'),
};

/** `text` with each `{{placeholder}}` replaced by what it stands for in `key`. */
export function fill(text: string, key: string): string {
  // The second half catches a placeholder that is never closed.
  return text.replace(/\{\{(.*?)\}\}|\{\{/g, (placeholder, inside: string = '') => {
    const [name, ...numbers] = inside.trim().split(/\s+/);
    if (numbers.length === 0 && name in NAMES) return String(NAMES[name](key));
    if (name in WITH_NUMBERS) {
      if (numbers.length > 0 && numbers.every((number) => /^[1-6]$/.test(number))) {
        return WITH_NUMBERS[name](key, numbers.map(Number));
      }
      throw new Error(
        `"${placeholder}" needs chord numbers from 1 to 6 with spaces between them, like "{{${name} 1 5 6 4}}".`,
      );
    }
    throw new Error(
      `"${placeholder}" isn't something jammr can fill in. Check its spelling and its "{{" and "}}". A diagram or table needs to be on its own line.`,
    );
  });
}
