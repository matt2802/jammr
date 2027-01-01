import { SiteHeader } from '../../components/SiteHeader';
import { JamButtons } from '../../components/JamButtons';
import { TopicLinks } from '../../learn/TopicLinks';
import { useSession } from '../../session';
import './HomePage.css';

/** What jammr is, how to use it, the way back to a jam in progress, and the Learn topics. */
export function HomePage() {
  const { session } = useSession();

  return (
    <div data-testid="home-page">
      <SiteHeader />
      <main className="home-page">
        <h1 tabIndex={-1}>jammr</h1>
        <p className="home-page__lead">A practice map for jamming with a looper pedal.</p>
        <ol>
          <li>Get a progression and record it on your looper.</li>
          <li>Move the chord shapes along the neck and layer a second part.</li>
          <li>Solo over the top using the shaded areas.</li>
        </ol>
        <div className="home-page__actions">
          <JamButtons />
        </div>
        {session.started && (
          <p>
            <a data-testid="back-to-jam" href="#/jam">
              Back to jam
            </a>
          </p>
        )}
        <h2>Learn</h2>
        <TopicLinks />
      </main>
    </div>
  );
}
