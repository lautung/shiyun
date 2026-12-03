import { loadContent } from '../../../src/lib/content';

export { Page };

interface PageProps {
  readonly poemCount?: number;
}

function Page({ poemCount = loadContent().poems.length }: PageProps) {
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

      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Classical Chinese poetry, line by line</p>
        <h1 id="hero-title">Read a Chinese poem without losing the poem.</h1>
        <p className="lede">
          Twenty classical Chinese poems, with pinyin and plain English — line by line.
        </p>
        <p>
          <a className="text-link" href="/en/how-to-read/">
            New to this? Read how a Chinese poem works first →
          </a>
        </p>
      </section>

      <section className="status-panel" aria-labelledby="status-title">
        <h2 id="status-title">Build status</h2>
        <p>
          The Vike + React HTML-only foundation is ready. {poemCount} poems are currently loaded
          from the content pipeline.
        </p>
        <p>
          <a className="text-link" href="/en/poems/">
            All poems →
          </a>
        </p>
      </section>
    </main>
  );
}
