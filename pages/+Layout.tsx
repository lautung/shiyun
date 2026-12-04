import type { ReactNode } from 'react';
import { usePageContext } from 'vike-react/usePageContext';
import { SiteFooter } from '../src/components/SiteFooter';
import { SiteHeader } from '../src/components/SiteHeader';
import { previewUi } from '../src/data/ui-preview';
import '../styles/site.css';

export { Layout };

interface LayoutProps {
  readonly children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const pageContext = usePageContext();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a className="skip-link" href="#main">
        {previewUi.skipLink}
      </a>
      <SiteHeader pathname={pageContext.urlPathname} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
