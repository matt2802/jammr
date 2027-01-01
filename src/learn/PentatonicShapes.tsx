import { Fretboard } from '../components/Fretboard';
import type { FretPosition } from '../components/Fretboard';
import { boxWindow, landmarkBox, relativeMinor } from '../theory';
import type { BoardTone } from '../theory';
import { SOLO_ROOT_COLOR, keyLabel } from '../display';

/** The solo neck's root styles, with every note labelled by its degree. */
function toDot({ string, fret, degree, root }: BoardTone): FretPosition {
  if (root === null) return { string, fret, label: degree };
  const variant = root === 'major' ? 'root' : 'ring';
  return { string, fret, label: degree, color: SOLO_ROOT_COLOR, variant };
}

export function PentatonicShapes({ tonic }: { tonic: string }) {
  const minor = relativeMinor(tonic);
  const shape1 = { shape: 1, rootString: 'low E', frets: boxWindow(tonic, 1) } as const;
  const shape4 = { shape: 4, rootString: 'A', frets: boxWindow(tonic, 4) } as const;
  // Which shape is lower on the neck depends on the key. The lower one's diagonal always
  // tops out on the first fret of the higher one.
  const [lower, upper] = [shape1, shape4].sort((a, b) => a.frets[0] - b.frets[0]);

  return (
    <>
      <div className="learn-page__text" data-testid="topic-text">
        <p>
          In {keyLabel(tonic)}, shape 1 covers frets {shape1.frets[0]} to {shape1.frets[1]}, with
          its lowest roots on the low E string. Shape 4 covers frets {shape4.frets[0]} to{' '}
          {shape4.frets[1]}, with its lowest roots on the A string.
        </p>
        <h2>Major or minor</h2>
        <p>
          The notes are the same; the home note changes. In both shapes, at those lowest roots your
          index finger is on {minor}, the minor root, and your pinky is on {tonic}, the major root.
          Higher strings can put the roots under other fingers, so look for 1 and 6 in the diagrams.
        </p>
        <h2>Use the diagonals</h2>
        <p>
          To change area, follow the arrow through shape {lower.shape} from the low strings to the
          high strings and you reach shape {upper.shape} at fret {upper.frets[0]} on the high E.
          Press Diagonals on the solo neck to see each note on the way.
        </p>
        <h2>Ending a phrase</h2>
        <p>
          Finish on a root to sound settled: {tonic} when {tonic} feels like home, {minor} when{' '}
          {minor}m does. Other notes can work too, especially notes of the chord you’re playing
          over.
        </p>
      </div>
      <div className="learn-page__visuals">
        {[shape1, shape4].map(({ shape, rootString, frets: [lo, hi] }) => (
          <figure key={shape}>
            <Fretboard
              fretWindow={[lo - 1, hi]}
              positions={landmarkBox(tonic, shape).map(toDot)}
              label={`Shape ${shape} in ${keyLabel(tonic)}, frets ${lo} to ${hi}: on the ${rootString} string, ${minor} at fret ${lo} and ${tonic} at fret ${hi}`}
            />
            <figcaption>
              Shape {shape}, frets {lo} to {hi}. Roots: 1 is {tonic}, 6 is {minor}.
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
