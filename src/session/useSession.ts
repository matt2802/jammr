import { useContext } from 'react';
import { SessionContext } from './SessionContext';
import type { SessionStore } from './SessionContext';

/** The session store. Throws if used outside a `<SessionProvider>`. */
export function useSession(): SessionStore {
  const store = useContext(SessionContext);
  if (!store) throw new Error('useSession must be used within a <SessionProvider>');
  return store;
}
