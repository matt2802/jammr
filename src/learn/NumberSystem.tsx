import { MAJOR_KEYS, diatonicTriads, relativeMinor, triadsForNumbers } from '../theory';
import { chordName, chordNumeral, keyLabel } from '../display';

/** The chords with these numbers in `tonic` major, written `C–G–Am–F`. */
function chordsFor(tonic: string, numbers: readonly number[]): string {
  return triadsForNumbers(tonic, numbers).map(chordName).join('–');
}

export function NumberSystem({ tonic }: { tonic: string }) {
  const minor = `${relativeMinor(tonic)}m`;
  const twoFretsUp = MAJOR_KEYS[(MAJOR_KEYS.indexOf(tonic) + 2) % MAJOR_KEYS.length];

  return (
    <>
      <div className="learn-page__text" data-testid="topic-text">
        <p>
          Every major key has six everyday chords, numbered by where their roots fall in the scale.
          Capitals are major: I, IV and V. Lowercase is minor: ii, iii and vi.
        </p>
        <h2>Same numbers, any key</h2>
        <p>
          In {tonic}, I–V–vi–IV is {chordsFor(tonic, [1, 5, 6, 4])}. Set Key to{' '}
          {keyLabel(twoFretsUp)} and the same numbers give {chordsFor(twoFretsUp, [1, 5, 6, 4])}.
          The chord names change but the distances between them don’t, so it is still the same
          progression.
        </p>
        <h2>The relative minor</h2>
        <p>
          {keyLabel(tonic)} is one set of chords with two homes. Start on vi and treat it as home,
          and the progression leans minor: vi–IV–I–V is {chordsFor(tonic, [6, 4, 1, 5])}. The
          numbers still count from the major key, so {minor} stays vi.
        </p>
        <h2>In your jam</h2>
        <p>
          Change Key to move the whole progression. The numbers stay, the chords follow, and the
          shapes go back to the new key’s starting position. A loop you’ve already recorded stays in
          the old key, so record it again.
        </p>
      </div>
      <div className="learn-page__visuals">
        <table className="learn-page__table">
          <caption>The six chords in {keyLabel(tonic)}</caption>
          <thead>
            <tr>
              <th scope="col">Number</th>
              <th scope="col">Chord</th>
            </tr>
          </thead>
          <tbody>
            {diatonicTriads(tonic).map((triad) => (
              <tr key={triad.number}>
                <th scope="row">{chordNumeral(triad)}</th>
                <td>{chordName(triad)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
