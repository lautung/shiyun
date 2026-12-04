import { previewUi } from '../data/ui-preview';

export { HomeHero };

interface HomeHeroProps {
  readonly readonly?: never;
}

function HomeHero(_props: HomeHeroProps) {
  return (
    <section className="reading-column pb-10 pt-12 md:pb-12 md:pt-14" aria-labelledby="hero-title">
      <p className="mb-4 font-sans text-xs font-semibold tracking-[0.05em] text-cinnabar">{previewUi.home.eyebrow}</p>
      <h1 id="hero-title" className="mb-5 font-serif text-[2.1rem] font-semibold leading-[1.16] tracking-[-0.025em] text-ink md:text-[2.75rem]">
        {previewUi.home.title}
      </h1>
      <p className="mb-6 max-w-[42rem] font-serif text-lg leading-[1.7] text-muted-ink md:text-xl">{previewUi.home.subtitle}</p>
      <a className="inline-block font-serif text-base text-ink underline decoration-rule underline-offset-4 hover:text-cinnabar hover:decoration-cinnabar" href="/en/how-to-read/">
        {previewUi.home.methodLink}
      </a>
    </section>
  );
}
