import { SectionPlaceholder } from '../../../../src/components/SectionPlaceholder';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <SectionPlaceholder
      title="How to read"
      lede="The method page will explain the three-layer reading layout and the pure-CSS note system."
    >
      <p>
        <a className="text-link" href="/en/">
          Back to the homepage →
        </a>
      </p>
    </SectionPlaceholder>
  );
}
