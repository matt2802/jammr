import { useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { LABELS } from '../../content/pages';
import { describeFrets, Fretboard } from '../Fretboard';
import { InfoLink } from '../InfoLink';
import { gripsForProgression, pitchClass, positionCount, solveStrip } from '../../theory';
import { useSession } from '../../session';
import { chordColor, chordName, chordNumeral, gripDot } from '../../display';
import './ChordStrip.css';

/** Selects one button on the card in `slot`. */
function cardButton(slot: number, testId: string): string {
  return `[data-testid="chord-strip-item"]:nth-child(${slot + 1}) [data-testid="${testId}"]`;
}

interface Props {
  /** Extra controls for the heading row. */
  actions?: ReactNode;
  /** Shown between the heading row and the chords. */
  children?: ReactNode;
}

/**
 * The Chords section: a grid of labelled mini fretboards, one full CAGED grip per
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

  // Cards are keyed by slot, so after a move or a removal the focused button would act on a
  // different chord. The click says where focus belongs once the cards have been redrawn.
  const sectionRef = useRef<HTMLElement>(null);
  const focusNext = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!focusNext.current) return;
    sectionRef.current?.querySelector<HTMLElement>(focusNext.current)?.focus();
    focusNext.current = null;
  }, [progression]);

  function moveChord(slot: number, delta: 1 | -1) {
    const to = slot + delta;
    // At either end the button pressed is disabled, so the way back takes the focus.
    const atEnd = to === (delta < 0 ? 0 : progression.length - 1);
    focusNext.current = cardButton(to, delta < 0 !== atEnd ? 'move-left' : 'move-right');
    dispatch({ type: 'moveChord', slot, delta });
  }

  function removeChord(slot: number) {
    const left = progression.length - 1;
    focusNext.current = left
      ? cardButton(Math.min(slot, left - 1), 'remove-chord')
      : '[data-testid="edit-chords"]';
    dispatch({ type: 'removeChord', slot });
  }

  const neckControls = (
    <div className="chord-strip__global" role="group" aria-label="Move all grips along the neck">
      <span className="chord-strip__global-label">{LABELS.neck}</span>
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
          // Tells one card's buttons from another's, even when both hold the same chord.
          const card = `chord ${slot + 1}, ${chordName(chord)}`;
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
                <Fretboard
                  fretWindow={frame}
                  color={color}
                  positions={positions.map(gripDot)}
                  label={`${chordName(chord)}, ${grip.shape}-shape, ${describeFrets(frame)}`}
                />
              </div>

              <div className="chord-strip__controls">
                {editing && (
                  <button
                    type="button"
                    data-testid="move-left"
                    aria-label={`Move ${card}, earlier`}
                    title="Move chord earlier"
                    disabled={slot === 0}
                    onClick={() => moveChord(slot, -1)}
                  >
                    ◀
                  </button>
                )}
                <button
                  type="button"
                  data-testid="nudge-down"
                  aria-label={`Grip down the neck for ${card}`}
                  title="This grip down the neck"
                  disabled={index <= 0}
                  onClick={() => dispatch({ type: 'nudgeChord', slot, delta: -1 })}
                >
                  ▽
                </button>
                <button
                  type="button"
                  data-testid="nudge-up"
                  aria-label={`Grip up the neck for ${card}`}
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
                    aria-label={`Move ${card}, later`}
                    title="Move chord later"
                    disabled={slot === progression.length - 1}
                    onClick={() => moveChord(slot, 1)}
                  >
                    ▶
                  </button>
                )}
                {editing && (
                  <button
                    type="button"
                    className="is-remove"
                    data-testid="remove-chord"
                    aria-label={`Remove ${card}`}
                    title="Remove chord"
                    onClick={() => removeChord(slot)}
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
    <section ref={sectionRef} aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>{LABELS.chords}</h2>
        <InfoLink topic={LABELS['chords-info']} />
        {actions}
        {!empty && neckControls}
      </div>
      {children}
      {empty ? (
        <p className="chord-strip__empty" data-testid="chord-strip-empty">
          {editing ? LABELS['no-chords-editing'] : LABELS['no-chords']}
        </p>
      ) : (
        strip
      )}
    </section>
  );
}
