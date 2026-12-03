export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <main id="main" className="site-main">
      <section className="hero" aria-labelledby="not-found-title">
        <p className="eyebrow">404</p>
        <h1 id="not-found-title">This page is not in the collection.</h1>
        <p className="lede">The link may be old, or the poem may not be published yet.</p>
        <p>
          <a className="text-link" href="/en/">
            Return to Shiyun →
          </a>
        </p>
      </section>
    </main>
  );
}
