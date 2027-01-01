import { useEffect } from 'react';
import { SiteHeader } from '../../components/SiteHeader';
import { JamButtons } from '../../components/JamButtons';
import { InfoLink } from '../../components/InfoLink';
import { KeyPicker } from '../../components/KeyPicker';
import { ChordPalette } from '../../components/ChordPalette';
import { ChordStrip } from '../../components/ChordStrip';
import { SoloNeck } from '../../components/SoloNeck';
import { randomJam, useSession } from '../../session';
import { LABELS } from '../../content/pages';
import { fill } from '../../learn/fill';
import { usePageTitle } from '../usePageTitle';
import './JamPage.css';

/** The jam: its key, a CAGED grip for each chord, and the solo neck underneath. */
export function JamPage() {
  const { session, dispatch } = useSession();
  const { key, started, editing } = session;
  const title = fill(LABELS['jam-title'], key);
  usePageTitle(started ? title : undefined);

  // Arriving straight at the jam address, such as by reloading, gets a ready-made jam.
  useEffect(() => {
    if (!started) dispatch({ type: 'startJam', jam: randomJam(null) });
  }, [started, dispatch]);

  return (
    <div className="jam-page" data-testid="jam-page">
      <SiteHeader>
        <JamButtons />
        {started && (
          <div className="jam-page__key">
            <KeyPicker />
            <InfoLink topic={LABELS['key-info']} />
          </div>
        )}
      </SiteHeader>
      {/* Nothing of the jam is painted until there is one to show. */}
      {started && (
        <main className="jam-page__content">
          <h1 className="jam-page__title" tabIndex={-1}>
            {title}
          </h1>
          <ChordStrip
            actions={
              <button
                type="button"
                data-testid="edit-chords"
                aria-pressed={editing}
                onClick={() => dispatch({ type: 'setEditing', editing: !editing })}
              >
                {LABELS['edit-chords']}
              </button>
            }
          >
            {editing && <ChordPalette />}
          </ChordStrip>
          <SoloNeck />
        </main>
      )}
    </div>
  );
}
