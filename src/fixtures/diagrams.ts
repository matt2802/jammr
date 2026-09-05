import type { FretboardProps } from '../components/Fretboard';

/**
 * Sample diagrams to eyeball the <Fretboard> primitive (issue #1 acceptance).
 * Dots are labelled with chord-tone numbers (1 / 3 / 5, repeating), per spec §6's
 * working assumption; roots use `variant: 'root'`.
 */
export interface FixtureDiagram {
  title: string;
  description: string;
  props: FretboardProps;
}

export const fixtureDiagrams: FixtureDiagram[] = [
  {
    title: 'Open C major',
    description: 'The open-position C chord: X-3-2-0-1-0.',
    props: {
      fretWindow: [0, 3],
      positions: [
        { string: 5, fret: 3, label: '1', variant: 'root' },
        { string: 4, fret: 2, label: '3' },
        { string: 3, fret: 0, label: '5' },
        { string: 2, fret: 1, label: '1', variant: 'root' },
        { string: 1, fret: 0, label: '3' },
      ],
    },
  },
  {
    title: 'A-shape barre (C, 3rd fret)',
    description: 'C major played as an A-shape barre grip, root on the A string.',
    props: {
      fretWindow: [2, 7],
      positions: [
        { string: 5, fret: 3, label: '1', variant: 'root' },
        { string: 4, fret: 5, label: '5' },
        { string: 3, fret: 5, label: '1', variant: 'root' },
        { string: 2, fret: 5, label: '3' },
        { string: 1, fret: 3, label: '5' },
      ],
    },
  },
  {
    title: 'Minor pentatonic box 1 (A minor, 5th fret)',
    description: 'Landmark box 1 of the A minor pentatonic scale.',
    props: {
      fretWindow: [4, 9],
      positions: [
        { string: 6, fret: 5, label: '1', variant: 'root' },
        { string: 6, fret: 8, label: 'b3' },
        { string: 5, fret: 5, label: '4' },
        { string: 5, fret: 7, label: '5' },
        { string: 4, fret: 5, label: 'b7' },
        { string: 4, fret: 7, label: '1', variant: 'root' },
        { string: 3, fret: 5, label: 'b3' },
        { string: 3, fret: 7, label: '4' },
        { string: 2, fret: 5, label: '5' },
        { string: 2, fret: 8, label: 'b7' },
        { string: 1, fret: 5, label: '1', variant: 'root' },
        { string: 1, fret: 8, label: 'b3' },
      ],
    },
  },
];
