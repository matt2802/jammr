import { Fretboard } from '../Fretboard';
import type { FretPosition } from '../Fretboard';
import { BOARD_FRETS, cellKey, landmarkBox, pentatonicBoard } from '../../theory';
import type { BoardTone } from '../../theory';
import { useSession } from '../../session';
import './PentatonicBoard.css';

/** Neutral scale-dot colour, deliberately none of the chord colours. */
const SCALE_COLOR = '#64748b';

/** Emphasised tone: a plain dot, root style for the tonic. No degree labels on the board. */
function toDot({ string, fret, isRoot }: BoardTone): FretPosition {
  return { string, fret, variant: isRoot ? 'root' : 'dot' };
}

/** Faint-layer tone: a plain unlabelled dot, just texture behind the emphasis. */
function toFaintDot({ string, fret }: BoardTone): FretPosition {
  return { string, fret };
}

/** One tone per string/fret cell, later wins — merges overlapping boxes. */
function dedupe(tones: BoardTone[]): BoardTone[] {
  return [...new Map(tones.map((t) => [cellKey(t), t])).values()];
}

/**
 * Layer 3: one large full-neck fretboard showing the key's pentatonic. The whole scale is
 * drawn as a faint wash, with boxes 1 and 4 lifted out as full dots on top.
 */
export function PentatonicBoard() {
  const { session } = useSession();
  const { key, quality } = session;

  const board = pentatonicBoard(key, quality);
  const emphasised = dedupe([...landmarkBox(key, quality, 1), ...landmarkBox(key, quality, 4)]);

  return (
    <section className="pentatonic-board" data-testid="pentatonic-board" aria-label="Pentatonic board">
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
