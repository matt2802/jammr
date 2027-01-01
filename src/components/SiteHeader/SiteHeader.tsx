import type { ReactNode } from 'react';
import { randomJam, useSession } from '../../session';
import { goToJam } from '../../routing';
import './SiteHeader.css';

/** The bar across home and the jam page: the home link and the two ways to start a jam. */
export function SiteHeader({ children }: { children?: ReactNode }) {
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
    <header className="site-header">
      <a className="site-header__brand" href="#/">
        jammr
      </a>
      <button type="button" data-testid="lets-jam" onClick={letsJam}>
        Let&apos;s jam
      </button>
      <button type="button" data-testid="custom-jam" onClick={customJam}>
        Custom jam
      </button>
      {children && <div className="site-header__extra">{children}</div>}
    </header>
  );
}
