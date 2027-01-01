import type { ReactNode } from 'react';
import './SiteHeader.css';

/** The bar across home and the jam page: the home link, plus whatever the page adds. */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="site-header">
      <a className="site-header__brand" href="#/">
        jammr
      </a>
      {children}
    </header>
  );
}
