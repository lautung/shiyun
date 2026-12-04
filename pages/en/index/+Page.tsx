import { AllPoemsLink } from '../../../src/components/AllPoemsLink';
import { HomeHero } from '../../../src/components/HomeHero';
import { LevelBand } from '../../../src/components/LevelBand';
import { previewPoems } from '../../../src/data/ui-preview';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  const levelOne = previewPoems.filter((poem) => poem.level === 1);

  return (
    <main id="main" className="site-container">
      <HomeHero />
      <div className="reading-column">
        <LevelBand level={1} poems={levelOne} showStartHere />
        <AllPoemsLink />
      </div>
    </main>
  );
}
