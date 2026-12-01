'use client';

import { tracks } from '../data/catalog';
import { useAudio } from './AudioProvider';

export function Discography() {
  const { index, playing, toggle } = useAudio();
  return (
    <section id="music" className="section" aria-labelledby="music-title">
      <h2 id="music-title" className="title-2">
        Music
      </h2>
      <ul className="releases">
        {tracks.map((t, i) => {
          const live = playing && i === index;
          return (
            <li key={t.id} className={`release ${i === index ? 'is-current' : ''}`}>
              <button
                className="release-cover"
                onClick={() => toggle(i)}
                aria-label={live ? `Pause ${t.title}` : `Play ${t.title}`}
              >
                <img src={t.artwork} alt="" loading="lazy" />
                <span className="release-play">
                  <span className={`play-glyph ${live ? 'is-playing' : ''}`} aria-hidden="true" />
                </span>
              </button>
              <h3>{t.title}</h3>
              <p className="release-meta">
                Single, {t.year}. {t.mood}.
              </p>
              <p className="release-links">
                <a href={t.links.spotify} target="_blank" rel="noreferrer">Spotify</a>
                <a href={t.links.apple} target="_blank" rel="noreferrer">Apple Music</a>
                <a href={t.links.amazon} target="_blank" rel="noreferrer">Amazon</a>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
