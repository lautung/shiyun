import type { PreviewPoem } from '../data/ui-preview';
import { previewUi } from '../data/ui-preview';
import { PoemRow } from './PoemRow';

export { LevelBand };

interface LevelBandProps {
  readonly level: PreviewPoem['level'];
  readonly poems: readonly PreviewPoem[];
  readonly showStartHere?: boolean;
}

function LevelBand({ level, poems, showStartHere = false }: LevelBandProps) {
  const copy = previewUi.levels[level];
  const headingId = `level-${level}-heading`;

  return (
    <section aria-labelledby={headingId} className="border-t border-rule pb-12 pt-8">
      <div className="flex flex-col gap-2 pb-6 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 id={headingId} className="font-serif text-2xl font-medium text-ink">{copy.title}</h2>
        <p className="font-sans text-sm font-semibold tracking-[0.02em] text-muted-ink">{copy.note}</p>
      </div>
      <div>
        {poems.map((poem) => (
          <div key={poem.slug} id={poem.slug} className="scroll-mt-6">
            <PoemRow poem={poem} showStartHere={showStartHere} />
          </div>
        ))}
      </div>
    </section>
  );
}
