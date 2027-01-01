import { PROGRESSIONS } from '../session';
import { triadsForNumbers } from '../theory';
import { chordNumeral, keyLabel } from '../display';
import { chordsFor } from './chordsFor';

/** A well-known song built on each progression, by its numbers. */
const SONGS: Record<string, { title: string; artist: string }> = {
  '1,5,6,4': { title: 'With or Without You', artist: 'U2' },
  '1,6,4,5': { title: 'Stand by Me', artist: 'Ben E. King' },
  '1,4,5,4': { title: 'Wild Thing', artist: 'The Troggs' },
  '1,4,1,5': { title: 'The Lion Sleeps Tonight', artist: 'The Tokens' },
  '1,6,2,5': { title: 'This Boy', artist: 'The Beatles' },
  '6,4,1,5': { title: 'Zombie', artist: 'The Cranberries' },
  '6,1,5,4': { title: 'Counting Stars', artist: 'OneRepublic' },
  '6,5,4,5': { title: 'All Along the Watchtower', artist: 'Bob Dylan' },
};

function ProgressionTable({
  tonic,
  home,
  caption,
}: {
  tonic: string;
  home: 1 | 6;
  caption: string;
}) {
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
        {PROGRESSIONS.filter(([first]) => first === home).map((numbers) => {
          const song = SONGS[numbers.join()];
          return (
            <tr key={numbers.join()}>
              <th scope="row">{triadsForNumbers(tonic, numbers).map(chordNumeral).join('–')}</th>
              <td>{chordsFor(tonic, numbers)}</td>
              <td>
                <cite>{song.title}</cite>, {song.artist}
              </td>
            </tr>
          );
        })}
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
      <ProgressionTable tonic={tonic} home={1} caption={`Major feel in ${tonic}`} />
      <h2>Home on vi</h2>
      <p>
        These start on the minor chord and sound darker. vi–IV–I–V is I–V–vi–IV started from its
        third chord, and vi–I–V–IV puts the same four in another order. vi–V–IV–V walks down and
        turns back.
      </p>
      <ProgressionTable
        tonic={tonic}
        home={6}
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
