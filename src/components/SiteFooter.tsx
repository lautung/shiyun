import { previewUi } from '../data/ui-preview';

export { SiteFooter };

interface SiteFooterProps {
  readonly readonly?: never;
}

function SiteFooter(_props: SiteFooterProps) {
  return (
    <footer className="mt-20 border-t border-rule bg-paper">
      <div className="site-container py-8 text-sm text-muted-ink md:py-10">
        <p className="font-serif text-base text-ink">{previewUi.brand.lockup}</p>
        <p className="mt-2 max-w-[46rem] font-sans text-xs leading-5">
          {previewUi.footer.licenseBefore}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license" className="underline decoration-rule hover:text-cinnabar hover:decoration-cinnabar">
            {previewUi.footer.licenseLink}
          </a>
          {previewUi.footer.licenseAfter}
          <a href="https://openfontlicense.org/open-font-license-official-text/" className="underline decoration-rule hover:text-cinnabar hover:decoration-cinnabar">
            {previewUi.footer.oflLink}
          </a>
          {previewUi.footer.licenseEnd}
        </p>
        <p className="mt-3 font-sans text-[0.7rem] uppercase tracking-[0.08em] text-muted-ink">{previewUi.previewNotice}</p>
      </div>
    </footer>
  );
}
