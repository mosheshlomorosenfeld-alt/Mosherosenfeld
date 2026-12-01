import type { Metadata } from 'next';
import { PageHeader } from '../../components/PageHeader';
import { Placeholder } from '../../components/Placeholder';

export const metadata: Metadata = { title: 'Videos — Moshe Rosenfeld' };

const slots = [
  ['Music video', 'Mind Games official video (YouTube embed).'],
  ['Lyric video', 'Hope in You lyric video.'],
  ['Studio session', 'A live take from TABC Studio 1600.'],
  ['Behind the song', 'How Mind Games was built, from voice memo to master.'],
  ['Live performance', 'Concert or event clip.'],
  ['Short', 'Best-performing Instagram Reel or TikTok.'],
];

export default function VideosPage() {
  return (
    <div className="page">
      <PageHeader title="Videos" intro="Music videos, studio sessions and live moments." />
      <section className="page-block" aria-label="Videos">
        <ul className="grid-3">
          {slots.map(([label, hint]) => (
            <li key={label}>
              <Placeholder label={label} hint={hint} ratio="16 / 9" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
