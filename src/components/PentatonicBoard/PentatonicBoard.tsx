import { Fretboard } from '../Fretboard';
import type { FretPosition } from '../Fretboard';
import { BOARD_FRETS, cellKey, diagonalExtension, landmarkBox, pentatonicBoard } from '../../theory';
import type { BoardTone, KeyQuality } from '../../theory';
import { useSession } from '../../session';
import type { PentatonicFilter } from '../../session';
import './PentatonicBoard.css';

/** The board's four multi-toggles: the button label and the tones each one lifts out. */
const FILTERS: {
  value: PentatonicFilter;
  text: string;
  tones: (key: string, quality: KeyQuality) => BoardTone[];
}[] = [
  { value: 'box1', text: 'Box 1', tones: (k, q) => landmarkBox(k, q, 1) },
  { value: 'box4', text: 'Box 4', tones: (k, q) => landmarkBox(k, q, 4) },
  { value: 'box1Diagonal', text: 'Box 1 diagonal', tones: (k, q) => diagonalExtension(k, q, 1) },
  { value: 'box4Diagonal', text: 'Box 4 diagonal', tones: (k, q) => diagonalExtension(k, q, 4) },
];

/** Neutral scale-dot colour; per-chord highlight colours overlay this in a later phase. */
const SCALE_COLOR = '#2b6cb0';

/** Emphasised tone: a plain dot, root style for the tonic. No degree labels on the board. */
function toDot({ string, fret, isRoot }: BoardTone): FretPosition {
  return { string, fret, variant: isRoot ? 'root' : 'dot' };
}

/** Faint-layer tone: a plain unlabelled dot, just texture behind the emphasis. */
function toFaintDot({ string, fret }: BoardTone): FretPosition {
  return { string, fret };
}

/** One tone per string/fret cell, later wins — merges overlapping subsets. */
function dedupe(tones: BoardTone[]): BoardTone[] {
  return [...new Map(tones.map((t) => [cellKey(t), t])).values()];
}

/**
 * Layer 3: one large full-neck fretboard showing the key's pentatonic. The whole scale
 * is always drawn as a faint wash; the filters are independent multi-toggles — box 1,
 * box 4 and their two diagonal extensions each lift their tones out as full dots on top.
 */
export function PentatonicBoard() {
  const { session, dispatch } = useSession();
  const { key, quality, pentatonicFilters: filters } = session;
  const has = (f: PentatonicFilter) => filters.includes(f);

  // The full scale is always the faint layer; each selected subset rides on top.
  const board = pentatonicBoard(key, quality);
  const emphasised = dedupe(
    FILTERS.filter((f) => has(f.value)).flatMap((f) => f.tones(key, quality)),
  );

  return (
    <section className="pentatonic-board" data-testid="pentatonic-board" aria-label="Pentatonic board">
      <div
        className="pentatonic-board__filters"
        role="group"
        aria-label="Pentatonic board filters"
      >
        {FILTERS.map(({ value, text }) => (
          <button
            key={value}
            type="button"
            data-testid={`filter-${value}`}
            aria-pressed={has(value)}
            onClick={() => dispatch({ type: 'togglePentatonicFilter', filter: value })}
          >
            {text}
          </button>
        ))}
      </div>

      <div className="pentatonic-board__board">
        <Fretboard
          fretWindow={[0, BOARD_FRETS]}
          color={SCALE_COLOR}
          positions={emphasised.map(toDot)}
          overlays={[{ positions: board.map(toFaintDot), opacity: 0.28 }]}
        />
      </div>
    </section>
  );
}
