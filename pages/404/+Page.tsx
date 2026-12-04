import { PageIntro } from '../../src/components/PageIntro';
import { previewUi } from '../../src/data/ui-preview';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <main id="main" className="site-container">
      <PageIntro title={previewUi.notFound.title} description={previewUi.notFound.description} eyebrow={previewUi.notFound.eyebrow}>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-serif text-lg">
          <a className="text-cinnabar underline decoration-cinnabar/40 underline-offset-4 hover:decoration-cinnabar" href="/en/">{previewUi.notFound.homeLink}</a>
          <a className="text-muted-ink underline decoration-rule underline-offset-4 hover:text-cinnabar" href="/en/poems/">{previewUi.notFound.poemsLink}</a>
        </div>
      </PageIntro>
    </main>
  );
}
