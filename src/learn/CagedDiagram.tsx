import { Fretboard } from '../components/Fretboard';
import { pitchClass, shapesForRoot, solveStrip } from '../theory';
import { chordColor, gripDot } from '../display';

/** The two shapes shown, with the string each one's lowest root is on. */
const SHAPES = [
  { shape: 'E', rootString: 'low E' },
  { shape: 'A', rootString: 'A' },
] as const;

/** The I chord as an E shape and as an A shape. */
export function CagedDiagram({ tonic }: { tonic: string }) {
  const grips = shapesForRoot(pitchClass(tonic), 'major');
  return (
    <div className="learn-page__figures">
      {SHAPES.map(({ shape, rootString }) => {
        // Grips run low to high, so the first of a shape is its lowest.
        const grip = grips.find((g) => g.shape === shape)!;
        const { baseFret } = grip;
        const drawn = solveStrip([grip])[0];
        const root =
          baseFret === 0 ? `open ${rootString} string` : `fret ${baseFret}, ${rootString} string`;
        return (
          <figure key={shape}>
            <Fretboard
              fretWindow={drawn.window}
              color={chordColor(0)}
              positions={drawn.positions.map(gripDot)}
              label={`${tonic} as an ${shape} shape: root at ${root}`}
            />
            <figcaption>
              {tonic} as an {shape} shape. Root: {root}.
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
