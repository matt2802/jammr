import { useId } from 'react';
import type { CSSProperties } from 'react';
import { LABELS } from '../../content/pages';
import { Fretboard } from '../Fretboard';
import type { FretPosition } from '../Fretboard';
import { InfoLink } from '../InfoLink';
import {
  BOARD_FRETS,
  boxWindow,
  cellKey,
  diagonalExtension,
  landmarkBox,
  relativeMinor,
} from '../../theory';
import type { BoardTone } from '../../theory';
import { useSession } from '../../session';
import type { SoloHighlight } from '../../session';
import { SOLO_ROOT_COLOR, keyLabel } from '../../display';
import './SoloNeck.css';

/** Scale notes: neutral like the roots, but lighter. */
const NOTE_COLOR = '#718096';

const SHAPES = [1, 4] as const;

/** The toggles, each with the scale tones it brings up. */
const HIGHLIGHTS: Record<SoloHighlight, { label: string; tones: (key: string) => BoardTone[] }> = {
  shape1: { label: 'Shape 1', tones: (key) => landmarkBox(key, 1) },
  shape4: { label: 'Shape 4', tones: (key) => landmarkBox(key, 4) },
  diagonal1: { label: 'Diagonal 1', tones: (key) => diagonalExtension(key, 1) },
  diagonal4: { label: 'Diagonal 4', tones: (key) => diagonalExtension(key, 4) },
};

const HIGHLIGHT_ORDER: readonly SoloHighlight[] = ['shape1', 'shape4', 'diagonal1', 'diagonal4'];

/** A solid major root, a ringed minor root, or a plain unlabelled scale note. */
function toDot({ string, fret, root }: BoardTone): FretPosition {
  if (root === null) return { string, fret, color: NOTE_COLOR };
  return { string, fret, color: SOLO_ROOT_COLOR, variant: root === 'major' ? 'root' : 'ring' };
}

/**
 * The Solo section: one full-neck fretboard with shapes 1 and 4 shaded and their roots
 * marked. The toggles add the scale notes of each shape and of the diagonal through it.
 */
export function SoloNeck() {
  const { session, dispatch } = useSession();
  const { key, soloHighlights } = session;
  const headingId = useId();

  const windows = SHAPES.map((shape) => ({ shape, frets: boxWindow(key, shape) }));
  const areaRoots = SHAPES.flatMap((shape) => landmarkBox(key, shape)).filter((t) => t.root);
  const tones = [...areaRoots, ...soloHighlights.flatMap((h) => HIGHLIGHTS[h].tones(key))];
  // One dot per cell: a dot painted over a root would tint it.
  const cells = [...new Map(tones.map((t) => [cellKey(t), t])).values()];
  const areas = windows.map(
    ({ shape, frets: [lo, hi] }) => `shape ${shape} at frets ${lo} to ${hi}`,
  );

  return (
    <section data-testid="pentatonic-board" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>{LABELS.solo}</h2>
        <InfoLink topic={LABELS['solo-info']} />
        <div className="solo-neck__toggles" role="group" aria-label="Show scale notes">
          {HIGHLIGHT_ORDER.map((highlight) => (
            <button
              key={highlight}
              type="button"
              data-testid={`highlight-${highlight}`}
              aria-pressed={soloHighlights.includes(highlight)}
              onClick={() => dispatch({ type: 'toggleSoloHighlight', highlight })}
            >
              {HIGHLIGHTS[highlight].label}
            </button>
          ))}
        </div>
      </div>
      <div className="solo-neck__board" style={{ '--solo-root': SOLO_ROOT_COLOR } as CSSProperties}>
        <Fretboard
          fretWindow={[0, BOARD_FRETS]}
          label={`Solo neck in ${keyLabel(key)}: ${areas.join(', ')}`}
          zones={windows.map(({ shape, frets: [startFret, endFret] }) => ({
            startFret,
            endFret,
            label: `Shape ${shape}`,
          }))}
          positions={cells.map(toDot)}
        />
        <ul className="solo-neck__legend" data-testid="solo-legend">
          <li>
            <span className="solo-neck__key is-major" aria-hidden="true" />
            {key} root
          </li>
          <li>
            <span className="solo-neck__key is-minor" aria-hidden="true" />
            {relativeMinor(key)}m root
          </li>
        </ul>
      </div>
    </section>
  );
}
