import { MAJOR_KEYS, MINOR_KEYS } from '../../theory';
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

/**
 * The setup bar: key + quality selectors and the numeral ⇄ name label toggle. Mode and
 * session controls (spec §3.1) arrive in their own phases.
 */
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
