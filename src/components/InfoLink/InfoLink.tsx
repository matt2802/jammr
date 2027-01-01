import { TOPICS } from '../../content/topics';
import './InfoLink.css';

/** A small "i" that opens the Learn topic for whatever it sits beside. */
export function InfoLink({ topic }: { topic: string }) {
  // content/pages.ts has already checked that the entry exists.
  const { title } = TOPICS.find((t) => t.slug === topic)!;
  const name = `Learn about ${title}`;
  return (
    <a className="info-link" href={`#/learn/${topic}`} aria-label={name} title={name}>
      <span aria-hidden="true">i</span>
    </a>
  );
}
