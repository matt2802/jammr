import { Fretboard } from '../components/Fretboard';
import { pitchClass, shapesForRoot, solveStrip, triadsForNumbers } from '../theory';
import { chordColor, chordName, gripDot, keyLabel } from '../display';

/** The two shapes shown, with the string each one's lowest root is on. */
const SHAPES = [
  { shape: 'E', rootString: 'low E' },
  { shape: 'A', rootString: 'A' },
] as const;

export function CagedShapes({ tonic }: { tonic: string }) {
  const [one, four] = triadsForNumbers(tonic, [1, 4]).map(chordName);
  const grips = shapesForRoot(pitchClass(tonic), 'major');
  const [eShape, aShape] = SHAPES.map(({ shape, rootString }) => {
    // Grips run low to high, so the first of a shape is its lowest.
    const grip = grips.find((g) => g.shape === shape)!;
    const { baseFret } = grip;
    return {
      shape,
      drawn: solveStrip([grip])[0],
      root: baseFret === 0 ? `open ${rootString} string` : `fret ${baseFret}, ${rootString} string`,
    };
  });

  return (
    <>
      <div className="learn-page__text" data-testid="topic-text">
        <p>
          Each chord has several homes on the neck, named after the open chords they look like: C,
          A, G, E and D. In {keyLabel(tonic)}, {one} (I) is an E shape from its root on the low E
          string, or an A shape from its root on the A string.
        </p>
        <h2>Stay close</h2>
        <p>
          Choose the next chord’s nearest shape and you avoid big jumps. With {one} as the E shape
          shown here, {four} (IV) is an A shape in the same position.
        </p>
        <h2>Separate the layers</h2>
        <p>
          Play the second part in a different area from the first and the two are easier to hear
          apart. Neck ▲ ▼ moves the whole set of chords. △ ▽ under a chord moves only that one.
        </p>
        <h2>Read the dots</h2>
        <p>
          1 is the root, 3 is a major third, b3 is a minor third and 5 is the fifth. Part of a shape
          is enough: in an E or A shape, the D, G and B strings already give you all three.
        </p>
      </div>
      <div className="learn-page__visuals">
        {[eShape, aShape].map(({ shape, drawn, root }) => (
          <figure key={shape}>
            <Fretboard
              fretWindow={drawn.window}
              color={chordColor(0)}
              positions={drawn.positions.map(gripDot)}
              label={`${one} as an ${shape} shape: root at ${root}`}
            />
            <figcaption>
              {one} as an {shape} shape. Root: {root}.
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
