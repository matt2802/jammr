import { useEffect } from 'react';

/** Names the browser tab after the page, or just `jammr` when there's no title. */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · jammr` : 'jammr';
  }, [title]);
}
