import { PROGRESSIONS } from '../content/progressions';
import type { Progression } from '../content/parse';
import { relativeMinor, triadsForNumbers } from '../theory';
import { chordName, chordNumeral } from '../display';

/** An example song, written "Title, Artist", with the title set as a title. */
function Song({ song }: { song: string }) {
  const comma = song.lastIndexOf(', ');
  const end = comma === -1 ? song.length : comma;
  return (
    <>
      <cite>{song.slice(0, end)}</cite>
      {song.slice(end)}
    </>
  );
}

/** The jam progressions of one feel, or nothing if there are none. */
export function ProgressionTable({
  tonic,
  feel,
  progressions = PROGRESSIONS,
}: {
  tonic: string;
  feel: Progression['feel'];
  progressions?: readonly Progression[];
}) {
  const rows = progressions.filter((progression) => progression.feel === feel);
  if (rows.length === 0) return null;
  return (
    <table className="learn-page__table">
      <caption>
        {feel === 'major' ? `Major feel in ${tonic}` : `Minor feel in ${relativeMinor(tonic)}m`}
      </caption>
      <thead>
        <tr>
          <th scope="col">Numbers</th>
          <th scope="col">Chords</th>
          <th scope="col">Hear it in</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ numbers, song }) => {
          const triads = triadsForNumbers(tonic, numbers);
          return (
            <tr key={numbers.join()}>
              <th scope="row">{triads.map(chordNumeral).join('–')}</th>
              <td>{triads.map(chordName).join('–')}</td>
              <td>{song && <Song song={song} />}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
