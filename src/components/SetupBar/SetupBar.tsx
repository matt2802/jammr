import { useState } from 'react';
import type { FormEvent } from 'react';
import { MAJOR_KEYS, MINOR_KEYS, inferKey, parseProgression, resolveProgression } from '../../theory';
import type { KeyCandidate, UnplacedTriad } from '../../theory';
import { useSession } from '../../session';
import type { KeyQuality } from '../../theory';
import { chordName } from '../../display';
import './SetupBar.css';

const QUALITIES: { value: KeyQuality; text: string }[] = [
  { value: 'major', text: 'Major' },
  { value: 'minor', text: 'Minor' },
];

type EntryMode = 'key' | 'chords';

const ENTRY_MODES: { value: EntryMode; text: string }[] = [
  { value: 'key', text: 'Key' },
  { value: 'chords', text: 'Chords' },
];

/** A candidate key's compact label, e.g. `C`, `Am`. */
function candidateLabel(candidate: KeyCandidate): string {
  return chordName({ root: candidate.tonic, quality: candidate.quality, number: 1 });
}

/**
 * The setup bar: the entry point (spec §2, §3.1), and — in "Key" mode — the key +
 * quality selectors. In "Chords" mode, typing a progression parses it, infers the key,
 * and loads both into the session in one go; the ranked candidate keys are shown as chips
 * so the guess can be corrected without ever needing the (hidden) key/quality selects. The
 * diatonic palette stays the fallback for "Key" mode.
 */
export function SetupBar() {
  const { session, dispatch } = useSession();
  const keys = session.quality === 'major' ? MAJOR_KEYS : MINOR_KEYS;

  const [entryMode, setEntryMode] = useState<EntryMode>('key');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<KeyCandidate[] | null>(null);
  const [chords, setChords] = useState<UnplacedTriad[] | null>(null);

  function loadCandidate(candidate: KeyCandidate, forChords: UnplacedTriad[] | null) {
    if (!forChords) return;
    dispatch({
      type: 'loadProgression',
      key: candidate.tonic,
      quality: candidate.quality,
      progression: resolveProgression(forChords, candidate),
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = parseProgression(text);
    if ('errors' in result) {
      setError(result.errors.join(', '));
      setCandidates(null);
      return;
    }
    if (result.chords.some((chord) => chord.quality === 'diminished')) {
      setError("Diminished chords aren't supported yet — try triads like Am, F, C, G");
      setCandidates(null);
      return;
    }
    const majorMinorChords = result.chords as UnplacedTriad[];
    const { best, alternatives } = inferKey(majorMinorChords);
    setError(null);
    setChords(majorMinorChords);
    // Key/quality selects are hidden in chords mode, so this chip row is the only way to
    // correct the guess — show it every time, not just when the fit looks ambiguous.
    setCandidates([best, ...alternatives.slice(0, 3)]);
    loadCandidate(best, majorMinorChords);
  }

  function handleClear() {
    dispatch({ type: 'clearProgression' });
    setText('');
    setError(null);
    setCandidates(null);
    setChords(null);
  }

  return (
    <div className="setup-bar" data-testid="setup-bar">
      <div className="setup-bar__field">
        <span>Entry point</span>
        <div className="setup-bar__segmented" role="group" aria-label="Entry point">
          {ENTRY_MODES.map(({ value, text: label }) => (
            <button
              key={value}
              type="button"
              data-testid={`entry-${value}`}
              aria-pressed={entryMode === value}
              onClick={() => {
                setEntryMode(value);
                // Key-mode edits (setKey/setQuality) restart the session's progression, so any
                // chords-mode result — and its candidate chips — would otherwise go stale.
                if (value === 'key') {
                  setChords(null);
                  setCandidates(null);
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {entryMode === 'chords' && (
        <form className="setup-bar__field setup-bar__progression" onSubmit={handleSubmit}>
          <span id="progression-label">Progression</span>
          <div className="setup-bar__progression-row">
            <input
              data-testid="progression-input"
              type="text"
              placeholder="Am F C G"
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-labelledby="progression-label"
            />
            <button type="submit" data-testid="progression-submit">
              Use it
            </button>
          </div>
          {error && (
            <p className="setup-bar__message setup-bar__message--error" data-testid="progression-error">
              {error}
            </p>
          )}
        </form>
      )}

      {entryMode === 'chords' && candidates && (
        <div className="setup-bar__field">
          <span>Detected key</span>
          <div className="setup-bar__segmented" role="group" aria-label="Detected key">
            {candidates.map((candidate, i) => (
              <button
                key={`${candidate.tonic}-${candidate.quality}`}
                type="button"
                data-testid={`key-candidate-${i}`}
                aria-pressed={
                  session.key === candidate.tonic && session.quality === candidate.quality
                }
                onClick={() => loadCandidate(candidate, chords)}
              >
                {candidateLabel(candidate)}
              </button>
            ))}
          </div>
        </div>
      )}

      {entryMode === 'key' && (
        <label className="setup-bar__field">
          <span>Key</span>
          <select
            data-testid="key-select"
            value={session.key}
            onChange={(e) => dispatch({ type: 'setKey', key: e.target.value })}
          >
            {keys.map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
        </label>
      )}

      {entryMode === 'key' && (
        <div className="setup-bar__field">
          <span>Quality</span>
          <div className="setup-bar__segmented" role="group" aria-label="Quality">
            {QUALITIES.map(({ value, text }) => (
              <button
                key={value}
                type="button"
                data-testid={`quality-${value}`}
                aria-pressed={session.quality === value}
                onClick={() => dispatch({ type: 'setQuality', quality: value })}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        data-testid="clear-progression"
        disabled={session.progression.length === 0}
        onClick={handleClear}
      >
        Clear
      </button>
    </div>
  );
}
