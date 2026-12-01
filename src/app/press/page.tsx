import type { Metadata } from 'next';
import { PageHeader } from '../../components/PageHeader';
import { Placeholder } from '../../components/Placeholder';
import { site } from '../../data/site';

export const metadata: Metadata = { title: 'Press — Moshe Rosenfeld' };

export default function PressPage() {
  return (
    <div className="page">
      <PageHeader title="Press" intro="Bios, photos and assets for media, promoters and event planners." />
      <section className="page-block split" aria-labelledby="bio-title">
        <h2 id="bio-title" className="title-3">Short bio</h2>
        <div>
          <p>
            Moshe Rosenfeld is a New Jersey singer, songwriter and producer making modern Jewish pop and EDM. His
            latest single is Mind Games.
          </p>
          <Placeholder label="Long bio" hint="150–250 words, third person, ready to paste into an article or program." />
        </div>
      </section>
      <section className="page-block" aria-labelledby="photos-title">
        <h2 id="photos-title" className="title-3">Press photos</h2>
        <ul className="grid-3">
          {['Portrait', 'Live', 'Studio'].map((p) => (
            <li key={p}>
              <Placeholder label={`${p} photo`} hint="High resolution, with photographer credit." ratio="4 / 5" />
            </li>
          ))}
        </ul>
      </section>
      <section className="page-block split" aria-labelledby="downloads-title">
        <h2 id="downloads-title" className="title-3">Downloads</h2>
        <ul className="downloads">
          {['One-sheet (PDF)', 'Logo pack (PNG, SVG)', 'Cover art: Mind Games', 'Stage plot and tech rider'].map((d) => (
            <li key={d}>
              <span>{d}</span>
              <span className="placeholder-inline">Link to file</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="page-block split" aria-labelledby="press-contact-title">
        <h2 id="press-contact-title" className="title-3">Press and booking</h2>
        <p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </section>
    </div>
  );
}
