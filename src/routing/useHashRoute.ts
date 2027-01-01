import { useSyncExternalStore } from 'react';

export type Route = { page: 'home' } | { page: 'jam' } | { page: 'learn'; topic: string };

/** The view an address hash asks for. Anything unknown is home. `topic` is '' if none is named. */
export function parseHash(hash: string): Route {
  const [page, topic] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'jam') return { page: 'jam' };
  if (page === 'learn') return { page: 'learn', topic: topic ?? '' };
  return { page: 'home' };
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** The current route, following links and the Back button. */
export function useHashRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, () => window.location.hash));
}

export function goToJam(): void {
  window.location.hash = '#/jam';
}
