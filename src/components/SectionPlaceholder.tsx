import type { ReactNode } from 'react';

export { SectionPlaceholder };

interface SectionPlaceholderProps {
  readonly title: string;
  readonly lede: string;
  readonly children?: ReactNode;
}

function SectionPlaceholder({ title, lede, children }: SectionPlaceholderProps) {
  return (
    <main id="main" className="site-main">
      <header className="site-header">
        <a className="brand" href="/en/" aria-label="Shiyun home">
          <span aria-hidden="true">诗韵</span>
        </a>
        <nav aria-label="Primary">
          <a href="/en/poems/">Poems</a>
          <a href="/en/poets/">Poets</a>
          <a href="/en/how-to-read/">How to read</a>
        </nav>
      </header>
      <section className="hero" aria-labelledby="page-title">
        <h1 id="page-title">{title}</h1>
        <p className="lede">{lede}</p>
        {children}
      </section>
    </main>
  );
}
