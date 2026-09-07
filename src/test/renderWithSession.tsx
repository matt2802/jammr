import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { SessionProvider, initialSession } from '../session';
import type { Session } from '../session';

/**
 * Render `ui` inside a `<SessionProvider>`, optionally seeded so a test can start from a
 * built progression instead of clicking one together.
 */
export function renderWithSession(ui: ReactElement, session?: Partial<Session>) {
  return render(
    <SessionProvider initial={{ ...initialSession, ...session }}>{ui}</SessionProvider>,
  );
}
