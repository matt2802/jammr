import { SiteHeader } from '../../components/SiteHeader';
import { JamButtons } from '../../components/JamButtons';
import { HOME, LABELS } from '../../content/pages';
import { Markdown } from '../../learn/Markdown';
import { TopicLinks } from '../../learn/TopicLinks';
import { useSession } from '../../session';
import { usePageTitle } from '../usePageTitle';
import './HomePage.css';

/** What jammr is, how to use it, the way back to a jam in progress, and the Learn topics. */
export function HomePage() {
  const { session } = useSession();
  usePageTitle();

  return (
    <div data-testid="home-page">
      <SiteHeader />
      <main className="home-page">
        <h1 tabIndex={-1}>{HOME.title}</h1>
        <p className="home-page__lead">{HOME.tagline}</p>
        <Markdown text={HOME.body} tonic={session.key} />
        <div className="home-page__actions">
          <JamButtons />
        </div>
        {session.started && (
          <p>
            <a data-testid="back-to-jam" href="#/jam">
              {LABELS['back-to-jam']}
            </a>
          </p>
        )}
        <h2>{HOME['learn-heading']}</h2>
        <TopicLinks />
      </main>
    </div>
  );
}
