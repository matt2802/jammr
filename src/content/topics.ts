import { parsePage } from './parse';

/** An entry in the Learn wiki: one file in `content/learn/`. */
export interface Topic {
  /** The file's name without `.md`, which is also its address. */
  slug: string;
  title: string;
  order: number;
  body: string;
}

/** The entries in these files (path to text), in the order they are listed. */
export function parseTopics(files: Record<string, string>): Topic[] {
  const topics = Object.entries(files).map(([path, text]) => {
    const name = path.slice(path.lastIndexOf('/') + 1);
    const file = `content/learn/${name}`;
    if (!/^[a-z0-9-]+\.md$/.test(name)) {
      throw new Error(
        `${file}: rename the file using only small letters, numbers and hyphens, then ".md", like "my-entry.md".`,
      );
    }
    const { fields, body } = parsePage(file, text);
    const { title, order } = fields;
    if (!title) {
      throw new Error(`${file}: add a line like "title: My entry" between the "---" lines.`);
    }
    if (!order || Number.isNaN(Number(order))) {
      throw new Error(
        `${file}: add a line like "order: 6" between the "---" lines, with a number for its place in the menu.`,
      );
    }
    return { slug: name.replace('.md', ''), title, order: Number(order), body };
  });
  if (topics.length === 0) throw new Error('content/learn: add at least one entry.');
  return topics.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

// Every file, so that one saved without ".md" is refused rather than left out.
export const TOPICS: readonly Topic[] = parseTopics(
  import.meta.glob<string>('../../content/learn/*', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
