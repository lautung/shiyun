import { MethodSection } from '../../../../src/components/MethodSection';
import { PageIntro } from '../../../../src/components/PageIntro';
import { previewUi } from '../../../../src/data/ui-preview';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <main id="main" className="site-container">
      <PageIntro title={previewUi.method.title} description={previewUi.method.intro} />
      <div className="reading-column">
        <details className="border-y border-rule py-4" open>
          <summary className="cursor-pointer font-sans text-sm font-semibold text-ink">{previewUi.method.tocTitle}</summary>
          <nav aria-label={previewUi.method.tocTitle} className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-sans text-sm text-muted-ink">
            {previewUi.method.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="hover:text-cinnabar">{section.heading}</a>
            ))}
          </nav>
        </details>
        {previewUi.method.sections.map((section) => (
          <MethodSection key={section.id} section={section} />
        ))}
        <div className="border-t border-rule py-10">
          <a className="font-serif text-xl text-cinnabar underline decoration-cinnabar/40 underline-offset-4 hover:decoration-cinnabar" href="/en/poems/#jing-ye-si">
            {previewUi.method.primary}
          </a>
          <p className="mt-3">
            <a className="font-serif text-base text-muted-ink underline decoration-rule underline-offset-4 hover:text-cinnabar" href="/en/poems/">
              {previewUi.method.secondary}
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
