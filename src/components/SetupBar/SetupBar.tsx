import { MAJOR_KEYS, MINOR_KEYS } from '../../theory';
import { useSession } from '../../session';
import type { KeyQuality } from '../../theory';
import './SetupBar.css';

const QUALITIES: { value: KeyQuality; text: string }[] = [
  { value: 'major', text: 'Major' },
  { value: 'minor', text: 'Minor' },
];

/** The setup bar: the key and quality selectors, and Clear for the progression. */
export function SetupBar() {
  const { session, dispatch } = useSession();
  const keys = session.quality === 'major' ? MAJOR_KEYS : MINOR_KEYS;

  return (
    <div className="setup-bar" data-testid="setup-bar">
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

      <button
        type="button"
        data-testid="clear-progression"
        disabled={session.progression.length === 0}
        onClick={() => dispatch({ type: 'clearProgression' })}
      >
        Clear
      </button>
    </div>
  );
}
