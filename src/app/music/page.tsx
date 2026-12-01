import type { Metadata } from 'next';
import { PageHeader } from '../../components/PageHeader';
import { Placeholder } from '../../components/Placeholder';
import { ReleaseList } from '../../components/ReleaseList';

export const metadata: Metadata = { title: 'Music — Moshe Rosenfeld' };

export default function MusicPage() {
  return (
    <div className="page">
      <PageHeader title="Music" intro="Every release, with credits and where to listen." />
      <section className="page-block" aria-labelledby="next-title">
        <h2 id="next-title" className="title-3">Coming next</h2>
        <Placeholder
          label="Next release"
          hint="Cover art, title, release date and a pre-save link. Delete this block when nothing is announced."
          className="is-tall"
        />
      </section>
      <section className="page-block" aria-label="Releases">
        <ReleaseList />
      </section>
    </div>
  );
}
