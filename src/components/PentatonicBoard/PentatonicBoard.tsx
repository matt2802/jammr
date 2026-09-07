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
import type { BoardTone, KeyQuality } from '../../theory';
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
 * The chord-tone highlight overlays for the toggled progression slots: one wedge/ring per
 * chord on each shared cell, in that chord's colour. Tones inside the scale become a filled
 * pie (`wedges`); tones outside it become faint hollow rings (`rings`). Two layers total,
 * however many chords are lit.
 */
function chordToneOverlays(
  key: string,
  quality: KeyQuality,
  progression: Chord[],
  activeSlots: number[],
): OverlayLayer[] {
  const inScale = new Map<string, { string: number; fret: number; colors: string[] }>();
  const offScale = new Map<string, { string: number; fret: number; colors: string[] }>();

  for (const slot of [...activeSlots].sort((a, b) => a - b)) {
    const chord = progression[slot];
    if (!chord) continue;
    const color = chordColor(slot);
    for (const p of chordToneNeckPositions(key, quality, chord)) {
      const bucket = p.inScale ? inScale : offScale;
      const k = cellKey(p);
      const entry = bucket.get(k) ?? { string: p.string, fret: p.fret, colors: [] };
      entry.colors.push(color);
      bucket.set(k, entry);
    }
  }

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
  const { key, quality, pentatonicFilters: filters, progression, activeChordToneChords } = session;
  const has = (f: PentatonicFilter) => filters.includes(f);

  // The full scale is always the faint layer; each selected subset rides on top.
  const board = pentatonicBoard(key, quality);
  const emphasised = dedupe(
    FILTERS.filter((f) => has(f.value)).flatMap((f) => f.tones(key, quality)),
  );
  const highlights = chordToneOverlays(key, quality, progression, activeChordToneChords);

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
          overlays={[{ positions: board.map(toFaintDot), opacity: 0.28 }, ...highlights]}
        />
      </div>
    </section>
  );
}
