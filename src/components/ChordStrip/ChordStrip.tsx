import { useId } from 'react';
import type { ReactNode } from 'react';
import { Fretboard } from '../Fretboard';
import type { FretPosition } from '../Fretboard';
import { gripsForProgression, pitchClass, positionCount, solveStrip } from '../../theory';
import type { GripTone } from '../../theory';
import { useSession } from '../../session';
import { chordColor, chordName, chordNumeral } from '../../display';
import './ChordStrip.css';

/** Draw a grip tone: its chord-tone number is the dot label, and roots get the root style. */
function toDot({ string, fret, degree }: GripTone): FretPosition {
  return { string, fret, label: degree, variant: degree === '1' ? 'root' : 'dot' };
}

interface Props {
  /** Extra controls for the heading row. */
  actions?: ReactNode;
  /** Shown between the heading row and the chords. */
  children?: ReactNode;
}

/**
 * The Chords section: a horizontal row of labelled mini fretboards, one full CAGED grip per
 * chord. A global step slides the whole set along the neck; a per-chord nudge bumps one
 * grip on its own. Reordering and removing are offered while the session is being edited.
 */
export function ChordStrip({ actions, children }: Props) {
  const { session, dispatch } = useSession();
  const { progression, key, cagedPositionIndex, perChordShapeOverrides, editing } = session;

  const headingId = useId();
  const empty = progression.length === 0;
  const keyPc = pitchClass(key);
  // One solve per chord: the grip on screen plus the candidate list the nudges move over.
  const choices = gripsForProgression(
    progression,
    keyPc,
    cagedPositionIndex,
    perChordShapeOverrides,
  );
  const ladderTop = positionCount(keyPc) - 1;
  // Lay the strip out: mandatory tones always shown, one shared window where possible.
  const drawn = solveStrip(choices.map((c) => c.grip));

  const neckControls = (
    <div className="chord-strip__global" role="group" aria-label="Move all grips along the neck">
      <span className="chord-strip__global-label">Neck</span>
      <button
        type="button"
        data-testid="global-up"
        aria-label="All grips up the neck"
        title="All grips up the neck"
        disabled={cagedPositionIndex >= ladderTop}
        onClick={() => dispatch({ type: 'stepPosition', delta: 1 })}
      >
        ▲
      </button>
      <button
        type="button"
        data-testid="global-down"
        aria-label="All grips down the neck"
        title="All grips down the neck"
        disabled={cagedPositionIndex <= 0}
        onClick={() => dispatch({ type: 'stepPosition', delta: -1 })}
      >
        ▼
      </button>
    </div>
  );

  const strip = (
    <div className="chord-strip" data-testid="chord-strip">
      <ol className="chord-strip__row">
        {progression.map((chord, slot) => {
          const { grip, candidates, index } = choices[slot];
          const color = chordColor(slot);
          const { window: frame, positions } = drawn[slot];
          return (
            <li
              key={slot}
              className="chord-strip__item"
              data-testid="chord-strip-item"
              data-base-fret={grip.baseFret}
              data-shape={grip.shape}
            >
              <div className="chord-strip__head">
                <span
                  className="chord-strip__label"
                  data-testid="chord-label"
                  style={{ backgroundColor: color }}
                >
                  {chordNumeral(chord)}
                </span>
                <span className="chord-strip__name" data-testid="chord-name">
                  {chordName(chord)}
                </span>
                <span className="chord-strip__shape">{grip.shape}-shape</span>
              </div>

              <div className="chord-strip__board">
                <Fretboard fretWindow={frame} color={color} positions={positions.map(toDot)} />
              </div>

              <div className="chord-strip__controls">
                {editing && (
                  <button
                    type="button"
                    data-testid="move-left"
                    aria-label="Move chord earlier"
                    title="Move chord earlier"
                    disabled={slot === 0}
                    onClick={() => dispatch({ type: 'moveChord', slot, delta: -1 })}
                  >
                    ◀
                  </button>
                )}
                <button
                  type="button"
                  data-testid="nudge-down"
                  aria-label="This grip down the neck"
                  title="This grip down the neck"
                  disabled={index <= 0}
                  onClick={() => dispatch({ type: 'nudgeChord', slot, delta: -1 })}
                >
                  ▽
                </button>
                <button
                  type="button"
                  data-testid="nudge-up"
                  aria-label="This grip up the neck"
                  title="This grip up the neck"
                  disabled={index >= candidates.length - 1}
                  onClick={() => dispatch({ type: 'nudgeChord', slot, delta: 1 })}
                >
                  △
                </button>
                {editing && (
                  <button
                    type="button"
                    data-testid="move-right"
                    aria-label="Move chord later"
                    title="Move chord later"
                    disabled={slot === progression.length - 1}
                    onClick={() => dispatch({ type: 'moveChord', slot, delta: 1 })}
                  >
                    ▶
                  </button>
                )}
                {editing && (
                  <button
                    type="button"
                    className="is-remove"
                    data-testid="remove-chord"
                    aria-label="Remove chord"
                    title="Remove chord"
                    onClick={() => dispatch({ type: 'removeChord', slot })}
                  >
                    ✕
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <section aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>Chords</h2>
        {actions}
        {!empty && neckControls}
      </div>
      {children}
      {empty ? (
        <p className="chord-strip__empty" data-testid="chord-strip-empty">
          {editing ? 'Add chords with the picker above.' : 'Press Edit chords to add some.'}
        </p>
      ) : (
        strip
      )}
    </section>
  );
}
