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
          In {keyLabel(tonic)}, find both shapes from their lowest roots. Shape 1 starts on the low
          E string: index finger at fret {shape1.frets[0]} on {minor}, pinky at fret{' '}
          {shape1.frets[1]} on {tonic}. Shape 4 starts on the A string: index finger at fret{' '}
          {shape4.frets[0]} on {minor}, pinky at fret {shape4.frets[1]} on {tonic}.
        </p>
        <h2>Major or minor</h2>
        <p>
          The notes are the same; the home note changes. In {tonic} major, your pinky lands on the
          root. In {minor} minor, your index finger does.
        </p>
        <h2>Use the diagonals</h2>
        <p>
          To change area, follow the arrow through shape {lower.shape} from the low strings to the
          high strings and you reach shape {upper.shape} at fret {upper.frets[0]} on the high E.
          Press Diagonals on the solo neck to see each note on the way.
        </p>
        <h2>End on a root</h2>
        <p>
          Finish a phrase on a root and it sounds settled. Finish on another note and it sounds like
          there is more to come.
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
