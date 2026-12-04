import type { PreviewMethodSection } from '../data/ui-preview';

export { MethodSection };

interface MethodSectionProps {
  readonly section: PreviewMethodSection;
}

function MethodSection({ section }: MethodSectionProps) {
  return (
    <section id={section.id} className="scroll-mt-8 border-t border-rule py-10 md:py-12" aria-labelledby={`${section.id}-heading`}>
      <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-cinnabar">{section.thesis}</p>
      <h2 id={`${section.id}-heading`} className="font-serif text-3xl font-medium leading-tight text-ink">{section.heading}</h2>
      <p className="mt-5 font-serif text-xl leading-[1.6] text-ink">{section.misreading}</p>
      <div className="mt-5 max-w-[42rem] space-y-4 font-serif text-lg leading-[1.75] text-muted-ink">
        {section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <div className="method-sample mt-7 max-w-[42rem] space-y-3">
        <div className="method-sample__zh" lang="zh-Hans">
          {section.sample.zh.map((line) => <p key={line}>{line}</p>)}
        </div>
        <div className="method-sample__en">
          {section.sample.en.map((line) => <p key={line}>{line}</p>)}
        </div>
      </div>
      <p className="mt-7 max-w-[42rem] border-l-2 border-cinnabar pl-4 font-serif text-lg leading-[1.7] text-ink">{section.takeaway}</p>
    </section>
  );
}
