import { TOPICS } from '../../content/topics';
import './InfoLink.css';

/** A small "i" that opens the Learn topic for whatever it sits beside. */
export function InfoLink({ topic }: { topic: string }) {
  const entry = TOPICS.find((t) => t.slug === topic);
  if (!entry) {
    throw new Error(
      `An info link opens content/learn/${topic}.md, which doesn't exist. Put that file back, or point the link at another entry.`,
    );
  }
  const name = `Learn about ${entry.title}`;
  return (
    <a className="info-link" href={`#/learn/${topic}`} aria-label={name} title={name}>
      <span aria-hidden="true">i</span>
    </a>
  );
}
