import text from '../../content/progressions.md?raw';
import { parseProgressions, type Progression } from './parse';

export const PROGRESSIONS: readonly Progression[] = parseProgressions(
  'content/progressions.md',
  text,
);
