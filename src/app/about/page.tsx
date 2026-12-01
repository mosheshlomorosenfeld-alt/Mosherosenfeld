import type { Metadata } from 'next';
import { PageHeader } from '../../components/PageHeader';
import { Placeholder } from '../../components/Placeholder';
import { InstagramHandles } from '../../components/InstagramHandles';

export const metadata: Metadata = { title: 'About — Moshe Rosenfeld' };

export default function AboutPage() {
  return (
    <div className="page">
      <PageHeader title="About" />
      <section className="page-block about" aria-label="Biography">
        <Placeholder label="Portrait" hint="Your best photo. Tall crop, 4:5." ratio="4 / 5" />
        <div className="about-text">
          <p className="lede">
            Moshe Rosenfeld is a singer, songwriter and producer making emotionally direct music: modern Jewish
            pop, EDM and rave records meant to live beyond the first listen.
          </p>
          <p>
            He writes, sings and produces out of TABC Studio 1600 in New Jersey, and sang with the Yeshiva Boys
            Choir. Through Rosenfeld Productions he produces for other artists and for concerts, weddings and bar
            mitzvahs.
          </p>
          <Placeholder label="Your story" hint="How you started, what drives the music, what’s next. Two short paragraphs." />
          <Placeholder label="Pull quote" hint="One line in your own words, or from a fan or collaborator." />
          <InstagramHandles />
        </div>
      </section>
      <section className="page-block" aria-labelledby="moments-title">
        <h2 id="moments-title" className="title-3">Moments</h2>
        <ul className="grid-3">
          {['Milestone', 'Milestone', 'Milestone'].map((m, i) => (
            <li key={i}>
              <Placeholder label={m} hint="A photo plus one line: a release, a big show, a number you’re proud of." ratio="4 / 3" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
