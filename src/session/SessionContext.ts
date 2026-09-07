import { createContext } from 'react';
import type { Dispatch } from 'react';
import type { Session, SessionAction } from './types';

export interface SessionStore {
  session: Session;
  dispatch: Dispatch<SessionAction>;
}

/** `null` until a `<SessionProvider>` supplies the store — `useSession` guards against it. */
export const SessionContext = createContext<SessionStore | null>(null);
