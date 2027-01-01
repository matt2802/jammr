import { TOPICS } from './topics';
import type { TopicSlug } from './topics';

/** Links to every Learn topic, marking the one being read. */
export function TopicLinks({ current }: { current?: TopicSlug }) {
  return (
    <nav className="topic-links" aria-label="Learn topics">
      <ul>
        {TOPICS.map(({ slug, title }) => (
          <li key={slug}>
            <a href={`#/learn/${slug}`} aria-current={slug === current ? 'page' : undefined}>
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
