import type { ReactNode } from 'react';
import '../styles/site.css';

export { Layout };

interface LayoutProps {
  readonly children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {children}
    </div>
  );
}
