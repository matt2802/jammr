import { diatonicTriads } from '../../theory';
import { useSession } from '../../session';
import { chordName, chordNumeral } from '../../display';
import './ChordPalette.css';

/**
 * The "start from key" palette: the seven diatonic chords of the current key. Tapping one
 * appends it to the progression.
 */
export function ChordPalette() {
  const { session, dispatch } = useSession();
  // Six chords per key: `diatonicTriads` already leaves out the diminished vii°/ii°.
  const chords = diatonicTriads(session.key, session.quality);

  return (
    <div className="chord-palette" data-testid="chord-palette">
      <p className="chord-palette__hint">Add chord</p>
      {chords.map((chord) => (
        <button
          key={chord.number}
          type="button"
          data-testid={`palette-chord-${chord.number}`}
          onClick={() => dispatch({ type: 'appendChord', chord })}
        >
          <span className="chord-palette__numeral">{chordNumeral(chord)}</span>
          <span className="chord-palette__name">{chordName(chord)}</span>
        </button>
      ))}
    </div>
  );
}
