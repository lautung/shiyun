import { SectionPlaceholder } from '../../../../src/components/SectionPlaceholder';

export { Page };

interface PageProps {
  readonly readonly?: never;
}

function Page(_props: PageProps) {
  return (
    <SectionPlaceholder
      title="All poems"
      lede="The complete learning sequence will appear here, ordered from Level 1 to Level 4."
    >
      <p>
        <a className="text-link" href="/en/">
          Back to the homepage →
        </a>
      </p>
    </SectionPlaceholder>
  );
}
