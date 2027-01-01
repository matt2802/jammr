import type { ComponentType } from 'react';
import { CagedDiagram } from './CagedDiagram';
import { KeyChordsTable } from './KeyChordsTable';
import { PentatonicDiagram } from './PentatonicDiagram';
import { ProgressionTable } from './ProgressionTable';

/** What an entry can draw on a line of its own, by the name written between the braces. */
export const VISUALS: Record<string, ComponentType<{ tonic: string }>> = {
  'diagram key-chords': KeyChordsTable,
  'diagram caged-shapes': CagedDiagram,
  'diagram pentatonic-shapes': PentatonicDiagram,
  'progressions major': ({ tonic }) => <ProgressionTable tonic={tonic} feel="major" />,
  'progressions minor': ({ tonic }) => <ProgressionTable tonic={tonic} feel="minor" />,
};
