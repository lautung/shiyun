import { previewUi } from '../data/ui-preview';

export { SiteHeader };

interface SiteHeaderProps {
  readonly pathname: string;
}

const navigation = [
  { href: '/en/poems/', label: previewUi.nav.poems },
  { href: '/en/poets/', label: previewUi.nav.poets },
  { href: '/en/how-to-read/', label: previewUi.nav.howToRead },
] as const;

function SiteHeader({ pathname }: SiteHeaderProps) {
  return (
    <header className="border-b border-rule bg-paper">
      <div className="site-container flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
        <a
          className="inline-flex w-fit items-baseline gap-2.5 font-serif text-2xl font-medium text-ink hover:text-cinnabar"
          href="/en/"
          aria-label={previewUi.brand.homeLabel}
        >
          <span>{previewUi.brand.name}</span>
          <span aria-hidden="true" className="font-serif text-xl text-muted-ink" lang="zh-Hans">
            {previewUi.brand.glyph}
          </span>
        </a>
        <nav aria-label={previewUi.nav.label} className="flex flex-wrap items-center gap-5 font-sans text-sm font-semibold text-muted-ink md:gap-8">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname === item.href.slice(0, -1);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={active ? 'text-cinnabar' : 'hover:text-cinnabar'}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
