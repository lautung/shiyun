import { previewUi } from '../data/ui-preview';

export { AllPoemsLink };

interface AllPoemsLinkProps {
  readonly readonly?: never;
}

function AllPoemsLink(_props: AllPoemsLinkProps) {
  return (
    <a className="group flex items-baseline justify-between gap-4 border-y border-rule py-5 text-ink" href="/en/poems/">
      <span className="font-sans text-sm font-semibold tracking-[0.03em] group-hover:text-cinnabar">{previewUi.home.allPoems}</span>
      <span className="font-sans text-xs text-muted-ink">{previewUi.home.allPoemsNote}</span>
    </a>
  );
}
