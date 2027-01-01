import type { ComponentType } from 'react';
import { SiteHeader } from '../../components/SiteHeader';
import { CagedShapes } from '../../learn/CagedShapes';
import { LooperMethod } from '../../learn/LooperMethod';
import { NumberSystem } from '../../learn/NumberSystem';
import { PentatonicShapes } from '../../learn/PentatonicShapes';
import { TopicLinks } from '../../learn/TopicLinks';
import { TOPICS } from '../../learn/topics';
import type { TopicSlug } from '../../learn/topics';
import { useSession } from '../../session';
import './LearnPage.css';

const CONTENT: Record<TopicSlug, ComponentType<{ tonic: string }>> = {
  'number-system': NumberSystem,
  'caged-shapes': CagedShapes,
  'pentatonic-shapes': PentatonicShapes,
  'looper-method': LooperMethod,
};

/** One Learn topic, with its examples in the current key. Unknown topics show the first. */
export function LearnPage({ topic }: { topic: string }) {
  const { session } = useSession();
  const { slug, title } = TOPICS.find((t) => t.slug === topic) ?? TOPICS[0];
  const Content = CONTENT[slug];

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
        <div className="learn-page__content">
          <Content tonic={session.key} />
        </div>
        {/* A new tab, because leaving the app would lose the jam. */}
        <p className="learn-page__credit">
          Based on Dustin Hofsess’s approach, in jammr’s own words. Read{' '}
          <a
            href="https://www.dustinhofsess.com/newsletter-archive/volume4"
            target="_blank"
            rel="noreferrer"
          >
            their newsletter, volume 4 (opens in a new tab)
          </a>
          .
        </p>
      </main>
    </div>
  );
}
