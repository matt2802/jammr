import { keyLabel } from '../display';

export function LooperMethod({ tonic }: { tonic: string }) {
  return (
    <div className="learn-page__text" data-testid="topic-text">
      <p>Build a jam in three layers, then clear the looper and build another.</p>
      <h2>Foundation</h2>
      <p>
        Record the progression cleanly with a plain, steady strum. If the timing slips, record it
        again, because everything else sits on top of it.
      </p>
      <h2>Second part</h2>
      <p>
        Use Neck ▲ ▼ to move the chords to a different area, then record something that contrasts
        with the foundation:
      </p>
      <ul>
        <li>Arpeggios: pick the chord one note at a time.</li>
        <li>Sustained chords: strum once and let it ring.</li>
        <li>Syncopation: play short chords between the beats.</li>
        <li>
          Double-stops: play two notes together. In E and A shapes, the third and fifth are on
          neighbouring strings.
        </li>
      </ul>
      <h2>Solo</h2>
      <p>
        Play over both layers in {keyLabel(tonic)}. Start from the roots in shape 1 or shape 4 and
        use the diagonals to move between them.
      </p>
      <h2>Start again</h2>
      <p>
        Erase the loop when you’ve had enough of it. Press Let’s jam for a new progression, or
        change Key and record the same one in another key.
      </p>
    </div>
  );
}
