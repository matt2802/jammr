import { useEffect } from 'react';
import { SiteHeader } from '../../components/SiteHeader';
import { JamButtons } from '../../components/JamButtons';
import { KeyPicker } from '../../components/KeyPicker';
import { ChordPalette } from '../../components/ChordPalette';
import { ChordStrip } from '../../components/ChordStrip';
import { PentatonicBoard } from '../../components/PentatonicBoard';
import { randomJam, useSession } from '../../session';
import { keyLabel } from '../../display';
import './JamPage.css';

/** The jam: its key, a CAGED grip for each chord, and the solo board underneath. */
export function JamPage() {
  const { session, dispatch } = useSession();
  const { key, started, editing } = session;

  // Arriving straight at the jam address, such as by reloading, gets a ready-made jam.
  useEffect(() => {
    if (!started) dispatch({ type: 'startJam', jam: randomJam(null) });
  }, [started, dispatch]);

  return (
    <div data-testid="jam-page">
      <SiteHeader>
        <JamButtons />
        {started && (
          <div className="jam-page__key">
            <KeyPicker />
          </div>
        )}
      </SiteHeader>
      {/* Nothing of the jam is painted until there is one to show. */}
      {started && (
        <main>
          <h1 className="jam-page__title">Jam in {keyLabel(key)}</h1>
          <ChordStrip
            actions={
              <button
                type="button"
                data-testid="edit-chords"
                aria-pressed={editing}
                onClick={() => dispatch({ type: 'setEditing', editing: !editing })}
              >
                Edit chords
              </button>
            }
          >
            {editing && <ChordPalette />}
          </ChordStrip>
          <PentatonicBoard />
        </main>
      )}
    </div>
  );
}
