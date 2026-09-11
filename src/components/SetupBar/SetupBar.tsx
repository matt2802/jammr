import { useState } from 'react';
import type { FormEvent } from 'react';
import { MAJOR_KEYS, MINOR_KEYS, inferKey, parseProgression, resolveProgression } from '../../theory';
import type { KeyCandidate } from '../../theory';
import { useSession } from '../../session';
import type { KeyQuality } from '../../theory';
import type { LabelStyle } from '../../session';
import './SetupBar.css';

const QUALITIES: { value: KeyQuality; text: string }[] = [
  { value: 'major', text: 'Major' },
  { value: 'minor', text: 'Minor' },
];

const LABEL_STYLES: { value: LabelStyle; text: string }[] = [
  { value: 'number', text: 'Numerals' },
  { value: 'name', text: 'Names' },
];

type EntryMode = 'key' | 'progression';

const ENTRY_MODES: { value: EntryMode; text: string }[] = [
  { value: 'key', text: 'Start from key' },
  { value: 'progression', text: 'Start from progression' },
];

/**
 * The setup bar: key + quality selectors, the numeral ⇄ name label toggle, and the
 * progression entry point (spec §2, §3.1) — typing a progression parses it, infers the
 * key, and loads both into the session in one go. The diatonic palette stays the fallback
 * for "start from key" mode.
 */
export function SetupBar() {
  const { session, dispatch } = useSession();
  const keys = session.quality === 'major' ? MAJOR_KEYS : MINOR_KEYS;

  const [entryMode, setEntryMode] = useState<EntryMode>('key');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [alternatives, setAlternatives] = useState<KeyCandidate[] | null>(null);
  const [chords, setChords] = useState<{ root: string; quality: 'major' | 'minor' }[] | null>(
    null,
  );

  function loadCandidate(candidate: KeyCandidate, forChords = chords) {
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
      setAlternatives(null);
      return;
    }
    if (result.chords.some((chord) => chord.quality === 'diminished')) {
      setError("Diminished chords aren't supported yet — try triads like Am, F, C, G");
      setAlternatives(null);
      return;
    }
    const majorMinorChords = result.chords as { root: string; quality: 'major' | 'minor' }[];
    const { best, alternatives: rest } = inferKey(majorMinorChords);
    setError(null);
    setChords(majorMinorChords);
    // A tied top score (always true for a fully diatonic progression, since a major key and
    // its relative minor share the same diatonic triads) is exactly the case the user is
    // most likely to want to correct, so it surfaces the note too — not just an imperfect fit.
    const isAmbiguous = best.score < 1 || rest[0]?.score === best.score;
    setAlternatives(isAmbiguous ? rest.slice(0, 3) : null);
    loadCandidate(best, majorMinorChords);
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
              onClick={() => setEntryMode(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {entryMode === 'progression' && (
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
          {alternatives && (
            <p className="setup-bar__message" data-testid="progression-note">
              Not right? {alternatives.map((candidate, i) => (
                <button
                  key={`${candidate.tonic}-${candidate.quality}`}
                  type="button"
                  data-testid={`progression-alt-${i}`}
                  onClick={() => loadCandidate(candidate)}
                >
                  {candidate.tonic} {candidate.quality}
                </button>
              ))}
            </p>
          )}
        </form>
      )}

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

      <div className="setup-bar__field">
        <span>Labels</span>
        <div className="setup-bar__segmented" role="group" aria-label="Chord labels">
          {LABEL_STYLES.map(({ value, text }) => (
            <button
              key={value}
              type="button"
              data-testid={`label-${value}`}
              aria-pressed={session.labelStyle === value}
              onClick={() => dispatch({ type: 'setLabelStyle', labelStyle: value })}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
