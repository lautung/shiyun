import type { PreviewPoem } from '../data/ui-preview';
import { previewUi } from '../data/ui-preview';

export { PoetIndex };

interface PoetIndexProps {
  readonly poems: readonly PreviewPoem[];
}

interface PoetEntry {
  readonly name: string;
  readonly count: number;
  readonly levels: readonly number[];
}

function buildPoetIndex(poems: readonly PreviewPoem[]): readonly PoetEntry[] {
  const entries = new Map<string, { count: number; levels: Set<number> }>();

  for (const poem of poems) {
    const current = entries.get(poem.poet) ?? { count: 0, levels: new Set<number>() };
    current.count += 1;
    current.levels.add(poem.level);
    entries.set(poem.poet, current);
  }

  return [...entries.entries()]
    .map(([name, value]) => ({ name, count: value.count, levels: [...value.levels].sort() }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function PoetIndex({ poems }: PoetIndexProps) {
  const poets = buildPoetIndex(poems);

  return (
    <ul className="border-t border-rule">
      {poets.map((poet) => (
        <li key={poet.name} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-rule py-5">
          <div>
            <p className="font-serif text-2xl text-ink">{poet.name}</p>
            <p className="mt-1 font-sans text-xs text-muted-ink">
              {poet.count} {poet.count === 1 ? previewUi.poets.poemSingular : previewUi.poets.poemPlural} · {poet.levels.map((level) => `${previewUi.poets.levelLabel} ${level}`).join(', ')}
            </p>
          </div>
          <a href="/en/poems/" className="font-sans text-sm font-semibold text-muted-ink hover:text-cinnabar">{previewUi.poets.viewPoems}</a>
        </li>
      ))}
    </ul>
  );
}
