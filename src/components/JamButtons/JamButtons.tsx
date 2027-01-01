import { LABELS } from '../../content/pages';
import { randomJam, useSession } from '../../session';
import { goToJam } from '../../routing';

/** The two ways to start a jam. Each one starts it and goes to the jam page. */
export function JamButtons() {
  const { session, dispatch } = useSession();

  function letsJam() {
    const current = { key: session.key, numbers: session.progression.map((c) => c.number) };
    dispatch({ type: 'startJam', jam: randomJam(current) });
    goToJam();
  }

  function customJam() {
    dispatch({ type: 'startCustom' });
    goToJam();
  }

  return (
    <>
      <button
        type="button"
        className="jam-buttons__lets-jam"
        data-testid="lets-jam"
        onClick={letsJam}
      >
        {LABELS['lets-jam']}
      </button>
      <button type="button" data-testid="custom-jam" onClick={customJam}>
        {LABELS['custom-jam']}
      </button>
    </>
  );
}
