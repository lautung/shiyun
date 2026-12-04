import type { ReactNode } from 'react';

export { PageIntro };

interface PageIntroProps {
  readonly title: string;
  readonly description?: string;
  readonly eyebrow?: string;
  readonly children?: ReactNode;
}

function PageIntro({ title, description, eyebrow, children }: PageIntroProps) {
  return (
    <section className="reading-column pb-10 pt-12 md:pb-12 md:pt-16">
      {eyebrow ? <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-cinnabar">{eyebrow}</p> : null}
      <h1 className="font-serif text-[2.25rem] font-semibold leading-[1.15] tracking-[-0.025em] text-ink md:text-[3rem]">{title}</h1>
      {description ? <p className="mt-5 max-w-[42rem] font-serif text-lg leading-[1.7] text-muted-ink">{description}</p> : null}
      {children}
    </section>
  );
}
