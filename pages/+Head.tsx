import { usePageContext } from 'vike-react/usePageContext';
import { siteName, siteUrl } from '../src/lib/site';

export function Head() {
  const pageContext = usePageContext();
  const pathname = pageContext.urlPathname.startsWith('/') ? pageContext.urlPathname : '/';
  const canonical = new URL(pathname, siteUrl).toString();
  const isNotFound = pathname === '/404' || pathname === '/404/';

  return (
    <>
      <meta name="robots" content={isNotFound ? 'noindex, follow' : 'index, follow'} />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="canonical" href={canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:url" content={canonical} />
    </>
  );
}
