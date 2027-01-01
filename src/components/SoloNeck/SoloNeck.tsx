import { useId } from 'react';
import type { CSSProperties } from 'react';
import { Fretboard } from '../Fretboard';
import type { FretPosition } from '../Fretboard';
import { InfoLink } from '../InfoLink';
import {
  BOARD_FRETS,
  boxWindow,
  cellKey,
  diagonalArrow,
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

const HIGHLIGHTS: { highlight: SoloHighlight; label: string }[] = [
  { highlight: 'shape1', label: 'Shape 1' },
  { highlight: 'shape4', label: 'Shape 4' },
  { highlight: 'diagonals', label: 'Diagonals' },
];

/** The scale tones one highlight brings up. */
function highlightTones(key: string, highlight: SoloHighlight): BoardTone[] {
  if (highlight === 'diagonals') return SHAPES.flatMap((shape) => diagonalExtension(key, shape));
  return landmarkBox(key, highlight === 'shape1' ? 1 : 4);
}

/** A solid major root, a ringed minor root, or a plain unlabelled scale note. */
function toDot({ string, fret, root }: BoardTone): FretPosition {
  if (root === null) return { string, fret, color: NOTE_COLOR };
  return { string, fret, color: SOLO_ROOT_COLOR, variant: root === 'major' ? 'root' : 'ring' };
}

/**
 * The Solo section: one full-neck fretboard with shapes 1 and 4 shaded, their roots marked
 * and an arrow along each diagonal. The toggles add the scale notes.
 */
export function SoloNeck() {
  const { session, dispatch } = useSession();
  const { key, soloHighlights } = session;
  const headingId = useId();

  const windows = SHAPES.map((shape) => ({ shape, frets: boxWindow(key, shape) }));
  const areaRoots = SHAPES.flatMap((shape) => landmarkBox(key, shape)).filter((t) => t.root);
  const tones = [...areaRoots, ...soloHighlights.flatMap((h) => highlightTones(key, h))];
  // One dot per cell: a dot painted over a root would tint it.
  const cells = [...new Map(tones.map((t) => [cellKey(t), t])).values()];
  const areas = windows.map(
    ({ shape, frets: [lo, hi] }) => `shape ${shape} at frets ${lo} to ${hi}`,
  );

  return (
    <section data-testid="pentatonic-board" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>Solo</h2>
        <InfoLink topic="pentatonic-shapes" />
        <div className="solo-neck__toggles" role="group" aria-label="Show scale notes">
          {HIGHLIGHTS.map(({ highlight, label }) => (
            <button
              key={highlight}
              type="button"
              data-testid={`highlight-${highlight}`}
              aria-pressed={soloHighlights.includes(highlight)}
              onClick={() => dispatch({ type: 'toggleSoloHighlight', highlight })}
            >
              {label}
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
          arrows={SHAPES.map((shape) => diagonalArrow(key, shape))}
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
