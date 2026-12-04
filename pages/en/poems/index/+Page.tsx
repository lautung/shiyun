import { LevelBand } from '../../../../src/components/LevelBand';
import { PageIntro } from '../../../../src/components/PageIntro';
import { previewPoems, previewUi } from '../../../../src/data/ui-preview';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

const levels = [1, 2, 3, 4] as const;

function Page(_props: PageProps) {
  return (
    <main id="main" className="site-container">
      <PageIntro title={previewUi.poems.title} description={previewUi.poems.description} />
      <div className="reading-column">
        {levels.map((level) => (
          <LevelBand key={level} level={level} poems={previewPoems.filter((poem) => poem.level === level)} />
        ))}
      </div>
    </main>
  );
}
