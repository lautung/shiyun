import type { PreviewPoem } from '../data/ui-preview';
import { previewUi } from '../data/ui-preview';

export { PoemRow };

interface PoemRowProps {
  readonly poem: PreviewPoem;
  readonly showStartHere?: boolean;
}

function PoemRow({ poem, showStartHere = false }: PoemRowProps) {
  const number = String(poem.number).padStart(2, '0');
  const first = poem.number === 1;

  return (
    <a className="poem-row group" href={`/en/poems/#${poem.slug}`} aria-label={`${number}. ${poem.titleEn} — ${poem.titleZh}, ${poem.poet}, Level ${poem.level}`}>
      <span className={`poem-row__number${first ? ' poem-row__number--first' : ''}`}>{number}</span>
      <span className="poem-row__titles">
        <span className="poem-row__title">{poem.titleEn}</span>
        <span className="poem-row__title-zh" lang="zh-Hans">{poem.titleZh}</span>
        {showStartHere && first ? <span className="font-sans text-[0.7rem] font-semibold tracking-[0.08em] text-cinnabar">{previewUi.home.startHere}</span> : null}
      </span>
      <span className="poem-row__poet">{poem.poet}</span>
      <span className="poem-row__level">L{poem.level}</span>
    </a>
  );
}
