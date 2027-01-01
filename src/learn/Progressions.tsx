import { PROGRESSIONS } from '../content/progressions';
import type { Progression } from '../content/parse';
import { triadsForNumbers } from '../theory';
import { chordNumeral, keyLabel } from '../display';
import { chordsFor } from './chordsFor';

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

function ProgressionTable({
  tonic,
  feel,
  caption,
}: {
  tonic: string;
  feel: Progression['feel'];
  caption: string;
}) {
  const rows = PROGRESSIONS.filter((progression) => progression.feel === feel);
  if (rows.length === 0) return null;
  return (
    <table className="learn-page__table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Numbers</th>
          <th scope="col">Chords</th>
          <th scope="col">Hear it in</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ numbers, song }) => (
          <tr key={numbers.join()}>
            <th scope="row">{triadsForNumbers(tonic, numbers).map(chordNumeral).join('–')}</th>
            <td>{chordsFor(tonic, numbers)}</td>
            <td>{song && <Song song={song} />}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Progressions({ tonic }: { tonic: string }) {
  return (
    <>
      <p>
        Let’s jam picks from eight progressions, each four chords long with one chord to a bar. Here
        they are in {keyLabel(tonic)}.
      </p>
      <h2>Home on I</h2>
      <p>
        I feels like home, IV moves away from it and V pulls back towards it. The first two
        progressions are the same four chords in a different order. Swap IV for ii in I–vi–IV–V and
        you get I–vi–ii–V; the swap is smooth because ii and IV share two notes.
      </p>
      <ProgressionTable tonic={tonic} feel="major" caption={`Major feel in ${tonic}`} />
      <h2>Home on vi</h2>
      <p>
        These start on the minor chord and sound darker. vi–IV–I–V is I–V–vi–IV started from its
        third chord, and vi–I–V–IV puts the same four in another order. vi–V–IV–V walks down and
        turns back.
      </p>
      <ProgressionTable
        tonic={tonic}
        feel="minor"
        caption={`Minor feel in ${keyLabel(tonic).split(' / ')[1]}`}
      />
      <h2>Playing along</h2>
      <p>
        The songs may be in another key, hold some chords for longer, or change in other sections.
        Listen for the pattern, then find it in your jam’s key.
      </p>
    </>
  );
}
