/** The Learn wiki's topics, in the order they are listed. */

export type TopicSlug =
  'number-system' | 'progressions' | 'caged-shapes' | 'pentatonic-shapes' | 'looper-method';

export const TOPICS: readonly { slug: TopicSlug; title: string }[] = [
  { slug: 'number-system', title: 'The number system' },
  { slug: 'progressions', title: 'Progressions' },
  { slug: 'caged-shapes', title: 'CAGED shapes' },
  { slug: 'pentatonic-shapes', title: 'Pentatonic shapes' },
  { slug: 'looper-method', title: 'The looper method' },
];
