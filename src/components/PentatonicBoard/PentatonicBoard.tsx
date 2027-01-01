import { useId } from 'react';
import { Fretboard } from '../Fretboard';
import type { FretPosition } from '../Fretboard';
import { BOARD_FRETS, cellKey, landmarkBox, pentatonicBoard } from '../../theory';
import type { BoardTone } from '../../theory';
import { useSession } from '../../session';
import './PentatonicBoard.css';

/** Neutral scale-dot colour, deliberately none of the chord colours. */
const SCALE_COLOR = '#64748b';

/** Emphasised tone: a plain dot, root style for the major root. No degree labels. */
function toDot({ string, fret, root }: BoardTone): FretPosition {
  return { string, fret, variant: root === 'major' ? 'root' : 'dot' };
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
 * The Solo section: one large full-neck fretboard showing the key's pentatonic. The whole scale is
 * drawn as a faint wash, with boxes 1 and 4 lifted out as full dots on top.
 */
export function PentatonicBoard() {
  const { session } = useSession();
  const { key } = session;
  const headingId = useId();

  const board = pentatonicBoard(key);
  const emphasised = dedupe([...landmarkBox(key, 1), ...landmarkBox(key, 4)]);

  return (
    <section data-testid="pentatonic-board" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>Solo</h2>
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
