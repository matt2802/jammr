import { marked } from 'marked';
import type { Token } from 'marked';
import { TOPICS } from '../content/topics';
import { fill } from './fill';
import { VISUALS } from './visuals';

/** A line holding only a visual, like `{{diagram caged-shapes}}`. */
const VISUAL_LINE = new RegExp(
  `^[ \\t]*\\{\\{[ \\t]*(${Object.keys(VISUALS).join('|')})[ \\t]*\\}\\}[ \\t]*$`,
  'm',
);

/** The address in the app for a link as written: an entry's file name, or a page's address. */
function addressOf(href: string): string | undefined {
  if (href === '#/' || href === '#/jam') return href;
  const file = href.replace(/^\.\//, '');
  const topic = TOPICS.find(({ slug }) => file === `${slug}.md` || file === `learn/${slug}.md`);
  return topic && `#/learn/${topic.slug}`;
}

/** Points links at their pages, and refuses what an entry can't hold. */
function checkToken(token: Token): void {
  const fail = (fix: string) => {
    throw new Error(`"${token.raw.trim()}" ${fix}`);
  };
  if (token.type === 'link') {
    const address = addressOf(token.href);
    if (!address) {
      fail(
        `doesn't link to a page in jammr. Link to an entry by its file name, like "[words](${TOPICS[0].slug}.md)", or to "#/" or "#/jam".`,
      );
    }
    token.href = address;
  }
  if (token.type === 'image') fail("is an image, which entries can't show. Delete it.");
  if (token.type === 'html') fail("is HTML, which entries can't use. Write it in Markdown.");
  if (token.type === 'heading' && token.depth === 1) {
    fail('is a page title, which the page already has. Start the heading with "##".');
  }
}

function toHtml(markdown: string): string {
  // Step by step rather than with marked.parse(), which adds its own advice to error messages.
  const tokens = marked.lexer(markdown);
  marked.walkTokens(tokens, checkToken);
  return marked.parser(tokens);
}

/** Text from `content/`, with its placeholders filled for `tonic` and its visuals drawn. */
export function Markdown({ text, tonic }: { text: string; tonic: string }) {
  // Splitting on the captured name leaves text at even places and visuals at odd ones.
  return (
    <>
      {text.split(VISUAL_LINE).map((part, i) => {
        if (i % 2 === 1) {
          const Visual = VISUALS[part];
          return <Visual key={i} tonic={tonic} />;
        }
        if (!part.trim()) return null;
        // Safe to set as HTML: the text is this repo's own, never a visitor's.
        return <div key={i} dangerouslySetInnerHTML={{ __html: toHtml(fill(part, tonic)) }} />;
      })}
    </>
  );
}
