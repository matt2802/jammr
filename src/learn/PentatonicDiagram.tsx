import { Fretboard } from '../components/Fretboard';
import type { FretPosition } from '../components/Fretboard';
import { boxWindow, landmarkBox, relativeMinor } from '../theory';
import type { BoardTone } from '../theory';
import { SOLO_ROOT_COLOR, keyLabel } from '../display';

/** The two shapes shown, with the string each one's lowest roots are on. */
const SHAPES = [
  { shape: 1, rootString: 'low E' },
  { shape: 4, rootString: 'A' },
] as const;

/** The solo neck's root styles, with every note labelled by its degree. */
function toDot({ string, fret, degree, root }: BoardTone): FretPosition {
  if (root === null) return { string, fret, label: degree };
  const variant = root === 'major' ? 'root' : 'ring';
  return { string, fret, label: degree, color: SOLO_ROOT_COLOR, variant };
}

/** Shapes 1 and 4 of the key's pentatonic scale. */
export function PentatonicDiagram({ tonic }: { tonic: string }) {
  const minor = relativeMinor(tonic);
  return (
    <div className="learn-page__figures">
      {SHAPES.map(({ shape, rootString }) => {
        const [lo, hi] = boxWindow(tonic, shape);
        return (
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
        );
      })}
    </div>
  );
}
