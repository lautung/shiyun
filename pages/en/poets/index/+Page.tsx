import { PageIntro } from '../../../../src/components/PageIntro';
import { PoetIndex } from '../../../../src/components/PoetIndex';
import { previewPoems, previewUi } from '../../../../src/data/ui-preview';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <main id="main" className="site-container">
      <PageIntro title={previewUi.poets.title} description={previewUi.poets.description}>
        <p className="mt-4 font-sans text-sm text-muted-ink">{previewUi.poets.previewNote}</p>
      </PageIntro>
      <div className="reading-column">
        <PoetIndex poems={previewPoems} />
      </div>
    </main>
  );
}
