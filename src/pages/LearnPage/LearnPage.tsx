import { SiteHeader } from '../../components/SiteHeader';
import { TOPICS } from '../../content/topics';
import { Markdown } from '../../learn/Markdown';
import { TopicLinks } from '../../learn/TopicLinks';
import { useSession } from '../../session';
import './LearnPage.css';

/** One Learn topic, with its examples in the current key. Unknown topics show the first. */
export function LearnPage({ topic }: { topic: string }) {
  const { session } = useSession();
  const { slug, title, body } = TOPICS.find((t) => t.slug === topic) ?? TOPICS[0];

  return (
    <div data-testid="learn-page">
      <SiteHeader>
        {session.started && (
          <a className="learn-page__back" data-testid="back-to-jam" href="#/jam">
            Back to jam
          </a>
        )}
      </SiteHeader>
      <main className="learn-page">
        <TopicLinks current={slug} />
        <h1 tabIndex={-1}>{title}</h1>
        <div className="learn-page__content" data-testid="topic-text">
          <Markdown text={body} tonic={session.key} />
        </div>
        <p className="learn-page__credit">
          Based on Dustin Hofsess’s approach, in jammr’s own words.
        </p>
      </main>
    </div>
  );
}
