import { SectionPlaceholder } from '../../../../src/components/SectionPlaceholder';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <SectionPlaceholder
      title="Poets"
      lede="Poet biographies and the historical context for each collection will appear here."
    >
      <p>
        <a className="text-link" href="/en/">
          Back to the homepage →
        </a>
      </p>
    </SectionPlaceholder>
  );
}
