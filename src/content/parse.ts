/**
 * Readers for the Markdown in `content/`. It is edited by hand, so every error names the file
 * and says what to fix.
 */

export interface Progression {
  /** Scale-degree numbers, counted from the major key. */
  numbers: readonly number[];
  feel: 'major' | 'minor';
  song?: string;
}

const LINE_BREAK = /\r?\n/;

/** A page's `name: value` fields, set between two `---` lines, and the text below them. */
export function parsePage(
  file: string,
  text: string,
): { fields: Record<string, string>; body: string } {
  const lines = text.split(LINE_BREAK);
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  if (lines[0].trim() !== '---' || end === -1) {
    throw new Error(`${file}: start the file with a line "---", the fields, then another "---".`);
  }
  const fields: Record<string, string> = {};
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue;
    const colon = line.indexOf(':');
    if (colon === -1) {
      throw new Error(`${file}: "${line}" between the "---" lines needs to read "name: value".`);
    }
    const value = line.slice(colon + 1).trim();
    fields[line.slice(0, colon).trim()] = value.replace(/^(["'])(.*)\1$/, '$2');
  }
  return {
    fields,
    body: lines
      .slice(end + 1)
      .join('\n')
      .trim(),
  };
}

/**
 * The lines starting with a bullet or dash under `## Major` or `## Minor`. Other lines are notes.
 * Any bullet counts, so a slip in typing one is reported rather than dropping the progression.
 */
export function parseProgressions(file: string, text: string): Progression[] {
  const progressions: Progression[] = [];
  const lineOf = new Map<string, number>();
  let feel: Progression['feel'] | undefined;

  text.split(LINE_BREAK).forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith('#')) {
      // Any other heading ends the section, so a misspelt one can't misfile what follows it.
      feel = /^##\s*(major|minor)$/i.exec(line)?.[1].toLowerCase() as typeof feel;
      return;
    }
    if (!/^[-*+•–—]/.test(line)) return;

    const fail = (fix: string): never => {
      throw new Error(`${file} line ${i + 1}: "${line}" ${fix}`);
    };
    if (!feel) {
      fail(
        'needs to be under a line reading "## Major" or "## Minor". Check the spelling of the heading above it.',
      );
    }

    const [list, ...rest] = line.slice(1).split(':');
    const words = list.trim().split(/\s+/);
    if (!words.every((word) => /^[1-6]$/.test(word))) {
      fail(
        'needs chord numbers from 1 to 6 with spaces between them, like "- 1 5 6 4: Song, Artist".',
      );
    }
    const earlier = lineOf.get(words.join(' '));
    if (earlier) fail(`repeats the progression on line ${earlier}. Delete one of them.`);
    lineOf.set(words.join(' '), i + 1);

    const song = rest.join(':').trim();
    progressions.push({ numbers: words.map(Number), feel: feel!, ...(song && { song }) });
  });

  if (progressions.length === 0) {
    throw new Error(
      `${file}: add at least one progression, like "- 1 5 6 4" under a line reading "## Major".`,
    );
  }
  return progressions;
}
