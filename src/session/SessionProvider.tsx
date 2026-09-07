import { useReducer } from 'react';
import type { ReactNode } from 'react';
import { SessionContext } from './SessionContext';
import { initialSession, sessionReducer } from './reducer';
import type { Session } from './types';

/** Holds the `Session` in a `useReducer` and shares it through context. */
export function SessionProvider({
  children,
  initial = initialSession,
}: {
  children: ReactNode;
  /** Seed the session — used by tests to start mid-flow. */
  initial?: Session;
}) {
  const [session, dispatch] = useReducer(sessionReducer, initial);
  return (
    <SessionContext.Provider value={{ session, dispatch }}>{children}</SessionContext.Provider>
  );
}
