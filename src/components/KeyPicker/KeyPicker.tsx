import { LABELS } from '../../content/pages';
import { MAJOR_KEYS } from '../../theory';
import { useSession } from '../../session';
import { keyLabel } from '../../display';
import './KeyPicker.css';

/** The key selector: one option per major key, shown with its relative minor. */
export function KeyPicker() {
  const { session, dispatch } = useSession();

  return (
    <div className="key-picker">
      <label className="key-picker__field">
        <span>{LABELS.key}</span>
        <select
          data-testid="key-select"
          value={session.key}
          onChange={(e) => dispatch({ type: 'setKey', key: e.target.value })}
        >
          {MAJOR_KEYS.map((key) => (
            <option key={key} value={key}>
              {keyLabel(key)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
