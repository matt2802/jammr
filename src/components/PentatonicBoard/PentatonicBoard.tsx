import { Fretboard } from '../Fretboard';
import type { FretPosition, OverlayLayer } from '../Fretboard';
import {
  BOARD_FRETS,
  cellKey,
  chordToneNeckPositions,
  diagonalExtension,
  landmarkBox,
  pentatonicBoard,
} from '../../theory';
import type { BoardTone, ChordToneRole, KeyQuality } from '../../theory';
import { useSession } from '../../session';
import type { Chord, PentatonicFilter } from '../../session';
import { chordColor } from '../../display';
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

/** Neutral scale-dot colour — a grey backdrop the per-chord highlight colours read against. */
const SCALE_COLOR = '#64748b';

/** The three chord-tone degree toggles: which role each lights, and its button label. */
const DEGREES: { role: ChordToneRole; text: string }[] = [
  { role: 'root', text: 'Roots' },
  { role: 'third', text: '3rds' },
  { role: 'fifth', text: '5ths' },
];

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
 * The chord-tone highlight overlays: for every progression chord, its note at each toggled
 * degree, drawn in that chord's colour wherever it sits on the neck. A cell that is a tone
 * of several chords becomes an equal pie (`wedges`) in each colour; a tone outside the
 * pentatonic becomes faint hollow rings (`rings`). Two layers total, regardless of how many
 * chords or degrees are lit.
 */
function chordToneOverlays(
  key: string,
  quality: KeyQuality,
  progression: Chord[],
  degrees: ChordToneRole[],
): OverlayLayer[] {
  if (degrees.length === 0) return [];
  const wanted = new Set(degrees);
  const inScale = new Map<string, { string: number; fret: number; colors: string[] }>();
  const offScale = new Map<string, { string: number; fret: number; colors: string[] }>();

  progression.forEach((chord, slot) => {
    const color = chordColor(slot);
    for (const p of chordToneNeckPositions(key, quality, chord)) {
      if (!wanted.has(p.role)) continue;
      const bucket = p.inScale ? inScale : offScale;
      const k = cellKey(p);
      const entry = bucket.get(k) ?? { string: p.string, fret: p.fret, colors: [] };
      entry.colors.push(color);
      bucket.set(k, entry);
    }
  });

  const layers: OverlayLayer[] = [];
  if (offScale.size > 0) {
    layers.push({
      opacity: 0.5,
      positions: [...offScale.values()].map(({ string, fret, colors }) => ({
        string,
        fret,
        rings: colors,
      })),
    });
  }
  if (inScale.size > 0) {
    layers.push({
      positions: [...inScale.values()].map(({ string, fret, colors }) => ({
        string,
        fret,
        wedges: colors,
      })),
    });
  }
  return layers;
}

/**
 * Layer 3: one large full-neck fretboard showing the key's pentatonic. The whole scale
 * is always drawn as a faint wash; the filters are independent multi-toggles — box 1,
 * box 4 and their two diagonal extensions each lift their tones out as full dots on top.
 */
export function PentatonicBoard() {
  const { session, dispatch } = useSession();
  const { key, quality, pentatonicFilters: filters, progression, chordToneDegrees } = session;
  const has = (f: PentatonicFilter) => filters.includes(f);

  // The full scale is always the faint layer; each selected subset rides on top.
  const board = pentatonicBoard(key, quality);
  const emphasised = dedupe(
    FILTERS.filter((f) => has(f.value)).flatMap((f) => f.tones(key, quality)),
  );
  const highlights = chordToneOverlays(key, quality, progression, chordToneDegrees);

  return (
    <section className="pentatonic-board" data-testid="pentatonic-board" aria-label="Pentatonic board">
      <div className="pentatonic-board__controls">
        <div
          className="pentatonic-board__filters"
          role="group"
          aria-label="Pentatonic board filters"
        >
          <span className="pentatonic-board__control-label">Shapes</span>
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

        <div
          className="pentatonic-board__degrees"
          role="group"
          aria-label="Highlight chord tones"
        >
          <span className="pentatonic-board__control-label">Chord tones</span>
          {DEGREES.map(({ role, text }) => (
            <button
              key={role}
              type="button"
              data-testid={`degree-${role}`}
              aria-pressed={chordToneDegrees.includes(role)}
              onClick={() => dispatch({ type: 'toggleChordToneDegree', degree: role })}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="pentatonic-board__board">
        <Fretboard
          fretWindow={[0, BOARD_FRETS]}
          color={SCALE_COLOR}
          positions={emphasised.map(toDot)}
          overlays={[{ positions: board.map(toFaintDot), opacity: 0.28 }, ...highlights]}
        />
      </div>
    </section>
  );
}
