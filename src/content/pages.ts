import homeText from '../../content/home.md?raw';
import labelsText from '../../content/labels.md?raw';
import { parsePage } from './parse';
import { TOPICS } from './topics';

const HOME_FIELDS = ['title', 'tagline', 'learn-heading'] as const;

const LABEL_FIELDS = [
  'lets-jam',
  'custom-jam',
  'back-to-jam',
  'jam-title',
  'key',
  'chords',
  'solo',
  'neck',
  'edit-chords',
  'add-chord',
  'no-chords',
  'no-chords-editing',
  'credit',
  'key-info',
  'chords-info',
  'solo-info',
] as const;

/** The named fields of a page, refusing any that is missing or that jammr doesn't use. */
export function pickFields<K extends string>(
  file: string,
  fields: Record<string, string>,
  names: readonly K[],
): Record<K, string> {
  const unknown = Object.keys(fields).find((name) => !(names as readonly string[]).includes(name));
  if (unknown !== undefined) {
    throw new Error(
      `${file}: "${unknown}" isn't a name jammr uses. Check its spelling. The names are ${names.join(', ')}.`,
    );
  }
  for (const name of names) {
    if (!fields[name]) {
      throw new Error(`${file}: add a line like "${name}: your words" between the "---" lines.`);
    }
  }
  return fields as Record<K, string>;
}

/** The labels ending "-info" say which entry an "i" link opens, so each has to name one. */
export function checkInfoLabels(labels: Record<string, string>, slugs: readonly string[]): void {
  for (const [name, slug] of Object.entries(labels)) {
    if (name.endsWith('-info') && !slugs.includes(slug)) {
      throw new Error(
        `content/labels.md: "${name}" opens content/learn/${slug}.md, which doesn't exist. Change it to the file name of an entry, without ".md".`,
      );
    }
  }
}

const home = parsePage('content/home.md', homeText);

export const HOME = {
  ...pickFields('content/home.md', home.fields, HOME_FIELDS),
  body: home.body,
};

export const LABELS = pickFields(
  'content/labels.md',
  parsePage('content/labels.md', labelsText).fields,
  LABEL_FIELDS,
);

checkInfoLabels(
  LABELS,
  TOPICS.map((topic) => topic.slug),
);
