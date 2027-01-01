import { diatonicTriads } from '../theory';
import { chordName, chordNumeral, keyLabel } from '../display';

/** The six chords of a key under their numerals. */
export function KeyChordsTable({ tonic }: { tonic: string }) {
  const chords = diatonicTriads(tonic);
  return (
    <table className="learn-page__table learn-page__table--even">
      <caption>The six chords in {keyLabel(tonic)}</caption>
      <thead>
        <tr>
          {chords.map((triad) => (
            <th key={triad.number} scope="col">
              {chordNumeral(triad)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {chords.map((triad) => (
            <td key={triad.number}>{chordName(triad)}</td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
