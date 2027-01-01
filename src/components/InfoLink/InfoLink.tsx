import { TOPICS } from '../../learn/topics';
import type { TopicSlug } from '../../learn/topics';
import './InfoLink.css';

/** A small "i" that opens the Learn topic for whatever it sits beside. */
export function InfoLink({ topic }: { topic: TopicSlug }) {
  const name = `Learn about ${TOPICS.find((t) => t.slug === topic)!.title}`;
  return (
    <a className="info-link" href={`#/learn/${topic}`} aria-label={name} title={name}>
      <span aria-hidden="true">i</span>
    </a>
  );
}
